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
const TASK_COLS = cols(D.TASK_COLS, { name: 180, status: 130, owner: 104, ball: 90, due: 86, open: 56 });
const MS_COLS = cols(D.MILESTONE_COLS, { name: 150, dir: 66, status: 104, amount: 76, due: 86, openStages: 90 });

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
          { id: 'expense', label: 'סה"כ הוצאות', value: '3,500', type: 'auto', w: 3 },
          { id: 'profit', label: 'רווח גולמי', value: '296,500', type: 'auto', w: 3 },
          { id: 'pct', label: 'אחוז רווח', value: '98.8', type: 'auto', w: 3 },
        ] },
        tbl('אבני דרך לתשלום', MS_COLS, 'אבן דרך חדשה', ['m1', 'm2', 'm3'].map((k) => D.milestone(k))),
      ] },
      { id: 'open', title: 'כל המשימות הפתוחות', groups: [] },
    ],
  }, SCREEN);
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
      ] }],
    }, { ...SCREEN, h: 392 });
    const x1 = noteAt(stage, `<h5>מה יקרה אחרי השמירה</h5>בהקמה האמיתית אוטומציה ב-Make פותחת לבד תיקייה ב-OneDrive, עם תת-תיקייה לכל מחלקה, וכותבת את הקישור בכרטיס. כשהסוג כולל "משפטי", נפתח גם תיק משפטי באותו מספר.`, { x: SCREEN.x, y: 420, w: SCREEN.w }, { tone: 'second' });

    // צעדים 2 עד 5: כרטיס הפרויקט
    const pc = journeyCard(stage);
    const bell = bellAt(stage, { x: SCREEN.x + 130, y: SCREEN.y - 1 });

    // צעד 6: חשבונית לקוח חדשה
    const ci = card(stage, {
      entity: 'חשבוניות לקוח', mode: 'חדש',
      tabs: [{ id: 'd', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי החשבונית', fields: [
          { id: 'num', label: 'מספר חשבונית', value: '', req: true, w: 3 },
          { id: 'milestone', label: 'אבן דרך', value: 'פתיחת בקשה להיתר', type: 'link', w: 5 },
          { id: 'amount', label: 'סכום', value: '120,000', w: 4 },
          { id: 'date', label: 'תאריך', value: '01/02/2027', type: 'date', w: 3 },
          { id: 'terms', label: 'תנאי תשלום', value: 'שוטף + 30', w: 3 },
          { id: 'payDate', label: 'מועד תשלום', value: '', type: 'auto', w: 3 },
          { id: 'status', label: 'סטטוס', value: 'נשלח', type: 'status', labels: D.CINV_STATUS, w: 3 },
        ] },
      ] }],
    }, { x: SCREEN.x + 40, y: 150, w: 600, h: 336, z: 6 });

    // צעד 7: חשבונית ספק
    const si = card(stage, {
      entity: 'חשבוניות ספק', mode: 'ערוך',
      tabs: [{ id: 'd', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי החשבונית', fields: [
          { id: 'num', label: 'מספר חשבונית', value: D.SINVOICES.v2.num, w: 3 },
          { id: 'supplier', label: 'ספק', value: D.SINVOICES.v2.supplier, type: 'link', w: 5 },
          { id: 'amount', label: 'סכום', value: D.SINVOICES.v2.amount, w: 4 },
          { id: 'project', label: 'פרויקט', value: pr.name, type: 'link', w: 4 },
          { id: 'status', label: 'סטטוס', value: 'התקבלה', type: 'status', labels: D.SINV_STATUS, w: 8 },
        ] },
      ] }],
    }, { x: SCREEN.x + 40, y: 150, w: 600, h: 336, z: 7 });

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
    const st = pc.table('שלבי תכנון'), tk = pc.table('משימות תכנון'), ms = pc.table('אבני דרך לתשלום');
    return { road, at, view, scrOpen: screensList[0], scrCard: screensList[1], nc, pc, st, tk, ms, bell, ci, si };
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
      text: `${who('you', D.P.rotem)} בוחרת את ה[[מסלול]] "היתר בנייה". נפתחים 12 שלבי התכנון, כולם ב"לא התחיל", ובכל שלב המשימות הקבועות שלו. בכרטיס הפרויקט, בלשונית "תכנון", רואים אותם בטבלה.`,
      noteTone: 'warn',
      note: 'בהקמה האמיתית אוטומציה ב-Make פותחת את השלבים והמשימות לבד, ובחירה חוזרת לא יוצרת כפילות. בארגז החול פותחים אותם ידנית.',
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
      text: `${who('you', D.P.michal)} משייכת את "להזמין מפה טופוגרפית" ל${D.P.yoav}. הוא מעביר אותה ל"בטיפול", וכותב ב[[הכדור אצל]] את המודדת, כי העבודה אצלה עכשיו. כשהמפה מגיעה, הוא מעביר ל"טופל וממתין לאישור".`,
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
      text: `${who('you', 'אתם')} במקום ${D.P.michal}: לחצו על הסטטוס של המשימה הראשונה כדי לאשר אותה. רק ${D.P.rotem} ו${D.P.michal} יכולות לסמן "מאושר". אצל כל השאר השדה נעול.`,
      todo: 'עוברים על המשימות ב"טופל וממתין לאישור", ומאשרים או מחזירים ל"בטיפול".',
      async run(s, fx) {
        await s.view(s.scrCard);
        await s.at('ok');
        await fx.invite(s.tk.cell('t1', 'status'), 'לחצו על הסטטוס של המשימה הראשונה');
        await s.tk.set('t1', 'status', 'מאושר');
        await s.tk.set('t1', 'open', '', { flash: false });
        await fx.toast('גם "להזמין מפה טופוגרפית" אושרה');
        await s.tk.set('t2', 'status', 'מאושר');
        await s.tk.set('t2', 'open', '', { flash: false });
        await s.st.set('s3', 'open', '0');
      },
      focus: (s) => [s.tk.row('t1'), s.tk.row('t2')],
    },
    {
      title: 'השלב נסגר, ואבן הדרך מוכנה לחשבון',
      text: `אין יותר משימות פתוחות ב"תיק מידע", ו${who('sys', 'המערכת')} מעבירה את השלב ל"הושלם". כשגם "הגשת בקשה להיתר" הושלם, כל השלבים של [[אבן דרך|אבן הדרך]] "פתיחת בקשה להיתר" סגורים. היא עוברת ל"מוכן לחשבון", ו${D.P.noa} מהכספים מקבלת התראה עם הסכום.`,
      note: 'בהקמה האמיתית שני הצעדים האלה הם [[חוק עבודה|חוקי עבודה]], ואף אחד לא מסמן אותם ידנית. את ההסכם ואת אבני הדרך הכספים מזינים מראש, לפי החוזה.',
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
      text: `${who('you', D.P.noa)} מפיקה את החשבונית בתוכנת הנהלת החשבונות, ומקלידה את המספר שלה בחשבונית לקוח חדשה. ${who('sys', 'המערכת')} מחשבת את מועד התשלום לפי תנאי הלקוח. כשהכסף נכנס, נועה מסמנת "שולם" בחשבונית ובאבן הדרך.`,
      note: 'אם מועד התשלום עבר והחשבונית לא שולמה, בהקמה האמיתית הסריקה הלילית מסמנת אותה כאיחור.',
      async run(s, fx) {
        await s.view(s.scrCard);
        await s.at('cinv');
        s.bell.open(false);
        await s.pc.selectTab('money');
        await show(s.ci.root);
        await s.ci.typeField('num', '30002');
        await s.ci.setField('payDate', '31/03/2027');
        await fx.click(s.ci.save());
        await s.ms.set('m2', 'status', 'נשלח חשבון');
        await fx.toast('חודש וחצי אחר כך');
        await s.ci.setField('status', 'שולם');
        await s.ms.set('m2', 'status', 'שולם');
      },
      focus: (s) => [s.ci.field('payDate'), s.ci.field('status')],
    },
    {
      title: 'חשבונית מספק: שני אישורים, ואז תשלום',
      text: `החשבונית של קונסטרוקציות אלון נכנסת ב"התקבלה". ${who('you', D.P.uri)} מאשר אותה כמנהל ביצוע, ואחריו ${who('you', D.P.rotem)}. רק אז ${D.P.noa} מעבירה אותה לתשלום, ומסמנת "שולמה" כשהכסף יצא.`,
      where: 'הדף "חשבוניות ספק", השדה "סטטוס".',
      note: 'ההוצאה נסכמת לבד בלשונית "כספים" של הפרויקט. ורמב"ם 12 ממשיך: השלב הבא כבר מחכה.',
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
