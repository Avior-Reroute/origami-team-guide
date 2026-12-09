// נתוני הדוגמה של המדריך. הכול בדוי: קבוצת חברות בדויה, אנשים בדויים ופרויקטים בדויים.
// המבנה, שמות השדות, הסטטוסים והצבעים נלקחו מהמערכת החיה (ארגז החול ב-Origami, נבדק שוב 09/12/2026):
// אותם ערכים ואותם צבעים (hex). רק השמות של החברות והאנשים הוחלפו בשמות בדויים.
// צבע שמסומן "לא נקרא" שייך לערך שאף רשומה בארגז החול לא משתמשת בו, ולכן הצבע שלו לא נראה שם.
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
export const PROJECT_STATUS = { 'בבחינה': '#E9BC49', 'פעיל': '#53C65E', 'לא פעיל': '#C4CDE4' }; // "לא פעיל": צבע לא נקרא
export const STAGE_STATUS = { 'לא התחיל': '#C4CDE4', 'בתהליך': '#56A9E6', 'הושלם': '#53C65E' };
export const TASK_STATUS = { 'חדש': '#C4CDE4', 'בטיפול': '#56A9E6', 'טופל וממתין לאישור': '#ED925C', 'מאושר': '#53C65E' };
export const DEPT = { 'תכנון': '#56A9E6', 'ביצוע': '#ED925C', 'משפטי': '#A575DE', 'מכר': '#E53C8D' };
export const DIRECTION = { 'הכנסה': '#53C65E', 'הוצאה': '#EE4261' };
// "מוכן לחשבון" ו"נשלח חשבון": צבע לא נקרא
export const MILESTONE_STATUS = { 'ממתין': '#C4CDE4', 'מוכן לחשבון': '#ED925C', 'נשלח חשבון': '#56A9E6', 'שולם': '#53C65E' };
// "נשלח" ו"שולם חלקית": צבע לא נקרא
export const CINV_STATUS = { 'נשלח': '#56A9E6', 'שולם חלקית': '#ED925C', 'שולם': '#53C65E' };
// בארגז החול הסטטוס השלישי נקרא על שם המאשרת. כאן הוא על שם הדמות הבדויה.
// נקראו: "אושרה על ידי מנהל ביצוע" ו"שולמה". לשאר: צבע לא נקרא
export const SINV_STATUS = { 'התקבלה': '#C4CDE4', 'אושרה על ידי מנהל ביצוע': '#10B9D0', 'אושרה על ידי רותם': '#A575DE', 'הועברה לתשלום': '#ED925C', 'שולמה': '#53C65E' };
// נקראו: "אישור טיוטה" ו"מעקב". לשאר: צבע לא נקרא
export const CASE_STATUS = { 'פתיחת תיק': '#C4CDE4', 'קריאת תיק': '#10B9D0', 'איסוף מידע': '#56A9E6', 'דדליין': '#EE4261', 'אישור טיוטה': '#ED925C', 'הגשה': '#A575DE', 'מעקב': '#E9BC49', 'נסגר': '#53C65E' };

// ---------- רשימות בחירה בלי צבע (בארגז החול הן מוצגות בלי רקע) ----------
export const PROJECT_TYPES = ['תכנון', 'ביצוע', 'יזמות', 'משפטי'];
export const ROUTES = ['היתר בנייה', 'שינוי תב"ע'];
export const CLIENT_KINDS = ['חברה בקבוצה', 'לקוח חיצוני', 'פרטי'];
// "אדריכל / שרטט" הוא ערך אחד
export const SUPPLIER_KINDS = ['יועץ', 'אדריכל / שרטט', 'קבלן משנה', 'ספק חומרים', 'עירייה ורשות', 'בנק', 'אחר'];
export const CONTACT_KINDS = ['איש קשר', 'מנהל עבודה'];
export const PAY_TERMS = ['שוטף', 'שוטף+30', 'שוטף+60', 'שוטף+90'];
export const CINV_DOC_TYPES = ['דרישת תשלום', 'חשבונית מס', 'חשבונית מס קבלה'];
// רשימה זמנית לדוגמה בארגז החול. הרשימה האמיתית תגיע מהמחלקה המשפטית
export const CASE_KINDS = ['ייצוג מול רשות', 'חוזים', 'תביעה', 'מקרקעין', 'אחר'];

// ---------- דפים ב-Origami (הפס הכחול), באותו סדר כמו בארגז החול ----------
// בארגז החול לחלק מהדפים יש סיומת עם שם הלקוח. במדריך הציבורי היא לא מוצגת.
// הקטגוריה "ראשי" היא של חשבון הניסיון: יש בה "דאשבורד" ו"משימות" כלליים, שאינם חלק מהמערכת.
export const PAGES = ['שלבים', 'תיקים משפטיים', 'הסכמים', 'אבני דרך לתשלום', 'חשבוניות לקוח', 'חשבוניות ספק', 'ספקים', 'פרויקטים', 'משימות', 'לקוחות', 'אנשי קשר', 'מדריך הצוות'];
export const CATS = ['ראשי', CLIENT.category];

// ---------- פרויקטים ----------
export const PROJECTS = {
  rambam: { num: '1', name: 'רמב"ם 12', status: 'פעיל', client: 'יזמות הגליל בע"מ', type: 'תכנון, ביצוע, משפטי', companies: COMPANIES.join(', '), city: 'חדרה', address: 'רחוב רמב"ם 12-14', authority: 'הוועדה המקומית לתכנון', block: '10012', parcel: '45', online: '2026-0457', mgrPlan: P.yoav, mgrExec: P.uri, mgrLegal: P.inbal, foreman: 'יוסי מזרחי', participants: 'דנה שגיא', opened: '01/09/2026', due: '31/12/2028', actualEnd: '', folder: 'תיקיית הפרויקט ב-OneDrive', income: '300,000', expense: '9,500', profit: '290,500', pct: '96.8' },
  karem: { num: '2', name: 'בית הכרם 5', status: 'בבחינה', client: 'משפחת לוי', type: 'תכנון', companies: COMPANIES[1], city: 'ירושלים', address: 'בית הכרם 5', opened: '15/11/2026', income: '0', expense: '0', profit: '0', pct: '0' },
};
export const project = (k, over = {}) => ({ id: k, cells: { ...PROJECTS[k], ...over } });
// עמודות הטבלה בדף "פרויקטים". בארגז החול יש 24 עמודות. כאן חלק מהן, באותו סדר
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
// הטבלה "שלבי <מחלקה>" בכרטיס הפרויקט (תכנון, ביצוע, משפטי, מכר). זהה לארגז החול
export const STAGE_COLS = [
  { id: 'name', name: 'שם שלב', w: 190 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: STAGE_STATUS, w: 92 },
  { id: 'order', name: 'סדר', w: 46 },
  { id: 'owner', name: 'אחראי', type: 'people', w: 110 },
  { id: 'milestone', name: 'אבן דרך לתשלום', w: 150 },
  { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  { id: 'open', name: 'משימות פתוחות', type: 'num', w: 92 },
];
// הטבלה בדף "שלבים". בארגז החול יש גם תאריך התחלה, סיום בפועל, "פתוח (1/0)" ומשימות פתוחות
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
  t6: tk('טיוטת הסכם יזם לבדיקת עו"ד הצד השני', 'בטיפול', P.inbal, '20/12/2026', 'משפטי', 'הסכם עם היזם ובעלי הקרקע', { legalCase: '1' }),
  t7: tk('הכנת מחירון ראשוני לדירות', 'חדש', P.rotem, '31/03/2027', 'מכר', 'שיווק מוקדם'),
};
export const task = (k, over = {}) => ({ id: k, cells: { ...TASKS[k], ...over } });
// עמודות משימה לטבלאות בתוך כרטיסים. כל עמודה כאן קיימת בארגז החול.
// TASK_COLS הוא מאגר שהפרקים בוחרים ממנו לפי מזהה. לכל טבלה אמיתית יש רשימה משלה למטה.
const TC = {
  name: { id: 'name', name: 'שם משימה', w: 210 },
  status: { id: 'status', name: 'סטטוס', type: 'status', labels: TASK_STATUS, w: 130 },
  owner: { id: 'owner', name: 'אחראי פנימי', type: 'people', w: 110 },
  due: { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  dept: { id: 'dept', name: 'מחלקה', type: 'status', labels: DEPT, w: 76 },
  stage: { id: 'stage', name: 'שלב', w: 130 },
  legalCase: { id: 'legalCase', name: 'תיק משפטי', w: 80 },
  ball: { id: 'ball', name: 'הכדור אצל', w: 96 },
  body: { id: 'body', name: 'גוף', w: 150 },
  open: { id: 'open', name: 'פתוחה', type: 'num', w: 56 },
  late: { id: 'late', name: 'באיחור', type: 'check', w: 60 },
  lateDays: { id: 'lateDays', name: 'ימי איחור', type: 'num', w: 70 },
};
const tcols = (...ids) => ids.map((id) => ({ ...TC[id] }));
export const TASK_COLS = tcols('name', 'status', 'owner', 'due', 'stage', 'ball', 'late', 'open');
// כרטיס הפרויקט, "משימות תכנון" / "משימות ביצוע" / "משימות מכר"
export const TASK_PROJECT_COLS = tcols('name', 'status', 'owner', 'due', 'stage', 'ball', 'late');
// כרטיס הפרויקט, "משימות משפטי" (עם תיק משפטי)
export const TASK_LEGAL_COLS = tcols('name', 'status', 'owner', 'due', 'stage', 'legalCase', 'ball', 'late');
// כרטיס הפרויקט, לשונית "כל המשימות הפתוחות"
export const TASK_OPEN_COLS = tcols('name', 'status', 'owner', 'due', 'dept', 'ball', 'body', 'late', 'lateDays');
// כרטיס השלב, לשונית "משימות השלב"
export const TASK_STAGE_COLS = tcols('name', 'status', 'owner', 'due', 'ball', 'body', 'open', 'late');
// כרטיס התיק המשפטי, לשונית "משימות התיק"
export const TASK_CASE_COLS = tcols('name', 'status', 'owner', 'due', 'ball', 'late');
// הטבלה בדף "משימות". בארגז החול יש גם תיק משפטי, מבצע בשטח ופתוחה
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
  // party נשאר לתאימות לאחור. בארגז החול אין שדה "לקוח / ספק": יש שני שדות נפרדים, "לקוח" ו"ספק"
  inc: { name: 'הסכם תכנון וליווי עם יזמות הגליל', dir: 'הכנסה', company: COMPANIES[1], project: 'רמב"ם 12', client: 'יזמות הגליל בע"מ', supplier: '', party: 'יזמות הגליל בע"מ', amount: '300,000', signed: '25/08/2026', msTotal: '300,000' },
  exp: { name: 'הסכם קונסטרוקציה עם קונסטרוקציות אלון', dir: 'הוצאה', company: COMPANIES[1], project: 'רמב"ם 12', client: '', supplier: 'קונסטרוקציות אלון', party: 'קונסטרוקציות אלון', amount: '60,000', signed: '10/09/2026', msTotal: '60,000' },
};
export const agreement = (k, over = {}) => ({ id: k, cells: { ...AGREEMENTS[k], ...over } });
// הטבלה "הסכמים" בכרטיס הפרויקט. בדף "הסכמים" יש גם פרויקט ותאריך חתימה (AGREEMENT_PAGE_COLS)
export const AGREEMENT_COLS = [
  { id: 'name', name: 'שם הסכם', w: 220 },
  { id: 'dir', name: 'כיוון', type: 'status', labels: DIRECTION, w: 72 },
  { id: 'company', name: 'חברה מתקשרת', w: 110 },
  { id: 'client', name: 'לקוח', w: 120 },
  { id: 'supplier', name: 'ספק', w: 130 },
  { id: 'amount', name: 'סכום הסכם', type: 'num', w: 86 },
  { id: 'msTotal', name: 'סה"כ אבני דרך', type: 'num', w: 96 },
];
export const AGREEMENT_PAGE_COLS = [
  ...AGREEMENT_COLS.slice(0, 3),
  { id: 'project', name: 'פרויקט', w: 80 },
  ...AGREEMENT_COLS.slice(3, 6),
  { id: 'signed', name: 'תאריך חתימה', type: 'date', w: 90 },
  AGREEMENT_COLS[6],
];
export const MILESTONES = {
  m1: { name: 'מקדמה 10%', agreement: 'הסכם תכנון וליווי', dir: 'הכנסה', status: 'שולם', amount: '30,000', pct: '10', advance: true, due: '01/09/2026', openStages: '0' },
  m2: { name: 'פתיחת בקשה להיתר', agreement: 'הסכם תכנון וליווי', dir: 'הכנסה', status: 'ממתין', amount: '120,000', pct: '40', due: '31/01/2027', openStages: '2' },
  m3: { name: 'החלטת ועדה', agreement: 'הסכם תכנון וליווי', dir: 'הכנסה', status: 'ממתין', amount: '150,000', pct: '50', due: '30/06/2027', openStages: '3' },
  x1: { name: 'חישובים סטטיים', agreement: 'הסכם קונסטרוקציה', dir: 'הוצאה', status: 'ממתין', amount: '20,000', pct: '33', due: '31/08/2027', openStages: '1' },
  x2: { name: 'תוכניות עבודה קונסטרוקציה', agreement: 'הסכם קונסטרוקציה', dir: 'הוצאה', status: 'ממתין', amount: '20,000', pct: '33', due: '31/12/2027', openStages: '1' },
  x3: { name: 'פיקוח עליון עד גמר', agreement: 'הסכם קונסטרוקציה', dir: 'הוצאה', status: 'ממתין', amount: '20,000', pct: '34', due: '31/12/2028', openStages: '1' },
};
// שדות שבארגז החול באים מההסכם (פרויקט, חברה) או מחושבים (סכום להכנסה)
Object.values(MILESTONES).forEach((m) => {
  m.project = 'רמב"ם 12';
  m.company = COMPANIES[1];
  m.incomeAmt = m.dir === 'הכנסה' ? m.amount : '0';
});
export const milestone = (k, over = {}) => ({ id: k, cells: { ...MILESTONES[k], ...over } });
const MC = {
  name: { id: 'name', name: 'שם אבן דרך', w: 170 },
  agreement: { id: 'agreement', name: 'הסכם', w: 130 },
  status: { id: 'status', name: 'סטטוס', type: 'status', labels: MILESTONE_STATUS, w: 104 },
  amount: { id: 'amount', name: 'סכום', type: 'num', w: 76 },
  pct: { id: 'pct', name: 'אחוז מההסכם', type: 'num', w: 90 },
  advance: { id: 'advance', name: 'מקדמה', type: 'check', w: 60 },
  due: { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  dir: { id: 'dir', name: 'כיוון', type: 'status', labels: DIRECTION, w: 72 },
  openStages: { id: 'openStages', name: 'שלבים פתוחים', type: 'num', w: 90 },
};
const mcols = (...ids) => ids.map((id) => ({ ...MC[id] }));
// הטבלה "אבני דרך לתשלום" בכרטיס הפרויקט, באותו סדר כמו בארגז החול
export const MILESTONE_COLS = mcols('name', 'agreement', 'status', 'amount', 'due', 'dir', 'openStages');
// כרטיס ההסכם, לשונית "אבני דרך" ("אבני הדרך של ההסכם")
export const MILESTONE_AGR_COLS = mcols('name', 'status', 'amount', 'pct', 'advance', 'due', 'openStages');
// הדף "אבני דרך לתשלום". בארגז החול יש גם פרויקט, חברה וסכום להכנסה
export const MILESTONE_PAGE_COLS = mcols('name', 'agreement', 'status', 'amount', 'pct', 'advance', 'due', 'dir', 'openStages');

// ---------- חשבוניות ----------
export const CINVOICES = {
  // מועד תשלום = סוף החודש של תאריך ההפקה, ועוד הימים שבתנאי התשלום (שוטף+30: 30/09 ועוד 30 יום)
  c1: { num: '30001', docType: 'חשבונית מס קבלה', company: COMPANIES[1], milestone: 'מקדמה 10%', client: 'יזמות הגליל בע"מ', project: 'רמב"ם 12', amount: '30,000', paid: '30,000', date: '01/09/2026', late: false, terms: 'שוטף+30', payDate: '30/10/2026', status: 'שולם', left: '0' },
};
export const SINVOICES = {
  // תנאי התשלום באים מכרטיס הספק (שדה מצביע)
  v1: { num: '5531', company: COMPANIES[1], supplier: 'מדידות הצפון', project: 'רמב"ם 12', milestone: '', amount: '3,500', date: '16/09/2026', terms: 'שוטף+30', payDate: '30/10/2026', status: 'שולמה' },
  v2: { num: 'A-118', company: COMPANIES[1], supplier: 'קונסטרוקציות אלון', project: 'רמב"ם 12', milestone: '', amount: '6,000', date: '20/11/2026', terms: 'שוטף+60', payDate: '29/01/2027', status: 'התקבלה' },
};
export const cinv = (k, over = {}) => ({ id: k, cells: { ...CINVOICES[k], ...over } });
export const sinv = (k, over = {}) => ({ id: k, cells: { ...SINVOICES[k], ...over } });
const CC = {
  num: { id: 'num', name: 'מספר מסמך', w: 82 },
  docType: { id: 'docType', name: 'סוג מסמך', w: 118 },
  company: { id: 'company', name: 'חברה מנפיקה', w: 110 },
  status: { id: 'status', name: 'סטטוס', type: 'status', labels: CINV_STATUS, w: 96 },
  client: { id: 'client', name: 'לקוח', w: 120 },
  project: { id: 'project', name: 'פרויקט', w: 80 },
  milestone: { id: 'milestone', name: 'אבן דרך', w: 100 },
  amount: { id: 'amount', name: 'סכום', type: 'num', w: 72 },
  paid: { id: 'paid', name: 'שולם', type: 'num', w: 72 },
  date: { id: 'date', name: 'תאריך הפקה', type: 'date', w: 86 },
  late: { id: 'late', name: 'באיחור', type: 'check', w: 60 },
  terms: { id: 'terms', name: 'תנאי תשלום', w: 84 },
  payDate: { id: 'payDate', name: 'מועד תשלום', type: 'date', w: 88 },
  left: { id: 'left', name: 'נותר לתשלום', type: 'num', w: 88 },
};
const ccols = (...ids) => ids.map((id) => ({ ...CC[id] }));
// הדף "חשבוניות לקוח". בארגז החול יש 14 עמודות. כאן חלק מהן, באותו סדר
export const CINV_COLS = ccols('num', 'docType', 'status', 'client', 'milestone', 'amount', 'paid', 'date', 'payDate', 'left');
// כרטיס הפרויקט, לשונית "כספים", הטבלה "חשבוניות לקוח"
export const CINV_PROJECT_COLS = ccols('num', 'docType', 'status', 'milestone', 'amount', 'paid', 'payDate');
const SC = {
  num: { id: 'num', name: 'מספר חשבונית', w: 96 },
  company: { id: 'company', name: 'חברה משלמת', w: 110 },
  status: { id: 'status', name: 'סטטוס', type: 'status', labels: SINV_STATUS, w: 170 },
  supplier: { id: 'supplier', name: 'ספק', w: 130 },
  project: { id: 'project', name: 'פרויקט', w: 80 },
  milestone: { id: 'milestone', name: 'אבן דרך', w: 100 },
  amount: { id: 'amount', name: 'סכום', type: 'num', w: 72 },
  date: { id: 'date', name: 'תאריך חשבונית', type: 'date', w: 96 },
  terms: { id: 'terms', name: 'תנאי תשלום', w: 84 },
  payDate: { id: 'payDate', name: 'מועד תשלום', type: 'date', w: 88 },
};
const scols = (...ids) => ids.map((id) => ({ ...SC[id] }));
// הדף "חשבוניות ספק". בארגז החול יש גם פרויקט ואבן דרך
export const SINV_COLS = scols('num', 'company', 'status', 'supplier', 'amount', 'date', 'terms', 'payDate');
// כרטיס הפרויקט, לשונית "כספים", הטבלה "חשבוניות ספק"
export const SINV_PROJECT_COLS = scols('num', 'status', 'supplier', 'amount', 'date', 'payDate');

// ---------- תיקים משפטיים ----------
export const CASES = {
  // "סוג תיק" הוא נושא משפטי (רשימה זמנית). תיק של פרויקט מול תיק כללי נקבע לפי השדה "פרויקט", לא לפי הסוג
  k1: { num: '1', subject: 'הסכם יזם ובעלי קרקע, רמב"ם 12', kind: 'מקרקעין', status: 'איסוף מידע', project: 'רמב"ם 12', client: 'יזמות הגליל בע"מ', owner: P.inbal, opened: '01/09/2026', deadline: '20/12/2026', closed: '' },
  k2: { num: '1001', subject: 'תביעה קטנה של ספק לשעבר', kind: 'תביעה', status: 'פתיחת תיק', project: '', client: '', owner: P.inbal, opened: '01/12/2026', deadline: '10/01/2027', closed: '' },
};
export const legalCase = (k, over = {}) => ({ id: k, cells: { ...CASES[k], ...over } });
const KC = {
  num: { id: 'num', name: 'מספר תיק', w: 76 },
  subject: { id: 'subject', name: 'נושא התיק', w: 210 },
  kind: { id: 'kind', name: 'סוג תיק', w: 96 },
  status: { id: 'status', name: 'סטטוס', type: 'status', labels: CASE_STATUS, w: 100 },
  project: { id: 'project', name: 'פרויקט', w: 90 },
  client: { id: 'client', name: 'לקוח', w: 120 },
  owner: { id: 'owner', name: 'אחראית', type: 'people', w: 100 },
  opened: { id: 'opened', name: 'תאריך פתיחה', type: 'date', w: 90 },
  deadline: { id: 'deadline', name: 'דדליין', type: 'date', w: 86 },
};
const kcols = (...ids) => ids.map((id) => ({ ...KC[id] }));
// הדף "תיקים משפטיים". בארגז החול יש גם לקוח, תאריך פתיחה ותאריך סגירה
export const CASE_COLS = kcols('num', 'subject', 'kind', 'status', 'project', 'owner', 'deadline');
// כרטיס הפרויקט, לשונית "משפטי", הטבלה "תיקים משפטיים של הפרויקט"
export const CASE_PROJECT_COLS = kcols('num', 'subject', 'kind', 'status', 'owner', 'deadline');

// ---------- לקוחות, ספקים ואנשי קשר ----------
// בארגז החול ללקוח אין שדה "עיר". יש "כתובת" (address). city נשאר לתאימות לאחור
export const CLIENTS = {
  galil: { name: 'יזמות הגליל בע"מ', kind: 'לקוח חיצוני', taxId: '', address: 'חיפה', city: 'חיפה', terms: 'שוטף+30' },
  levi: { name: 'משפחת לוי', kind: 'פרטי', taxId: '', address: 'ירושלים', city: 'ירושלים', terms: 'שוטף+60' },
  self: { name: COMPANIES[0], kind: 'חברה בקבוצה', taxId: '', address: 'תל אביב', city: 'תל אביב', terms: 'שוטף' },
};
// עירייה ורשות נשמרות כספק מסוג "עירייה ורשות"
export const SUPPLIERS = {
  alon: { name: 'קונסטרוקציות אלון', kind: 'יועץ', field: 'קונסטרוקציה', terms: 'שוטף+60' },
  vaada: { name: 'הוועדה המקומית לתכנון', kind: 'עירייה ורשות', field: 'רישוי בנייה', terms: 'שוטף' },
  north: { name: 'מדידות הצפון', kind: 'יועץ', field: 'מדידות', terms: 'שוטף+30' },
};
// לאיש קשר יש שני שדות קישור נפרדים: "לקוח" ו"ספק". org נשאר לתאימות לאחור (מה שמלא מהשניים)
export const CONTACTS = {
  ronit: { name: 'רונית כהן', role: 'בודקת תוכניות', kind: 'איש קשר', client: '', supplier: 'הוועדה המקומית לתכנון', org: 'הוועדה המקומית לתכנון' },
  yossi: { name: 'יוסי מזרחי', role: 'מנהל עבודה', kind: 'מנהל עבודה', client: '', supplier: '', org: '' },
  alon: { name: 'אלון ברק', role: 'מהנדס קונסטרוקציה', kind: 'איש קשר', client: '', supplier: 'קונסטרוקציות אלון', org: 'קונסטרוקציות אלון' },
  dana: { name: 'דנה שגיא', role: 'מודדת', kind: 'איש קשר', client: '', supplier: 'מדידות הצפון', org: 'מדידות הצפון' },
};
// עמודות הדפים "לקוחות", "ספקים" ו"אנשי קשר", באותו סדר כמו בארגז החול (בלי טלפון ומייל, שאין בנתוני הדוגמה)
export const CLIENT_COLS = [
  { id: 'name', name: 'שם', w: 170 },
  { id: 'kind', name: 'סוג לקוח', w: 110 },
  { id: 'address', name: 'כתובת', w: 110 },
  { id: 'terms', name: 'תנאי תשלום', w: 96 },
];
export const SUPPLIER_COLS = [
  { id: 'name', name: 'שם', w: 170 },
  { id: 'kind', name: 'סוג ספק', w: 110 },
  { id: 'field', name: 'תחום', w: 110 },
  { id: 'terms', name: 'תנאי תשלום', w: 96 },
];
export const CONTACT_COLS = [
  { id: 'name', name: 'שם מלא', w: 120 },
  { id: 'role', name: 'תפקיד', w: 130 },
  { id: 'kind', name: 'סוג', w: 90 },
  { id: 'client', name: 'לקוח', w: 140 },
  { id: 'supplier', name: 'ספק', w: 160 },
];
export const row = (map, k, over = {}) => ({ id: k, cells: { ...map[k], ...over } });
