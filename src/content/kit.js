// כלים משותפים לפרקים: המסכים של Origami עם נתוני הדוגמה, והצגה והסתרה של רכיבים.
// הכלים הכלליים (device, flowBox, noteAt, show, out, who וכו') מתאימים לכל לקוח.
import { phone, flow, bell, clock, note, dashboard } from '../stage.js';
import { ogPage, ogCard } from '../kits/origami.js';
import { motion, sleep, dur, el, icon } from '../ui.js';
import * as D from './data.js';

export { D };

// מקום ברירת המחדל של מסך מלא על הבמה (1040x640)
export const FULL = { x: 16, y: 16, w: 1008, h: 608 };
// מסך לצד פתק או זרימה משמאל (הפתק ב-LEFT)
export const RIGHT = { x: 296, y: 16, w: 728, h: 608 };
export const LEFT = { x: 16, y: 16, w: 270 };

// דף ישות ב-Origami: הכותרת, הפס הכחול עם הדפים, וטבלה
export function page(stage, { page: pg, title, columns, rows, newLabel, total }, pos = FULL) {
  const p = ogPage({ cats: D.CATS, cat: D.CATS[1], pages: D.PAGES, page: pg, title, columns, rows, newLabel, total });
  stage.put(p.root, pos);
  return p;
}

// כרטיס רשומה ב-Origami (חלון עם לשוניות)
export function card(stage, opts, pos = FULL) {
  const c = ogCard(opts);
  stage.put(c.root, pos);
  return c;
}

// כרטיס הפרויקט רמב"ם 12, עם 7 הלשוניות, הקבוצות והשדות כמו בארגז החול (נבדק 09/12/2026).
// stages / tasks: אילו שורות להציג בלשונית "תכנון" (ברירת מחדל: חלק מהשלבים, כדי שלא ייחתך)
// מזהי הקבוצות נשמרו כדי שהפרקים ימשיכו לעבוד: למשל group('תיקים משפטיים') מוצא את "תיקים משפטיים של הפרויקט".
export function projectCard(stage, { active = 'details', planStages = ['s1', 's2', 's3', 's4', 's5', 's6'], planTasks = ['t1', 't2', 't3'], pos = FULL } = {}) {
  const pr = D.PROJECTS.rambam;
  const openTasks = Object.keys(D.TASKS).filter((k) => D.TASKS[k].status !== 'מאושר');
  // opts: אפשרויות נוספות לטבלה, למשל { quickExport: true } כשבמערכת הודלק בטבלה "ייצוא מהיר"
  const tbl = (title, columns, keys, make, newLabel, id = title, opts = {}) => ({ id, title, table: { columns, rows: keys.map((k) => make(k)), newLabel, ...opts } });
  return card(stage, {
    entity: 'פרויקטים', mode: 'ערוך', pager: '1 - 2', active,
    tabs: [
      { id: 'details', title: 'פרטים', groups: [
        { id: 'main', title: 'פרטי הפרויקט', fields: [
          { id: 'num', label: 'מספר פרויקט', value: pr.num, type: 'lock', w: 3 },
          { id: 'name', label: 'שם הפרויקט', value: pr.name, req: true, w: 5 },
          { id: 'status', label: 'סטטוס כללי', value: pr.status, type: 'status', labels: D.PROJECT_STATUS, req: true, w: 4 },
          { id: 'client', label: 'מזמין העבודה', value: pr.client, type: 'link', req: true, w: 5 },
          { id: 'type', label: 'סוג פרויקט', value: pr.type, req: true, w: 7 },
          { id: 'companies', label: 'חברות מעורבות', value: pr.companies, req: true, w: 12 },
        ] },
        { id: 'dates', title: 'תאריכים ותיקייה', fields: [
          { id: 'opened', label: 'תאריך פתיחה', value: pr.opened, type: 'date', w: 3 },
          { id: 'due', label: 'סיום מתוכנן', value: pr.due, type: 'date', w: 3 },
          { id: 'actualEnd', label: 'סיום בפועל', value: pr.actualEnd, type: 'date', w: 3 },
          { id: 'folder', label: 'נתיב התיקייה בשרת', value: pr.folder, w: 3 },
        ] },
        { id: 'place', title: 'מיקום ורשות', fields: [
          { id: 'city', label: 'עיר', value: pr.city, w: 2 },
          { id: 'address', label: 'כתובת ומספרי בית', value: pr.address, w: 3 },
          { id: 'authority', label: 'עירייה / רשות', value: pr.authority, type: 'link', w: 3 },
          { id: 'block', label: 'גוש', value: pr.block, w: 1 },
          { id: 'parcel', label: 'חלקה', value: pr.parcel, w: 1 },
          { id: 'online', label: 'מספר בקשה במערכת המקוונת', value: pr.online, w: 2 },
        ] },
        { id: 'people', title: 'צוות', fields: [
          { id: 'mgrPlan', label: 'מנהל תכנון', value: pr.mgrPlan, type: 'people', w: 2 },
          { id: 'mgrExec', label: 'מנהל ביצוע', value: pr.mgrExec, type: 'people', w: 2 },
          { id: 'mgrLegal', label: 'מנהל משפטי', value: pr.mgrLegal, type: 'people', w: 2 },
          { id: 'foreman', label: 'מנהל עבודה', value: pr.foreman, type: 'link', w: 3 },
          { id: 'participants', label: 'משתתפים', value: pr.participants, type: 'link', w: 3 },
        ] },
      ] },
      { id: 'plan', title: 'תכנון', groups: [
        tbl('שלבי תכנון', D.STAGE_COLS, planStages, (k) => D.stage(k), 'שלב חדש'),
        tbl('משימות תכנון', D.TASK_PROJECT_COLS, planTasks, (k) => D.task(k), 'משימה חדשה'),
      ] },
      { id: 'exec', title: 'ביצוע', groups: [
        tbl('שלבי ביצוע', D.STAGE_COLS, ['e1'], (k) => D.stage(k), 'שלב חדש'),
        tbl('משימות ביצוע', D.TASK_PROJECT_COLS, ['t5'], (k) => D.task(k), 'משימה חדשה'),
      ] },
      { id: 'legal', title: 'משפטי', groups: [
        tbl('שלבי משפטי', D.STAGE_COLS, ['l1'], (k) => D.stage(k), 'שלב חדש'),
        tbl('משימות משפטי', D.TASK_LEGAL_COLS, ['t6'], (k) => D.task(k), 'משימה חדשה'),
        tbl('תיקים משפטיים של הפרויקט', D.CASE_PROJECT_COLS, ['k1'], (k) => D.legalCase(k), 'תיק חדש', 'תיקים משפטיים'),
      ] },
      { id: 'sales', title: 'מכר', groups: [
        tbl('שלבי מכר', D.STAGE_COLS, ['m1'], (k) => D.stage(k), 'שלב חדש'),
        tbl('משימות מכר', D.TASK_PROJECT_COLS, ['t7'], (k) => D.task(k), 'משימה חדשה'),
      ] },
      { id: 'money', title: 'כספים', groups: [
        { id: 'kpi', title: 'כספים', fields: [
          { id: 'income', label: 'סה"כ הכנסות', value: pr.income, type: 'auto', w: 3 },
          { id: 'expense', label: 'סה"כ הוצאות', value: pr.expense, type: 'auto', w: 3 },
          { id: 'profit', label: 'רווח גולמי', value: pr.profit, type: 'auto', w: 3 },
          { id: 'pct', label: 'אחוז רווח', value: pr.pct, type: 'auto', w: 3 },
        ] },
        tbl('הסכמים', D.AGREEMENT_COLS, ['inc', 'exp'], (k) => D.agreement(k), 'הסכם חדש'),
        tbl('אבני דרך לתשלום', D.MILESTONE_COLS, ['m1', 'm2', 'm3'], (k) => D.milestone(k), 'אבן דרך חדשה'),
        tbl('חשבוניות לקוח', D.CINV_PROJECT_COLS, ['c1'], (k) => D.cinv(k), 'חשבונית חדשה'),
        tbl('חשבוניות ספק', D.SINV_PROJECT_COLS, ['v1', 'v2'], (k) => D.sinv(k), 'חשבונית חדשה'),
      ] },
      { id: 'open', title: 'כל המשימות הפתוחות', groups: [
        tbl('כל המשימות הפתוחות', D.TASK_OPEN_COLS, openTasks, (k) => D.task(k), 'משימה חדשה'),
      ] },
    ],
  }, pos);
}

export function device(stage, opts, pos = { x: 16, y: 36 }) {
  const p = phone(opts);
  stage.put(p.root, pos);
  return p;
}

export function flowBox(stage, opts, pos) {
  const f = flow(opts);
  stage.put(f.root, pos);
  return f;
}

export function bellAt(stage, pos = { x: 968, y: 22 }) {
  const b = bell();
  stage.put(b.root, pos);
  return b;
}

export function clockAt(stage, opts, pos) {
  const c = clock(opts);
  stage.put(c.root, pos);
  return c;
}

// פתק על הבמה. tone: '' (רגיל), 'accent', 'second', 'ok' או 'warn'
export function noteAt(stage, html, pos, opts) {
  const n = note(html, opts);
  stage.put(n, pos);
  return n;
}

// הצגה והסתרה עם מעבר רך (במצב "מיידי" בלי מעבר)
export function hide(...nodes) { nodes.flat().forEach((n) => n && n.classList.add('appear')); }
export async function show(...nodes) {
  nodes = nodes.flat().filter(Boolean);
  nodes.forEach((n) => { n.classList.add('appear'); n.offsetWidth; n.classList.add('in'); });
  if (!motion.instant) await sleep(dur(450));
}
export async function out(...nodes) {
  nodes = nodes.flat().filter(Boolean);
  nodes.forEach((n) => n.classList.remove('in'));
  if (!motion.instant) await sleep(dur(350));
}
export const dimmed = (n, v = true) => n && n.classList.toggle('dim', v);

// מעבר בין כמה "מסכים" באותו מקום (למשל כמה לוחות באותו פרק)
export function screens(...nodes) {
  hide(nodes);
  let cur = null;
  return async (n) => {
    if (cur === n) return;
    if (cur) cur.classList.remove('in');
    cur = n;
    n.classList.add('in');
    if (!motion.instant) await sleep(dur(420));
  };
}

// תג "אתם / המערכת" שמסביר מי עשה מה
export function who(kind, text) {
  return `<span class="who who-${kind}">${kind === 'you' ? icon.hand(12) : icon.spark(12)}${text}</span>`;
}

// תוויות צבעוניות, למשל רשימת סטטוסים בפתק
export function pills(map, keys) {
  return keys.map((k) => `<span class="pill" style="background:${map[k]}">${k}</span>`).join(' ');
}

export { el, icon, sleep };
