// רכיבי Origami המצוירים: דף ישות עם טבלה, כרטיס רשומה עם לשוניות, וטבלה בתוך כרטיס.
// הכול מצויר בלבד, עם נתוני דוגמה בדויים. לא קורא ולא כותב שום דבר ב-Origami.
// העיצוב ב-src/kits/origami.css, ומצב בהיר ב-src/kits/origami-light.css (כשהערכה בהירה: ?theme=light, ואם אין, לפי המחשב).
// הממשק דומה ללוח של monday ב-src/stage.js (row, cell, set, add),
// כדי שפרקים ייכתבו באותה צורה בשתי הפלטפורמות.
import { el, esc, sleep, dur, icon, motion } from '../ui.js';

const PEN = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13l.6-2.6L10.8 3.2a1.3 1.3 0 0 1 1.9 0l.1.1a1.3 1.3 0 0 1 0 1.9L5.6 12.4z"/></svg>`;
// אייקון "ייצוא מהיר" של Origami: מופיע ליד המסנן של טבלה בכרטיס, כשמדליקים בטבלה "ייצוא מהיר" (allow_quick_export)
const QEXP = `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.2 2.6H4.6a2 2 0 0 0-2 2v6.8a2 2 0 0 0 2 2h6.8a2 2 0 0 0 2-2V3.2"/><path d="M9.3 4.7 6.2 8.5h2.6l-2 3 3.1-3.9H7.3z"/></svg>`;
const FUNNEL = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3h11L9.4 8.2v4.4L6.6 14V8.2z"/></svg>`;
const ARROW = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8H3.5M7.5 4L3.5 8l4 4"/></svg>`;
const KEYB = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1.8" y="4" width="12.4" height="8" rx="1.2"/><path d="M4 6.5h1M7 6.5h1M10 6.5h1M4.5 9.5h7"/></svg>`;
const PLUSBOX = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="2"/><path d="M8 5v6M5 8h6"/></svg>`;
const DOC = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M4 1.8h5.4L12.6 5v9.2H4z"/><path d="M9.2 1.8V5h3.4M6 8.4h4.2M6 10.8h4.2"/></svg>`;

// ---------- תוכן תא (משותף לדף ולטבלה בכרטיס) ----------
// type: status (labels: {ערך: צבע}), people, date, num, check, link, alert, phone, או טקסט רגיל
// phone מוצג משמאל לימין, כמו בלוח של monday. בלי זה, בדף מימין לשמאל, חלקי המספר יכולים להתהפך (הקידומת עוברת לסוף).
export function cellHTML(col, v) {
  if (v == null || v === '') return '';
  switch (col.type) {
    case 'status': return `<span class="og-chip" style="--c:${col.labels?.[v] || '#c4cde4'}">${esc(v)}</span>`;
    case 'people': return `<span class="og-people"><i>${esc(initials(v))}</i><span>${esc(v)}</span></span>`;
    case 'date': return `<span class="date">${esc(v)}</span>`;
    case 'num': return `<span class="num">${esc(v)}</span>`;
    case 'check': return v ? `<span class="og-tick">${icon.check(13)}</span>` : '';
    case 'link': return `<span class="og-link">${esc(v)}</span>`;
    case 'alert': return `<span class="og-alert">${icon.warn(12)}${esc(v)}</span>`;
    case 'phone': return `<span class="tx" dir="ltr">${esc(v)}</span>`;
    default: return `<span class="tx">${esc(v)}</span>`;
  }
}
const initials = (name) => String(name).trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');

// ---------- טבלה (בדף ובכרטיס) ----------
// העמודות תמיד נכנסות ברוחב: מצמצמים מעט את כולן, ומה שעדיין לא נכנס לא מוצג (כמו גלילה באוריגמי).
// reveal(עמודות) מציג עמודות שלא נכנסו, ובשלב הבא הטבלה חוזרת למצב הרגיל.
function makeTable({ host, columns, rows = [], lead, fixed }) {
  const colById = Object.fromEntries(columns.map((c) => [c.id, c]));
  const base = columns.map((c) => c.w || 110);
  const map = new Map();
  let hidden = new Set(), revealed = null;
  const head = el('div', 'og-row og-head', `${lead('head')}${columns.map((c, i) => `<div class="og-c${i === 0 ? ' first' : ''}" data-col="${c.id}">${c.type === 'people' || c.type === 'status' ? '' : ''}${esc(c.name)}</div>`).join('')}`);
  host.append(head);

  function rowEl(r) {
    const tr = el('div', 'og-row');
    tr.dataset.id = r.id;
    tr.innerHTML = `${lead('row')}${columns.map((c, i) => `<div class="og-c${i === 0 ? ' first' : ''}${hidden.has(c.id) ? ' col-off' : ''}" data-col="${c.id}">${cellHTML(c, r.cells[c.id])}</div>`).join('')}`;
    map.set(r.id, { el: tr, data: r });
    return tr;
  }
  rows.forEach((r) => host.append(rowEl(r)));

  const more = () => host.classList.toggle('more', host.scrollHeight > host.clientHeight + 2);
  function fit() {
    const avail = host.clientWidth - fixed - 20;
    if (avail <= 40) return;
    const total = base.reduce((a, b) => a + b, 0);
    const k = Math.max(0.84, Math.min(1, avail / total));
    const ws = base.map((w) => Math.floor(w * k));
    const must = (i) => i === 0 || (revealed && revealed.has(columns[i].id));
    let budget = avail - ws.reduce((a, w, i) => a + (must(i) ? w : 0), 0);
    hidden = new Set();
    ws.forEach((w, i) => { if (must(i)) return; if (w <= budget) budget -= w; else { hidden.add(columns[i].id); budget = -1; } });
    host.style.setProperty('--grid', ws.filter((w, i) => !hidden.has(columns[i].id)).map((w) => w + 'px').join(' '));
    host.querySelectorAll('.og-c[data-col]').forEach((c) => c.classList.toggle('col-off', hidden.has(c.dataset.col)));
    more();
  }
  host.style.setProperty('--grid', base.map((w) => w + 'px').join(' '));
  new ResizeObserver(fit).observe(host);
  new MutationObserver(() => requestAnimationFrame(more)).observe(host, { childList: true });

  async function flip(fn) {
    const before = new Map([...map.values()].map((r) => [r.el, r.el.getBoundingClientRect()]));
    fn();
    if (motion.instant) return;
    const ms = dur(480);
    for (const [node, b] of before) {
      const dy = b.top - node.getBoundingClientRect().top;
      if (dy) node.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.32,.72,0,1)' });
    }
    await sleep(ms);
  }

  return {
    fit,
    stepStart() { if (revealed) { revealed = null; fit(); } },
    row: (id) => map.get(id)?.el,
    cell: (id, col) => map.get(id)?.el.querySelector(`[data-col="${col}"]`),
    colHead: (col) => head.querySelector(`[data-col="${col}"]`),
    value: (id, col) => map.get(id)?.data.cells[col],
    pen: (id) => map.get(id)?.el.querySelector('.og-pen'),
    reveal(ids) { revealed = ids && ids.length ? new Set(ids) : null; fit(); if (!motion.instant) host.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: dur(320) }); },
    async set(id, col, v, { flash = true } = {}) {
      const r = map.get(id);
      if (!r) return;
      r.data.cells[col] = v;
      const c = r.el.querySelector(`[data-col="${col}"]`);
      if (!c || !colById[col]) return; // עמודה שלא מוצגת בטבלה הזו: שומרים את הערך, בלי לצייר
      c.innerHTML = cellHTML(colById[col], v);
      if (flash && !motion.instant) { c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); await sleep(dur(420)); }
    },
    async type(id, col, text, { cps = 16 } = {}) {
      const r = map.get(id);
      const c = r.el.querySelector(`[data-col="${col}"]`);
      const done = () => { r.data.cells[col] = text; c.innerHTML = cellHTML(colById[col], text); };
      if (motion.instant) { done(); return; }
      c.classList.add('editing');
      try { for (let i = 1; i <= text.length; i++) { c.textContent = text.slice(0, i); await sleep(1000 / cps); } } finally { c.classList.remove('editing'); done(); }
    },
    async add(r, { top = false } = {}) {
      const node = rowEl({ cells: {}, ...r });
      await flip(() => { if (top) head.after(node); else host.append(node); });
      if (!motion.instant) { node.classList.add('born'); await sleep(dur(480)); }
      return node;
    },
    async remove(id) {
      const r = map.get(id);
      if (!r) return;
      if (!motion.instant) { r.el.classList.add('leaving'); await sleep(dur(340)); }
      await flip(() => { r.el.remove(); map.delete(id); });
    },
  };
}

// ---------- דף ישות ----------
// cats: הקטגוריות בכותרת העליונה (cat היא הפעילה). pages: הדפים בפס הכחול (page הוא הפעיל).
export function ogPage({ cats = ['ראשי', 'CRM', 'קבוצת גל-אור'], cat = 'קבוצת גל-אור', pages = [], page, title, columns, rows = [], newLabel = 'רשומה חדשה', total }) {
  const root = el('div', 'og');
  const n = total ?? rows.length;
  root.innerHTML = `
    <div class="og-top"><span class="og-logo"></span>${cats.map((c) => `<span class="og-cat${c === cat ? ' on' : ''}">${esc(c)}</span>`).join('')}<span class="og-user"><span>מנהלת המשרד</span><i>מש</i></span></div>
    <div class="og-sub">${pages.map((p) => `<span class="${p === page ? 'on' : ''}${/מדריך/.test(p) ? ' guide' : ''}" data-page="${esc(p)}">${/מדריך/.test(p) ? icon.book(11) : ''}${esc(p)}</span>`).join('')}</div>
    <div class="og-main"><div class="og-panel">
      <div class="og-titlebar"><b>${esc(title || page)}</b><span class="og-icons">${DOC}${PLUSBOX}</span></div>
      <div class="og-toolbar"><span class="og-pager">${n ? `1 - ${n}` : '0'} <span style="color:#8d9395">מתוך ${n}</span><i>›</i><i>‹</i></span><span class="og-tools"><span class="og-filter">${FUNNEL}</span><span class="og-new">+ ${esc(newLabel)}</span></span></div>
      <div class="og-table"></div>
    </div></div>`;
  const host = root.querySelector('.og-table');
  const t = makeTable({ host, columns, rows, fixed: 44, lead: (k) => k === 'head' ? `<span class="og-box"></span><span class="og-pen" style="color:#c9c9c9">${KEYB}</span>` : `<span class="og-box"></span><span class="og-pen">${PEN}</span>` });
  root.__onPut = t.fit;
  root.__stepStart = t.stepStart;
  return { root, body: host, ...t, newBtn: () => root.querySelector('.og-new'), filterBtn: () => root.querySelector('.og-filter'), page: (p) => root.querySelector(`.og-sub [data-page="${p}"]`), title: () => root.querySelector('.og-titlebar b') };
}

// ---------- כרטיס רשומה ----------
// tabs: [{id, title, groups}]. סוגי קבוצות:
//   {id, title, fields: [{id, label, value, type, w, req, labels, dir}]}  שדות. w = רוחב מתוך 12. type: text, status, link, lock, date, people, auto, long, phone
//                                                                       dir: 'ltr' לערך שנקרא משמאל לימין (נתיב בשרת, קוד). phone מקבל ltr לבד
//   {id, title, table: {columns, rows, newLabel, quickExport}}           טבלה של רשומות מקושרות. quickExport: true מוסיף את אייקון "ייצוא מהיר" ליד המסנן
//   {id, title, subtasks: [{id, title, who, date, done}]}                 קבוצה חוזרת (תתי משימות)
// לכל קבוצה אפשר לתת w: הרוחב שלה מתוך הלשונית, כמו במערכת (למשל '50%' או '64%'). קבוצות צרות עומדות זו לצד זו.
// top: קבוצות שמעל פס הלשוניות (למשל פרטים ראשיים וסיכום כספי), באותו מבנה של קבוצה.
export function ogCard({ entity, mode = 'ערוך', pager = '', tabs, active, top = [] }) {
  const root = el('div', 'ogc');
  root.innerHTML = `
    <div class="ogc-bar"><b>${esc(entity)} / ${esc(mode)}</b><span class="ogc-icons">${icon.chat(14)}${PLUSBOX}${icon.copy(14)}${icon.close(14)}</span></div>
    <div class="ogc-sub">${pager ? `<span class="og-pager"><i>›</i>${esc(pager)}<i>‹</i></span>` : ''}<span class="ogc-save" style="${pager ? '' : 'margin-inline-start:auto'}">שמור</span></div>
    <div class="ogc-body"><div class="ogc-tabs"></div><div class="ogc-panes"></div></div>`;
  const tabsEl = root.querySelector('.ogc-tabs');
  const panes = root.querySelector('.ogc-panes');
  const tabMap = new Map(), paneMap = new Map(), groups = new Map(), fields = new Map(), tables = new Map(), subs = new Map();
  const fitters = [];

  function fieldHTML(f) {
    const t = f.type || 'text';
    const dir = f.dir || (t === 'phone' ? 'ltr' : '');
    let inner = `<span class="v"${dir ? ` dir="${esc(dir)}"` : ''}>${esc(f.value ?? '')}</span>`;
    if (t === 'status' && f.value) inner = `<span class="og-chip" style="--c:${f.labels?.[f.value] || '#c4cde4'}">${esc(f.value)}</span>`;
    if (t === 'people' && f.value) inner = cellHTML({ type: 'people' }, f.value);
    if (t === 'link') inner += `<span class="og-go">${ARROW}</span>`;
    if (t === 'lock') inner += `<span class="og-lk">${icon.lock(13)}</span>`;
    if (t === 'date') inner += `<span class="og-lk">${icon.calendar(13)}</span>`;
    return inner;
  }

  function makeGroup(g) {
    const box = el('div', 'ogc-group');
    box.dataset.group = g.id;
    const qexp = g.table && g.table.quickExport ? `<span class="og-qexp" role="img" aria-label="ייצוא מהיר">${QEXP}</span>` : '';
    const tools = g.table ? `<span class="og-tools" style="margin-inline-start:auto">${qexp}<span class="og-filter" style="width:24px;height:24px">${FUNNEL}</span><span class="og-new">+ ${esc(g.table.newLabel || 'חדש')}</span></span>` : `<span class="ogc-caret">▾</span>`;
    box.innerHTML = `<div class="ogc-ghead"><b>${esc(g.title)}</b>${tools}</div>`;
    if (g.fields) {
      const grid = el('div', 'ogc-fields');
      g.fields.forEach((f) => {
        const fe = el('div', `og-field ${f.type || 'text'}`, `<span>${esc(f.label)}${f.req ? '<em>*</em>' : ''}</span><div>${fieldHTML(f)}</div>`);
        fe.style.gridColumn = `span ${f.w || 4}`;
        fe.dataset.field = f.id;
        grid.append(fe);
        fields.set(f.id, { el: fe, def: f });
      });
      box.append(grid);
    }
    if (g.table) {
      const host = el('div', 'ogm');
      box.append(host);
      const t = makeTable({ host, columns: g.table.columns, rows: g.table.rows || [], fixed: 22, lead: (k) => k === 'head' ? `<span class="og-pen" style="color:#c9c9c9">${KEYB}</span>` : `<span class="og-pen">${PEN}</span>` });
      tables.set(g.id, { ...t, newBtn: () => box.querySelector('.og-new'), filterBtn: () => box.querySelector('.og-filter'), exportBtn: () => box.querySelector('.og-qexp'), root: box });
      fitters.push(t);
    }
    if (g.subtasks) {
      const list = el('div', 'og-sub-rows');
      const rowOf = (s) => {
        const r = el('div', `og-sub-row${s.done ? ' done' : ''}`, `<span class="og-box"></span><b>${esc(s.title)}</b><span>${s.who ? cellHTML({ type: 'people' }, s.who) : ''}</span><span class="date">${esc(s.date || '')}</span>`);
        r.dataset.id = s.id;
        return r;
      };
      g.subtasks.forEach((s) => list.append(rowOf(s)));
      box.append(list);
      subs.set(g.id, {
        row: (id) => list.querySelector(`[data-id="${id}"]`),
        async toggle(id, done = true) {
          const r = list.querySelector(`[data-id="${id}"]`);
          if (!r) return;
          r.classList.toggle('done', done);
          if (!motion.instant) { r.animate([{ transform: 'scale(.98)' }, { transform: 'none' }], { duration: dur(300) }); await sleep(dur(320)); }
        },
        async add(s) {
          const r = rowOf(s);
          list.append(r);
          if (!motion.instant) { r.classList.add('born'); r.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: dur(420) }); await sleep(dur(420)); }
          return r;
        },
      });
    }
    if (g.w) box.style.setProperty('--w', g.w);
    groups.set(g.id, box);
    return box;
  }

  let topEl = null;
  if (top.length) {
    topEl = el('div', 'ogc-top');
    top.forEach((g) => topEl.append(makeGroup(g)));
    root.querySelector('.ogc-body').insertBefore(topEl, tabsEl);
  }
  tabs.forEach((tb, ti) => {
    const tab = el('span', `ogc-tab${(active ?? tabs[0].id) === tb.id ? ' on' : ''}`, esc(tb.title));
    tab.dataset.tab = tb.id;
    tabsEl.append(tab);
    tabMap.set(tb.id, tab);
    const pane = el('div', `ogc-pane${(active ?? tabs[0].id) === tb.id ? ' on' : ''}`);
    paneMap.set(tb.id, pane);
    panes.append(pane);
    (tb.groups || []).forEach((g) => pane.append(makeGroup(g)));
  });

  root.__onPut = () => fitters.forEach((t) => t.fit());
  root.__stepStart = () => fitters.forEach((t) => t.stepStart());

  const api = {
    root,
    tab: (id) => tabMap.get(id),
    pane: (id) => paneMap.get(id),
    group: (id) => groups.get(id),
    field: (id) => fields.get(id)?.el,
    fieldBox: (id) => fields.get(id)?.el.querySelector(':scope > div'),
    table: (id) => tables.get(id),
    sub: (id) => subs.get(id),
    save: () => root.querySelector('.ogc-save'),
    // גלילה של כל הכרטיס, כמו באוריגמי: הקבוצות שמעל הלשוניות (top) עולות ונעלמות, ופס הלשוניות מגיע לראש הכרטיס.
    // away=false מחזיר את הכרטיס לראש.
    async scrollTop(away = true) {
      if (!topEl) return;
      const m = away ? `${-(topEl.offsetHeight + 2)}px` : '';
      if (topEl.style.marginTop === m) return;
      topEl.style.transition = motion.instant ? 'none' : `margin-top ${dur(450)}ms cubic-bezier(.32,.72,0,1)`;
      topEl.style.marginTop = m;
      requestAnimationFrame(() => fitters.forEach((t) => t.fit()));
      if (!motion.instant) await sleep(dur(450));
    },
    // גלילה בתוך לשונית עד רכיב (קבוצה, טבלה או שורה), כמו גלילה באוריגמי: הרכיב עולה לראש הלשונית.
    // כשהרכיב קרוב לסוף הלשונית, מוסיפים מתחת שטח ריק (כמו בתחתית כרטיס באוריגמי), כדי שאפשר יהיה לגלול עד אליו
    // ושום שורה לא תיחתך באמצע. המרחקים נמדדים בלי קנה המידה של הבמה.
    async scrollTo(node, { pad = 6 } = {}) {
      const pane = node?.closest('.ogc-pane');
      if (!pane) return;
      const pr = pane.getBoundingClientRect();
      const k = pr.height / pane.offsetHeight || 1;
      const y = Math.max(0, pane.scrollTop + (node.getBoundingClientRect().top - pr.top) / k - pad);
      const max = pane.scrollHeight - pane.clientHeight;
      if (y > max) {
        let sp = pane.querySelector(':scope > .ogc-spacer');
        if (!sp) { sp = el('div', 'ogc-spacer'); pane.append(sp); }
        sp.style.height = `${(parseFloat(sp.style.height) || 0) + Math.ceil(y - max)}px`;
      }
      pane.scrollTo({ top: y, behavior: motion.instant ? 'auto' : 'smooth' });
      await sleep(450);
    },
    async selectTab(id) {
      tabMap.forEach((t, k) => t.classList.toggle('on', k === id));
      paneMap.forEach((p, k) => p.classList.toggle('on', k === id));
      requestAnimationFrame(() => fitters.forEach((t) => t.fit()));
      if (!motion.instant) { paneMap.get(id)?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur(260) }); await sleep(dur(260)); }
    },
    async setField(id, v, { flash = true } = {}) {
      const f = fields.get(id);
      if (!f) return;
      f.def.value = v;
      f.el.querySelector(':scope > div').innerHTML = fieldHTML(f.def);
      if (flash && !motion.instant) { const b = f.el.querySelector(':scope > div'); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); await sleep(dur(420)); }
    },
    async typeField(id, text, { cps = 16 } = {}) {
      const f = fields.get(id);
      if (!f) return;
      if (motion.instant) { await api.setField(id, text, { flash: false }); return; }
      const v = f.el.querySelector('.v');
      for (let i = 1; i <= text.length; i++) { v.textContent = text.slice(0, i); await sleep(1000 / cps); }
      f.def.value = text;
    },
  };
  return api;
}
