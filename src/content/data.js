// נתוני הדוגמה של המדריך. הכול בדוי: קבוצת חברות בדויה, אנשים בדויים ופרויקטים בדויים.
// המבנה, שמות השדות, הסטטוסים והצבעים נלקחו מהמערכת החיה (ארגז החול ב-Origami, 08/12/2026):
// אותם ערכים ואותם צבעים (hex). רק השמות של החברות והאנשים הוחלפו בשמות בדויים.
// בלי טלפונים אמיתיים ובלי מיילים.
import { CLIENT } from '../config.js';

// ---------- אנשים (בדויים) ----------
// מאשרות: רק רותם ומיכל מסמנות משימה "מאושר"
export const P = {
  rotem: 'רותם שחר',   // סמנכ"לית, יד ימין של הבעלים. מאשרת
  michal: 'מיכל אדלר',  // מנהלת המשרד. מאשרת
  inbal: 'ענבל רון',    // משפטי
  yoav: 'יואב בן דוד',  // תכנון
  uri: 'אורי לוי',      // מנהל ביצוע
  noa: 'נועה פז',       // כספים
};
export const COMPANIES = [`${CLIENT.short} יזמות`, `${CLIENT.short} אדריכלות`, `${CLIENT.short} ביצוע`];

// ---------- סטטוסים וצבעים (בדיוק כמו בארגז החול) ----------
export const PROJECT_STATUS = { 'בבחינה': '#E9BC49', 'פעיל': '#53C65E', 'לא פעיל': '#C4CDE4' };
export const STAGE_STATUS = { 'לא התחיל': '#C4CDE4', 'בתהליך': '#56A9E6', 'הושלם': '#53C65E' };
export const TASK_STATUS = { 'חדש': '#C4CDE4', 'בטיפול': '#56A9E6', 'טופל וממתין לאישור': '#ED925C', 'מאושר': '#53C65E' };
export const DEPT = { 'תכנון': '#56A9E6', 'ביצוע': '#ED925C', 'משפטי': '#A575DE', 'מכר': '#E53C8D' };
export const DIRECTION = { 'הכנסה': '#53C65E', 'הוצאה': '#EE4261' };
export const MILESTONE_STATUS = { 'ממתין': '#C4CDE4', 'מוכן לחשבון': '#ED925C', 'נשלח חשבון': '#56A9E6', 'שולם': '#53C65E' };
export const CINV_STATUS = { 'נשלח': '#56A9E6', 'שולם חלקית': '#ED925C', 'שולם': '#53C65E' };
// בארגז החול הסטטוס השלישי נקרא על שם המאשרת. כאן הוא על שם הדמות הבדויה
export const SINV_STATUS = { 'התקבלה': '#C4CDE4', 'אושרה על ידי מנהל ביצוע': '#10B9D0', 'אושרה על ידי רותם': '#A575DE', 'הועברה לתשלום': '#ED925C', 'שולמה': '#53C65E' };
export const CASE_STATUS = { 'פתיחת תיק': '#C4CDE4', 'קריאת תיק': '#10B9D0', 'איסוף מידע': '#56A9E6', 'דדליין': '#EE4261', 'אישור טיוטה': '#ED925C', 'הגשה': '#A575DE', 'מעקב': '#E9BC49', 'נסגר': '#53C65E' };

// ---------- דפים ב-Origami (הפס הכחול), כמו בארגז החול ----------
export const PAGES = ['פרויקטים', 'שלבים', 'משימות', 'הסכמים', 'אבני דרך לתשלום', 'חשבוניות לקוח', 'חשבוניות ספק', 'תיקים משפטיים', 'לקוחות', 'ספקים', 'אנשי קשר', 'מדריך הצוות'];
export const CATS = ['ראשי', CLIENT.category];

// ---------- פרויקטים ----------
export const PROJECTS = {
  rambam: { num: '1', name: 'רמב"ם 12', status: 'פעיל', client: 'יזמות הגליל בע"מ', type: 'תכנון, ביצוע, משפטי', companies: COMPANIES.join(', '), city: 'חדרה', address: 'רחוב רמב"ם 12-14', authority: 'הוועדה המקומית לתכנון', block: '10012', parcel: '45', online: '2026-0457', mgrPlan: P.yoav, mgrExec: P.uri, mgrLegal: P.inbal, foreman: 'יוסי מזרחי', opened: '01/09/2026', due: '31/12/2028', income: '300,000', expense: '9,500', profit: '290,500', pct: '96.8' },
  karem: { num: '2', name: 'בית הכרם 5', status: 'בבחינה', client: 'משפחת לוי', type: 'תכנון', companies: COMPANIES[1], city: 'ירושלים', address: 'בית הכרם 5', opened: '15/11/2026', income: '0', expense: '0', profit: '0', pct: '0' },
};
export const project = (k, over = {}) => ({ id: k, cells: { ...PROJECTS[k], ...over } });
export const PROJECT_COLS = [
  { id: 'num', name: 'מספר פרויקט', w: 92 },
  { id: 'name', name: 'שם הפרויקט', w: 120 },
  { id: 'status', name: 'סטטוס כללי', type: 'status', labels: PROJECT_STATUS, w: 96 },
  { id: 'client', name: 'מזמין העבודה', w: 130 },
  { id: 'type', name: 'סוג פרויקט', w: 140 },
  { id: 'city', name: 'עיר', w: 70 },
  { id: 'mgrPlan', name: 'מנהל תכנון', type: 'people', w: 110 },
  { id: 'income', name: 'סה"כ הכנסות', type: 'num', w: 94 },
  { id: 'expense', name: 'סה"כ הוצאות', type: 'num', w: 94 },
  { id: 'profit', name: 'רווח גולמי', type: 'num', w: 88 },
];

// ---------- שלבים (שלבי ההיתר של רמב"ם 12, כמו בארגז החול) ----------
const st = (order, name, status, due, ms, open, dept = 'תכנון', route = 'היתר בנייה') => ({ order: String(order), name, status, due, milestone: ms, open: String(open), dept, route, owner: P.yoav, template: true, project: 'רמב"ם 12' });
export const STAGES = {
  s1: st(1, 'דרישות להזמנת תיק מידע', 'הושלם', '20/09/2026', 'פתיחת בקשה להיתר', 0),
  s2: st(2, 'הגשת בקשה לתיק מידע', 'הושלם', '05/10/2026', 'פתיחת בקשה להיתר', 0),
  s3: st(3, 'תיק מידע', 'בתהליך', '30/12/2026', 'פתיחת בקשה להיתר', 2),
  s4: st(4, 'הגשת בקשה להיתר', 'לא התחיל', '31/01/2027', 'פתיחת בקשה להיתר', 1),
  s5: st(5, 'קליטה או החזרה להשלמה', 'לא התחיל', '28/02/2027', 'החלטת ועדה', 0),
  s6: st(6, 'בקרה מרחבית, עד שיבוץ לוועדה', 'לא התחיל', '30/04/2027', 'החלטת ועדה', 0),
  s7: st(7, 'החלטת ועדה', 'לא התחיל', '30/06/2027', 'החלטת ועדה', 0),
  s8: st(8, 'בקרת תכן', 'לא התחיל', '31/08/2027', 'חישובים סטטיים', 1),
  s9: st(9, 'חשבון אגרות והיתר', 'לא התחיל', '30/09/2027', '', 0),
  s10: st(10, 'תשלום אגרות וקבלת היתר', 'לא התחיל', '31/10/2027', '', 0),
  s11: st(11, 'תוכניות עבודה', 'לא התחיל', '31/12/2027', 'תוכניות עבודה קונסטרוקציה', 0),
  s12: st(12, 'תעודת גמר (כולל טופס 4)', 'לא התחיל', '31/12/2028', 'פיקוח עליון עד גמר', 0),
  e1: { ...st(1, 'הכנות לביצוע ותיאום קבלנים', 'לא התחיל', '31/12/2027', '', 1, 'ביצוע', ''), owner: P.uri, template: false },
  l1: { ...st(1, 'הסכם עם היזם ובעלי הקרקע', 'בתהליך', '31/12/2026', '', 1, 'משפטי', ''), owner: P.inbal, template: false },
  m1: { ...st(1, 'שיווק מוקדם', 'לא התחיל', '30/06/2027', '', 1, 'מכר', ''), owner: P.rotem, template: false },
};
export const stage = (k, over = {}) => ({ id: k, cells: { ...STAGES[k], ...over } });
export const STAGE_COLS = [
  { id: 'name', name: 'שם שלב', w: 190 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: STAGE_STATUS, w: 92 },
  { id: 'order', name: 'סדר', w: 46 },
  { id: 'owner', name: 'אחראי', type: 'people', w: 110 },
  { id: 'milestone', name: 'אבן דרך לתשלום', w: 150 },
  { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  { id: 'open', name: 'משימות פתוחות', type: 'num', w: 92 },
];
export const STAGE_PAGE_COLS = [
  { id: 'name', name: 'שם שלב', w: 180 },
  { id: 'project', name: 'פרויקט', w: 96 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: STAGE_STATUS, w: 92 },
  { id: 'dept', name: 'מחלקה', type: 'status', labels: DEPT, w: 76 },
  { id: 'route', name: 'מסלול', w: 90 },
  { id: 'order', name: 'סדר', w: 46 },
  { id: 'template', name: 'נוצר מתבנית', type: 'check', w: 84 },
  { id: 'owner', name: 'אחראי', type: 'people', w: 110 },
  { id: 'milestone', name: 'אבן דרך לתשלום', w: 150 },
  { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
];

// ---------- משימות ----------
const tk = (name, status, owner, due, dept, stageName, extra = {}) => ({ name, status, owner, due, dept, stage: stageName, project: 'רמב"ם 12', open: status === 'מאושר' ? '' : '1', ...extra });
export const TASKS = {
  t1: tk('תיאום פגישה עם הבודקת בוועדה', 'טופל וממתין לאישור', P.yoav, '15/12/2026', 'תכנון', 'תיק מידע', { ball: 'רונית כהן', body: 'הוועדה המקומית לתכנון' }),
  t2: tk('להזמין מפה טופוגרפית', 'בטיפול', P.yoav, '10/12/2026', 'תכנון', 'תיק מידע', { ball: 'דנה שגיא', body: 'מדידות הצפון' }),
  t3: tk('הכנת גרמושקה להגשת בקשה להיתר', 'חדש', P.yoav, '20/01/2027', 'תכנון', 'הגשת בקשה להיתר'),
  t4: tk('חישובים סטטיים לבקרת תכן', 'חדש', P.yoav, '31/07/2027', 'תכנון', 'בקרת תכן', { field: 'אלון ברק' }),
  t5: tk('סיור שטח עם מנהל העבודה', 'חדש', P.uri, '15/11/2027', 'ביצוע', 'הכנות לביצוע ותיאום קבלנים', { field: 'יוסי מזרחי' }),
  t6: tk('טיוטת הסכם יזם לבדיקת עו"ד הצד השני', 'בטיפול', P.inbal, '20/12/2026', 'משפטי', 'הסכם עם היזם ובעלי הקרקע'),
  t7: tk('הכנת מחירון ראשוני לדירות', 'חדש', P.rotem, '31/03/2027', 'מכר', 'שיווק מוקדם'),
};
export const task = (k, over = {}) => ({ id: k, cells: { ...TASKS[k], ...over } });
export const TASK_COLS = [
  { id: 'name', name: 'שם משימה', w: 210 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: TASK_STATUS, w: 130 },
  { id: 'owner', name: 'אחראי פנימי', type: 'people', w: 110 },
  { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  { id: 'stage', name: 'שלב', w: 130 },
  { id: 'ball', name: 'הכדור אצל', w: 96 },
  { id: 'open', name: 'פתוחה', type: 'num', w: 56 },
];
export const TASK_PAGE_COLS = [
  { id: 'name', name: 'שם משימה', w: 210 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: TASK_STATUS, w: 130 },
  { id: 'owner', name: 'אחראי פנימי', type: 'people', w: 110 },
  { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  { id: 'project', name: 'פרויקט', w: 90 },
  { id: 'dept', name: 'מחלקה', type: 'status', labels: DEPT, w: 76 },
  { id: 'stage', name: 'שלב', w: 140 },
  { id: 'ball', name: 'הכדור אצל', w: 96 },
  { id: 'body', name: 'גוף', w: 140 },
  { id: 'late', name: 'באיחור', type: 'check', w: 60 },
  { id: 'lateDays', name: 'ימי איחור', type: 'num', w: 70 },
];

// ---------- הסכמים ואבני דרך ----------
export const AGREEMENTS = {
  inc: { name: 'הסכם תכנון וליווי עם יזמות הגליל', dir: 'הכנסה', company: COMPANIES[1], project: 'רמב"ם 12', party: 'יזמות הגליל בע"מ', amount: '300,000', msTotal: '300,000' },
  exp: { name: 'הסכם קונסטרוקציה עם קונסטרוקציות אלון', dir: 'הוצאה', company: COMPANIES[1], project: 'רמב"ם 12', party: 'קונסטרוקציות אלון', amount: '60,000', msTotal: '60,000' },
};
export const agreement = (k, over = {}) => ({ id: k, cells: { ...AGREEMENTS[k], ...over } });
export const AGREEMENT_COLS = [
  { id: 'name', name: 'שם ההסכם', w: 230 },
  { id: 'dir', name: 'כיוון', type: 'status', labels: DIRECTION, w: 76 },
  { id: 'company', name: 'חברה מתקשרת', w: 120 },
  { id: 'party', name: 'לקוח / ספק', w: 130 },
  { id: 'amount', name: 'סכום הסכם', type: 'num', w: 86 },
  { id: 'msTotal', name: 'סה"כ אבני דרך', type: 'num', w: 96 },
];
export const MILESTONES = {
  m1: { name: 'מקדמה 10%', agreement: 'הסכם תכנון וליווי', dir: 'הכנסה', status: 'שולם', amount: '30,000', pct: '10', advance: true, due: '15/09/2026', openStages: '0' },
  m2: { name: 'פתיחת בקשה להיתר', agreement: 'הסכם תכנון וליווי', dir: 'הכנסה', status: 'ממתין', amount: '120,000', pct: '40', due: '31/01/2027', openStages: '2' },
  m3: { name: 'החלטת ועדה', agreement: 'הסכם תכנון וליווי', dir: 'הכנסה', status: 'ממתין', amount: '150,000', pct: '50', due: '30/06/2027', openStages: '3' },
  x1: { name: 'חישובים סטטיים', agreement: 'הסכם קונסטרוקציה', dir: 'הוצאה', status: 'ממתין', amount: '20,000', pct: '33', due: '31/08/2027', openStages: '1' },
  x2: { name: 'תוכניות עבודה קונסטרוקציה', agreement: 'הסכם קונסטרוקציה', dir: 'הוצאה', status: 'ממתין', amount: '20,000', pct: '33', due: '31/12/2027', openStages: '1' },
  x3: { name: 'פיקוח עליון עד גמר', agreement: 'הסכם קונסטרוקציה', dir: 'הוצאה', status: 'ממתין', amount: '20,000', pct: '34', due: '31/12/2028', openStages: '1' },
};
export const milestone = (k, over = {}) => ({ id: k, cells: { ...MILESTONES[k], ...over } });
export const MILESTONE_COLS = [
  { id: 'name', name: 'שם אבן הדרך', w: 170 },
  { id: 'agreement', name: 'הסכם', w: 130 },
  { id: 'dir', name: 'כיוון', type: 'status', labels: DIRECTION, w: 72 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: MILESTONE_STATUS, w: 104 },
  { id: 'amount', name: 'סכום', type: 'num', w: 76 },
  { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  { id: 'openStages', name: 'שלבים פתוחים', type: 'num', w: 90 },
];

// ---------- חשבוניות ----------
export const CINVOICES = {
  c1: { num: '30001', milestone: 'מקדמה 10%', client: 'יזמות הגליל בע"מ', project: 'רמב"ם 12', amount: '30,000', date: '16/09/2026', terms: 'שוטף + 30', payDate: '31/10/2026', status: 'שולם', left: '0' },
};
export const SINVOICES = {
  v1: { num: '5531', supplier: 'מדידות הצפון', project: 'רמב"ם 12', amount: '3,500', date: '01/11/2026', terms: 'שוטף + 60', payDate: '31/01/2027', status: 'אושרה על ידי מנהל ביצוע' },
  v2: { num: 'A-118', supplier: 'קונסטרוקציות אלון', project: 'רמב"ם 12', amount: '6,000', date: '15/11/2026', terms: 'שוטף + 30', payDate: '31/12/2026', status: 'התקבלה' },
};
export const cinv = (k, over = {}) => ({ id: k, cells: { ...CINVOICES[k], ...over } });
export const sinv = (k, over = {}) => ({ id: k, cells: { ...SINVOICES[k], ...over } });
export const CINV_COLS = [
  { id: 'num', name: 'מספר חשבונית', w: 100 },
  { id: 'client', name: 'לקוח', w: 130 },
  { id: 'milestone', name: 'אבן דרך', w: 110 },
  { id: 'amount', name: 'סכום', type: 'num', w: 76 },
  { id: 'date', name: 'תאריך', type: 'date', w: 84 },
  { id: 'payDate', name: 'מועד תשלום', type: 'date', w: 90 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: CINV_STATUS, w: 96 },
  { id: 'left', name: 'נותר לתשלום', type: 'num', w: 90 },
];
export const SINV_COLS = [
  { id: 'num', name: 'מספר חשבונית', w: 100 },
  { id: 'supplier', name: 'ספק', w: 130 },
  { id: 'amount', name: 'סכום', type: 'num', w: 76 },
  { id: 'date', name: 'תאריך', type: 'date', w: 84 },
  { id: 'terms', name: 'תנאי תשלום', w: 86 },
  { id: 'payDate', name: 'מועד תשלום', type: 'date', w: 90 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: SINV_STATUS, w: 170 },
];

// ---------- תיקים משפטיים ----------
export const CASES = {
  k1: { num: '1', subject: 'הסכם יזם ובעלי קרקע, רמב"ם 12', kind: 'פרויקט', status: 'איסוף מידע', project: 'רמב"ם 12', owner: P.inbal, deadline: '20/12/2026' },
  k2: { num: '1001', subject: 'תביעה קטנה של ספק לשעבר', kind: 'כללי', status: 'פתיחת תיק', project: '', owner: P.inbal, deadline: '10/01/2027' },
};
export const legalCase = (k, over = {}) => ({ id: k, cells: { ...CASES[k], ...over } });
export const CASE_COLS = [
  { id: 'num', name: 'מספר תיק', w: 76 },
  { id: 'subject', name: 'נושא', w: 210 },
  { id: 'kind', name: 'סוג', w: 70 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: CASE_STATUS, w: 100 },
  { id: 'project', name: 'פרויקט', w: 90 },
  { id: 'owner', name: 'אחראית', type: 'people', w: 100 },
  { id: 'deadline', name: 'דדליין', type: 'date', w: 86 },
];

// ---------- לקוחות, ספקים ואנשי קשר ----------
export const CLIENTS = {
  galil: { name: 'יזמות הגליל בע"מ', kind: 'יזם', terms: 'שוטף + 30', city: 'חיפה' },
  levi: { name: 'משפחת לוי', kind: 'פרטי', terms: 'מיידי', city: 'ירושלים' },
  self: { name: COMPANIES[0], kind: 'פנימי', terms: 'ללא', city: 'תל אביב' },
};
export const SUPPLIERS = {
  alon: { name: 'קונסטרוקציות אלון', kind: 'יועץ', terms: 'שוטף + 30' },
  vaada: { name: 'הוועדה המקומית לתכנון', kind: 'רשות', terms: 'מיידי' },
  north: { name: 'מדידות הצפון', kind: 'ספק שירות', terms: 'שוטף + 60' },
};
export const CONTACTS = {
  ronit: { name: 'רונית כהן', role: 'בודקת תוכניות', org: 'הוועדה המקומית לתכנון' },
  yossi: { name: 'יוסי מזרחי', role: 'מנהל עבודה', org: 'קבלן משנה' },
  alon: { name: 'אלון ברק', role: 'מהנדס קונסטרוקציה', org: 'קונסטרוקציות אלון' },
  dana: { name: 'דנה שגיא', role: 'מודדת', org: 'מדידות הצפון' },
};
export const row = (map, k, over = {}) => ({ id: k, cells: { ...map[k], ...over } });
