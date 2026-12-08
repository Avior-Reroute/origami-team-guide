// בדיקת המדריך ב-Chrome במצב רקע: כל פרק, כל שלב, קפיצות, מצב כהה, ומסכים ברוחבים שונים.
// הרצה (מתוך תיקיית המדריך, עם npm run preview ברקע):
//   node test/run.mjs http://localhost:4188/              כל הפרקים
//   node test/run.mjs http://localhost:4188/ leads        רק פרקים מסוימים (מזהים מופרדים בפסיק)
// משתני סביבה: CHROME (נתיב ל-Chrome, אם הוא לא במקום הרגיל), BOARD (מזהה לוח שיש לו פרק), CDP_PORT.
// הצילומים נשמרים ב-test/shots. בסוף מודפס PROBLEMS: צריך להיות 0.
// פרופיל ה-Chrome נוצר בתיקייה זמנית ונמחק בסוף, כך שאין נתיב קבוע.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4188/';
const OUT = process.env.OUT ? process.env.OUT.replace(/\/?$/, '/') : new URL('./shots/', import.meta.url).pathname;
const PROFILE = mkdtempSync(join(tmpdir(), 'team-guide-run-'));
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const PORT = Number(process.env.CDP_PORT || 9333);
const BOARD = process.env.BOARD || '1000000001'; // המזהה הבדוי של פרק הדוגמה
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
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) problems.push(d.params.type.toUpperCase() + ' ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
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

await load('?demo');
await shot('00-home');
const chapters = await ev(`[...document.querySelectorAll('.ccard')].map(c => c.dataset.c)`);
const first = chapters[0];
const report = [];
// מקומות למילוי ({{כך}}) שעוד מוצגים בעמוד הפתיחה. בתבנית זה צפוי. אצל לקוח צריך להיות 0
report.push('placeholders on home page: ' + (await ev(`(document.body.innerText.match(/\\{\\{/g) || []).length`)));
for (const c of chapters) {
  if (ONLY && !ONLY.includes(c)) continue;
  // ריצה שלב אחרי שלב, כמו משתמש שלוחץ "הבא"
  await ev(`window.__guide.motion.speed = 4; location.hash = '#/c/${c}/1'`);
  await wait(400);
  await settle(c + ' step 1');
  const n = await ev(`document.querySelectorAll('.dot').length`);
  for (let i = 2; i <= n; i++) {
    await ev(`document.querySelector('.c-next').click()`);
    await wait(150);
    await settle(`${c} step ${i}`);
    const off = await ev(`(() => { const w = document.querySelector('.stage-world'); const r = w.getBoundingClientRect(); const k = r.width / 1040; const bad = []; document.querySelectorAll('.stage-layer > *').forEach(n => { const b = n.getBoundingClientRect(); const x1 = (b.left - r.left)/k, y1 = (b.top - r.top)/k, x2 = (b.right - r.left)/k, y2 = (b.bottom - r.top)/k; if (b.width && (x2 > 1042 || y2 > 642 || x1 < -2 || y1 < -2) && getComputedStyle(n).opacity !== '0') bad.push((n.className||'').toString().slice(0,30) + ' ' + [x1,y1,x2,y2].map(Math.round).join(',')); }); return bad; })()`);
    if (off?.length) problems.push(`OVERFLOW ${c} step ${i}: ${off.join(' | ')}`);
  }
  const end = await ev(`!!document.querySelector('.narr-end')`);
  if (!end) problems.push('NO END CARD ' + c);
  await ev(`window.__guide.motion.speed = 1`);
  await wait(1200);
  await shot(`10-${c}-last`);
  // קפיצה ישירה לשלב באמצע
  const mid = Math.max(1, Math.ceil(n / 2));
  await ev(`location.hash = '#/c/${c}/${mid}'`);
  await wait(300);
  await settle(`${c} jump ${mid}`);
  await wait(1300);
  await shot(`11-${c}-mid${mid}`);
  report.push(`${c}: ${n} steps, end=${end}`);
}

// עמודים נוספים
for (const [h, name] of [['#/faq', '20-faq'], ['#/glossary', '21-glossary'], ['#/done', '22-done'], ['#/faq?q=טלפון', '23-faq-search']]) { await ev(`location.hash='${h}'`); await wait(700); await shot(name); }
// חיפוש
await ev(`location.hash = '#/'`); await wait(500);
await ev(`document.querySelector('.s-open').click()`); await wait(300);
await ev(`(() => { const i = document.querySelector('.search-box input'); i.value = 'סטטוס'; i.dispatchEvent(new Event('input', {bubbles:true})); })()`); await wait(400);
const hits = await ev(`document.querySelectorAll('.sr-item').length`);
if (!hits) problems.push('SEARCH: no results');
await shot('24-search');
await ev(`document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}))`); await wait(300);

// מצב כהה, ופתיחה מלוח שיש לו פרק: הלשונית צריכה להיפתח על הפרק של הלוח
await load(`?demo&theme=dark&board=${BOARD}`);
await wait(800); await settle('dark board'); await wait(600);
const opened = await ev(`document.querySelector('.player')?.dataset.chapter || ''`);
if (!opened) problems.push(`BOARD ${BOARD}: no chapter opened`);
report.push(`board ${BOARD} opened chapter: ${opened || '(none)'}`);
await shot('30-dark-board');
await ev(`location.hash = '#/'`); await wait(800); await shot('31-dark-home');
await ev(`location.hash = '#/c/${first}/2'`); await wait(300); await settle('dark step 2'); await wait(600); await shot('32-dark-step2');

// רוחבים
for (const [w, h] of [[1200, 760], [960, 700], [420, 860]]) {
  await size(w, h);
  await load('?demo');
  await shot(`40-home-${w}`);
  await ev(`location.hash = '#/c/${first}/3'`); await wait(300); await settle('w' + w); await wait(600);
  await shot(`41-${first}-${w}`);
}

// הגודל האמיתי של הלשונית בתוך monday (נמדד אצל אביאור: 1798x683), ולשונית במחשב נייד קטן (1300x520)
await size(1798, 683);
await load(`?demo&theme=dark#/c/${first}/4`);
await settle('monday size'); await wait(1200);
await shot(`50-monday-${first}4`);
await size(1300, 520);
await load(`?demo#/c/${first}/1`);
await settle('small laptop'); await wait(1200);
await shot(`50b-small-${first}1`);
const sug = await ev(`document.querySelector('.nh-full').classList.contains('suggest')`);
report.push('small laptop: stage scale ' + (await ev(`window.__guide.player.stage.scale.toFixed(2)`)) + ', full-screen suggested: ' + sug);
await size(1798, 683);
await load(`?demo#/c/${first}/4`);
await settle('monday size 2'); await wait(800);
await ev(`document.querySelector('.nh-menu').click()`); await wait(500);
await shot('51-menu-open');
await ev(`document.querySelector('.scrim').click()`); await wait(300);
await ev(`location.hash = '#/c/${first}/5'`); await wait(300); await settle('monday step 5'); await wait(1300);
await shot(`52-monday-${first}5`);

// מצב סרטון: הפעלה בפרק ובדיקה שהוא מתקדם לבד
await size(1440, 900);
await load(`?demo#/c/${first}/1`);
await settle('play prep');
await ev(`window.__guide.motion.speed = 4; document.querySelector('.c-play').click()`);
await wait(9000);
const playIdx = await ev(`window.__guide.player.index`);
if (!playIdx) problems.push('PLAY: did not advance');
report.push('play mode reached step index ' + playIdx);
// מקלדת: חץ ימינה חוזר שלב
await ev(`window.__guide.player.playing && document.querySelector('.c-play').click()`);
await settle('pause'); const beforeKey = await ev(`window.__guide.player.index`);
await ev(`document.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowRight', bubbles:true}))`); await wait(200); await settle('kbd');
const afterKey = await ev(`window.__guide.player.index`);
if (afterKey !== Math.max(0, beforeKey - 1)) problems.push(`KEYBOARD: expected step ${Math.max(0, beforeKey - 1)}, got ${afterKey}`);
report.push('after ArrowRight index ' + afterKey);

console.log(report.join('\n'));
console.log('PROBLEMS (' + problems.length + '):\n' + [...new Set(problems)].join('\n'));
ws.close();
finish(0);
