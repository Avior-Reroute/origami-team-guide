// פרק: משימות ואישור. דף המשימות, ארבעת הסטטוסים, כרטיס משימה, "הכדור אצל", תתי משימות, איחור, ואישור רק על ידי המאשרות.
// הכרטיס והעמודות כמו בארגז החול (נבדק 09/12/2026): כרטיס בלי לשוניות, עם שש קבוצות אחת מתחת לשנייה.
import { D, page, card, noteAt, clockAt, show, out, hide, who, screens, pills, RIGHT, LEFT } from '../kit.js';

const PAGE_ROWS = ['t1', 't2', 't3', 't4', 't5', 't6', 't7'];
const T = D.TASKS.t2;
// עמודות הדף באותו סדר כמו בארגז החול. מה שלא נכנס ברוחב לא מוצג (באוריגמי גוללים הצידה):
// אחרי "הכדור אצל" יש גם גוף, פתוחה, באיחור וימי איחור
const col = (id, over = {}) => ({ ...(D.TASK_PAGE_COLS.find((c) => c.id === id) || D.TASK_COLS.find((c) => c.id === id)), ...over });
const PAGE_COLS = [
  col('name', { w: 180 }), col('status', { w: 140 }), col('owner', { w: 104 }), col('due', { w: 104 }),
  col('project', { w: 76 }), col('dept', { w: 66 }), col('stage', { w: 116 }),
  col('legalCase', { w: 66 }), { id: 'field', name: 'מבצע בשטח', w: 84 }, col('ball', { w: 84 }),
];

// כרטיס בלי לשוניות: מסתירים את פס הלשוניות
const noTabs = (c) => { const t = c.root.querySelector('.ogc-tabs'); if (t) t.style.display = 'none'; return c; };
// שש הקבוצות לא נכנסות יחד בגובה. "גלילה": החלק העליון או התחתון של הכרטיס
const TOP = ['main', 'assign', 'ext'];
const BOTTOM = ['subs', 'files', 'track'];
function part(c, which) {
  const on = which === 'top' ? TOP : BOTTOM;
  [...TOP, ...BOTTOM].forEach((id) => { c.group(id).style.display = on.includes(id) ? '' : 'none'; });
}

export const tasksChapter = {
  id: 'tasks', part: 'boards', icon: 'check', minutes: 4,
  boards: ['tasks'],
  title: 'משימות ואישור',
  why: 'כל העבודה היומיומית נמצאת במשימות, ורק המאשרות סוגרות משימה',
  scene(stage) {
    const p = page(stage, {
      page: 'משימות', title: 'משימות', columns: PAGE_COLS,
      rows: PAGE_ROWS.map((k) => D.task(k)), newLabel: 'משימה חדשה',
    });
    const c = noTabs(card(stage, {
      entity: 'משימות', mode: 'ערוך', pager: '2 - 7',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'main', title: 'פרטי המשימה', fields: [
          { id: 'name', label: 'שם משימה', value: T.name, req: true, w: 3 },
          { id: 'status', label: 'סטטוס', value: T.status, type: 'status', labels: D.TASK_STATUS, req: true, w: 3 },
          { id: 'owner', label: 'אחראי פנימי', value: T.owner, type: 'people', req: true, w: 3 },
          { id: 'due', label: 'תאריך יעד', value: T.due, type: 'date', req: true, w: 3 },
        ] },
        { id: 'assign', title: 'שיוך', fields: [
          { id: 'project', label: 'פרויקט', value: T.project, type: 'link', req: true, w: 3 },
          { id: 'dept', label: 'מחלקה', value: T.dept, type: 'status', labels: D.DEPT, req: true, w: 2 },
          { id: 'stage', label: 'שלב', value: T.stage, type: 'link', w: 4 },
          { id: 'legalCase', label: 'תיק משפטי', value: '', type: 'link', w: 3 },
        ] },
        { id: 'ext', title: 'גורמים חיצוניים', fields: [
          { id: 'field', label: 'מבצע בשטח', value: '', type: 'link', w: 4 },
          { id: 'ball', label: 'הכדור אצל', value: T.ball, type: 'link', w: 4 },
          { id: 'body', label: 'גוף', value: T.body, type: 'link', w: 4 },
        ] },
        { id: 'subs', title: 'תתי משימות', subtasks: [
          { id: 'a', title: 'לקבל הצעת מחיר מהמודדת', who: T.owner, date: '01/12/2026', done: true },
          { id: 'b', title: 'לשלוח למודדת את הגוש והחלקה', who: T.owner, date: '04/12/2026' },
          { id: 'c', title: 'לקבל את המפה החתומה', who: T.owner, date: '10/12/2026' },
        ] },
        { id: 'files', title: 'קבצים והערות', fields: [
          { id: 'files', label: 'קבצים', value: 'הצעת מחיר מדידה.pdf', w: 5 },
          { id: 'notes', label: 'הערות', value: 'המודדת מחכה לגוש והחלקה', w: 7 },
        ] },
        { id: 'track', title: 'מעקב (נכתב על ידי x3)', fields: [
          { id: 'open', label: 'פתוחה', value: '1', type: 'auto', w: 4 },
          { id: 'late', label: 'באיחור', value: '', type: 'auto', w: 4 },
          { id: 'lateDays', label: 'ימי איחור', value: '', type: 'auto', w: 4 },
        ] },
      ] }],
    }, { ...RIGHT, h: 520 }));
    part(c, 'top');
    const go = screens(p.root, c.root);
    const legend = noteAt(stage, `<h5>ארבעה סטטוסים</h5><div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${pills(D.TASK_STATUS, ['חדש', 'בטיפול', 'טופל וממתין לאישור', 'מאושר'])}</div><span style="font-size:13px">האחראי מעביר עד "טופל וממתין לאישור". רק רותם ומיכל מעבירות ל"מאושר".</span>`, { x: 40, y: 482, w: 430 }, { tone: 'second' });
    const ext = noteAt(stage, `<h5>אף הודעה לא יוצאת החוצה</h5><span style="font-size:13px">"הכדור אצל" הוא רק סימון בשבילכם. איש הקשר לא מקבל שום הודעה מהמערכת.</span>`, { ...LEFT, y: 150 }, { tone: 'warn' });
    const clk = clockAt(stage, { day: 'שישי', date: '11/12/2026', time: '02:00', label: 'הסריקה היומית' }, { ...LEFT, y: 150 });
    const lock = noteAt(stage, `<h5>בהקמה האמיתית השדה נעול</h5><span style="font-size:13px">יואב לא יכול לבחור "מאושר". רק ${D.P.rotem} ו${D.P.michal} יכולות.</span>`, { ...LEFT, y: 150 }, { tone: 'warn' });
    hide(legend, ext, clk.root, lock);
    return { p, c, go, legend, ext, clk, lock };
  },
  steps: [
    {
      title: 'דף המשימות: כל המחלקות, ישות אחת',
      text: `כל המשימות של כל המחלקות נמצאות ב[[ישות]] אחת, "משימות". לכל משימה יש פרויקט, [[מחלקה]], שלב ואחראי פנימי. כך כל אחד רואה את שלו, ומנהלת המשרד רואה הכול.`,
      where: 'בפס הדפים של הקבוצה: "משימות". המשימות של פרויקט אחד מופיעות גם בכרטיס הפרויקט.',
      noteTone: 'warn',
      note: 'גם בקטגוריה "ראשי" יש דף בשם "משימות", וגם "דאשבורד". הם שייכים לחשבון הניסיון של Origami, ואינם חלק מהמערכת שלנו. עובדים רק בדף "משימות" שבפס הדפים של הקבוצה.',
      async run(s, fx) {
        await s.go(s.p.root);
        for (const col of ['project', 'dept', 'stage']) await fx.point(s.p.colHead(col), { ms: 380 });
        await fx.point(s.p.colHead('owner'));
      },
      focus: (s) => ['project', 'dept', 'stage', 'owner'].map((col) => s.p.colHead(col)),
    },
    {
      title: 'ארבעה סטטוסים, ומי מעביר כל אחד',
      text: `${who('you', 'האחראי')} מעביר את המשימה מ"חדש" ל"בטיפול", וכשהוא סיים, ל"טופל וממתין לאישור". רק [[מאשרות|המאשרות]], רותם ומיכל, מעבירות ל"מאושר". משימה שאושרה סגורה.`,
      async run(s, fx) {
        await s.go(s.p.root);
        await show(s.legend);
        await fx.point(s.p.colHead('status'), { ms: 420 });
        await fx.point(s.p.cell('t1', 'status'));
      },
      focus: (s) => [s.p.colHead('status'), s.legend],
    },
    {
      title: 'כרטיס משימה: פרטים ושיוך',
      text: `לוחצים על העיפרון ליד "להזמין מפה טופוגרפית". בכרטיס אין לשוניות: יש שש קבוצות, אחת מתחת לשנייה. למעלה "פרטי המשימה" ו"שיוך". שם, סטטוס, אחראי פנימי, תאריך יעד, פרויקט ומחלקה הם חובה. משימה שנוצרת מתוך הטבלה בכרטיס של שלב מקבלת את השלב לבד.`,
      where: 'בכרטיס המשימה גוללים למטה כדי לראות את כל הקבוצות.',
      noteTone: 'warn',
      note: 'בהקמה האמיתית [[חוק עבודה]] מעתיק גם את הפרויקט ואת המחלקה מהשלב או מהתיק. בארגז החול אין חוקי עבודה, ולכן ממלאים אותם ביד, או יוצרים את המשימה מהטבלה בכרטיס הפרויקט.',
      async run(s, fx) {
        await s.go(s.p.root);
        await out(s.legend);
        await fx.click(s.p.pen('t2'));
        part(s.c, 'top');
        await s.go(s.c.root);
        for (const f of ['name', 'status', 'owner', 'due']) await fx.point(s.c.field(f), { ms: 360 });
        for (const f of ['project', 'dept']) await fx.point(s.c.field(f), { ms: 320 });
        await fx.point(s.c.field('stage'));
      },
      focus: (s) => [s.c.group('main'), s.c.group('assign')],
    },
    {
      title: 'הכדור אצל: אצל מי המשימה תקועה',
      text: `בקבוצה "גורמים חיצוניים" יש שלושה שדות. [[הכדור אצל]] הוא איש הקשר החיצוני שהמשימה מחכה לו, כאן המודדת. "גוף" הוא הספק או הרשות שהוא שייך אליהם, ובוחרים אותו ביד מתוך "ספקים". "מבצע בשטח" הוא מי שעושה את העבודה בשטח, למשל מנהל העבודה. ${who('you', 'מיכל')} מסננת את דף המשימות לפי "הכדור אצל", ורואה מה תקוע ואצל מי.`,
      todo: 'כשהמשימה עוברת למישהו אחר, מעדכנים את "הכדור אצל" ואת "גוף".',
      async run(s, fx) {
        await s.go(s.c.root);
        part(s.c, 'top');
        await show(s.ext);
        await fx.point(s.c.field('ball'), { ms: 460 });
        await fx.point(s.c.field('body'), { ms: 420 });
        await fx.point(s.c.field('field'));
      },
      focus: (s) => [s.c.group('ext'), s.ext],
    },
    {
      title: 'נסו בעצמכם: תת משימה בוצעה',
      text: `גוללים למטה בכרטיס. תתי המשימות הן [[קבוצה חוזרת]] בתוך המשימה: שורה לכל פעולה קטנה, עם אחראי, תאריך יעד וסימון "בוצע". ${who('you', 'אתם')} מסמנים כאן, בלי לפתוח עוד כרטיס. מתחת יש "קבצים והערות", לקבצים ולהערות חופשיות.`,
      todo: 'עורכים את תתי המשימות ישר בתוך המשימה. הן חלק קריטי מהעבודה, לא הערות.',
      async run(s, fx) {
        await s.go(s.c.root);
        await out(s.ext);
        part(s.c, 'bottom');
        await fx.toast('גללנו למטה בכרטיס');
        const sub = s.c.sub('subs');
        await fx.invite(sub.row('b'), 'לחצו על "לשלוח למודדת את הגוש והחלקה"');
        await sub.toggle('b', true);
        await fx.toast('תת המשימה סומנה "בוצע"');
      },
      focus: (s) => s.c.group('subs'),
    },
    {
      title: 'תאריך יעד ואיחור',
      text: `בתחתית הכרטיס יש קבוצה בשם "מעקב (נכתב על ידי x3)", עם פתוחה, באיחור וימי איחור. לא ממלאים אותם ביד. בהקמה האמיתית, בכל לילה ${who('sys', 'המערכת')} בודקת את המשימות הפתוחות. אם תאריך היעד עבר, היא מסמנת "באיחור", כותבת כמה ימים, ושולחת תזכורת לאחראי.`,
      when: 'בכל לילה, בסריקה היומית.',
      noteTone: 'warn',
      note: 'בהקמה האמיתית זו אוטומציה בשם x3. בארגז החול היא עוד לא בנויה, ולכן השדות בקבוצה "מעקב" לא מתעדכנים לבד.',
      async run(s, fx) {
        await s.go(s.c.root);
        part(s.c, 'bottom');
        await show(s.clk.root);
        await s.clk.set({ tone: 'warn' });
        await s.c.setField('late', 'כן');
        await s.c.setField('lateDays', '1');
        await fx.point(s.c.field('lateDays'));
      },
      focus: (s) => [s.c.field('late'), s.c.field('lateDays'), s.clk.root],
    },
    {
      title: 'רק המאשרות מאשרות',
      text: `${who('you', 'יואב')} מסיים ומסמן "טופל וממתין לאישור". ${who('you', 'מיכל')} בודקת ומאשרת, והמשימה נסגרת. בהקמה האמיתית שדה הסטטוס [[נעילת שדה|נעול]]: רק רותם ומיכל יכולות לבחור "מאושר". בלילה הסריקה כותבת 0 ב"פתוחה".`,
      todo: 'סיימתם משימה? מסמנים "טופל וממתין לאישור", והמאשרות יראו אותה.',
      noteTone: 'warn',
      note: 'בארגז החול השדה עוד לא נעול, וכל אחד יכול לבחור "מאושר". עד ההקמה האמיתית, מי שאינו מאשר לא בוחר "מאושר".',
      async run(s, fx) {
        await s.go(s.c.root);
        await out(s.clk.root);
        s.c.sub('subs').toggle('c', true);
        part(s.c, 'top');
        await fx.click(s.c.fieldBox('status'));
        await s.c.setField('status', 'טופל וממתין לאישור');
        await show(s.lock);
        await fx.wait(900);
        await out(s.lock);
        await fx.toast(`${D.P.michal} אישרה את המשימה`);
        await s.c.setField('status', 'מאושר');
        await s.c.setField('open', '0', { flash: false });
        await s.c.setField('late', '', { flash: false });
        await s.c.setField('lateDays', '', { flash: false });
      },
      focus: (s) => [s.c.field('status')],
    },
  ],
};
