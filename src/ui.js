// כלי עזר קטנים לכל המדריך: יצירת אלמנטים, אייקונים, זמן ותנועה.

export function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- תנועה ----------
// מצב "מיידי": כשקופצים לשלב, השלבים שלפניו רצים בלי אנימציה.
export const motion = {
  instant: false,
  speed: 1,
  token: 0,
  reduce: () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
};

export class Cancelled extends Error {}

// המתנה שמתבטלת כשעוברים שלב (token משתנה).
export function sleep(ms) {
  if (motion.instant) return Promise.resolve();
  const t = motion.token;
  return new Promise((res, rej) => {
    setTimeout(() => (t === motion.token ? res() : rej(new Cancelled())), ms / motion.speed);
  });
}

export const dur = (ms) => (motion.instant ? 0 : motion.reduce() ? Math.min(ms, 120) : ms / motion.speed);

export function check() {
  return motion.token;
}

// ---------- אייקונים (קו אחיד 1.5) ----------
const SVG = (d, size = 16, vb = 16) => `<svg viewBox="0 0 ${vb} ${vb}" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icon = {
  play: (s = 16) => `<svg viewBox="0 0 16 16" width="${s}" height="${s}" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>`,
  pause: (s = 16) => `<svg viewBox="0 0 16 16" width="${s}" height="${s}" aria-hidden="true"><rect x="3.6" y="2.8" width="3" height="10.4" rx="1" fill="currentColor"/><rect x="9.4" y="2.8" width="3" height="10.4" rx="1" fill="currentColor"/></svg>`,
  next: (s) => SVG('<path d="M10 3.5L5.5 8l4.5 4.5"/>', s),
  prev: (s) => SVG('<path d="M6 3.5L10.5 8 6 12.5"/>', s),
  replay: (s) => SVG('<path d="M3 8a5 5 0 1 0 1.6-3.7"/><path d="M3 2.6v2.6h2.6"/>', s),
  search: (s) => SVG('<circle cx="7" cy="7" r="4.6"/><path d="M10.4 10.4l3.6 3.6"/>', s),
  close: (s) => SVG('<path d="M4 4l8 8m0-8l-8 8"/>', s),
  menu: (s) => SVG('<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/>', s),
  home: (s) => SVG('<path d="M2.5 7.2L8 2.8l5.5 4.4"/><path d="M4 6.2v7h8v-7"/>', s),
  check: (s) => SVG('<path d="M3.4 8.4l3 3 6.2-7"/>', s),
  when: (s) => SVG('<circle cx="8" cy="8" r="6"/><path d="M8 4.8v3.4l2.2 1.4"/>', s),
  where: (s) => SVG('<path d="M1.6 8S4 3.6 8 3.6 14.4 8 14.4 8 12 12.4 8 12.4 1.6 8 1.6 8z"/><circle cx="8" cy="8" r="1.9"/>', s),
  todo: (s) => SVG('<path d="M3.4 8.4l3 3 6.2-7"/>', s),
  warn: (s) => SVG('<path d="M8 2.2l6.2 11H1.8z"/><path d="M8 6.4v3"/><circle cx="8" cy="11.3" r=".5" fill="currentColor"/>', s),
  bell: (s) => SVG('<path d="M4 11.5V7.4a4 4 0 0 1 8 0v4.1l1.2 1.3H2.8z"/><path d="M6.6 14a1.6 1.6 0 0 0 2.8 0"/>', s),
  chat: (s) => SVG('<path d="M2.6 12.8l.9-2.6A5.4 5.4 0 1 1 6 12.6z"/>', s),
  spark: (s) => SVG('<path d="M8 1.8l1.3 4.1 4.1 1.3-4.1 1.3L8 12.6 6.7 8.5 2.6 7.2l4.1-1.3z"/>', s),
  gear: (s) => SVG('<circle cx="8" cy="8" r="2.2"/><path d="M8 1.6v2M8 12.4v2M14.4 8h-2M3.6 8h-2M12.5 3.5l-1.4 1.4M4.9 11.1l-1.4 1.4M12.5 12.5l-1.4-1.4M4.9 4.9L3.5 3.5"/>', s),
  calendar: (s) => SVG('<rect x="2.2" y="3.2" width="11.6" height="10.6" rx="1.6"/><path d="M2.2 6.6h11.6M5.4 1.8v2.6M10.6 1.8v2.6"/>', s),
  user: (s) => SVG('<circle cx="8" cy="5.4" r="2.8"/><path d="M2.8 14a5.2 5.2 0 0 1 10.4 0"/>', s),
  users: (s) => SVG('<circle cx="6" cy="5.6" r="2.4"/><path d="M1.6 13.6a4.4 4.4 0 0 1 8.8 0"/><path d="M10.4 3.4a2.4 2.4 0 0 1 0 4.6M12 9.6a4.4 4.4 0 0 1 2.4 4"/>', s),
  chart: (s) => SVG('<path d="M2.4 13.6h11.2"/><rect x="3.4" y="8" width="2.2" height="4.4" rx=".4"/><rect x="6.9" y="4.6" width="2.2" height="7.8" rx=".4"/><rect x="10.4" y="6.6" width="2.2" height="5.8" rx=".4"/>', s),
  board: (s) => SVG('<rect x="2" y="2.6" width="12" height="10.8" rx="1.6"/><path d="M2 6.2h12M6 6.2v7.2"/>', s),
  flow: (s) => SVG('<circle cx="3.6" cy="8" r="1.8"/><circle cx="12.4" cy="4" r="1.8"/><circle cx="12.4" cy="12" r="1.8"/><path d="M5.4 8h2.2l3-4M7.6 8l3 4"/>', s),
  shabbat: (s) => SVG('<path d="M5.2 2.4v3M10.8 2.4v3"/><path d="M5.2 5.4c-.9.6-.9 1.6 0 2.2.9-.6.9-1.6 0-2.2zM10.8 5.4c-.9.6-.9 1.6 0 2.2.9-.6.9-1.6 0-2.2z"/><path d="M2.6 9.6h10.8l-1.2 4H3.8z"/>', s),
  meta: (s) => SVG('<path d="M1.8 10.6c0-3.4 1.6-6 3.4-6 2.4 0 3.8 6.8 6 6.8 1.4 0 2.2-1.2 2.2-3 0-2.6-1.4-3.8-2.6-3.8-2.2 0-3.6 6-6.2 6-1.6 0-2.8-.6-2.8 0z"/>', s),
  google: (s) => SVG('<path d="M13.6 8.2c0 3.2-2.4 5.4-5.6 5.4a5.6 5.6 0 1 1 3.8-9.7"/><path d="M8.2 8.1h5.4"/>', s),
  book: (s) => SVG('<path d="M2.4 3.2c2-.8 3.8-.8 5.6.6 1.8-1.4 3.6-1.4 5.6-.6v9.6c-2-.8-3.8-.8-5.6.6-1.8-1.4-3.6-1.4-5.6-.6z"/><path d="M8 3.8v9.6"/>', s),
  question: (s) => SVG('<circle cx="8" cy="8" r="6"/><path d="M6.2 6.2a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4"/><circle cx="8" cy="11.4" r=".5" fill="currentColor"/>', s),
  lock: (s) => SVG('<rect x="3.2" y="7" width="9.6" height="6.8" rx="1.4"/><path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7"/>', s),
  arrowLeft: (s) => SVG('<path d="M13 8H3.4M7 4.2L3.2 8 7 11.8"/>', s),
  sun: (s) => SVG('<circle cx="8" cy="8" r="2.8"/><path d="M8 1.6v1.4M8 13v1.4M14.4 8H13M3 8H1.6M12.5 3.5l-1 1M4.5 11.5l-1 1M12.5 12.5l-1-1M4.5 4.5l-1-1"/>', s),
  moon: (s) => SVG('<path d="M13 9.6A5.6 5.6 0 0 1 6.4 3a5.6 5.6 0 1 0 6.6 6.6z"/>', s),
  link: (s) => SVG('<path d="M6.6 9.4l2.8-2.8"/><path d="M7.4 4.4l1-1a2.6 2.6 0 0 1 3.7 3.7l-1 1M8.6 11.6l-1 1a2.6 2.6 0 0 1-3.7-3.7l1-1"/>', s),
  hand: (s) => SVG('<path d="M5.6 8.4V3.2a1.1 1.1 0 0 1 2.2 0v4.4-1.6a1.1 1.1 0 0 1 2.2 0v1.8-1a1.1 1.1 0 0 1 2.2 0v4.2c0 2.2-1.6 3.8-3.8 3.8H8c-1.4 0-2.4-.6-3.2-1.8L3 10.2a1.1 1.1 0 0 1 1.8-1.2z"/>', s),
  pin: (s) => SVG('<path d="M8 14.2s-4.6-4.2-4.6-7.6a4.6 4.6 0 0 1 9.2 0c0 3.4-4.6 7.6-4.6 7.6z"/><circle cx="8" cy="6.6" r="1.6"/>', s),
  clock: (s) => SVG('<circle cx="8" cy="8" r="6"/><path d="M8 4.8v3.4l2.2 1.4"/>', s),
  money: (s) => SVG('<rect x="1.8" y="4" width="12.4" height="8" rx="1.4"/><circle cx="8" cy="8" r="1.8"/><path d="M4.2 6.2v.1M11.8 9.7v.1"/>', s),
  tag: (s) => SVG('<path d="M2.4 2.4h5.2l6 6-5.2 5.2-6-6z"/><circle cx="5.2" cy="5.2" r=".9"/>', s),
  trash: (s) => SVG('<path d="M2.8 4.4h10.4M6.2 4.4V2.8h3.6v1.6M4 4.4l.7 9.2h6.6l.7-9.2"/>', s),
  expand: (s) => SVG('<path d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5L9.4 6.6M2.5 13.5l4.1-4.1"/>', s),
  shrink: (s) => SVG('<path d="M9.4 3v3.6H13M6.6 13V9.4H3M9.4 6.6L13.5 2.5M6.6 9.4L2.5 13.5"/>', s),
  newtab: (s) => SVG('<path d="M9.5 2.5h4v4M13.5 2.5L8 8M11.5 9.5v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3"/>', s),
  copy: (s) => SVG('<rect x="5.2" y="5.2" width="8.4" height="8.4" rx="1.4"/><path d="M10.8 5.2V3.4a1 1 0 0 0-1-1H3.4a1 1 0 0 0-1 1v6.4a1 1 0 0 0 1 1h1.8"/>', s),
};

// ---------- אחסון התקדמות (בדפדפן, ובנוסף באחסון של monday) ----------
export function store(key, storage) {
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
  let data = read();
  const api = {
    get: (k) => data[k],
    set(k, v) {
      data[k] = v;
      try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* חסום */ }
      try { storage?.setItem(key, JSON.stringify(data)); } catch { /* אין אחסון */ }
    },
    async sync() {
      try {
        const r = await storage?.getItem(key);
        const remote = r?.data?.value ? JSON.parse(r.data.value) : null;
        if (remote) { data = { ...remote, ...data }; try { localStorage.setItem(key, JSON.stringify(data)); } catch {} }
      } catch { /* לא נורא */ }
      return data;
    },
    all: () => data,
  };
  return api;
}

// זמן קריאה של טקסט בעברית (שניות), לפי כ-170 מילים בדקה ועוד זמן להסתכל על המסך.
export function readTime(text) {
  const words = String(text || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(4200, Math.min(15000, 1800 + words * 360));
}

// טקסט עם מונחים: [[סטטוס]] הופך למונח עם הסבר בריחוף (מהמילון).
export function rich(text, glossary) {
  return String(text || '').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, term, label) => {
    const g = glossary?.[term];
    if (!g) return `<b>${label || term}</b>`;
    return `<span class="term" tabindex="0" data-term="${esc(term)}">${label || term}<span class="term-tip" role="tooltip"><b>${esc(term)}</b>${esc(g)}</span></span>`;
  });
}
