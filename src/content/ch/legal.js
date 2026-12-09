// פרק: תיקים משפטיים. תיק מתוך פרויקט או תיק כללי, הסטטוסים, משימות התיק, והתראה על דדליין.
import { D, page, card, projectCard, noteAt, bellAt, clockAt, show, out, hide, who, pills, screens } from '../kit.js';

// כרטיס התיק של רמב"ם 12, כמו בישות "תיקים משפטיים" בארגז החול: שתי לשוניות, ובראשונה שתי קבוצות
const K = D.CASES.k1;

export const legalChapter = {
  id: 'legal', part: 'boards', icon: 'book', minutes: 4,
  boards: ['cases'],
  title: 'תיקים משפטיים',
  why: 'לכל עניין משפטי יש תיק עם סטטוס, אחראית ודדליין, ואותו מספר כמו של הפרויקט',
  scene(stage) {
    const p = page(stage, { page: 'תיקים משפטיים', title: 'תיקים משפטיים', columns: D.CASE_COLS, rows: ['k1', 'k2'].map((k) => D.legalCase(k)), newLabel: 'תיק חדש' });
    const pc = projectCard(stage, { active: 'legal' });
    const go = screens(p.root, pc.root);
    const c = card(stage, {
      entity: 'תיקים משפטיים', mode: 'ערוך', pager: '1 - 2',
      tabs: [
        { id: 'main', title: 'פרטי התיק', groups: [
          { id: 'g', title: 'פרטי התיק', fields: [
            { id: 'num', label: 'מספר תיק', value: K.num, req: true, w: 2 },
            { id: 'subject', label: 'נושא התיק', value: K.subject, req: true, w: 5 },
            { id: 'kind', label: 'סוג תיק', value: K.kind, w: 2 },
            { id: 'status', label: 'סטטוס', value: K.status, type: 'status', labels: D.CASE_STATUS, req: true, w: 3 },
          ] },
          { id: 'g2', title: 'שיוך ותאריכים', fields: [
            { id: 'project', label: 'פרויקט', value: K.project, type: 'link', w: 3 },
            { id: 'client', label: 'לקוח', value: K.client, type: 'link', w: 4 },
            { id: 'owner', label: 'אחראית', value: K.owner, type: 'people', req: true, w: 5 },
            { id: 'opened', label: 'תאריך פתיחה', value: K.opened, type: 'date', w: 3 },
            { id: 'deadline', label: 'דדליין', value: K.deadline, type: 'date', w: 3 },
            { id: 'closed', label: 'תאריך סגירה', value: K.closed, type: 'date', w: 3 },
            { id: 'files', label: 'קבצים', value: 'טיוטת הסכם יזם 2.docx', w: 3 },
          ] },
        ] },
        { id: 'tasks', title: 'משימות התיק', groups: [
          { id: 'משימות התיק', title: 'משימות התיק', table: { columns: D.TASK_CASE_COLS, rows: [D.task('t6')], newLabel: 'משימה חדשה' } },
        ] },
      ],
    }, { x: 316, y: 64, w: 708, h: 470, z: 5 });
    const tip = noteAt(stage, `<h5>8 סטטוסים</h5><div style="display:flex;flex-wrap:wrap;gap:5px">${pills(D.CASE_STATUS, Object.keys(D.CASE_STATUS))}</div><div style="font-size:12.5px;margin-top:8px">עורכת הדין האחראית מעבירה את התיק משלב לשלב.</div>`, { x: 16, y: 150, w: 262 }, { tone: 'second' });
    const clk = clockAt(stage, { day: 'שני', date: '14/12/2026', time: '02:00' }, { x: 16, y: 150, z: 7 });
    const b = bellAt(stage, { x: 16, y: 250 });
    hide(c.root, tip, clk.root, b.root);
    return { p, pc, go, c, tip, clk, b };
  },
  steps: [
    {
      title: 'תיק לכל עניין משפטי',
      text: `כל עניין משפטי הוא [[רשומה]] בדף "תיקים משפטיים", עם [[סטטוס]], אחראית ודדליין. תיק יכול להיות שייך לפרויקט, כמו תיק 1 של רמב"ם 12. הוא יכול להיות גם תיק כללי, בלי פרויקט, כמו תיק 1001.`,
      where: 'בפס הדפים: "תיקים משפטיים".',
      note: '"סוג תיק" הוא הנושא המשפטי, למשל מקרקעין או תביעה. הרשימה היא זמנית, והרשימה הסופית תגיע מהמחלקה המשפטית. תיק של פרויקט או תיק כללי? רואים לפי העמודה "פרויקט".',
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.point(s.p.cell('k1', 'project'), { ms: 500 });
        await fx.point(s.p.cell('k2', 'project'), { ms: 500 });
        await fx.point(s.p.cell('k1', 'kind'), { ms: 500 });
      },
      focus: (s) => [s.p.row('k1'), s.p.row('k2')],
    },
    {
      title: 'תיק מתוך פרויקט: אותו מספר',
      text: `בכרטיס הפרויקט, בלשונית "משפטי", יש [[טבלה בכרטיס|טבלה]] של התיקים של הפרויקט. תיק של פרויקט מקבל את [[מספר רץ|מספר הפרויקט]]. לכן התיק של רמב"ם 12 הוא תיק 1, כמו הפרויקט. תיק כללי מקבל מספר רץ משלו.`,
      where: 'כרטיס הפרויקט, לשונית "משפטי", הטבלה "תיקים משפטיים של הפרויקט".',
      note: 'בהקמה האמיתית, המערכת תיתן לתיק את מספר הפרויקט לבד, ופרויקט חדש שהסוג שלו כולל "משפטי" יפתח לבד גם תיק. עד אז מקלידים את מספר התיק ביד, בשדה "מספר תיק".',
      async run(s, fx) {
        await s.go(s.pc.root);
        await fx.point(s.pc.table('תיקים משפטיים').cell('k1', 'num'));
      },
      focus: (s) => s.pc.group('תיקים משפטיים'),
    },
    {
      title: 'כרטיס התיק: מה ממלאים',
      text: `בלשונית "פרטי התיק" יש שתי קבוצות. בקבוצה "פרטי התיק" ${who('you', 'אתם')} ממלאים מספר תיק, נושא וסטטוס. בקבוצה "שיוך ותאריכים" ממלאים אחראית. אלה [[שדה חובה|שדות חובה]]. "פרויקט" ו"לקוח" הם [[שדה קישור|שדות קישור]], והם לא חובה. באותה קבוצה יש גם תאריך פתיחה, דדליין, תאריך סגירה, ומקום לקבצי Word ו-PDF.`,
      where: 'לוחצים על העיפרון ליד התיק ברשימה.',
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.click(s.p.pen('k1'));
        await show(s.c.root);
        for (const f of ['num', 'subject', 'status', 'owner', 'deadline']) await fx.point(s.c.field(f), { ms: 420 });
      },
      focus: (s) => ['num', 'subject', 'status', 'owner', 'project', 'deadline'].map((f) => s.c.field(f)),
    },
    {
      title: 'נסו בעצמכם: מעבירים סטטוס',
      text: `לתיק יש 8 סטטוסים, מ"פתיחת תיק" ועד "נסגר". ${who('you', 'עורכת הדין האחראית')} מעבירה את התיק בכל פעם שהוא מתקדם. כאן הטיוטה מוכנה, והתיק עובר מ"איסוף מידע" ל"אישור טיוטה".`,
      todo: 'לוחצים על הסטטוס ובוחרים את השלב הבא. אחר כך "שמור".',
      async run(s, fx) {
        await show(s.tip);
        await fx.invite(s.c.fieldBox('status'), 'לחצו על הסטטוס של התיק');
        await s.c.setField('status', 'אישור טיוטה');
        s.c.fieldBox('status')?.classList.remove('og-field'); // עקיפה מקומית, ראו contacts.js
        await fx.click(s.c.save());
        await s.p.set('k1', 'status', 'אישור טיוטה');
        await fx.toast('התיק עבר ל"אישור טיוטה"');
      },
      focus: (s) => s.c.field('status'),
    },
    {
      title: 'משימות התיק',
      text: `בלשונית "משימות התיק" נמצאות המשימות של התיק. אלה אותן משימות כמו בכל המערכת. משימה שנוצרת כאן מקושרת לבד לתיק, בשדה "תיק משפטי" שלה.`,
      where: 'כרטיס התיק, לשונית "משימות התיק". הן מופיעות גם בכרטיס הפרויקט, בלשונית "משפטי", בטבלה "משימות משפטי".',
      note: 'בהקמה האמיתית, המערכת תעתיק למשימה גם את הפרויקט של התיק ואת המחלקה "משפטי". עד אז ממלאים אותם ביד. דיונים בבית משפט לא נמצאים במערכת.',
      async run(s, fx) {
        await out(s.tip);
        await fx.click(s.c.tab('tasks'));
        await s.c.selectTab('tasks');
        const t = s.c.table('משימות התיק');
        await fx.click(t.newBtn());
        await t.add({ id: 'tnew', cells: { name: 'הערות לטיוטה לעו"ד הצד השני', status: 'חדש', owner: D.P.inbal, due: '18/12/2026' } });
        await fx.point(t.row('tnew'));
      },
      focus: (s) => s.c.group('משימות התיק'),
    },
    {
      title: 'דדליין: תזכורת בלילה',
      text: `בהקמה האמיתית, כל לילה ${who('sys', 'המערכת')} תעבור על התיקים. כשדדליין של תיק מתקרב, האחראית תקבל התראה ב[[פעמון]]. כך דדליין לא נשכח, גם כשהתיק לא נפתח כמה ימים.`,
      when: 'בסריקה הלילית, כשהדדליין מתקרב.',
      noteTone: 'warn',
      note: 'הסריקה הלילית עוד לא פועלת. היא חלק מההקמה האמיתית. מה שקובע הוא התאריך בשדה "דדליין", ולכן חשוב שהוא תמיד מעודכן.',
      async run(s, fx) {
        await s.c.selectTab('main');
        await show(s.clk.root, s.b.root);
        await fx.point(s.c.field('deadline'));
        await s.b.push('דדליין מתקרב', `תיק 1: ${K.subject}. דדליין ${K.deadline}`, '02:00');
        s.b.open(true);
      },
      focus: (s) => [s.c.field('deadline'), s.b.root],
    },
  ],
};
