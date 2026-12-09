// פרק: המסע של פרויקט אחד. רמב"ם 12 מהפתיחה ועד החשבוניות, צעד אחד בכל שלב,
// עם הפניה לפרק שמסביר כל חלק. כתוב בכל צעד מי עושה אותו, ומה אוטומטי רק בהקמה האמיתית.
// משמאל ציר המסע, ומימין המסך של הצעד: כרטיס הפרויקט, ובו חלונות שנפתחים מעליו.
import { D, card, flowBox, bellAt, noteAt, show, out, hide, who } from '../kit.js';

const pr = D.PROJECTS.rambam;
const SCREEN = { x: 282, y: 16, w: 742, h: 496 };
const ORDER = ['open', 'stages', 'tasks', 'ok', 'ready', 'cinv', 'sinv'];

// עמודות צרות יותר מהרגיל, כי הכרטיס כאן לצד הציר. עמודה שערכה זהה בכל השורות לא מוצגת
const cols = (base, widths) => Object.entries(widths).map(([id, w]) => ({ ...base.find((c) => c.id === id), w }));
const STAGE_COLS = cols(D.STAGE_COLS, { name: 170, status: 92, milestone: 140, due: 86, open: 92 });
// משימות תכנון: כמו בארגז החול (שם משימה, סטטוס, אחראי פנימי, תאריך יעד, שלב, הכדור אצל, באיחור). "שלב" זהה בשתי השורות
const TASK_COLS = cols(D.TASK_PROJECT_COLS, { name: 180, status: 130, owner: 104, due: 86, ball: 90, late: 60 });
// אבני דרך: הסדר של ארגז החול (סטטוס, סכום, תאריך יעד, כיוון). "הסכם" זהה בכל השורות
const MS_COLS = cols(D.MILESTONE_COLS, { name: 150, status: 104, amount: 76, due: 86, dir: 66, openStages: 90 });
const AGR_COLS = cols(D.AGREEMENT_COLS, { name: 262, dir: 74, client: 120, supplier: 130, amount: 84, msTotal: 96 });
const CINV_COLS = cols(D.CINV_PROJECT_COLS, { num: 82, docType: 118, status: 96, milestone: 120, amount: 76, paid: 76, payDate: 88 });
const SINV_COLS = cols(D.SINV_PROJECT_COLS, { num: 96, status: 170, supplier: 130, amount: 72, date: 96, payDate: 88 });

// כרטיס בלי לשוניות, כמו בארגז החול: מסתירים את פס הלשוניות (פתרון מקומי, כמו בפרק החשבוניות)
const noTabs = (c) => { const t = c.root.querySelector('.ogc-tabs'); if (t) t.style.display = 'none'; return c; };
// החשבונית של אבן הדרך "פתיחת בקשה להיתר". מועד תשלום = סוף החודש של תאריך ההפקה ועוד 30 יום (שוטף+30)
const C2 = { num: '30002', docType: 'חשבונית מס', milestone: 'פתיחת בקשה להיתר', client: pr.client, project: pr.name, amount: '120,000', date: '01/02/2027', terms: 'שוטף+30', payDate: '30/03/2027', status: 'נשלח', left: '120,000' };
const V2 = D.SINVOICES.v2;

// כרטיס הפרויקט של המסע: אותן לשוניות כמו בכרטיס האמיתי, עם השלבים והמשימות של "תיק מידע"
function journeyCard(stage) {
  const tbl = (title, columns, newLabel, rows = []) => ({ id: title, title, table: { columns, rows, newLabel } });
  return card(stage, {
    entity: 'פרויקטים', mode: 'ערוך', pager: '1 - 2', active: 'plan',
    tabs: [
      { id: 'details', title: 'פרטים', groups: [] },
      { id: 'plan', title: 'תכנון', groups: [
        tbl('שלבי תכנון', STAGE_COLS, 'שלב חדש'),
        tbl('משימות תכנון', TASK_COLS, 'משימה חדשה'),
      ] },
      { id: 'exec', title: 'ביצוע', groups: [] },
      { id: 'legal', title: 'משפטי', groups: [] },
      { id: 'sales', title: 'מכר', groups: [] },
      { id: 'money', title: 'כספים', groups: [
        { id: 'kpi', title: 'כספים', fields: [
          { id: 'income', label: 'סה"כ הכנסות', value: pr.income, type: 'auto', w: 3 },
          { id: 'expense', label: 'סה"כ הוצאות', value: pr.expense, type: 'auto', w: 3 },
          { id: 'profit', label: 'רווח גולמי', value: pr.profit, type: 'auto', w: 3 },
          { id: 'pct', label: 'אחוז רווח', value: pr.pct, type: 'auto', w: 3 },
        ] },
        tbl('הסכמים', AGR_COLS, 'הסכם חדש', ['inc', 'exp'].map((k) => D.agreement(k))),
        tbl('אבני דרך לתשלום', MS_COLS, 'אבן דרך חדשה', ['m1', 'm2', 'm3'].map((k) => D.milestone(k))),
        tbl('חשבוניות לקוח', CINV_COLS, 'חשבונית חדשה', [D.cinv('c1')]),
        tbl('חשבוניות ספק', SINV_COLS, 'חשבונית חדשה', ['v1', 'v2'].map((k) => D.sinv(k))),
      ] },
      { id: 'open', title: 'כל המשימות הפתוחות', groups: [] },
    ],
  }, { ...SCREEN, h: 600 });
}

export const journeyChapter = {
  id: 'journey', part: 'start', icon: 'flow', minutes: 4,
  boards: [],
  title: 'המסע של פרויקט אחד',
  why: 'רמב"ם 12 מהרגע שנפתח ועד שהכסף זז: מי עושה מה, ומה קורה לבד',
  scene(stage) {
    const road = flowBox(stage, { title: 'המסע של רמב"ם 12', vertical: true, nodes: [
      { id: 'open', icon: 'board', title: 'פתיחת פרויקט', sub: 'בפרק "כרטיס הפרויקט"' },
      { id: 'stages', icon: 'flow', title: 'שלבים לפי המסלול', sub: 'בפרק "שלבים"' },
      { id: 'tasks', icon: 'user', title: 'עבודה במשימות', sub: 'בפרק "משימות ואישור"' },
      { id: 'ok', icon: 'check', title: 'אישור', sub: 'בפרק "משימות ואישור"' },
      { id: 'ready', icon: 'money', title: 'מוכן לחשבון', sub: 'בפרק "הסכמים ואבני דרך"' },
      { id: 'cinv', icon: 'chart', title: 'חשבונית ללקוח', sub: 'בפרק "חשבוניות לקוח וספק"' },
      { id: 'sinv', icon: 'chart', title: 'חשבונית מספק', sub: 'בפרק "חשבוניות לקוח וספק"' },
    ] }, { x: 16, y: 16, w: 254 });
    // ציר צפוף יותר, כדי שיהיה באותו גובה של הכרטיס
    road.root.querySelectorAll('.flow-edge').forEach((e) => (e.style.flexBasis = '9px'));
    road.root.querySelectorAll('.flow-node').forEach((n) => (n.style.padding = '7px 10px'));

    // צעד 1: פרויקט חדש
    const nc = card(stage, {
      entity: 'פרויקטים', mode: 'חדש',
      tabs: [{ id: 'details', title: 'פרטים', groups: [
        { id: 'main', title: 'פרטי הפרויקט', fields: [
          { id: 'num', label: 'מספר פרויקט', value: '', type: 'lock', w: 3 },
          { id: 'name', label: 'שם הפרויקט', value: '', req: true, w: 5 },
          { id: 'status', label: 'סטטוס כללי', value: '', type: 'status', labels: D.PROJECT_STATUS, req: true, w: 4 },
          { id: 'client', label: 'מזמין העבודה', value: '', type: 'link', req: true, w: 5 },
          { id: 'type', label: 'סוג פרויקט', value: '', req: true, w: 7 },
          { id: 'companies', label: 'חברות מעורבות', value: '', req: true, w: 12 },
        ] },
        { id: 'dates', title: 'תאריכים ותיקייה', fields: [
          { id: 'opened', label: 'תאריך פתיחה', value: '', type: 'date', w: 3 },
          { id: 'due', label: 'סיום מתוכנן', value: '', type: 'date', w: 3 },
          { id: 'actualEnd', label: 'סיום בפועל', value: '', type: 'date', w: 3 },
          { id: 'folder', label: 'נתיב התיקייה בשרת', value: '', w: 3 },
        ] },
        { id: 'place', title: 'מיקום ורשות', fields: [
          { id: 'city', label: 'עיר', value: '', w: 2 },
          { id: 'address', label: 'כתובת ומספרי בית', value: '', w: 3 },
          { id: 'authority', label: 'עירייה / רשות', value: '', type: 'link', w: 2 },
          { id: 'block', label: 'גוש', value: '', w: 1 },
          { id: 'parcel', label: 'חלקה', value: '', w: 1 },
          { id: 'online', label: 'מספר בקשה במערכת המקוונת', value: '', w: 3 },
        ] },
        { id: 'people', title: 'צוות', fields: [
          { id: 'mgrPlan', label: 'מנהל תכנון', value: '', type: 'people', w: 2 },
          { id: 'mgrExec', label: 'מנהל ביצוע', value: '', type: 'people', w: 2 },
          { id: 'mgrLegal', label: 'מנהל משפטי', value: '', type: 'people', w: 2 },
          { id: 'foreman', label: 'מנהל עבודה', value: '', type: 'link', w: 3 },
          { id: 'participants', label: 'משתתפים', value: '', type: 'link', w: 3 },
        ] },
      ] }],
    }, { ...SCREEN, h: 392 });
    const x1 = noteAt(stage, `<h5>מה יקרה אחרי השמירה</h5>בהקמה האמיתית אוטומציה ב-Make פותחת לבד תיקייה בשרת הקבצים של החברה, עם תת-תיקייה לכל מחלקה, וכותבת את הנתיב שלה בשדה "נתיב התיקייה בשרת". כשהסוג כולל "משפטי", נפתח גם תיק משפטי באותו מספר. בארגז החול האוטומציה עוד לא בנויה.`, { x: SCREEN.x, y: 420, w: SCREEN.w }, { tone: 'second' });

    // צעדים 2 עד 5: כרטיס הפרויקט
    const pc = journeyCard(stage);
    const bell = bellAt(stage, { x: SCREEN.x + 130, y: SCREEN.y - 1 });

    // צעד 6: חשבונית לקוח חדשה
    // חשבונית לקוח: בלי לשוניות, חמש קבוצות כמו בארגז החול
    // החלון גבוה מהכרטיס שמאחוריו, כדי שכל הקבוצות ייכנסו בלי גלילה
    const POP = { x: SCREEN.x + 12, y: SCREEN.y, w: SCREEN.w - 24, h: 608 };
    const ci = noTabs(card(stage, {
      entity: 'חשבוניות לקוח', mode: 'חדש',
      tabs: [{ id: 'd', title: 'פרטים', groups: [
        { id: 'doc', title: 'פרטי המסמך', fields: [
          { id: 'num', label: 'מספר מסמך', value: '', req: true, w: 3 },
          { id: 'docType', label: 'סוג מסמך', value: C2.docType, req: true, w: 3 },
          { id: 'company', label: 'חברה מנפיקה', value: D.COMPANIES[1], req: true, w: 3 },
          { id: 'status', label: 'סטטוס', value: C2.status, type: 'status', labels: D.CINV_STATUS, req: true, w: 3 },
        ] },
        { id: 'link', title: 'שיוך', fields: [
          { id: 'client', label: 'לקוח', value: C2.client, type: 'link', req: true, w: 4 },
          { id: 'project', label: 'פרויקט', value: C2.project, type: 'link', req: true, w: 4 },
          { id: 'milestone', label: 'אבן דרך', value: C2.milestone, type: 'link', req: true, w: 4 },
        ] },
        { id: 'sums', title: 'סכומים ומועדים', fields: [
          { id: 'amount', label: 'סכום', value: C2.amount, req: true, w: 3 },
          { id: 'paid', label: 'שולם', value: '0', w: 3 },
          { id: 'date', label: 'תאריך הפקה', value: C2.date, type: 'date', req: true, w: 3 },
          { id: 'late', label: 'באיחור', value: '', w: 3 },
        ] },
        { id: 'fileg', title: 'קובץ', fields: [
          { id: 'file', label: 'קובץ', value: '', w: 4 },
        ] },
        { id: 'pay', title: 'תשלום', fields: [
          { id: 'terms', label: 'תנאי תשלום', value: C2.terms, type: 'auto', w: 4 },
          { id: 'payDate', label: 'מועד תשלום', value: '', type: 'auto', w: 4 },
          { id: 'left', label: 'נותר לתשלום', value: '', type: 'auto', w: 4 },
        ] },
      ] }],
    }, { ...POP, z: 6 }));

    // צעד 7: חשבונית ספק
    // חשבונית ספק: בלי לשוניות, ארבע קבוצות כמו בארגז החול
    const si = noTabs(card(stage, {
      entity: 'חשבוניות ספק', mode: 'ערוך', pager: '2 - 2',
      tabs: [{ id: 'd', title: 'פרטים', groups: [
        { id: 'doc', title: 'פרטי החשבונית', fields: [
          { id: 'num', label: 'מספר חשבונית', value: V2.num, req: true, w: 3 },
          { id: 'company', label: 'חברה משלמת', value: D.COMPANIES[1], req: true, w: 4 },
          { id: 'status', label: 'סטטוס', value: 'התקבלה', type: 'status', labels: D.SINV_STATUS, req: true, w: 5 },
        ] },
        { id: 'link', title: 'שיוך וסכום', fields: [
          { id: 'supplier', label: 'ספק', value: V2.supplier, type: 'link', req: true, w: 3 },
          { id: 'project', label: 'פרויקט', value: V2.project, type: 'link', req: true, w: 2 },
          { id: 'milestone', label: 'אבן דרך', value: '', type: 'link', w: 2 },
          { id: 'amount', label: 'סכום', value: V2.amount, req: true, w: 2 },
          { id: 'date', label: 'תאריך חשבונית', value: V2.date, type: 'date', req: true, w: 3 },
        ] },
        { id: 'fileg', title: 'קובץ', fields: [
          { id: 'file', label: 'קובץ', value: 'invoice-A-118.pdf', req: true, w: 4 },
        ] },
        { id: 'pay', title: 'תשלום', fields: [
          { id: 'terms', label: 'תנאי תשלום', value: V2.terms, type: 'auto', w: 4 },
          { id: 'payDate', label: 'מועד תשלום', value: V2.payDate, type: 'auto', w: 4 },
        ] },
      ] }],
    }, { ...POP, z: 7 }));

    const pops = [ci.root, si.root];
    // החלונות רק מוצגים, ואין בהם לחיצה. כך חלון מוסתר לא חוסם את הלחיצה על הטבלה בצעד 4
    pops.forEach((n) => (n.style.pointerEvents = 'none'));
    hide(nc.root, x1, pc.root, bell.root, ...pops);
    const screensList = [[nc.root, x1], [pc.root, bell.root]];
    let cur = null;
    const view = async (v) => {
      if (cur === v) return;
      screensList.flat().forEach((n) => (n.style.pointerEvents = v.includes(n) ? '' : 'none'));
      if (cur) await out(...cur);
      cur = v;
      await show(...v);
    };
    // הציר: הצעדים שעברו מסומנים, והצעד הנוכחי נדלק
    const at = async (id) => {
      const i = ORDER.indexOf(id);
      ORDER.forEach((k, j) => { const n = road.node(k); n.classList.remove('active', 'done'); if (j < i) n.classList.add('done'); });
      await road.step(id, 'done');
    };
    const st = pc.table('שלבי תכנון'), tk = pc.table('משימות תכנון'), ms = pc.table('אבני דרך לתשלום'), ct = pc.table('חשבוניות לקוח');
    // גלילה בלשונית "כספים" עד טבלה מסוימת (כמו גלילה בכרטיס באוריגמי). הריפוד למטה מאפשר לגלול עד הטבלה האחרונה
    const moneyPane = pc.pane('money');
    moneyPane.style.paddingBottom = '420px';
    const scrollTo = (id) => { moneyPane.scrollTop = pc.group(id).offsetTop - 6; };
    const toMilestones = () => scrollTo('אבני דרך לתשלום');
    return { road, at, view, scrOpen: screensList[0], scrCard: screensList[1], nc, pc, st, tk, ms, ct, toMilestones, scrollTo, bell, ci, si };
  },
  steps: [
    {
      title: 'מיכל פותחת את רמב"ם 12',
      text: `${who('you', D.P.michal)} פותחת פרויקט חדש וממלאת את שדות החובה. "סוג פרויקט" אומר אילו מחלקות יעבדו עליו. בשמירה ${who('sys', 'המערכת')} נותנת לפרויקט [[מספר רץ]], וכל המחלקות עובדות עם המספר הזה.`,
      where: 'הדף "פרויקטים", הכפתור "פרויקט חדש".',
      async run(s, fx) {
        await s.view(s.scrOpen);
        await s.at('open');
        await s.nc.typeField('name', pr.name);
        await s.nc.setField('status', 'פעיל');
        await s.nc.setField('client', pr.client);
        await s.nc.setField('type', pr.type);
        await s.nc.setField('companies', pr.companies);
        await fx.click(s.nc.save());
        await s.nc.setField('num', pr.num);
        await fx.toast('הפרויקט נשמר וקיבל את המספר 1');
      },
      focus: (s) => [s.nc.field('num'), s.nc.field('type')],
    },
    {
      title: 'השלבים נפתחים לפי המסלול',
      text: `${who('you', D.P.rotem)} קובעת שהתכנון של רמב"ם 12 הולך ב[[מסלול]] "היתר בנייה". לפי המסלול נפתחים 12 שלבי התכנון, כולם ב"לא התחיל", ובכל שלב המשימות הקבועות שלו. בכרטיס הפרויקט, בלשונית "תכנון", רואים אותם בטבלה "שלבי תכנון".`,
      where: 'כרטיס הפרויקט, הלשונית "תכנון". המסלול של כל שלב כתוב בכרטיס השלב, בשדה "מסלול".',
      noteTone: 'warn',
      note: 'בהקמה האמיתית אוטומציה ב-Make פותחת את השלבים והמשימות לבד, ומסמנת בהם "נוצר מתבנית". בחירה חוזרת לא יוצרת כפילות. בארגז החול האוטומציה עוד לא בנויה, והשלבים נפתחו ידנית.',
      async run(s, fx) {
        await s.view(s.scrCard);
        await s.at('stages');
        const open = { s1: '0', s2: '0', s3: '2', s4: '1' };
        for (const k of ['s1', 's2', 's3', 's4']) if (!s.st.row(k)) await s.st.add(D.stage(k, { status: 'לא התחיל', open: open[k] }));
        for (const k of ['t1', 't2']) if (!s.tk.row(k)) await s.tk.add(D.task(k, { status: 'חדש', owner: '', ball: '' }));
        await fx.toast('נפתחו 12 שלבים לפי "היתר בנייה"');
      },
      focus: (s) => s.pc.group('שלבי תכנון'),
    },
    {
      title: 'עבודה במשימה: מ"חדש" עד "טופל"',
      text: `${who('you', D.P.michal)} משייכת את "להזמין מפה טופוגרפית" ל${D.P.yoav}. הוא מעביר אותה ל"בטיפול", ובוחר ב[[הכדור אצל]] את המודדת, כי העבודה אצלה עכשיו. כשהמפה מגיעה, הוא מעביר ל"טופל וממתין לאישור".`,
      note: 'המודדת לא מקבלת שום הודעה מהמערכת. מיכל רואה בעמודה "הכדור אצל" מה מחכה למי.',
      async run(s, fx) {
        await s.view(s.scrCard);
        await s.at('tasks');
        // שני השלבים הראשונים כבר הושלמו, והמשימה הראשונה של "תיק מידע" כבר ממתינה לאישור
        for (const k of ['s1', 's2']) await s.st.set(k, 'status', 'הושלם', { flash: false });
        await s.st.set('s3', 'status', 'בתהליך', { flash: false });
        for (const [c, v] of [['owner', D.P.yoav], ['status', 'טופל וממתין לאישור'], ['ball', 'רונית כהן']]) await s.tk.set('t1', c, v, { flash: false });
        await fx.point(s.tk.cell('t2', 'owner'));
        await s.tk.set('t2', 'owner', D.P.yoav);
        await fx.point(s.tk.cell('t2', 'status'));
        await s.tk.set('t2', 'status', 'בטיפול');
        await fx.point(s.tk.cell('t2', 'ball'));
        await s.tk.type('t2', 'ball', 'דנה שגיא');
        await fx.point(s.tk.cell('t2', 'status'));
        await s.tk.set('t2', 'status', 'טופל וממתין לאישור');
      },
      focus: (s) => s.tk.row('t2'),
    },
    {
      title: 'נסו בעצמכם: רק רותם או מיכל מאשרות',
      text: `${who('you', 'אתם')} במקום ${D.P.michal}: לחצו על הסטטוס של המשימה הראשונה כדי לאשר אותה. רק ${D.P.rotem} ו${D.P.michal} מסמנות "מאושר".`,
      todo: 'עוברים על המשימות ב"טופל וממתין לאישור", ומאשרים או מחזירים ל"בטיפול".',
      noteTone: 'warn',
      note: 'בהקמה האמיתית השדה "סטטוס" נעול לכל מי שאינו רותם או מיכל. בארגז החול הוא עוד לא נעול, ולכן לא מסמנים "מאושר" במקומן.',
      async run(s, fx) {
        await s.view(s.scrCard);
        await s.at('ok');
        await fx.invite(s.tk.cell('t1', 'status'), 'לחצו על הסטטוס של המשימה הראשונה');
        await s.tk.set('t1', 'status', 'מאושר');
        await fx.toast('גם "להזמין מפה טופוגרפית" אושרה');
        await s.tk.set('t2', 'status', 'מאושר');
        await s.st.set('s3', 'open', '0');
      },
      focus: (s) => [s.tk.row('t1'), s.tk.row('t2')],
    },
    {
      title: 'השלב נסגר, ואבן הדרך מוכנה לחשבון',
      text: `אין יותר משימות פתוחות ב"תיק מידע", ו${who('sys', 'המערכת')} מעבירה את השלב ל"הושלם". כשגם "הגשת בקשה להיתר" הושלם, כל השלבים של [[אבן דרך|אבן הדרך]] "פתיחת בקשה להיתר" סגורים. היא עוברת ל"מוכן לחשבון", ו${D.P.noa} מהכספים מקבלת התראה עם הסכום.`,
      noteTone: 'warn',
      note: 'בהקמה האמיתית שני הצעדים האלה, וגם ההתראה, הם [[חוק עבודה|חוקי עבודה]], ואף אחד לא מסמן אותם ידנית. בארגז החול החוקים עוד לא בנויים. את ההסכם ואת אבני הדרך הכספים מזינים מראש, לפי החוזה. רואים אותם בלשונית "כספים".',
      async run(s, fx) {
        await s.view(s.scrCard);
        await s.at('ready');
        await fx.point(s.st.cell('s3', 'status'));
        await s.st.set('s3', 'status', 'הושלם');
        await fx.toast('כמה שבועות אחר כך');
        await s.st.set('s4', 'open', '0', { flash: false });
        await fx.point(s.st.cell('s4', 'status'));
        await s.st.set('s4', 'status', 'הושלם');
        await fx.click(s.pc.tab('money'));
        await s.pc.selectTab('money');
        s.toMilestones();
        await s.ms.set('m2', 'openStages', '0', { flash: false });
        await fx.point(s.ms.cell('m2', 'status'));
        await s.ms.set('m2', 'status', 'מוכן לחשבון');
        await s.bell.push('אבן דרך מוכנה לחשבון', 'רמב"ם 12, "פתיחת בקשה להיתר": 120,000 ש"ח');
        s.bell.open(true);
      },
      focus: (s) => [s.ms.row('m2'), s.bell.btn],
    },
    {
      title: 'חשבונית ללקוח: נשלחה ושולמה',
      text: `${who('you', D.P.noa)} מפיקה את החשבונית בתוכנת הנהלת החשבונות, ומקלידה את המספר שלה בשדה "מספר מסמך" בחשבונית לקוח חדשה. ${who('sys', 'המערכת')} מביאה את תנאי התשלום מכרטיס הלקוח, ומחשבת את מועד התשלום ואת "נותר לתשלום". נועה מעדכנת את אבן הדרך ל"נשלח חשבון". כשהכסף נכנס, היא ממלאת "שולם" ומסמנת "שולם" בחשבונית ובאבן הדרך.`,
      where: 'הדף "חשבוניות לקוח", הכפתור "חשבונית לקוח חדשה". החשבונית מופיעה גם בכרטיס הפרויקט, בלשונית "כספים".',
      note: 'אם מועד התשלום עבר והחשבונית לא שולמה, בהקמה האמיתית הסריקה הלילית מסמנת את השדה "באיחור".',
      async run(s, fx) {
        await s.view(s.scrCard);
        await s.at('cinv');
        s.bell.open(false);
        await s.pc.selectTab('money');
        s.toMilestones();
        // החשבונית החדשה נפתחת מעל הכרטיס. אחרי השמירה חוזרים לכרטיס, לאבן הדרך
        await s.ci.setField('paid', '0', { flash: false });
        await s.ci.setField('status', C2.status, { flash: false });
        await show(s.ci.root);
        await s.ci.typeField('num', C2.num);
        await s.ci.setField('payDate', C2.payDate);
        await s.ci.setField('left', C2.left, { flash: false });
        await fx.click(s.ci.save());
        await out(s.ci.root);
        if (!s.ct.row('c2')) await s.ct.add({ id: 'c2', cells: { ...C2 } });
        await s.ms.set('m2', 'status', 'נשלח חשבון');
        await fx.toast('חודש וחצי אחר כך');
        await show(s.ci.root);
        await s.ci.setField('paid', C2.amount);
        await s.ci.setField('left', '0', { flash: false });
        await s.ci.setField('status', 'שולם');
        await out(s.ci.root);
        await s.ms.set('m2', 'status', 'שולם');
        // בסוף גוללים לחשבוניות הלקוח של הפרויקט: החשבונית החדשה שולמה
        s.scrollTo('חשבוניות לקוח');
        await s.ct.set('c2', 'paid', C2.amount, { flash: false });
        await s.ct.set('c2', 'status', 'שולם');
      },
      focus: (s) => s.ct.row('c2'),
    },
    {
      title: 'חשבונית מספק: שני אישורים, ואז תשלום',
      text: `החשבונית של קונסטרוקציות אלון נכנסת ב"התקבלה", עם הקובץ שלה. ${who('you', D.P.uri)} מאשר אותה כמנהל ביצוע, ואחריו ${who('you', D.P.rotem)}. רק אז ${D.P.noa} מעבירה אותה לתשלום, ומסמנת "שולמה" כשהכסף יצא.`,
      where: 'הדף "חשבוניות ספק", השדה "סטטוס". הקובץ הוא שדה חובה.',
      note: 'מועד התשלום מחושב לפי תנאי התשלום שבכרטיס הספק. ההוצאה נסכמת לבד בשדה "סה"כ הוצאות", בלשונית "כספים" של הפרויקט. השלב "אושרה על ידי רותם" עוד ייקבע סופית לפני ההקמה. ורמב"ם 12 ממשיך: השלב הבא כבר מחכה.',
      async run(s, fx) {
        await s.view(s.scrCard);
        await s.at('sinv');
        s.bell.open(false);
        await out(s.ci.root);
        await show(s.si.root);
        await fx.point(s.si.field('status'));
        for (const [v, msg] of [['אושרה על ידי מנהל ביצוע', `${D.P.uri} אישר`], ['אושרה על ידי רותם', `${D.P.rotem} אישרה`], ['הועברה לתשלום', `${D.P.noa} העבירה לתשלום`], ['שולמה', 'הכסף יצא']]) {
          await s.si.setField('status', v);
          await fx.toast(msg, { ms: 1200 });
          await fx.wait(700);
        }
      },
      focus: (s) => s.si.field('status'),
    },
  ],
};
