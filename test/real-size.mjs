// בדיקה בגודל האמיתי של הלשונית ב-monday: כל שלב בכל פרק, וחיפוש טקסט חתוך על הבמה.
// הרצה (מתוך תיקיית המדריך, עם npm run preview ברקע):
//   node test/real-size.mjs http://localhost:4188/ "" 1798x683 dark      כל הפרקים, עם צילום לכל שלב בתיקייה test/real
//   NOSHOT=1 node test/real-size.mjs http://localhost:4188/ "" 1300x520 light   רק בדיקת חיתוך, בלי צילומים
//   node test/real-size.mjs http://localhost:4188/ leads 1798x683 dark   רק פרקים מסוימים (מזהים מופרדים בפסיק)
// הגודל: מה שנמדד בדפדפן של אביאור (הפקודה בסקיל team-guide), וגם מחשב נייד קטן (1300x520).
// CLIP = טקסט שנראה רק בחלקו. HIDDEN-COL = עמודה שלא נכנסה ללוח (תקין, כל עוד הסמן לא מצביע עליה).
//   ELL=1 NOSHOT=1 node test/real-size.mjs ...   מדווח גם על טקסט שקיבל שלוש נקודות (ELL). מותר, אבל אחרי שינוי גופן או רוחב עמודות בודקים שתאריכים, טלפונים ושמות לא מתקצרים
// משתני סביבה: CHROME (נתיב ל-Chrome, אם הוא לא במקום הרגיל), CDP_PORT.
// פרופיל ה-Chrome נוצר בתיקייה זמנית ונמחק בסוף, כך שאין נתיב קבוע.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4188/';
const OUT = process.env.OUT ? process.env.OUT.replace(/\/?$/, '/') : new URL('./real/', import.meta.url).pathname;
const PROFILE = mkdtempSync(join(tmpdir(), 'team-guide-real-'));
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const PORT = Number(process.env.CDP_PORT || 9334);
const CHROME = process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check',
  '--window-size=1440,900', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function finish(code = 0) { try { chrome.kill(); } catch {} setTimeout(() => { rmSync(PROFILE, { recursive: true, force: true }); process.exit(code); }, 400); }

let target;
for (let i = 0; i < 50; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); target = l.find((t) => t.type === 'page'); if (target) break; } catch {}
  await wait(200);
}
if (!target) { console.log('Chrome לא עלה. בדקו את הנתיב במשתנה CHROME.'); finish(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map(); const problems = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); return; }
  if (d.method === 'Runtime.exceptionThrown') problems.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) problems.push(d.params.type.toUpperCase() + ' [' + (globalThis.__cur || '') + '] ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') problems.push('LOG ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval'); return r.result?.result?.value; };
const size = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(OUT + name + '.png', Buffer.from(r.result.data, 'base64')); };
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await size(1440, 900);

async function load(q) { await send('Page.navigate', { url: BASE + q }); await wait(1200); }
async function settle(label, timeout = 40000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const st = await ev(`(() => { const p = window.__guide.player; const h = document.querySelector('.narr-hint'); if (h && !h.hidden) { document.querySelector('.hint-skip').click(); return 'hint'; } return p && !p.busy ? 'idle' : 'busy'; })()`);
    if (st === 'idle') return true;
    await wait(120);
  }
  problems.push('TIMEOUT ' + label);
  return false;
}

const CLIP = `(() => {
  const frame = document.querySelector('.stage-frame').getBoundingClientRect();
  const out = [];
  const layer = document.querySelector('.stage-layer');
  const all = layer.querySelectorAll('*');
  for (const n of all) {
    if (n.closest('.ph-chat')) continue;
    const own = [...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
    if (!own) continue;
    const cs = getComputedStyle(n);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    let op = 1; for (let a = n; a && a !== layer; a = a.parentElement) op *= +getComputedStyle(a).opacity; if (op < 0.2) continue;
    const r = n.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    let x1 = r.left, y1 = r.top, x2 = r.right, y2 = r.bottom;
    for (let a = n.parentElement; a && a !== layer; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflow === 'visible' && s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const b = a.getBoundingClientRect();
      x1 = Math.max(x1, b.left); y1 = Math.max(y1, b.top); x2 = Math.min(x2, b.right); y2 = Math.min(y2, b.bottom);
    }
    x1 = Math.max(x1, frame.left); y1 = Math.max(y1, frame.top); x2 = Math.min(x2, frame.right); y2 = Math.min(y2, frame.bottom);
    const vis = Math.max(0, x2 - x1) * Math.max(0, y2 - y1), area = r.width * r.height;
    const f = vis / area;
    if (f > 0.02 && f < 0.97) out.push((n.className || n.tagName).toString().slice(0, 18) + ' "' + n.textContent.trim().slice(0, 22) + '" ' + Math.round(f * 100) + '%');
    // טקסט שנחתך בתוך התא שלו בלי שלוש נקודות
    if (n.scrollWidth > n.clientWidth + 2 && cs.overflow !== 'visible' && cs.textOverflow !== 'ellipsis' && n.clientWidth > 0) out.push('CUT-IN ' + (n.className || n.tagName).toString().slice(0, 18) + ' "' + n.textContent.trim().slice(0, 22) + '"');
    // ELL=1: גם טקסט שקיבל שלוש נקודות. מותר, אבל כדאי לראות אותו אחרי שינוי גופן או רוחב עמודות
    if (${process.env.ELL === '1'} && cs.textOverflow === 'ellipsis' && n.scrollWidth > n.clientWidth + 1 && n.clientWidth > 0) out.push('ELL "' + n.textContent.trim().slice(0, 26) + '"');
  }
  document.querySelectorAll('.stage-layer .mb-cols .col-off').forEach(c => out.push('HIDDEN-COL ' + c.dataset.col));
  return [...new Set(out)];
})()`;
const clips = {};
async function checkClip(label) { const r = await ev(CLIP); if (r && r.length) clips[label] = r; }
const [W0, H0] = (process.argv[4] || '1798x683').split('x').map(Number);
const THEME = process.argv[5] || 'dark';
await size(W0, H0);
await load('?demo&theme=' + THEME);
await shot('00-home');
const chapters = await ev(`[...document.querySelectorAll('.ccard')].map(c => c.dataset.c)`);
for (const c of chapters) {
  if (ONLY && !ONLY.includes(c)) continue;
  await ev(`window.__guide.motion.speed = 4; location.hash = '#/c/${c}/1'`);
  await wait(400);
  await settle(c + ' step 1');
  await ev(`window.__guide.motion.speed = 1`); await wait(1300);
  await checkClip(`${c} 1`);
  if (!process.env.NOSHOT) await shot(`${c}-1`);
  const n = await ev(`document.querySelectorAll('.dot').length`);
  for (let i = 2; i <= n; i++) {
    globalThis.__cur = c + ' ' + i;
    await ev(`window.__guide.motion.speed = 4; document.querySelector('.c-next').click()`);
    await wait(150);
    await settle(`${c} step ${i}`);
    await ev(`window.__guide.motion.speed = 1`); await wait(1300);
    await checkClip(`${c} ${i}`);
    if (!process.env.NOSHOT) await shot(`${c}-${i}`);
  }
}
for (const [k, v] of Object.entries(clips)) console.log('CLIP ' + k + ': ' + v.join(' | '));
console.log('PROBLEMS (' + problems.length + '):\n' + problems.join('\n'));
ws.close();
finish(0);
