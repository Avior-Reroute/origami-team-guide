// פרק: שלבים. דף השלבים, כרטיס שלב (שתי לשוניות, כמו בארגז החול), תבנית לפי מסלול, ספירת משימות פתוחות, וסגירת שלב שמקדמת אבן דרך.
import { D, page, card, noteAt, flowBox, show, out, hide, who, screens, pills, RIGHT, LEFT } from '../kit.js';

// שלב לדוגמה מהפרויקט השני, במסלול "שינוי תב"ע" (בארגז החול יש לו שלב כזה, "בדיקת היתכנות")
const KAREM = { ...D.stage('s1', { name: 'בדיקת היתכנות', project: 'בית הכרם 5', status: 'בתהליך', route: 'שינוי תב"ע', order: '1', due: '31/01/2027', milestone: '', open: '1' }), id: 'k1' };
// השלבים שמוצגים בדף: שלבי ההיתר של רמב"ם 12, שלב אחד מכל מחלקה אחרת, ושלב תב"ע של בית הכרם 5
const PAGE_ROWS = [...['s1', 's2', 's3', 's4', 's5'].map((k) => D.stage(k)), ...['e1', 'l1', 'm1'].map((k) => D.stage(k)), KAREM];
// שלבי אבן הדרך "פתיחת בקשה להיתר"
const MS_STAGES = ['s1', 's2', 's3', 's4'];
// בארגז החול יש 19 שלבים בשני הפרויקטים
const TOTAL = 19;
// עמודות מקומיות, כדי שהתאריכים והסטטוסים לא יתקצרו במסגרת הנמוכה: בדף בלי "אבן דרך לתשלום" (היא בכרטיס)
const col = (cols, id, over = {}) => ({ ...cols.find((c) => c.id === id), ...over });
const PAGE_COLS = ['name', 'project', 'status', 'dept', 'route', 'order', 'template', 'owner', 'due'].map((id) => col(D.STAGE_PAGE_COLS, id, id === 'due' ? { w: 92 } : {}));
// הטבלה בלשונית "משימות השלב": אותן עמודות כמו בארגז החול, ברוחב שמתאים לכרטיס
const W = { name: 220, status: 150, owner: 120, due: 100, ball: 104 };
const CARD_TASK_COLS = D.TASK_STAGE_COLS.map((c) => ({ ...c, ...(W[c.id] ? { w: W[c.id] } : {}) }));

export const stagesChapter = {
  id: 'stages', part: 'boards', icon: 'flow', minutes: 4,
  boards: ['stages'],
  title: 'שלבים',
  why: 'כל מחלקה מתקדמת בפרויקט שלב אחרי שלב, ושלב שנגמר מקרב את התשלום',
  scene(stage) {
    const p = page(stage, {
      page: 'שלבים', title: 'שלבים', columns: PAGE_COLS,
      rows: PAGE_ROWS, newLabel: 'שלב חדש', total: TOTAL,
    });
    const s3 = D.STAGES.s3;
    const c = card(stage, {
      entity: 'שלבים', mode: 'ערוך', pager: `3 - ${TOTAL}`,
      tabs: [
        { id: 'main', title: 'פרטי השלב', groups: [
          { id: 'g', title: 'פרטי השלב', fields: [
            { id: 'name', label: 'שם שלב', value: s3.name, req: true, w: 4 },
            { id: 'project', label: 'פרויקט', value: s3.project, type: 'link', req: true, w: 3 },
            { id: 'status', label: 'סטטוס', value: s3.status, type: 'status', labels: D.STAGE_STATUS, req: true, w: 3 },
            { id: 'dept', label: 'מחלקה', value: s3.dept, type: 'status', labels: D.DEPT, req: true, w: 2 },
            { id: 'route', label: 'מסלול', value: s3.route, w: 4 },
            { id: 'order', label: 'סדר', value: s3.order, w: 2 },
            { id: 'template', label: 'נוצר מתבנית', value: 'כן', w: 3 },
          ] },
          { id: 'dates', title: 'אחריות ותאריכים', fields: [
            { id: 'owner', label: 'אחראי', value: s3.owner, type: 'people', w: 4 },
            { id: 'milestone', label: 'אבן דרך לתשלום', value: s3.milestone, type: 'link', w: 5 },
            { id: 'start', label: 'תאריך התחלה', value: '06/10/2026', type: 'date', w: 3 },
            { id: 'due', label: 'תאריך יעד', value: s3.due, type: 'date', w: 3 },
            { id: 'end', label: 'סיום בפועל', value: '', type: 'date', w: 3 },
          ] },
          { id: 'sys', title: 'מערכת', fields: [
            { id: 'isOpen', label: 'פתוח (1/0)', value: '1', type: 'auto', w: 3 },
            { id: 'open', label: 'משימות פתוחות', value: '2', type: 'auto', w: 3 },
          ] },
        ] },
        { id: 'tasks', title: 'משימות השלב', groups: [
          { id: 'tasks', title: 'משימות השלב', table: { columns: CARD_TASK_COLS, rows: [D.task('t1'), D.task('t2')], newLabel: 'משימה חדשה' } },
        ] },
      ],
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
      text: `בתכנון יש שני [[מסלול|מסלולים]]: "היתר בנייה" ו"שינוי תב"ע". לכל מסלול יש תבנית שלבים משלו. באפיון, תבנית ההיתר כוללת 12 שלבים. בהקמה האמיתית ${who('you', 'אתם')} בוחרים מסלול, ו${who('sys', 'המערכת')} פותחת את שלבי התבנית עם המשימות הקבועות שלהם, ומסמנת "נוצר מתבנית". בחירה חוזרת לא יוצרת כפילות.`,
      noteTone: 'warn',
      note: 'זו אוטומציה בשם x2. בארגז החול היא לא בנויה, וכל השלבים בו נפתחו ביד. התוכן הסופי של התבניות יגיע מההנהלה.',
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.point(s.p.colHead('route'), { ms: 420 });
        await fx.point(s.p.cell('k1', 'route'), { ms: 420 });
        await fx.point(s.p.colHead('template'), { ms: 420 });
        await fx.point(s.p.cell('e1', 'name'));
      },
      focus: (s) => [s.p.colHead('route'), s.p.colHead('template'), s.p.row('k1')],
    },
    {
      title: 'כרטיס שלב: שתי לשוניות',
      text: `לוחצים על העיפרון ליד "תיק מידע", ונפתח [[כרטיס]] השלב. בלשונית "פרטי השלב", בקבוצה הראשונה: שם, פרויקט, סטטוס ומחלקה, כולם חובה. "פרויקט" הוא [[שדה קישור]], והחץ פותח את כרטיס הפרויקט. בלשונית השנייה, "משימות השלב", יש [[טבלה בכרטיס]] עם כל המשימות של השלב.`,
      where: 'הלשוניות "פרטי השלב" ו"משימות השלב" בראש הכרטיס.',
      async run(s, fx) {
        await s.go(s.p.root);
        await fx.click(s.p.pen('s3'));
        await s.go(s.c.root);
        for (const f of ['name', 'project', 'status', 'dept']) await fx.point(s.c.field(f), { ms: 380 });
        await fx.point(s.c.tab('tasks'));
      },
      focus: (s) => [...['name', 'project', 'status', 'dept'].map((f) => s.c.field(f)), s.c.tab('tasks')],
    },
    {
      title: 'שלבים רצים במקביל',
      text: '"סדר" קובע רק את המיון ברשימה. שלב לא מחכה לשלב שלפניו, ואפשר לעבוד על שלב 3 ושלב 4 באותו זמן. בקבוצה "אחריות ותאריכים" יש אחראי, אבן דרך לתשלום, תאריך התחלה, תאריך יעד, ו"סיום בפועל" שממלאים כשהשלב נגמר.',
      async run(s, fx) {
        await s.go(s.c.root);
        await fx.point(s.c.field('order'), { ms: 420 });
        for (const f of ['owner', 'start', 'due', 'end']) await fx.point(s.c.field(f), { ms: 360 });
      },
      focus: (s) => [s.c.field('order'), s.c.group('dates')],
    },
    {
      title: 'משימות פתוחות: ספירה של 1 ו-0',
      text: 'לכל משימה יש שדה "פתוחה": 1 במשימה פתוחה, ו-0 במשימה שאושרה. בקבוצה "מערכת" בכרטיס השלב, "משימות פתוחות" הוא [[סיכום]] של השדה הזה, ואף אחד לא מקליד אותו. לידו "פתוח (1/0)", [[נוסחה]] שאומרת אם השלב עצמו עוד פתוח.',
      todo: 'לא משנים את "פתוחה" ביד. משימה חדשה לשלב יוצרים מהטבלה בלשונית "משימות השלב", והיא מקושרת לשלב לבד.',
      noteTone: 'warn',
      note: 'בהקמה האמיתית [[סריקה יומית|הסריקה הלילית]] (x3) כותבת את "פתוחה" לפי הסטטוס של המשימה. בארגז החול היא לא בנויה, והערכים הוזנו ביד.',
      async run(s, fx) {
        await s.go(s.c.root);
        await show(s.count);
        await fx.click(s.c.tab('tasks'));
        await s.c.selectTab('tasks');
        s.c.table('tasks').reveal(['open']);
        await fx.point(s.c.table('tasks').colHead('open'), { ms: 480 });
        await fx.click(s.c.tab('main'));
        await s.c.selectTab('main');
        await fx.point(s.c.field('open'), { ms: 420 });
        await fx.point(s.c.field('isOpen'));
      },
      focus: (s) => [s.c.group('sys'), s.count],
    },
    {
      title: 'נסו בעצמכם: המשימה האחרונה אושרה, והשלב נסגר',
      text: `מיכל כבר אישרה את המפה הטופוגרפית, ונשארה משימה פתוחה אחת. דמיינו שאתם מיכל, ו${who('you', 'אתם')} מאשרים גם אותה. בהקמה האמיתית, כשאין יותר משימות פתוחות בשלב, [[חוק עבודה]] של ${who('sys', 'המערכת')} מעביר את השלב ל"הושלם".`,
      todo: 'בהקמה האמיתית לא מסמנים שלב "הושלם" ביד. מאשרים את המשימות שלו, והשלב נסגר לבד.',
      noteTone: 'warn',
      note: 'בארגז החול אין עדיין חוקי עבודה וסריקה לילית. שם השלב לא נסגר לבד, ו"פתוחה" לא משתנה לבד.',
      async run(s, fx) {
        await s.go(s.c.root);
        await out(s.count);
        await fx.click(s.c.tab('tasks'));
        await s.c.selectTab('tasks');
        const t = s.c.table('tasks');
        t.reveal(['open']);
        await t.set('t2', 'status', 'מאושר');
        await t.set('t2', 'open', '0');
        await fx.invite(t.cell('t1', 'status'), 'לחצו על הסטטוס של "תיאום פגישה עם הבודקת בוועדה"');
        await t.set('t1', 'status', 'מאושר');
        await t.set('t1', 'open', '0');
        await fx.wait(250);
        await s.c.selectTab('main');
        await s.c.setField('open', '0');
        await s.c.setField('status', 'הושלם');
        await s.c.setField('isOpen', '0');
        await fx.toast('בהקמה האמיתית: השלב "תיק מידע" עובר ל"הושלם" לבד');
      },
      focus: (s) => [s.c.field('status'), s.c.group('sys')],
    },
    {
      title: 'שלב שנסגר מקרב את התשלום',
      text: `השלב מקושר ל[[אבן דרך]] "פתיחת בקשה להיתר", שתלויה בארבעה שלבים. בהקמה האמיתית, כשכולם הושלמו, ${who('sys', 'המערכת')} מעבירה אותה ל"מוכן לחשבון", והכספים מקבלים התראה עם הסכום. כאן שלב 4 עוד לא התחיל, ולכן היא עדיין "ממתין".`,
      where: 'השדה "אבן דרך לתשלום" בכרטיס השלב, בקבוצה "אחריות ותאריכים". החץ פותח את אבן הדרך.',
      noteTone: 'warn',
      note: 'בארגז החול גם החוק הזה לא בנוי, ואבן הדרך לא זזה לבד.',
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
