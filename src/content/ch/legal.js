// פרק: תיקים משפטיים. תיק מתוך פרויקט או תיק כללי, הסטטוסים, משימות התיק, והתראה על דדליין.
import { D, page, card, projectCard, noteAt, bellAt, clockAt, show, out, hide, who, pills, screens } from '../kit.js';

// כרטיס התיק של רמב"ם 12, כמו בישות "תיקים משפטיים"
const K = D.CASES.k1;
// המשימות בכרטיס התיק: בלי עמודות השלב והספירה, כדי שהתאריך לא יתקצר
const CASE_TASK_COLS = D.TASK_COLS.filter((c) => !['stage', 'open'].includes(c.id));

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
        { id: 'main', title: 'פרטים', groups: [
          { id: 'g', title: 'פרטי התיק', fields: [
            { id: 'num', label: 'מספר תיק', value: K.num, type: 'lock', req: true, w: 3 },
            { id: 'subject', label: 'נושא התיק', value: K.subject, req: true, w: 9 },
            { id: 'status', label: 'סטטוס', value: K.status, type: 'status', labels: D.CASE_STATUS, req: true, w: 4 },
            { id: 'owner', label: 'אחראית', value: K.owner, type: 'people', req: true, w: 4 },
            { id: 'kind', label: 'סוג תיק', value: K.kind, w: 4 },
            { id: 'project', label: 'פרויקט', value: K.project, type: 'link', w: 6 },
            { id: 'client', label: 'לקוח', value: D.CLIENTS.galil.name, type: 'link', w: 6 },
            { id: 'opened', label: 'תאריך פתיחה', value: '01/09/2026', type: 'date', w: 3 },
            { id: 'deadline', label: 'דדליין', value: K.deadline, type: 'date', w: 3 },
            { id: 'closed', label: 'תאריך סגירה', value: '', type: 'date', w: 3 },
            { id: 'files', label: 'קבצים', value: 'טיוטת הסכם יזם 2.docx', w: 3 },
          ] },
        ] },
        { id: 'tasks', title: 'משימות התיק', groups: [
          { id: 'משימות התיק', title: 'משימות התיק', table: { columns: CASE_TASK_COLS, rows: [D.task('t6')], newLabel: 'משימה חדשה' } },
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
      text: `כל עניין משפטי הוא [[רשומה]] בישות "תיקים משפטיים", עם [[סטטוס]], אחראית ודדליין. תיק יכול להיות שייך לפרויקט, כמו תיק 1 של רמב"ם 12. הוא יכול להיות גם תיק כללי, בלי פרויקט, כמו תיק 1001.`,
      where: 'בסרגל הדפים: "תיקים משפטיים".',
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.point(s.p.cell('k1', 'project'), { ms: 500 });
        await fx.point(s.p.cell('k2', 'kind'), { ms: 500 });
      },
      focus: (s) => [s.p.row('k1'), s.p.row('k2')],
    },
    {
      title: 'תיק מתוך פרויקט: אותו מספר',
      text: `בכרטיס הפרויקט, בלשונית "משפטי", יש [[טבלה בכרטיס|טבלה]] של התיקים של הפרויקט. ${who('sys', 'המערכת')} נותנת לתיק שנפתח מתוך פרויקט את [[מספר רץ|מספר הפרויקט]]. לכן התיק של רמב"ם 12 הוא תיק 1, כמו הפרויקט. תיק כללי מקבל מספר רץ משלו.`,
      where: 'כרטיס הפרויקט, לשונית "משפטי", הטבלה "תיקים משפטיים".',
      note: 'בהקמה האמיתית, פרויקט חדש שהסוג שלו כולל "משפטי" פותח לבד גם תיק באותו מספר. בתיאור הזה רואים את התיק כשהוא כבר פתוח.',
      async run(s, fx) {
        await s.go(s.pc.root);
        await fx.point(s.pc.table('תיקים משפטיים').cell('k1', 'num'));
      },
      focus: (s) => s.pc.group('תיקים משפטיים'),
    },
    {
      title: 'כרטיס התיק: מה ממלאים',
      text: `${who('you', 'אתם')} ממלאים נושא, סטטוס ואחראית. אלה [[שדה חובה|שדות חובה]]. "פרויקט" ו"לקוח" הם [[שדה קישור|שדות קישור]], והם לא חובה. בשורה האחרונה יש תאריך פתיחה, דדליין ותאריך סגירה, ומקום לקבצי Word ו-PDF.`,
      where: 'לוחצים על העיפרון ליד התיק ברשימה.',
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.click(s.p.pen('k1'));
        await show(s.c.root);
        for (const f of ['subject', 'status', 'owner', 'deadline']) await fx.point(s.c.field(f), { ms: 420 });
      },
      focus: (s) => ['subject', 'status', 'owner', 'project', 'deadline'].map((f) => s.c.field(f)),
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
      text: `בלשונית "משימות התיק" נמצאות המשימות של התיק. אלה אותן משימות כמו בכל המערכת. משימה שנוצרת כאן מקבלת לבד את התיק, ו${who('sys', 'המערכת')} מעתיקה אליה את הפרויקט ואת המחלקה "משפטי".`,
      where: 'כרטיס התיק, לשונית "משימות התיק". הן מופיעות גם בכרטיס הפרויקט, בלשונית "משפטי".',
      note: 'בתיק כללי המשימה מקבלת רק את המחלקה. דיונים בבית משפט לא נמצאים במערכת.',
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
      title: 'דדליין: המערכת מזכירה בלילה',
      text: `כל לילה ${who('sys', 'המערכת')} עוברת על התיקים. כשדדליין של תיק מתקרב, האחראית מקבלת התראה ב[[פעמון]]. כך דדליין לא נשכח, גם כשהתיק לא נפתח כמה ימים.`,
      when: 'בסריקה הלילית, כשהדדליין מתקרב.',
      noteTone: 'warn',
      note: 'הסריקה הלילית היא חלק מההקמה האמיתית. מה שקובע הוא התאריך בשדה "דדליין", ולכן חשוב שהוא תמיד מעודכן.',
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
