// פרק: איך המערכת בנויה. הקטגוריה והדפים ב-Origami, הפירמידה, מספר אחד לכל המחלקות,
// חברות מול מחלקות, 11 הישויות, ומי עושה מה.
import { D, page, flowBox, noteAt, screens, who, pills, el } from '../kit.js';
import { CLIENT } from '../../config.js';

// מקומות על הבמה: דף Origami למעלה (רוחב מלא, כדי שכל הדפים בפס ייכנסו), ומתחתיו אזור הסבר
const TOP = { x: 16, y: 16, w: 1008, h: 286 };
const LOW = { x: 16, y: 318, w: 1008 };
// עמודות דף המשימות, צרות מעט כדי שכולן ייכנסו בלי לקצר תאריכים
const W = { name: 180, status: 130, owner: 104, due: 86, project: 76, dept: 70, stage: 110, ball: 90 };
const TASK_COLS = D.TASK_PAGE_COLS.filter((c) => W[c.id]).map((c) => ({ ...c, w: W[c.id] }));

// פתק פנימי בתוך מכל (בלי מיקום מוחלט)
const card = (html, tone = '') => `<div class="snote ${tone}" style="position:static;box-shadow:none">${html}</div>`;
const list = (items) => `<div style="display:flex;flex-wrap:wrap;gap:4px 6px;margin-top:6px">${items.map((t) => `<span style="padding:2px 8px;border-radius:6px;background:var(--panel);border:1px solid var(--line);font-size:12px;white-space:nowrap">${t}</span>`).join('')}</div>`;
function row(stage, cols, inner, pos = LOW) {
  const n = el('div', '', inner);
  n.style.cssText = `display:grid;grid-template-columns:${cols};gap:12px;align-items:stretch`;
  stage.put(n, pos);
  return n;
}

// מי עושה מה (לפי פרק המשתמשים באפיון, עם השמות הבדויים)
const PEOPLE = [
  { name: D.P.rotem, role: 'סמנכ"לית', does: 'ניהול ותכנון, כל הפרויקטים', ok: true },
  { name: D.P.michal, role: 'מנהלת המשרד', does: 'פותחת פרויקטים ועוקבת אחרי המשימות. רואה גם כספים', ok: true },
  { name: D.P.yoav, role: 'תכנון', does: 'שלבים ומשימות של התכנון' },
  { name: D.P.uri, role: 'מנהל ביצוע', does: 'משימות ביצוע, ואישור ראשון של חשבוניות ספק' },
  { name: D.P.inbal, role: 'משפטי', does: 'תיקים משפטיים ומשימות משפטיות' },
  { name: D.P.noa, role: 'כספים', does: 'אבני דרך, חשבוניות לקוח וחשבוניות ספק' },
];
const initials = (n) => n.split(' ').map((w) => w[0]).join('');
const personHTML = (p) => card(`
  <div style="display:flex;align-items:center;gap:8px">
    <i style="flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:700;background:var(--accent-soft);color:var(--accent)">${initials(p.name)}</i>
    <div style="min-width:0"><b style="display:block;white-space:nowrap">${p.name}</b><span style="font-size:12px;color:var(--muted)">${p.role}</span></div>
    ${p.ok ? `<span class="pill" style="background:${D.TASK_STATUS['מאושר']};margin-inline-start:auto">מאשרת</span>` : ''}
  </div>
  <div style="font-size:12px;margin-top:6px">${p.does}</div>`);

export const introChapter = {
  id: 'intro', part: 'start', icon: 'board', minutes: 4,
  boards: ['structure'],
  title: 'איך המערכת בנויה',
  why: 'איפה כל דבר נמצא, איך העבודה מסודרת, ומי עושה מה',
  scene(stage) {
    const proj = page(stage, { page: 'פרויקטים', columns: D.PROJECT_COLS, rows: [D.project('rambam'), D.project('karem')], newLabel: 'פרויקט חדש' }, TOP);
    const tasks = page(stage, { page: 'משימות', columns: TASK_COLS, rows: ['t1', 't2', 't5', 't6', 't7'].map((k) => D.task(k)), newLabel: 'משימה חדשה', total: 11 }, TOP);

    const tip = noteAt(stage, `<h5>כל דף בסרגל הוא ישות</h5>"פרויקטים", "שלבים", "משימות" ועוד. נכנסים לדף, ורואים את כל הרשומות שלו בטבלה. העיפרון ליד שורה פותח את הכרטיס שלה.`, { ...LOW, w: 460 }, { tone: 'second' });
    const dept = noteAt(stage, `<h5>זה לוח המשימות: ישות אחת, ארבע מחלקות</h5><div class="row">${pills(D.DEPT, Object.keys(D.DEPT))}</div><div style="margin-top:8px">המחלקה היא שדה במשימה, ולא דף נפרד. לכן כל לשונית בכרטיס הפרויקט מראה רק את המשימות של המחלקה שלה.</div>`, { ...LOW, w: 520 }, { tone: 'second' });

    const pyr = flowBox(stage, { title: 'הפירמידה של רמב"ם 12', nodes: [
      { id: 'p', icon: 'board', title: 'פרויקט', sub: 'רמב"ם 12, מספר 1' },
      { id: 'r', icon: 'flow', title: 'מסלול', sub: 'היתר בנייה: 12 שלבים' },
      { id: 's', icon: 'calendar', title: 'שלב', sub: 'תיק מידע' },
      { id: 't', icon: 'check', title: 'משימה', sub: 'להזמין מפה טופוגרפית' },
      { id: 'u', icon: 'tag', title: 'תת משימה', sub: 'לשלוח למודדת נסח טאבו' },
    ] }, LOW);

    const num = noteAt(stage, `<h5>רמב"ם 12 הוא פרויקט מספר 1</h5>אותו מספר בכל המחלקות. בכרטיס יש לשונית לכל מחלקה:<div class="row">${pills(D.DEPT, Object.keys(D.DEPT))}</div><div style="margin-top:6px">ועוד "פרטים", "כספים" ו"כל המשימות הפתוחות".</div>`, { ...LOW, w: 520 }, { tone: 'second' });

    const comp = row(stage, '1fr 1fr',
      card(`<h5>חברות: על שם מי הכסף</h5>${list(D.COMPANIES)}<div style="margin-top:8px">מופיעות בהסכמים, באבני הדרך ובחשבוניות, ובשדה "חברות מעורבות" בפרויקט.</div>`, 'accent')
      + card(`<h5>מחלקות: איזה סוג עבודה</h5><div class="row">${pills(D.DEPT, Object.keys(D.DEPT))}</div><div style="margin-top:8px">מופיעות בשלבים ובמשימות, ובלשוניות של כרטיס הפרויקט.</div>`, 'second'));

    const ent = row(stage, '6fr 4fr 3fr',
      card(`<h5>ליבה</h5>${list(['פרויקטים', 'שלבים', 'משימות', 'לקוחות', 'ספקים', 'אנשי קשר'])}<div style="margin-top:8px">הפרויקט, העבודה בו, ומי שעובדים מולו.</div>`)
      + card(`<h5>כסף</h5>${list(['הסכמים', 'אבני דרך לתשלום', 'חשבוניות לקוח', 'חשבוניות ספק'])}<div style="margin-top:8px">שרשרת אחת: הסכם, אבני דרך, חשבונית, תשלום.</div>`)
      + card(`<h5>משפטי</h5>${list(['תיקים משפטיים'])}<div style="margin-top:8px">לתיק יש סטטוסים ודדליין משלו.</div>`));

    const ppl = row(stage, 'repeat(4, 1fr)', PEOPLE.map(personHTML).join('')
      + card(`<b>גורמים חיצוניים</b><div style="font-size:12px;margin-top:6px">יועצים, קבלנים, ספקים ועובדי הרשות. לא משתמשים במערכת, ולא מקבלים ממנה שום הודעה.</div>`, 'warn')
      + card(`<b>${CLIENT.name}</b><div style="font-size:12px;margin-top:6px">6 עד 7 משתמשים, לכל אחד משתמש משלו.</div>`), { ...LOW, y: LOW.y - 4 });

    // מעבר בין הדפים למעלה ובין ההסברים למטה. דף מוסתר לא תופס לחיצות
    const tops = [proj.root, tasks.root];
    const swapTop = screens(...tops);
    const top = async (n) => { tops.forEach((r) => (r.style.pointerEvents = r === n ? '' : 'none')); await swapTop(n); };
    const low = screens(tip, dept, pyr.root, num, comp, ent, ppl);
    return { proj, tasks, top, low, tip, dept, pyr, num, comp, ent, ppl };
  },
  steps: [
    {
      title: 'הכול במקום אחד: הקטגוריה של הקבוצה',
      text: `המערכת נמצאת ב-Origami. בתפריט העליון לוחצים על "${CLIENT.category}", ומתחתיו נפתח סרגל הדפים. כל דף הוא [[ישות]], וכל שורה בטבלה היא [[רשומה]].`,
      where: `בתפריט העליון: "${CLIENT.category}", ומתחתיו סרגל הדפים.`,
      note: 'בתפריט העליון יש גם "ראשי". זו קטגוריה שבאה עם חשבון Origami, ולא חלק מהמערכת שלנו. כל העבודה נמצאת בקטגוריה של הקבוצה.',
      async run(s, fx) {
        await s.top(s.proj.root);
        await s.low(s.tip);
        await fx.point(s.proj.root.querySelector('.og-cat.on'));
        await fx.point(s.proj.page('פרויקטים'));
        await fx.point(s.proj.row('rambam'), { dx: 0.8 });
      },
      focus: (s) => [s.proj.root.querySelector('.og-cat.on'), s.proj.root.querySelector('.og-sub')],
    },
    {
      title: 'נסו בעצמכם: מעבר לדף "משימות"',
      text: `${who('you', 'אתם')} לוחצים על "משימות" בפס. זה לוח המשימות של המערכת: המשימות של כל הפרויקטים ושל כל המחלקות, בישות אחת. העמודה "[[מחלקה]]" אומרת של מי כל משימה.`,
      todo: 'מחפשים משימה מסוימת עם המשפך שליד "משימה חדשה", למשל לפי פרויקט או לפי מחלקה.',
      noteTone: 'warn',
      note: `גם תחת "ראשי" יש דף "משימות", וגם "דאשבורד". הם באו עם חשבון Origami ואינם שלנו. המשימות שלנו נמצאות רק בדף "משימות" שבקטגוריה "${CLIENT.category}".`,
      async run(s, fx) {
        await s.top(s.proj.root);
        await fx.invite(s.proj.page('משימות'), 'לחצו על "משימות" בפס');
        await s.top(s.tasks.root);
        await s.low(s.dept);
        await fx.point(s.tasks.colHead('dept'));
      },
      focus: (s) => [s.tasks.page('משימות'), s.tasks.colHead('dept')],
    },
    {
      title: 'הפירמידה: פרויקט, מסלול, שלבים, משימות',
      text: `העבודה בנויה כמו [[פירמידה]]. לכל פרויקט יש [[מסלול]], המסלול קובע אילו שלבים נפתחים, בכל שלב יש משימות, ובכל משימה יש תתי משימות. אין רמה חמישית.`,
      note: '"סוג פרויקט" אומר אילו מחלקות עובדות עליו. המסלול נבחר בתכנון: "היתר בנייה" או "שינוי תב"ע".',
      async run(s) {
        await s.top(s.proj.root);
        await s.low(s.pyr.root);
        s.pyr.reset();
        await s.pyr.run(['p', 'r', 's', 't', 'u']);
      },
      focus: (s) => s.pyr.root,
    },
    {
      title: 'פרויקט אחד, מספר אחד, לכל המחלקות',
      text: `${who('sys', 'המערכת')} נותנת לכל פרויקט חדש [[מספר רץ]]. התכנון, הביצוע, המשפטי, המכר והכספים עובדים עם אותו מספר, בכרטיס אחד, עם [[לשונית]] לכל מחלקה.`,
      where: 'העמודה "מספר פרויקט" בדף "פרויקטים".',
      async run(s, fx) {
        await s.top(s.proj.root);
        await s.low(s.num);
        await fx.point(s.proj.cell('rambam', 'num'));
      },
      focus: (s) => [s.proj.cell('rambam', 'num'), s.num],
    },
    {
      title: 'חברה זה לא מחלקה',
      text: `בקבוצה שלוש חברות, ובעבודה ארבע מחלקות. [[חברה]] אומרת על שם מי הכסף נכנס או יוצא. [[מחלקה]] אומרת איזה סוג עבודה זו.`,
      note: 'פרויקט אחד יכול לערב כמה חברות. ברמב"ם 12 מעורבות שלושתן, וכל הסכם וכל חשבונית משויכים לחברה אחת.',
      async run(s) {
        await s.top(s.proj.root);
        await s.low(s.comp);
      },
      focus: (s) => s.comp,
    },
    {
      title: '11 ישויות, בשלוש משפחות',
      text: 'הליבה: הפרויקט, העבודה בו, ומי שעובדים מולו. הכסף: שרשרת אחת, מהסכם דרך אבני דרך ועד חשבונית. המשפטי: התיקים המשפטיים, עם סטטוסים ודדליין משלהם.',
      where: 'כל ישות היא דף בפס. הדף האחרון, "מדריך הצוות", הוא המדריך הזה.',
      async run(s, fx) {
        await s.top(s.proj.root);
        await s.low(s.ent);
        for (const p of ['פרויקטים', 'הסכמים', 'תיקים משפטיים']) await fx.point(s.proj.page(p), { ms: 520 });
      },
      focus: (s) => s.ent,
    },
    {
      title: 'מי עושה מה',
      text: `לכל אחד בצוות משתמש משלו, וכל אחד עובד בחלק שלו. רק ${D.P.rotem} ו${D.P.michal} יכולות לסמן משימה "מאושר".`,
      noteTone: 'warn',
      note: 'גורמים חיצוניים לא מקבלים שום הודעה אוטומטית. הם מופיעים רק כ[[אנשי קשר]], למשל בשדה [[הכדור אצל]]. בהקמה האמיתית הסטטוס "מאושר" נעול לכל השאר. בארגז החול הוא עוד לא נעול.',
      async run(s) {
        await s.top(s.proj.root);
        await s.low(s.ppl);
      },
      focus: (s) => s.ppl,
    },
  ],
};
