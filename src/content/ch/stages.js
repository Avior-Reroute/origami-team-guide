// פרק: שלבים. דף השלבים, כרטיס שלב, תבנית לפי מסלול, ספירת משימות פתוחות, וסגירת שלב שמקדמת אבן דרך.
import { D, page, card, noteAt, flowBox, show, out, hide, who, screens, pills, RIGHT, LEFT } from '../kit.js';

// השלבים שמוצגים בדף: שלבי ההיתר של רמב"ם 12, ושלב אחד מכל מחלקה אחרת
const PAGE_ROWS = ['s1', 's2', 's3', 's4', 's5', 's6', 'e1', 'l1', 'm1'];
// שלבי אבן הדרך "פתיחת בקשה להיתר"
const MS_STAGES = ['s1', 's2', 's3', 's4'];
// עמודות מקומיות, כדי שהתאריכים והסטטוסים לא יתקצרו במסגרת הנמוכה: בדף בלי "אבן דרך לתשלום" (היא בכרטיס),
// ובטבלת המשימות שבכרטיס השלב בלי "שלב" ו"הכדור אצל" (ברור מאיזה שלב הן)
const col = (cols, id, over = {}) => ({ ...cols.find((c) => c.id === id), ...over });
const PAGE_COLS = ['name', 'project', 'status', 'dept', 'route', 'order', 'template', 'owner', 'due'].map((id) => col(D.STAGE_PAGE_COLS, id, id === 'due' ? { w: 92 } : {}));
const CARD_TASK_COLS = [col(D.TASK_COLS, 'name', { w: 220 }), col(D.TASK_COLS, 'status', { w: 140 }), col(D.TASK_COLS, 'owner'), col(D.TASK_COLS, 'due', { w: 92 }), col(D.TASK_COLS, 'open', { w: 60 })];

export const stagesChapter = {
  id: 'stages', part: 'boards', icon: 'flow', minutes: 4,
  boards: ['stages'],
  title: 'שלבים',
  why: 'כל מחלקה מתקדמת בפרויקט שלב אחרי שלב, ושלב שנגמר מקרב את התשלום',
  scene(stage) {
    const p = page(stage, {
      page: 'שלבים', title: 'שלבים', columns: PAGE_COLS,
      rows: PAGE_ROWS.map((k) => D.stage(k)), newLabel: 'שלב חדש', total: 15,
    });
    const s3 = D.STAGES.s3;
    const c = card(stage, {
      entity: 'שלבים', mode: 'ערוך', pager: '3 - 15',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי השלב', fields: [
          { id: 'name', label: 'שם שלב', value: s3.name, req: true, w: 3 },
          { id: 'project', label: 'פרויקט', value: s3.project, type: 'link', req: true, w: 3 },
          { id: 'dept', label: 'מחלקה', value: s3.dept, type: 'status', labels: D.DEPT, req: true, w: 2 },
          { id: 'status', label: 'סטטוס', value: s3.status, type: 'status', labels: D.STAGE_STATUS, req: true, w: 2 },
          { id: 'order', label: 'סדר', value: s3.order, w: 2 },
          { id: 'route', label: 'מסלול', value: s3.route, w: 3 },
          { id: 'template', label: 'נוצר מתבנית', value: 'כן', w: 2 },
          { id: 'owner', label: 'אחראי', value: s3.owner, type: 'people', w: 3 },
          { id: 'milestone', label: 'אבן דרך לתשלום', value: s3.milestone, type: 'link', w: 4 },
        ] },
        { id: 'dates', title: 'תאריכים', fields: [
          { id: 'start', label: 'תאריך התחלה', value: '06/10/2026', type: 'date', w: 3 },
          { id: 'due', label: 'תאריך יעד', value: s3.due, type: 'date', w: 3 },
          { id: 'end', label: 'סיום בפועל', value: '', type: 'date', w: 3 },
          { id: 'open', label: 'משימות פתוחות', value: '2', type: 'auto', w: 3 },
        ] },
        { id: 'tasks', title: 'משימות השלב', table: { columns: CARD_TASK_COLS, rows: [D.task('t1'), D.task('t2')], newLabel: 'משימה חדשה' } },
      ] }],
    }, RIGHT);
    const go = screens(p.root, c.root);
    // פתק: איך נספרות משימות פתוחות
    const count = noteAt(stage, `<h5>כל משימה שווה 1 או 0</h5><span style="font-size:13px">משימה פתוחה: 1.<br>משימה שאושרה: 0.<br>השלב סוכם את המספרים, ומקבל את מספר המשימות הפתוחות.</span>`, { ...LEFT, y: 180 }, { tone: 'second' });
    // תרשים: השלבים של אבן הדרך "פתיחת בקשה להיתר"
    const ms = flowBox(stage, {
      title: 'אבן דרך: פתיחת בקשה להיתר', vertical: true, compact: true,
      nodes: [
        ...MS_STAGES.map((k) => ({ id: k, title: D.STAGES[k].name, sub: `שלב ${D.STAGES[k].order}`, icon: 'flow' })),
        { id: 'ms', title: 'אבן הדרך', sub: 'ממתין', icon: 'money' },
      ],
    }, { ...LEFT, y: 40 });
    hide(count, ms.root);
    return { p, c, go, count, ms };
  },
  steps: [
    {
      title: 'דף השלבים: כל השלבים, מכל הפרויקטים',
      text: `שלב הוא חלק בעבודה של [[מחלקה]] אחת על פרויקט אחד, למשל "תיק מידע" בתכנון. בדף "שלבים" רואים את כל השלבים של כל הפרויקטים. לכל שלב יש פרויקט, מחלקה וסטטוס: ${pills(D.STAGE_STATUS, ['לא התחיל', 'בתהליך', 'הושלם'])}.`,
      where: 'בסרגל הדפים: "שלבים". את השלבים של פרויקט אחד רואים גם בכרטיס הפרויקט, בלשונית של כל מחלקה.',
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.point(s.p.colHead('project'), { ms: 420 });
        await fx.point(s.p.colHead('dept'), { ms: 420 });
        await fx.point(s.p.colHead('status'));
      },
      focus: (s) => [s.p.colHead('project'), s.p.colHead('dept'), s.p.colHead('status')],
    },
    {
      title: 'השלבים נפתחים מ[[תבנית]], לפי המסלול',
      text: `בתכנון יש שני [[מסלול|מסלולים]]: "היתר בנייה" עם 12 שלבים, ו"שינוי תב"ע" עם 4. ${who('you', 'אתם')} בוחרים מסלול, ו${who('sys', 'המערכת')} פותחת את שלבי התבנית עם המשימות הקבועות שלהם, ומסמנת "נוצר מתבנית". בחירה חוזרת לא יוצרת כפילות.`,
      noteTone: 'warn',
      note: 'בהקמה האמיתית אוטומציה בשם x2 פותחת אותם לבד. בארגז החול הם נפתחו ידנית, וכך גם השלבים של ביצוע, משפטי ומכר, שאין להם עדיין תבנית.',
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.point(s.p.colHead('route'), { ms: 420 });
        await fx.point(s.p.colHead('template'), { ms: 420 });
        await fx.point(s.p.cell('e1', 'name'));
      },
      focus: (s) => [s.p.colHead('route'), s.p.colHead('template')],
    },
    {
      title: 'כרטיס שלב',
      text: `לוחצים על העיפרון ליד "תיק מידע", ונפתח [[כרטיס]] השלב. למעלה: שם, פרויקט, מחלקה וסטטוס, כולם חובה. "פרויקט" הוא [[שדה קישור]], והחץ פותח את כרטיס הפרויקט. למטה יש [[טבלה בכרטיס]] עם כל המשימות של השלב.`,
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.click(s.p.pen('s3'));
        await s.go(s.c.root);
        for (const f of ['name', 'project', 'dept', 'status']) await fx.point(s.c.field(f), { ms: 380 });
      },
      focus: (s) => ['name', 'project', 'dept', 'status'].map((f) => s.c.field(f)),
    },
    {
      title: 'שלבים רצים במקביל',
      text: '"סדר" קובע רק את המיון ברשימה. שלב לא מחכה לשלב שלפניו, ואפשר לעבוד על שלב 3 ושלב 4 באותו זמן. לכל שלב יש תאריך התחלה, תאריך יעד, ו"סיום בפועל" שמתמלא כשהשלב נגמר.',
      async run(s, fx) {
        await s.go(s.c.root);
        await fx.point(s.c.field('order'), { ms: 420 });
        for (const f of ['start', 'due', 'end']) await fx.point(s.c.field(f), { ms: 360 });
      },
      focus: (s) => ['order', 'start', 'due', 'end'].map((f) => s.c.field(f)),
    },
    {
      title: 'משימות פתוחות: ספירה של 1 ו-0',
      text: 'לכל משימה יש שדה "פתוחה". במשימה פתוחה הוא 1, ובמשימה שאושרה הוא 0. "משימות פתוחות" בשלב הוא [[סיכום]] של השדה הזה, ואף אחד לא מקליד אותו. משימה חדשה יוצרים מהטבלה בכרטיס, והיא מקושרת לשלב לבד.',
      todo: 'לא משנים את "פתוחה" ביד. הוא משתנה לבד כשהסטטוס של המשימה משתנה.',
      async run(s, fx) {
        await s.go(s.c.root);
        await show(s.count);
        await fx.point(s.c.table('tasks').colHead('open'), { ms: 480 });
        await fx.point(s.c.field('open'));
      },
      focus: (s) => [s.c.field('open'), s.c.table('tasks').colHead('open'), s.count],
    },
    {
      title: 'נסו בעצמכם: המשימה האחרונה אושרה, והשלב נסגר',
      text: `מיכל כבר אישרה את המפה הטופוגרפית, ונשארה משימה פתוחה אחת. דמיינו שאתם מיכל, ו${who('you', 'אתם')} מאשרים גם אותה. כשאין יותר משימות פתוחות, [[חוק עבודה]] של ${who('sys', 'המערכת')} מעביר את השלב ל"הושלם".`,
      todo: 'לא מסמנים שלב "הושלם" ביד. סוגרים את המשימות שלו, והשלב נסגר לבד.',
      async run(s, fx) {
        await s.go(s.c.root);
        await out(s.count);
        const t = s.c.table('tasks');
        await t.set('t2', 'status', 'מאושר');
        await t.set('t2', 'open', '0');
        await s.c.setField('open', '1');
        await fx.invite(t.cell('t1', 'status'), 'לחצו על הסטטוס של "תיאום פגישה עם הבודקת בוועדה"');
        await t.set('t1', 'status', 'מאושר');
        await t.set('t1', 'open', '0');
        await s.c.setField('open', '0');
        await fx.wait(250);
        await s.c.setField('status', 'הושלם');
        await s.c.setField('end', '08/12/2026');
        await fx.toast('השלב "תיק מידע" עבר ל"הושלם" לבד');
      },
      focus: (s) => [s.c.field('status'), s.c.field('open'), s.c.field('end')],
    },
    {
      title: 'שלב שנסגר מקרב את התשלום',
      text: `השלב מקושר ל[[אבן דרך]] "פתיחת בקשה להיתר", שתלויה בארבעה שלבים. כשכולם הושלמו, ${who('sys', 'המערכת')} מעבירה אותה ל"מוכן לחשבון", והכספים מקבלים התראה עם הסכום. כאן שלב 4 עוד לא התחיל, ולכן היא עדיין "ממתין".`,
      where: 'השדה "אבן דרך לתשלום" בכרטיס השלב. החץ פותח את אבן הדרך.',
      async run(s, fx) {
        await s.go(s.c.root);
        await out(s.count);
        await fx.point(s.c.field('milestone'), { ms: 420 });
        await show(s.ms.root);
        s.ms.reset();
        await s.ms.run(['s1', 's2', 's3']);
        await s.ms.step('s4', 'hold', 'לא התחיל');
        await s.ms.step('ms', 'hold', 'ממתין');
      },
      focus: (s) => [s.c.field('milestone'), s.ms.root],
    },
  ],
};
