// פרק: כרטיס הפרויקט. 7 הלשוניות, מספר אחד לכל המחלקות, ויצירת משימה מתוך הטבלה.
import { D, projectCard, card, noteAt, show, out, hide, who } from '../kit.js';

export const projectChapter = {
  id: 'project', part: 'boards', icon: 'board', minutes: 4,
  boards: ['projects'],
  title: 'כרטיס הפרויקט',
  why: 'כל מה שקשור לפרויקט, מכל המחלקות, נמצא בכרטיס אחד עם מספר אחד',
  scene(stage) {
    const c = projectCard(stage, { planStages: ['s1', 's2', 's3', 's4', 's5'], active: 'details' });
    // חלון "משימה חדשה" שנפתח מתוך הטבלה בלשונית תכנון
    const nt = card(stage, {
      entity: 'משימות', mode: 'חדש',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי המשימה', fields: [
          { id: 'name', label: 'שם משימה', value: '', req: true, w: 12 },
          { id: 'project', label: 'פרויקט', value: '', type: 'link', w: 6 },
          { id: 'dept', label: 'מחלקה', value: '', type: 'status', labels: D.DEPT, w: 6 },
          { id: 'status', label: 'סטטוס', value: 'חדש', type: 'status', labels: D.TASK_STATUS, w: 6 },
          { id: 'owner', label: 'אחראי פנימי', value: D.P.yoav, type: 'people', w: 6 },
        ] },
      ] }],
    }, { x: 520, y: 150, w: 470, h: 330, z: 5 });
    const tip = noteAt(stage, `<h5>מספר אחד לכל המחלקות</h5><span style="font-size:13px">המספר נוצר לבד, ננעל, והוא אותו מספר בתכנון, בביצוע, במשפטי, במכר ובכספים.</span>`, { x: 40, y: 360, w: 300 }, { tone: 'second' });
    hide(nt.root, tip);
    return { c, nt, tip };
  },
  steps: [
    {
      title: 'פרויקט אחד, תיק אחד, מספר אחד',
      text: `כל פרויקט הוא [[רשומה]] אחת בישות "פרויקטים", ולכל אחד יש [[כרטיס]] עם לשוניות. ${who('sys', 'המערכת')} נותנת לכל פרויקט חדש [[מספר רץ]], וכל המחלקות עובדות עם אותו מספר.`,
      where: 'בתפריט העליון: הקטגוריה של הקבוצה, ובסרגל הדפים: "פרויקטים". לוחצים על העיפרון ליד הפרויקט.',
      async run(s, fx) { await show(s.tip); await fx.point(s.c.field('num')); },
      focus: (s) => s.c.field('num'),
    },
    {
      title: 'פרטי הפרויקט: מה חובה',
      text: `${who('you', 'אתם')} ממלאים שם, סטטוס, מזמין עבודה, סוג פרויקט וחברות מעורבות. כוכבית צהובה מסמנת [[שדה חובה]]. "סוג פרויקט" אומר אילו מחלקות מעורבות. "חברות מעורבות" אומר על שם איזו חברה בקבוצה הכסף.`,
      todo: 'בלי שדות החובה הכרטיס לא נשמר.',
      async run(s, fx) {
        await out(s.tip);
        for (const f of ['name', 'status', 'type', 'companies']) await fx.point(s.c.field(f), { ms: 420 });
      },
      focus: (s) => ['name', 'status', 'client', 'type', 'companies'].map((f) => s.c.field(f)),
    },
    {
      title: 'החץ הסגול פותח את הרשומה המקושרת',
      text: `"מזמין העבודה" הוא [[שדה קישור]] לישות "לקוחות". החץ הסגול פותח את כרטיס הלקוח. כך גם "עירייה / רשות", שמקושרת לישות "ספקים".`,
      async run(s, fx) { await fx.click(s.c.fieldBox('client').querySelector('.og-go')); await fx.toast('נפתח כרטיס הלקוח "יזמות הגליל בע"מ"'); },
      focus: (s) => [s.c.field('client'), s.c.field('authority')],
    },
    {
      title: 'לשונית לכל מחלקה',
      text: 'בלשונית "תכנון" יש שתי [[טבלה בכרטיס|טבלאות]]: השלבים של התכנון והמשימות של התכנון, רק של הפרויקט הזה. ללשוניות "ביצוע", "משפטי" ו"מכר" יש אותו מבנה, כל אחת עם השלבים והמשימות של המחלקה שלה.',
      where: 'לשונית "תכנון" בכרטיס הפרויקט.',
      async run(s, fx) { await fx.click(s.c.tab('plan')); await s.c.selectTab('plan'); await fx.point(s.c.table('שלבי תכנון').colHead('open')); },
      focus: (s) => s.c.group('שלבי תכנון'),
    },
    {
      title: 'נסו בעצמכם: משימה חדשה מתוך הטבלה',
      text: `${who('you', 'אתם')} לוחצים על "משימה חדשה" בטבלה של משימות התכנון, וכותבים רק שם. ${who('sys', 'המערכת')} ממלאת לבד את הפרויקט ואת המחלקה, כי המשימה נוצרה מתוך הכרטיס של רמב"ם 12, בלשונית "תכנון".`,
      todo: 'יוצרים משימה מתוך הטבלה בכרטיס, ולא מהרשימה הכללית של המשימות. שם הפרויקט והמחלקה לא מתמלאים לבד.',
      noteTone: 'warn',
      note: 'בהקמה האמיתית חוק עבודה ישלים את זה גם למשימה שנוצרת מתוך שלב. בארגז החול זה עובד רק מתוך הטבלה בכרטיס.',
      async run(s, fx) {
        const t = s.c.table('משימות תכנון');
        await fx.invite(t.newBtn(), 'לחצו על "משימה חדשה"');
        await show(s.nt.root);
        await s.nt.typeField('name', 'בדיקת זכויות בנייה מול התב"ע');
        await fx.wait(250);
        await s.nt.setField('project', 'רמב"ם 12');
        await s.nt.setField('dept', 'תכנון');
        await fx.toast('הפרויקט והמחלקה התמלאו לבד');
        await fx.click(s.nt.save());
        await out(s.nt.root);
        await t.add({ id: 'tnew', cells: { name: 'בדיקת זכויות בנייה מול התב"ע', status: 'חדש', owner: D.P.yoav, open: '1' } });
      },
      focus: (s) => s.c.table('משימות תכנון').row('tnew'),
    },
    {
      title: 'כספים: הכנסות, הוצאות ורווח, לבד',
      text: `בלשונית "כספים" ${who('sys', 'המערכת')} סוכמת לבד: הכנסות מאבני הדרך של הסכמי ההכנסה, והוצאות מחשבוניות הספקים. הרווח והאחוז הם [[נוסחה|נוסחאות]]. אף אחד לא מקליד אותם.`,
      where: 'לשונית "כספים". מתחת: ההסכמים ואבני הדרך של הפרויקט.',
      async run(s, fx) { await fx.click(s.c.tab('money')); await s.c.selectTab('money'); for (const f of ['income', 'expense', 'profit']) await fx.point(s.c.field(f), { ms: 420 }); },
      focus: (s) => s.c.group('kpi'),
    },
    {
      title: 'כל המשימות הפתוחות, במקום אחד',
      text: 'הלשונית האחרונה מראה את כל המשימות הפתוחות של הפרויקט, מכל המחלקות, בטבלה אחת. משימה שאושרה יורדת ממנה. זו הלשונית שבה רואים מה עוד תקוע בפרויקט.',
      async run(s, fx) { await fx.click(s.c.tab('open')); await s.c.selectTab('open'); await fx.point(s.c.table('כל המשימות הפתוחות').colHead('status')); },
      focus: (s) => s.c.group('כל המשימות הפתוחות'),
    },
  ],
};
