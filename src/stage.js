// "הבמה": המסכים המצוירים של המדריך. כל רכיב כאן מצויר בלבד, עם נתוני דוגמה,
// ולא קורא או כותב שום דבר ב-monday.
import { el, esc, sleep, dur, icon, motion } from './ui.js';
import { PHONE } from './config.js';

export const W = 1040; // רוחב הקנבס הלוגי שבו מציירים. המסגור מגדיל או מקטין אותו לפי התוכן והמסך
export const H = 640;

// ---------- הבמה ----------
export function createStage(host) {
  const frame = el('div', 'stage-frame');
  const canvas = el('div', 'stage-canvas');
  const layer = el('div', 'stage-layer');
  const cursor = el('div', 'cursor', `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 3l14 8.2-6.2 1.4L9.6 19z" fill="#323338" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><span class="cursor-ring"></span>`);
  const pulseRing = el('div', 'invite');
  pulseRing.innerHTML = '<span></span>';
  // "העולם": כל מה שעל הבמה, כולל הסמן, בקואורדינטות הלוגיות. המסגור מזיז ומגדיל אותו כיחידה אחת
  const world = el('div', 'stage-world');
  world.style.width = W + 'px';
  world.style.height = H + 'px';
  world.append(layer, pulseRing, cursor);
  const hud = el('div', 'stage-hud'); // הודעות קופצות: מחוץ למסגור, תמיד באותו גודל
  canvas.append(world, hud);
  frame.append(canvas);
  host.append(frame);

  // ---------- מסגור ----------
  // הבמה מתאימה את עצמה לתוכן שעליה: מגדילה עד שהתוכן ממלא את המסגרת, ולעולם לא חותכת.
  // אין זום שנכנס לתוך המסך: כל מה שעל הבמה נראה תמיד במלואו.
  const MAX = 1.25, PAD = 14, EDGE = 10;
  let view = { s: 0, x: 0, y: 0 }, listeners = new Set(), pending = 0;
  function contentBox() {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const n of layer.children) {
      if (!n.offsetWidth || !n.offsetHeight || n.dataset.frame === 'skip') continue;
      // רכיב בלי חיתוך (למשל הטלפון עם השם מתחתיו) נמדד עם מה שבולט ממנו
      const open = getComputedStyle(n).overflow === 'visible';
      const w = open ? Math.max(n.offsetWidth, n.scrollWidth) : n.offsetWidth;
      const h = open ? Math.max(n.offsetHeight, n.scrollHeight) : n.offsetHeight;
      x1 = Math.min(x1, n.offsetLeft); y1 = Math.min(y1, n.offsetTop);
      x2 = Math.max(x2, n.offsetLeft + w); y2 = Math.max(y2, n.offsetTop + h);
    }
    if (x1 === Infinity) return { x: 0, y: 0, w: W, h: H };
    x1 = Math.max(-40, x1 - PAD); y1 = Math.max(-40, y1 - PAD); x2 = Math.min(W + 40, x2 + PAD); y2 = Math.min(H + 40, y2 + PAD);
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  function fit({ instant = false } = {}) {
    const fw = canvas.clientWidth, fh = canvas.clientHeight;
    if (!fw || !fh) return;
    const b = contentBox();
    const s = Math.min((fw - EDGE * 2) / b.w, (fh - EDGE * 2) / b.h, MAX);
    const x = Math.round(fw / 2 - (b.x + b.w / 2) * s), y = Math.round(fh / 2 - (b.y + b.h / 2) * s);
    if (!instant && view.s && Math.abs(s - view.s) / view.s < 0.012 && Math.abs(x - view.x) < 3 && Math.abs(y - view.y) < 3) return;
    world.style.transitionDuration = (instant || motion.instant || !view.s ? 0 : dur(650)) + 'ms';
    world.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    const changed = Math.abs(s - view.s) > 0.001;
    view = { s, x, y };
    if (changed) listeners.forEach((f) => f(s));
  }
  const schedule = () => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; fit(); }); };
  // כשרכיב נוסף, יורד או משנה גודל, המסגור מתעדכן בתנועה רכה
  const sizes = new ResizeObserver(schedule);
  new MutationObserver((list) => {
    list.forEach((m) => { m.addedNodes.forEach((n) => n.nodeType === 1 && sizes.observe(n)); m.removedNodes.forEach((n) => n.nodeType === 1 && sizes.unobserve(n)); });
    schedule();
  }).observe(layer, { childList: true });
  new ResizeObserver(() => fit({ instant: true })).observe(frame);
  requestAnimationFrame(() => fit({ instant: true }));

  // מיקום של אלמנט בתוך העולם, בקואורדינטות הלוגיות. עובד גם באמצע תנועה של המסגור
  const pos = (node) => {
    const c = world.getBoundingClientRect();
    const k = c.width / W || 1;
    const r = node.getBoundingClientRect();
    return { x: (r.left - c.left) / k, y: (r.top - c.top) / k, w: r.width / k, h: r.height / k };
  };

  let cx = W * 0.62, cy = H * 0.7;
  const stage = {
    canvas, layer, pos,
    world, hud,
    get scale() { return view.s; },
    onScale(f) { listeners.add(f); return () => listeners.delete(f); },
    refit() { fit({ instant: true }); },
    clear() {
      layer.innerHTML = '';
      hud.innerHTML = '';
      cursor.classList.remove('on', 'down');
      pulseRing.classList.remove('on');
      stage.unfocus();
    },
    // סמן העכבר
    async point(node, { dx = 0.5, dy = 0.5, ms = 700 } = {}) {
      if (!node) return;
      if (motion.instant) { cursor.classList.remove('on'); return; }
      if (!node.getClientRects().length) console.warn('הסמן מצביע על רכיב שלא מוצג', node.className);
      const p = pos(node);
      const x = p.x + p.w * dx, y = p.y + p.h * dy;
      cursor.classList.add('on');
      cursor.style.transitionDuration = dur(ms) + 'ms';
      cursor.style.transform = `translate(${x}px, ${y}px)`;
      cx = x; cy = y;
      await sleep(ms + 60);
    },
    async click(node, opts) {
      await stage.point(node, opts);
      if (motion.instant) return;
      cursor.classList.add('down');
      await sleep(180);
      cursor.classList.remove('down');
      await sleep(120);
    },
    hideCursor() { cursor.classList.remove('on'); },
    // הזמנה ללחוץ (במצב ידני): טבעת פועמת סביב האלמנט
    invite(node) {
      if (!node) return;
      const p = pos(node);
      Object.assign(pulseRing.style, { left: p.x - 6 + 'px', top: p.y - 6 + 'px', width: p.w + 12 + 'px', height: p.h + 12 + 'px' });
      pulseRing.classList.add('on');
    },
    uninvite() { pulseRing.classList.remove('on'); },
    // הדגשה עדינה של אלמנט אחרי שהשלב רץ
    focus(nodes) {
      stage.unfocus();
      const list = [].concat(nodes || []).filter(Boolean);
      list.forEach((n) => n.classList.add('spot'));
    },
    unfocus() { layer.querySelectorAll('.spot').forEach((n) => n.classList.remove('spot')); },
    // פריסות
    put(node, { x, y, w, h, z } = {}) {
      Object.assign(node.style, { position: 'absolute', left: x + 'px', top: y + 'px' });
      if (w != null) node.style.width = w + 'px';
      if (h != null) node.style.height = h + 'px';
      if (z != null) node.style.zIndex = z;
      layer.append(node);
      node.__onPut?.();
      return node;
    },
    // הודעה קופצת בתחתית הבמה
    async toast(text, { tone = 'info', ms = 2600, wait = false } = {}) {
      const t = el('div', `toast ${tone}`, `${tone === 'warn' ? icon.warn(14) : icon.spark(14)}<span>${text}</span>`);
      t.setAttribute('role', 'status');
      hud.append(t);
      requestAnimationFrame(() => t.classList.add('in'));
      const gone = async () => { await sleep(ms); t.classList.remove('in'); await sleep(300); t.remove(); };
      if (motion.instant) { t.remove(); return; }
      if (wait) await gone().catch(() => t.remove()); else gone().catch(() => t.remove());
    },
  };
  return stage;
}

// ---------- חלון monday מצויר ----------
// לוח עם קבוצות, עמודות ושורות. columns: [{id, name, type, w, labels}], groups: [{id, title, color, rows}]
// compact: קטע מלוח (כותרת וכפתור בשורה אחת, בלי לשוניות), והגובה נקבע לפי התוכן
export function board({ title, sub, views = ['טבלה ראשית'], active = 0, columns, groups, people = [], allHeads = false, compact = false }) {
  const root = el('div', `mb${allHeads ? '' : ' one-head'}${compact ? ' compact' : ''}`);
  const tools = `<div class="mb-tools"><span class="mb-new">פריט חדש</span><span class="mb-search">${icon.search(12)} חיפוש</span><span class="mb-avatars">${people.map((p) => `<i>${esc(p)}</i>`).join('')}</span></div>`;
  const head = el('div', 'mb-head', `
    <div class="mb-title">${icon.board(16)}<b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}${compact ? tools : ''}</div>
    ${compact ? '' : `<div class="mb-tabs">${views.map((v, i) => `<span class="mb-tab${i === active ? ' on' : ''}${/מדריך/.test(v) ? ' guide' : ''}" data-view="${i}">${/מדריך/.test(v) ? icon.book(12) : ''}${esc(v)}</span>`).join('')}</div>${tools}`}`);
  const body = el('div', 'mb-body');
  root.append(head, body);

  const colById = Object.fromEntries(columns.map((c) => [c.id, c]));
  // העמודות תמיד נכנסות ברוחב הלוח: מצמצמים מעט את כולן, ואם עדיין אין מקום, העמודות האחרונות לא מוצגות.
  // כך אף עמודה לא נחתכת באמצע, כמו שקורה כשלוח צר מדי
  // reveal(עמודות): כמו גלילה ימינה ב-monday. העמודה הראשונה והעמודות המבוקשות נשארות, ואחרות מפנות להן מקום
  const base = columns.map((c) => c.w || 120);
  let hidden = new Set(), revealed = null;
  function fitCols() {
    const avail = body.clientWidth - 28;
    if (avail <= 40) return;
    const total = base.reduce((a, b) => a + b, 0);
    const k = Math.max(0.84, Math.min(1, avail / total));
    const ws = base.map((w) => Math.floor(w * k));
    const must = (i) => i === 0 || (revealed && revealed.has(columns[i].id));
    let budget = avail - ws.reduce((a, w, i) => a + (must(i) ? w : 0), 0);
    hidden = new Set();
    ws.forEach((w, i) => { if (must(i)) return; if (w <= budget) budget -= w; else { hidden.add(columns[i].id); budget = -1; } });
    root.style.setProperty('--grid', ws.filter((w, i) => !hidden.has(columns[i].id)).map((w) => w + 'px').join(' '));
    root.querySelectorAll('.mb-cell[data-col]').forEach((c) => c.classList.toggle('col-off', hidden.has(c.dataset.col)));
    more();
  }
  // כשיש עוד שורות מתחת לתחתית הלוח, הקצה התחתון נמוג בעדינות, כמו רשימה שאפשר לגלול
  const more = () => body.classList.toggle('more', body.scrollHeight > body.clientHeight + 2);
  root.style.setProperty('--grid', base.map((w) => w + 'px').join(' '));
  root.__onPut = fitCols;
  root.__stepStart = () => { if (revealed) { revealed = null; fitCols(); } };
  new ResizeObserver(fitCols).observe(root);
  new MutationObserver(() => requestAnimationFrame(more)).observe(body, { childList: true, subtree: true });
  const rows = new Map();
  const groupEls = new Map();

  function cellHTML(col, v) {
    if (v == null || v === '') return '';
    switch (col.type) {
      case 'status': {
        const color = col.labels?.[v] || '#c4c4c4';
        return `<span class="chip" style="--c:${color}">${esc(v)}</span>`;
      }
      case 'people': return `<span class="avatar">${esc(String(v).slice(0, 1))}</span><span class="muted">${esc(v)}</span>`;
      case 'date': return `<span class="date">${esc(v)}</span>`;
      case 'phone': return `<span class="ph-num" dir="ltr">${esc(v)}</span>`;
      case 'link': return [].concat(v).map((x) => `<span class="linkchip">${esc(x)}</span>`).join('');
      case 'tag': return `<span class="tagchip">${esc(v)}</span>`;
      case 'num': return `<span class="num">${esc(v)}</span>`;
      case 'check': return v ? `<span class="tick">${icon.check(12)}</span>` : '';
      case 'alert': return `<span class="alert">${icon.warn(12)}${esc(v)}</span>`;
      case 'long': return `<span class="long">${esc(v)}</span>`;
      default: return `<span class="tx">${esc(v)}</span>`;
    }
  }

  function rowEl(g, r) {
    const tr = el('div', 'mb-row');
    tr.style.setProperty('--g', g.color);
    tr.dataset.id = r.id;
    tr.innerHTML = columns.map((c, i) => `<div class="mb-cell t-${c.type || 'text'}${i === 0 ? ' first' : ''}${hidden.has(c.id) ? ' col-off' : ''}" data-col="${c.id}">${i === 0 ? `<span class="mb-name">${cellHTML(c, r.cells[c.id])}</span><span class="mb-upd" title="עדכונים">${icon.chat(13)}<em>${r.updates ? r.updates.length : ''}</em></span>` : cellHTML(c, r.cells[c.id])}</div>`).join('');
    rows.set(r.id, { el: tr, data: r, group: g.id });
    return tr;
  }

  function groupEl(g) {
    const wrap = el('div', 'mb-group');
    wrap.style.setProperty('--g', g.color);
    wrap.dataset.id = g.id;
    const gh = el('div', 'mb-ghead', `<span class="mb-gcaret">▾</span><b>${esc(g.title)}</b><span class="mb-gcount">${g.rows.length || ''}</span>`);
    const hdr = el('div', 'mb-row mb-cols');
    hdr.innerHTML = columns.map((c) => `<div class="mb-cell${hidden.has(c.id) ? ' col-off' : ''}" data-col="${c.id}">${esc(c.name)}</div>`).join('');
    const list = el('div', 'mb-list');
    g.rows.forEach((r) => list.append(rowEl(g, r)));
    wrap.append(gh, hdr, list);
    groupEls.set(g.id, { el: wrap, list, head: gh, data: g });
    return wrap;
  }
  groups.forEach((g) => body.append(groupEl(g)));

  const count = (gid) => {
    const g = groupEls.get(gid);
    if (!g) return;
    const n = g.list.children.length;
    g.head.querySelector('.mb-gcount').textContent = n || '';
    g.el.classList.toggle('empty', !n);
  };
  groups.forEach((g) => count(g.id));

  // FLIP: מזיזים שורה בין קבוצות עם תנועה רכה
  async function flip(fn) {
    const before = new Map([...rows.values()].map((r) => [r.el, r.el.getBoundingClientRect()]));
    fn();
    if (motion.instant) return;
    const ms = dur(520);
    for (const [node, b] of before) {
      const a = node.getBoundingClientRect();
      const dy = b.top - a.top;
      if (!dy) continue;
      node.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.32,.72,0,1)' });
    }
    await sleep(ms);
  }

  const api = {
    root, head, body,
    row: (id) => rows.get(id)?.el,
    cell: (id, col) => rows.get(id)?.el.querySelector(`[data-col="${col}"]`),
    colHead: (col) => body.querySelector(`.mb-cols [data-col="${col}"]`),
    group: (gid) => groupEls.get(gid)?.el,
    groupHead: (gid) => groupEls.get(gid)?.head,
    tab: (i) => head.querySelector(`[data-view="${i}"]`),
    newBtn: () => head.querySelector('.mb-new'),
    reveal(ids) { revealed = ids && ids.length ? new Set(ids) : null; fitCols(); if (!motion.instant) body.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: dur(320), easing: 'ease-out' }); },
    updBtn: (id) => rows.get(id)?.el.querySelector('.mb-upd'),
    value: (id, col) => rows.get(id)?.data.cells[col],
    async set(id, col, v, { flash = true } = {}) {
      const r = rows.get(id);
      if (!r) return;
      r.data.cells[col] = v;
      const c = r.el.querySelector(`[data-col="${col}"]`);
      const html = cellHTML(colById[col], v);
      if (c.classList.contains('first')) c.querySelector('.mb-name').innerHTML = html; else c.innerHTML = html;
      if (flash && !motion.instant) {
        c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
        await sleep(dur(420));
      }
    },
    async type(id, col, text, { cps = 16, keep = false } = {}) {
      const r = rows.get(id);
      const c = r.el.querySelector(`[data-col="${col}"]`);
      const target = c.classList.contains('first') ? c.querySelector('.mb-name') : c;
      // בסוף ההקלדה התא חוזר לעיצוב הרגיל שלו (למשל טקסט ארוך בשתי שורות)
      const done = () => { r.data.cells[col] = text; target.innerHTML = cellHTML(colById[col], text); };
      if (motion.instant) { done(); return; }
      c.classList.add('editing');
      const from = keep ? String(r.data.cells[col] || '').length : 0;
      try {
        for (let i = from + 1; i <= text.length; i++) { target.textContent = text.slice(0, i); await sleep(1000 / cps); }
      } finally { c.classList.remove('editing'); done(); }
    },
    async move(id, gid) {
      const r = rows.get(id), g = groupEls.get(gid);
      if (!r || !g || r.group === gid) return;
      const from = r.group;
      await flip(() => {
        g.list.prepend(r.el);
        r.el.style.setProperty('--g', g.data.color);
        r.group = gid;
        count(from); count(gid);
      });
      if (!motion.instant) { r.el.classList.remove('arrive'); void r.el.offsetWidth; r.el.classList.add('arrive'); }
    },
    async add(gid, r, { top = true } = {}) {
      const g = groupEls.get(gid);
      const node = rowEl(g.data, { cells: {}, ...r });
      await flip(() => { top ? g.list.prepend(node) : g.list.append(node); count(gid); });
      if (!motion.instant) { node.classList.add('born'); await sleep(dur(500)); }
      return node;
    },
    async remove(id) {
      const r = rows.get(id);
      if (!r) return;
      if (!motion.instant) { r.el.classList.add('leaving'); await sleep(dur(360)); }
      await flip(() => { r.el.remove(); rows.delete(id); count(r.group); });
    },
    addUpdateCount(id) {
      const r = rows.get(id);
      if (!r) return;
      r.data.updates = (r.data.updates || []).concat(1);
      const em = r.el.querySelector('.mb-upd em');
      em.textContent = r.data.updates.length;
      r.el.querySelector('.mb-upd').classList.add('has');
    },
    selectTab(i) {
      head.querySelectorAll('.mb-tab').forEach((t) => t.classList.toggle('on', Number(t.dataset.view) === i));
    },
  };
  return api;
}

// ---------- כרטיס פריט (העדכונים בצד) ----------
export function itemCard({ title, subtitle, fields = [] }) {
  const root = el('div', 'card-panel');
  root.innerHTML = `
    <div class="cp-head"><b>${esc(title)}</b>${subtitle ? `<span>${esc(subtitle)}</span>` : ''}</div>
    <div class="cp-tabs"><span class="on">עדכונים</span><span>קבצים</span><span>יומן פעילות</span></div>
    <div class="cp-fields">${fields.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="cp-feed"></div>`;
  const feed = root.querySelector('.cp-feed');
  const api2 = {
    root,
    async update({ who = 'המערכת', time = '', text, tone = '' }) {
      const u = el('div', `upd ${tone}`, `<div class="upd-who"><i>${who === 'המערכת' ? icon.spark(12) : esc(who.slice(0, 1))}</i><b>${esc(who)}</b><span>${esc(time)}</span></div><div class="upd-text">${text}</div>`);
      feed.prepend(u);
      if (!motion.instant) { u.classList.add('born'); await sleep(dur(420)); }
      return u;
    },
    field(k) { return [...root.querySelectorAll('.cp-fields > div')].find((d) => d.firstChild.textContent === k); },
    async setField(k, v) {
      const f = api2.field(k);
      if (!f) return;
      f.querySelector('b').textContent = v;
      if (!motion.instant) { f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); await sleep(dur(400)); }
    },
  };
  return api2;
}

// ---------- טלפון עם צ'אט ----------
// ברירת המחדל של השולח ושל בעל הטלפון ב-src/config.js (PHONE)
export function phone({ name = PHONE.name, owner = PHONE.owner } = {}) {
  const root = el('div', 'device');
  root.innerHTML = `
    <div class="ph-notch"></div>
    <div class="ph-top"><span class="ph-back">‹</span><i>${(icon[PHONE.icon] || icon.user)(14)}</i><div><b>${esc(name)}</b><span>עסקי</span></div></div>
    <div class="ph-chat"><div class="ph-day">היום</div></div>
    <div class="ph-input"><span>הודעה</span></div>
    <div class="ph-owner">${esc(owner)}</div>`;
  const chat = root.querySelector('.ph-chat');
  const api = {
    root,
    async typing(ms = 900) {
      if (motion.instant) return;
      const t = el('div', 'bubble in typing', '<i></i><i></i><i></i>');
      chat.append(t);
      chat.scrollTop = chat.scrollHeight;
      await sleep(ms).finally(() => t.remove());
    },
    async receive(text, { time = '', from = 'in' } = {}) {
      await api.typing(700);
      const b = el('div', `bubble ${from}`, `<span>${text}</span><em>${esc(time)}</em>`);
      chat.append(b);
      chat.scrollTop = chat.scrollHeight;
      if (!motion.instant) { b.classList.add('born'); await sleep(dur(380)); }
      return b;
    },
    async send(text, { time = '' } = {}) {
      return api.receive(text, { time, from: 'out' });
    },
    day(label) { chat.append(el('div', 'ph-day', esc(label))); },
    last: () => chat.lastElementChild,
  };
  return api;
}

// ---------- זרימת אוטומציה ("המערכת עושה לבד") ----------
// nodes: [{id, icon, title, sub}]. הזרימה מצוירת מימין לשמאל, עם קווים שמוארים כשהיא רצה.
export function flow({ title, nodes, compact = false, vertical = false }) {
  const root = el('div', `flow${compact ? ' compact' : ''}${vertical ? ' vertical' : ''}`);
  root.innerHTML = `${title ? `<div class="flow-title">${icon.spark(13)}<span>${esc(title)}</span></div>` : ''}<div class="flow-track"></div>`;
  const track = root.querySelector('.flow-track');
  const map = new Map();
  nodes.forEach((n, i) => {
    if (i) track.append(el('div', 'flow-edge', '<span></span>'));
    const node = el('div', 'flow-node', `<i>${(icon[n.icon] || icon.spark)(16)}</i><div><b>${esc(n.title)}</b>${n.sub ? `<span>${esc(n.sub)}</span>` : ''}</div><em class="flow-state"></em>`);
    node.dataset.id = n.id;
    track.append(node);
    map.set(n.id, node);
  });
  const api = {
    root,
    node: (id) => map.get(id),
    label(id, title, sub) {
      const n = map.get(id);
      if (!n) return;
      if (title != null) n.querySelector('b').textContent = title;
      if (sub != null) { const sp = n.querySelector('span'); if (sp) sp.textContent = sub; }
    },
    reset() { map.forEach((n) => n.classList.remove('active', 'done', 'skip', 'hold')); track.querySelectorAll('.flow-edge').forEach((e) => e.classList.remove('lit')); },
    async step(id, state = 'done', label = '') {
      const n = map.get(id);
      if (!n) return;
      const prev = n.previousElementSibling;
      if (prev?.classList.contains('flow-edge')) { prev.classList.add('lit'); await sleep(dur(380)); }
      n.classList.add('active');
      await sleep(dur(420));
      n.classList.remove('active');
      n.classList.add(state);
      n.querySelector('.flow-state').textContent = label;
      await sleep(dur(160));
    },
    async run(ids, states = {}) {
      for (const id of ids) await api.step(id, states[id]?.[0] || 'done', states[id]?.[1] || '');
    },
  };
  return api;
}

// ---------- פעמון ההתראות ----------
export function bell() {
  const root = el('div', 'bell');
  root.innerHTML = `<button type="button" class="bell-btn" tabindex="-1">${icon.bell(16)}<em></em></button><div class="bell-panel"><div class="bell-head">התראות</div><div class="bell-list"></div></div>`;
  const list = root.querySelector('.bell-list');
  const badge = root.querySelector('em');
  let n = 0;
  return {
    root,
    btn: root.querySelector('.bell-btn'),
    async push(title, text, time = 'עכשיו') {
      n++;
      badge.textContent = n;
      root.classList.add('has');
      const it = el('div', 'bell-item', `<i>${icon.spark(12)}</i><div><b>${esc(title)}</b><span>${text}</span><em>${esc(time)}</em></div>`);
      list.prepend(it);
      if (!motion.instant) { root.classList.remove('ring'); void root.offsetWidth; root.classList.add('ring'); await sleep(dur(600)); }
    },
    open(v = true) { root.classList.toggle('open', v); if (v) { n = 0; } },
  };
}

// ---------- שעון ותאריך (לפרקים של זמנים, שבת וחג) ----------
export function clock({ day = 'ראשון', date = '', time = '09:00', label = '' } = {}) {
  const root = el('div', 'clock');
  root.innerHTML = `<i>${icon.clock(16)}</i><div><b class="ck-day"></b><span class="ck-date"></span></div><strong class="ck-time" dir="ltr"></strong><em class="ck-label"></em>`;
  const q = (s) => root.querySelector(s);
  const api = {
    root,
    async set({ day: d, date: dt, time: t, label: l, tone } = {}) {
      if (d != null) q('.ck-day').textContent = 'יום ' + d;
      if (dt != null) q('.ck-date').textContent = dt;
      if (t != null) q('.ck-time').textContent = t;
      if (l != null) q('.ck-label').textContent = l;
      root.dataset.tone = tone || '';
      if (!motion.instant) { root.classList.remove('tick'); void root.offsetWidth; root.classList.add('tick'); await sleep(dur(420)); }
    },
  };
  api.set({ day, date, time, label });
  return api;
}

// ---------- כרטיסי מספרים וגרפים לדשבורד ----------
export function dashboard({ title = 'דשבורד', tiles = [], bars = null, battery = null, pie = null }) {
  const root = el('div', 'dash');
  root.innerHTML = `<div class="dash-head">${icon.chart(16)}<b>${esc(title)}</b><span>מתעדכן לבד מכל הישויות</span></div><div class="dash-grid"></div>`;
  const grid = root.querySelector('.dash-grid');
  const tileEls = new Map();
  tiles.forEach((t) => {
    const n = el('div', 'tile', `<span>${esc(t.label)}</span><b>${esc(t.value)}</b>${t.sub ? `<em>${esc(t.sub)}</em>` : ''}`);
    n.dataset.id = t.id;
    tileEls.set(t.id, n);
    grid.append(n);
  });
  let barsEl = null;
  if (bars) {
    barsEl = el('div', 'widget bars', `<div class="w-title">${esc(bars.title)}</div><div class="bars-list"></div>`);
    const list = barsEl.querySelector('.bars-list');
    const max = Math.max(...bars.items.map((b) => b.value), 1);
    bars.items.forEach((b) => list.append(el('div', 'bar', `<span>${esc(b.label)}</span><div><i style="--v:${(b.value / max) * 100}%;--c:${b.color || 'var(--accent)'}"></i></div><b>${b.value}</b>`)));
    grid.append(barsEl);
  }
  let pieEl = null;
  if (pie) {
    const total = pie.items.reduce((a, b) => a + b.value, 0) || 1;
    let acc = 0;
    const stops = pie.items.map((p) => { const a = acc; acc += (p.value / total) * 100; return `${p.color} ${a}% ${acc}%`; }).join(',');
    pieEl = el('div', 'widget pie', `<div class="w-title">${esc(pie.title)}</div><div class="pie-body"><div class="donut" style="background:conic-gradient(${stops})"><span>${total}</span></div><ul>${pie.items.map((p) => `<li><i style="background:${p.color}"></i>${esc(p.label)}<b>${p.value}</b></li>`).join('')}</ul></div>`);
    grid.append(pieEl);
  }
  let batEl = null;
  if (battery) {
    batEl = el('div', 'widget battery', `<div class="w-title">${esc(battery.title)}</div><div class="bat"><i style="--v:${battery.value}%"></i></div><b>${battery.value}%</b><em>${esc(battery.sub || '')}</em>`);
    grid.append(batEl);
  }
  return {
    root,
    tile: (id) => tileEls.get(id),
    bars: () => barsEl,
    pie: () => pieEl,
    battery: () => batEl,
    async bump(id, value) {
      const t = tileEls.get(id);
      if (!t) return;
      t.querySelector('b').textContent = value;
      if (!motion.instant) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); await sleep(dur(420)); }
    },
  };
}

// ---------- יומן שבועי קטן (למשל תצוגת יומן בתוך הלוח) ----------
export function weekCal({ days = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'], events = [] } = {}) {
  const root = el('div', 'wcal');
  root.innerHTML = `<div class="wcal-head">${days.map((d, i) => `<span${i === 6 ? ' class="sat"' : ''}>${d}</span>`).join('')}</div><div class="wcal-body">${days.map((d, i) => `<div class="wcal-day${i === 6 ? ' sat' : ''}" data-d="${i}"></div>`).join('')}</div>`;
  const add = (e) => {
    const col = root.querySelector(`.wcal-day[data-d="${e.d}"]`);
    const n = el('div', `wev ${e.kind || ''}`, `<b>${esc(e.time || '')}</b><span>${esc(e.title)}</span>`);
    n.style.top = (e.top ?? 10) + '%';
    if (e.span) n.style.height = e.span + '%';
    col.append(n);
    return n;
  };
  events.forEach(add);
  return { root, add, day: (d) => root.querySelector(`.wcal-day[data-d="${d}"]`) };
}

// ---------- פס אירועים (למשל אירועים שנשלחים למערכת חיצונית, כמו מטא) ----------
export function ticker({ title, icon: ic = 'meta' } = {}) {
  const root = el('div', 'ticker');
  root.innerHTML = `<div class="tk-head">${(icon[ic] || icon.spark)(14)}<b>${esc(title)}</b></div><div class="tk-list"></div>`;
  const list = root.querySelector('.tk-list');
  return {
    root,
    async push(name, sub = '', tone = '') {
      const it = el('div', `tk-item ${tone}`, `<b dir="ltr">${esc(name)}</b><span>${esc(sub)}</span>`);
      list.prepend(it);
      if (!motion.instant) { it.classList.add('born'); await sleep(dur(420)); }
      return it;
    },
  };
}

// ---------- כרטיס הסבר על הבמה (פתק) ----------
export function note(html, { tone = '' } = {}) {
  return el('div', `snote ${tone}`, html);
}

// ---------- מפת המסע (לעמוד הבית ולפרק הפתיחה) ----------
export function journey(stations, { onPick } = {}) {
  const root = el('div', 'journey');
  root.style.setProperty('--n', stations.length); // מספר התחנות קובע את מספר העמודות
  const line = el('div', 'jr-line', '<i></i>');
  root.append(line);
  const list = el('div', 'jr-stations');
  stations.forEach((s, i) => {
    const b = el('button', 'jr-st', `<i>${(icon[s.icon] || icon.spark)(18)}</i><b>${esc(s.title)}</b><span>${esc(s.sub || '')}</span>`);
    b.type = 'button';
    b.style.setProperty('--i', i);
    if (onPick) b.addEventListener('click', () => onPick(s, i)); else b.tabIndex = -1;
    list.append(b);
  });
  root.append(list);
  return {
    root,
    station: (i) => list.children[i],
    async light(i) {
      [...list.children].forEach((c, j) => c.classList.toggle('lit', j <= i));
      line.style.setProperty('--p', stations.length > 1 ? (i / (stations.length - 1)) * 100 + '%' : '100%');
      if (!motion.instant) await sleep(dur(520));
    },
  };
}
