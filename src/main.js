// מדריך הצוות: דף "מדריך הצוות" ב-Origami, בתוך "ווידג'ט חיצוני" (מסגרת שטוענת את הכתובת הזו).
// מצויר בלבד, עם נתוני דוגמה בדויים. לא קורא ולא כותב נתונים ב-Origami.
// Origami לא מעביר לדף ערכת צבעים, ולכן הערכה נקבעת בכתובת (?theme=dark או ?theme=light), ואם אין, לפי המחשב.
// הערכה קובעת גם את המעטפת וגם את המסכים המצוירים: ב-light נטען מצב בהיר של Origami (src/kits/origami-light.css).
// ?page=<מזהה> פותח את הפרק של הדף שבו הווידג'ט יושב (המיפוי ב-src/content/chapters.js).
// העיצוב בשלוש שכבות (ראו README): בסיס, ערכה לכל פלטפורמה, ומעטפת במותג הלקוח. המעטפת אחרונה, כדי שתגבר.
// כל טקסט שמשתנה מלקוח ללקוח יושב ב-src/config.js.
import './base.css';
import './kits/origami.css';
import './kits/origami-light.css';
import './shell.css';
import { el, esc, icon, store, motion, Cancelled } from './ui.js';
import { createPlayer } from './player.js';
import { journey } from './stage.js';
import { CHAPTERS, PARTS, TOUR, BOARD_CHAPTER, JOURNEY } from './content/chapters.js';
import { FAQ } from './content/faq.js';
import { GLOSSARY } from './content/glossary.js';
import rerouteLogo from './assets/reroute-logo.png';
import { CLIENT, HOME, RELATED, SEARCH, HERO_ART } from './config.js';

// חתימה עדינה של Reroute: בפס הצד ובסוף העמודים, בלי להתחרות בתוכן
const signature = (cls) => `<div class="${cls}"><span>תכנון ובנייה</span><img src="${rerouteLogo}" alt="Reroute" width="74" height="15"></div>`;

const params = new URLSearchParams(location.search);
const demo = params.has('demo');
const byId = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
let ctx = { theme: params.get('theme') || (systemDark ? 'dark' : 'light'), boardId: params.get('page') || params.get('board') || '' };
let progress = store(CLIENT.storageKey, null);
document.title = `מדריך הצוות · ${CLIENT.name}`;
let player = null;

// ---------- מבנה הדף ----------
const app = el('div', 'app');
app.setAttribute('dir', 'rtl');
app.innerHTML = `
  <nav class="side" aria-label="פרקי המדריך">
    <div class="brand" role="link" tabindex="0" data-go="#/">
      <small>${CLIENT.name}</small>
      <b>מדריך הצוות</b>
      <span class="team">${icon.users(13)} ${CLIENT.audience}</span>
    </div>
    <div class="prog"><div class="prog-row"><span>ההתקדמות שלכם</span><span class="prog-n"></span></div><div class="prog-bar"><i></i></div></div>
    <div class="toc"></div>
    ${RELATED ? `<div class="side-foot">${(icon[RELATED.icon] || icon.link)(14)}<span>${RELATED.short}</span></div>` : ''}
    ${signature('sig')}
  </nav>
  <section class="main">
    <header class="top">
      <button type="button" class="btn menu" aria-label="כל הפרקים" aria-expanded="false">${icon.menu(16)}<span>כל הפרקים</span></button>
      <div class="crumb"><small class="c-part"></small><h1 class="c-title"></h1><span class="why c-why"></span></div>
      <button type="button" class="btn s-open" aria-label="חיפוש">${icon.search(14)}<span>חיפוש</span><span class="kbd">/</span></button>
      <button type="button" class="btn primary tour-btn">${icon.play(13)}<span>הסיור המלא</span></button>
    </header>
    <div class="view"></div>
  </section>
  <div class="scrim" aria-hidden="true"></div>`;
document.body.append(app);
const $ = (s) => app.querySelector(s);
const view = $('.view');

function buildToc() {
  const toc = $('.toc');
  toc.innerHTML = `<a href="#/" data-id="home"><span class="toc-ic">${icon.home(15)}</span><span>פתיחה</span><span></span></a>` +
    PARTS.map((p) => `<div class="toc-part" style="--pc:var(--p-${p.id})"><i></i>${esc(p.title)}</div>` + CHAPTERS.filter((c) => c.part === p.id).map((c) => `
      <a href="#/c/${c.id}" data-id="${c.id}" style="--pc:var(--p-${p.id})" class="${progress.get('done:' + c.id) ? 'done' : ''}${BOARD_CHAPTER[ctx.boardId] === c.id ? ' here' : ''}">
        <span class="toc-ic">${(icon[c.icon] || icon.spark)(15)}</span><span>${esc(c.title)}</span>
        <span class="toc-min">${progress.get('done:' + c.id) ? icon.check(13) : c.minutes ? c.minutes + '′' : ''}</span>
      </a>`).join('')).join('') +
    `<div class="toc-part">עזרה</div>
     <a href="#/faq" data-id="faq"><span class="toc-ic">${icon.question(15)}</span><span>מה קורה אם…</span><span></span></a>
     <a href="#/glossary" data-id="glossary"><span class="toc-ic">${icon.book(15)}</span><span>מילון מונחים</span><span></span></a>`;
  const done = CHAPTERS.filter((c) => progress.get('done:' + c.id)).length;
  $('.prog-n').textContent = `${done} מתוך ${CHAPTERS.length} פרקים`;
  $('.prog-bar i').style.setProperty('--p', (done / CHAPTERS.length) * 100 + '%');
}
function markToc(id) {
  app.querySelectorAll('.toc a').forEach((a) => { const on = a.dataset.id === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
function setTop(part, title, why) {
  $('.c-part').textContent = part || '';
  $('.c-title').textContent = title || '';
  $('.c-why').textContent = why || '';
}

progress.done = (id) => { if (!progress.get('done:' + id)) { progress.set('done:' + id, Date.now()); buildToc(); } };

// ---------- עמוד הבית ----------
// האיור של עמוד הפתיחה (HERO_ART ב-config.js)
function heroArt() {
  return `<svg viewBox="0 0 200 220" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--second)">${HERO_ART}</svg>`;
}
function renderHome() {
  stopPlayer();
  setTop(CLIENT.name, 'מדריך הצוות', 'כל המערכת, בשפה פשוטה');
  markToc('home');
  const here = BOARD_CHAPTER[ctx.boardId];
  const home = el('div', 'home');
  const total = CHAPTERS.reduce((a, c) => a + (c.minutes || 0), 0);
  home.innerHTML = `
    <div class="hero fade-in">
      <div class="hero-orn">${heroArt()}</div>
      <div class="hero-k">${HOME.kicker}</div>
      <h2>${HOME.title}</h2>
      <p>${HOME.lead}</p>
      <div class="hero-cta">
        <button type="button" class="btn primary h-tour">${icon.play(13)}<span>הסיור המלא, כמו סרטון</span></button>
        ${here ? `<button type="button" class="btn h-here">${icon.board(14)}<span>הפרק של הלוח הזה</span></button>` : ''}
        <button type="button" class="btn h-faq">${icon.question(14)}<span>מה קורה אם…</span></button>
        <span class="hero-meta">${CHAPTERS.length} פרקים · כ-${total} דקות · אפשר לעצור בכל רגע</span>
      </div>
    </div>
    <div class="sec-t"><h3>${HOME.journeyTitle}</h3><span>${HOME.journeyHint}</span></div>
    <div class="jr-host"></div>
    ${PARTS.map((p) => `
      <div class="sec-t" style="--pc:var(--p-${p.id})"><i class="sec-dot"></i><h3>${esc(p.title)}</h3><span>${esc(p.sub || '')}</span></div>
      <div class="cards">${CHAPTERS.filter((c) => c.part === p.id).map((c) => `
        <button type="button" class="ccard${progress.get('done:' + c.id) ? ' done' : ''}${here === c.id ? ' here' : ''}" data-c="${c.id}" style="--pc:var(--p-${p.id})">
          <span class="ci">${(icon[c.icon] || icon.spark)(18)}</span>
          <b>${esc(c.title)}</b><p>${esc(c.why)}</p>
          <span class="cm">${progress.get('done:' + c.id) ? icon.check(12) + ' נצפה' : icon.clock(12) + ` ${c.minutes} דקות · ${c.steps.length} שלבים`}</span>
        </button>`).join('')}</div>`).join('')}
    <div class="sec-t"><h3>${RELATED ? 'שני דברים שכדאי לדעת' : 'איך קוראים את המדריך'}</h3></div>
    <div class="split2${RELATED ? '' : ' one'}">
      <div class="panelbox"><h4>${icon.spark(15)} איך קוראים את המדריך</h4>
        <div class="legend">
          <span class="sw" style="background:var(--accent)">${icon.hand(13)}&nbsp;אתם</span><span>מה שהצוות עושה בעצמו: סטטוס, תאריך, שורה חדשה.</span>
          <span class="sw" style="background:var(--second)">${icon.spark(13)}&nbsp;המערכת</span><span>מה שקורה לבד אחרי זה: הודעה, אירוע ביומן, כרטיס חדש, פעמון.</span>
          <span class="sw" style="background:var(--primary-bg);color:var(--primary-ink)">▶ הפעלה</span><span>מריץ את הפרק כמו סרטון. החצים במקלדת עוברים שלב, ורווח עוצר.</span>
        </div></div>
      ${RELATED ? `<div class="panelbox"><h4>${(icon[RELATED.icon] || icon.link)(15)} ${RELATED.title}</h4>
        <div class="related-ref"><span class="ci">${(icon[RELATED.icon] || icon.link)(22)}</span><p>${RELATED.html}</p></div></div>` : ''}
    </div>
    ${signature('home-sig')}`;
  view.replaceChildren(home);
  const jr = journey(JOURNEY, { onPick: (s) => go(`#/c/${s.chapter}`) });
  home.querySelector('.jr-host').append(jr.root);
  // אנימציית כניסה עדינה לקו המסע
  let i = 0;
  const t = setInterval(() => { if (!jr.root.isConnected || i >= JOURNEY.length) return clearInterval(t); jr.light(i++); }, 260);
  home.querySelectorAll('.ccard').forEach((b) => (b.onclick = () => go(`#/c/${b.dataset.c}`)));
  home.querySelector('.h-tour').onclick = startTour;
  home.querySelector('.h-here')?.addEventListener('click', () => go(`#/c/${here}`));
  home.querySelector('.h-faq').onclick = () => go('#/faq');
}

// ---------- פרק ----------
function stopPlayer() { if (player) { player.destroy(); player = null; } }
async function renderChapter(id, step = 0, { autoplay = false, tour = false } = {}) {
  const ch = byId[id];
  if (!ch) return renderHome();
  const part = PARTS.find((p) => p.id === ch.part);
  ch.partTitle = part?.title || '';
  app.dataset.part = ch.part;
  setTop(part?.title, ch.title, ch.why);
  markToc(id);
  stopPlayer();
  view.replaceChildren();
  player = createPlayer(view, {
    glossary: GLOSSARY,
    progress,
    onMenu: () => setMenu(!app.classList.contains('menu-open')),
    onSearch: () => openSearch(),
    onNextChapter: (c, { auto }) => {
      const list = tour ? TOUR : CHAPTERS.map((x) => x.id);
      const n = list[list.indexOf(c.id) + 1];
      if (!n) return go(tour ? '#/done' : '#/faq');
      tourState = tour ? { auto: auto || player?.playing } : null;
      go(`#/c/${n}`);
    },
  });
  await player.open(ch, { step, autoplay, tour });
}
let tourState = null;
function startTour() { tourState = { auto: true }; go(`#/c/${TOUR[0]}`); }

// ---------- שאלות נפוצות ----------
function renderFaq(focusQ = '') {
  stopPlayer();
  setTop('עזרה', 'מה קורה אם…', 'תשובות קצרות למצבים שקורים בעבודה');
  markToc('faq');
  const doc = el('div', 'doc');
  doc.innerHTML = `
    <div class="doc-tools">
      <label class="doc-filter">${icon.search(14)}<input type="search" placeholder="${esc(SEARCH.faq)}" aria-label="חיפוש בשאלות" value="${esc(focusQ)}"></label>
      <div class="chips"><button type="button" class="fchip on" data-cat="">הכול</button>${FAQ.map((c) => `<button type="button" class="fchip" data-cat="${c.id}">${(icon[c.icon] || icon.spark)(13)}${esc(c.title)}</button>`).join('')}</div>
    </div>
    <div class="faq-list"></div>`;
  view.replaceChildren(doc);
  const list = doc.querySelector('.faq-list');
  const input = doc.querySelector('input');
  let cat = '';
  const norm = (s) => String(s).replace(/["'״׳]/g, '').toLowerCase();
  function draw() {
    const q = norm(input.value.trim());
    list.innerHTML = FAQ.filter((c) => !cat || c.id === cat).map((c) => {
      const items = c.items.filter((it) => !q || norm(it.q + ' ' + it.a).includes(q));
      if (!items.length) return '';
      return `<div class="faq-cat">${(icon[c.icon] || icon.spark)(18)}${esc(c.title)}</div>` + items.map((it) => `
        <details class="qa"${q ? ' open' : ''}><summary>${esc(it.q)}</summary>
          <div class="qa-a${it.tone === 'warn' ? ' warn' : ''}">${esc(it.a)}${it.chapter && byId[it.chapter] ? `<br><button type="button" class="qa-go" data-c="${it.chapter}">${icon.play(11)} הראו לי בפרק "${esc(byId[it.chapter].title)}"</button>` : ''}</div></details>`).join('');
    }).join('') || `<div class="sr-empty">לא נמצאה שאלה כזו. נסו מילה אחרת, או חפשו בכל המדריך (/).</div>`;
    list.querySelectorAll('.qa-go').forEach((b) => (b.onclick = () => go(`#/c/${b.dataset.c}`)));
  }
  input.oninput = draw;
  doc.querySelectorAll('.fchip').forEach((b) => (b.onclick = () => { cat = b.dataset.cat; doc.querySelectorAll('.fchip').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
  draw();
}

// ---------- מילון ----------
function renderGlossary() {
  stopPlayer();
  setTop('עזרה', 'מילון מונחים', 'המילים שחוזרות במערכת, בשפה פשוטה');
  markToc('glossary');
  const doc = el('div', 'doc');
  const entries = Object.entries(GLOSSARY).sort((a, b) => a[0].localeCompare(b[0], 'he'));
  doc.innerHTML = `<div class="doc-tools"><label class="doc-filter">${icon.search(14)}<input type="search" placeholder="חיפוש מונח" aria-label="חיפוש מונח"></label></div><div class="gl"></div>`;
  view.replaceChildren(doc);
  const gl = doc.querySelector('.gl');
  const input = doc.querySelector('input');
  const draw = () => {
    const q = input.value.trim();
    gl.innerHTML = entries.filter(([k, v]) => !q || (k + v).includes(q)).map(([k, v]) => `<div class="gl-item"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('');
  };
  input.oninput = draw;
  draw();
}

function renderDone() {
  stopPlayer();
  setTop('סיימתם', 'הסיור המלא הסתיים', '');
  markToc('');
  const d = el('div', 'home');
  d.innerHTML = `<div class="hero fade-in"><div class="hero-orn">${heroArt()}</div><div class="hero-k">כל הכבוד</div><h2>סיימתם את הסיור</h2>
    <p>עכשיו אתם מכירים את כל המערכת. כשמשהו לא ברור, חוזרים לפרק מהתפריט בצד, או מחפשים ב"מה קורה אם…". המדריך נמצא בלשונית "מדריך הצוות" בכל לוח.</p>
    <div class="hero-cta"><button type="button" class="btn primary d-faq">${icon.question(14)}<span>מה קורה אם…</span></button><button type="button" class="btn d-home">${icon.home(14)}<span>לעמוד הפתיחה</span></button></div></div>
    ${signature('home-sig')}`;
  view.replaceChildren(d);
  d.querySelector('.d-faq').onclick = () => go('#/faq');
  d.querySelector('.d-home').onclick = () => go('#/');
}

// ---------- חיפוש בכל המדריך ----------
function searchIndex() {
  const out = [];
  CHAPTERS.forEach((c) => {
    out.push({ kind: 'פרק', icon: c.icon, title: c.title, text: c.why, href: `#/c/${c.id}` });
    c.steps.forEach((s, i) => out.push({ kind: c.title, icon: c.icon, title: s.title.replace(/\[\[|\]\]/g, ''), text: [s.text, s.when, s.where, s.todo].filter(Boolean).join(' ').replace(/<[^>]+>/g, ' ').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, a, b) => b || a), href: `#/c/${c.id}/${i + 1}` }));
  });
  FAQ.forEach((c) => c.items.forEach((it) => out.push({ kind: 'מה קורה אם', icon: 'question', title: it.q, text: it.a, href: `#/faq?q=${encodeURIComponent(it.q)}` })));
  Object.entries(GLOSSARY).forEach(([k, v]) => out.push({ kind: 'מילון', icon: 'book', title: k, text: v, href: '#/glossary' }));
  return out;
}
let INDEX = null;
function openSearch() {
  INDEX = INDEX || searchIndex();
  const ov = el('div', 'search-ov');
  ov.innerHTML = `<div class="search-box" role="dialog" aria-label="חיפוש במדריך"><label class="search-in">${icon.search(18)}<input type="search" placeholder="${esc(SEARCH.all)}" aria-label="חיפוש"></label><div class="search-res"></div></div>`;
  document.body.append(ov);
  requestAnimationFrame(() => ov.classList.add('in'));
  const input = ov.querySelector('input');
  const res = ov.querySelector('.search-res');
  let sel = 0, hits = [];
  const mark = (s, q) => esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), (m) => `<mark>${m}</mark>`);
  const draw = () => {
    const q = input.value.trim();
    if (!q) { res.innerHTML = `<div class="sr-empty">מחפשים בכל הפרקים, בשאלות ובמילון.</div>`; hits = []; return; }
    hits = INDEX.filter((x) => (x.title + ' ' + x.text).includes(q)).slice(0, 30);
    sel = 0;
    res.innerHTML = hits.map((h, i) => {
      const at = h.text.indexOf(q);
      const snip = at > 50 ? '…' + h.text.slice(at - 40, at + 90) : h.text.slice(0, 130);
      return `<div class="sr-item${i === 0 ? ' on' : ''}" data-i="${i}"><i>${(icon[h.icon] || icon.spark)(15)}</i><div><b>${mark(h.title, q)}</b><span>${esc(h.kind)} · ${mark(snip, q)}</span></div></div>`;
    }).join('') || `<div class="sr-empty">לא נמצא. נסו מילה אחרת.</div>`;
    res.querySelectorAll('.sr-item').forEach((n) => (n.onclick = () => pick(Number(n.dataset.i))));
  };
  const close = () => { ov.classList.remove('in'); setTimeout(() => ov.remove(), 200); document.removeEventListener('keydown', key, true); };
  const pick = (i) => { const h = hits[i]; if (!h) return; close(); go(h.href); };
  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      sel = Math.max(0, Math.min(hits.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1)));
      res.querySelectorAll('.sr-item').forEach((n, i) => n.classList.toggle('on', i === sel));
      res.querySelector('.sr-item.on')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
    e.stopPropagation();
  };
  document.addEventListener('keydown', key, true);
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  input.oninput = draw;
  draw();
  input.focus();
}

// ---------- ניתוב ----------
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function route() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  // בתוך פרק: "מצב קולנוע". רשימת הפרקים מתקפלת, והבמה מקבלת את כל הרוחב
  app.classList.toggle('theater', parts[0] === 'c' && !!parts[1]);
  if (parts[0] !== 'c') delete app.dataset.part;
  setMenu(false);
  if (parts[0] === 'c' && parts[1]) {
    const auto = !!tourState?.auto;
    const tour = !!tourState;
    tourState = null;
    return renderChapter(parts[1], Math.max(0, Number(parts[2] || 1) - 1), { autoplay: auto, tour });
  }
  if (parts[0] === 'faq') return renderFaq(new URLSearchParams(qs || '').get('q') || '');
  if (parts[0] === 'glossary') return renderGlossary();
  if (parts[0] === 'done') return renderDone();
  return renderHome();
}
window.addEventListener('hashchange', route);

// ---------- אירועים כלליים ----------
app.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]');
  if (g) go(g.dataset.go);
});
$('.brand').addEventListener('keydown', (e) => { if (e.key === 'Enter') go('#/'); });
function setMenu(v) {
  app.classList.toggle('menu-open', v);
  $('.menu').setAttribute('aria-expanded', String(v));
  player?.setMenuState(v);
  if (v) setTimeout(() => (app.querySelector('.toc a.on') || app.querySelector('.toc a'))?.focus(), 60);
}
$('.menu').onclick = () => setMenu(!app.classList.contains('menu-open'));
$('.scrim').onclick = () => setMenu(false);
$('.s-open').onclick = openSearch;
$('.tour-btn').onclick = startTour;
document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, textarea')) return;
  if (e.key === 'Escape' && app.classList.contains('menu-open')) { setMenu(false); if ($('.menu').offsetParent) $('.menu').focus(); else player?.focusMenu(); return; }
  if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) { e.preventDefault(); openSearch(); }
});

// ---------- הפעלה ----------
// ערכה כהה (dark או black) מקבלת את המעטפת הכהה
function applyTheme(t) { document.body.dataset.theme = t || 'light'; document.body.dataset.tone = /dark|black|night|hacker/.test(t || '') ? 'dark' : 'light'; }
function start() {
  applyTheme(ctx.theme);
  buildToc();
  if (!location.hash && BOARD_CHAPTER[ctx.boardId]) location.hash = `#/c/${BOARD_CHAPTER[ctx.boardId]}`;
  route();
}

// אין הקשר לחכות לו (כמו ב-monday): המדריך עולה מיד
start();

// אנימציה שבוטלה כי עברו לשלב אחר היא לא שגיאה
window.addEventListener('unhandledrejection', (e) => { if (e.reason instanceof Cancelled) e.preventDefault(); });

window.__guide = { motion, get player() { return player; } }; // לבדיקות בדפדפן בלבד
