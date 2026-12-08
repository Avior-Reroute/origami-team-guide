// פרק: משימות ואישור. דף המשימות, ארבעת הסטטוסים, כרטיס משימה, "הכדור אצל", תתי משימות, איחור, ואישור רק על ידי המאשרות.
import { D, page, card, noteAt, clockAt, show, out, hide, who, screens, pills, RIGHT, LEFT } from '../kit.js';

const PAGE_ROWS = ['t1', 't2', 't3', 't4', 't5', 't6', 't7'];
const T = D.TASKS.t2;
// עמודות מקומיות לדף, כדי שהתאריכים והסטטוסים לא יתקצרו במסגרת הנמוכה. "גוף" ו"באיחור" מוצגים בכרטיס
const col = (id, over = {}) => ({ ...D.TASK_PAGE_COLS.find((c) => c.id === id), ...over });
const PAGE_COLS = [col('name', { w: 200 }), col('status', { w: 140 }), col('owner'), col('due', { w: 92 }), col('project'), col('dept'), col('stage', { w: 130 }), col('ball')];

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
    const c = card(stage, {
      entity: 'משימות', mode: 'ערוך', pager: '2 - 7',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי המשימה', fields: [
          { id: 'name', label: 'שם משימה', value: T.name, req: true, w: 5 },
          { id: 'status', label: 'סטטוס', value: T.status, type: 'status', labels: D.TASK_STATUS, req: true, w: 4 },
          { id: 'due', label: 'תאריך יעד', value: T.due, type: 'date', req: true, w: 3 },
          { id: 'project', label: 'פרויקט', value: T.project, type: 'link', req: true, w: 3 },
          { id: 'dept', label: 'מחלקה', value: T.dept, type: 'status', labels: D.DEPT, req: true, w: 2 },
          { id: 'stage', label: 'שלב', value: T.stage, type: 'link', w: 3 },
          { id: 'owner', label: 'אחראי פנימי', value: T.owner, type: 'people', req: true, w: 4 },
        ] },
        { id: 'ext', title: 'גורמים חיצוניים ומעקב', fields: [
          { id: 'ball', label: 'הכדור אצל', value: T.ball, type: 'link', w: 3 },
          { id: 'body', label: 'גוף', value: T.body, type: 'auto', w: 3 },
          { id: 'open', label: 'פתוחה', value: '1', type: 'auto', w: 2 },
          { id: 'late', label: 'באיחור', value: '', type: 'auto', w: 2 },
          { id: 'lateDays', label: 'ימי איחור', value: '', type: 'auto', w: 2 },
        ] },
        { id: 'subs', title: 'תתי משימות', subtasks: [
          { id: 'a', title: 'לקבל הצעת מחיר מהמודדת', who: T.owner, date: '01/12/2026', done: true },
          { id: 'b', title: 'לשלוח למודדת את הגוש והחלקה', who: T.owner, date: '04/12/2026' },
          { id: 'c', title: 'לקבל את המפה החתומה', who: T.owner, date: '10/12/2026' },
        ] },
      ] }],
    }, RIGHT);
    const go = screens(p.root, c.root);
    const legend = noteAt(stage, `<h5>ארבעה סטטוסים</h5><div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${pills(D.TASK_STATUS, ['חדש', 'בטיפול', 'טופל וממתין לאישור', 'מאושר'])}</div><span style="font-size:13px">האחראי מעביר עד "טופל וממתין לאישור". רק רותם ומיכל מעבירות ל"מאושר".</span>`, { x: 40, y: 482, w: 430 }, { tone: 'second' });
    const ext = noteAt(stage, `<h5>אף הודעה לא יוצאת החוצה</h5><span style="font-size:13px">"הכדור אצל" הוא רק סימון בשבילכם. איש הקשר לא מקבל שום הודעה מהמערכת.</span>`, { ...LEFT, y: 150 }, { tone: 'warn' });
    const clk = clockAt(stage, { day: 'שישי', date: '11/12/2026', time: '02:00', label: 'הסריקה היומית' }, { ...LEFT, y: 150 });
    const lock = noteAt(stage, `<h5>השדה נעול</h5><span style="font-size:13px">יואב לא יכול לבחור "מאושר". רק ${D.P.rotem} ו${D.P.michal} יכולות.</span>`, { ...LEFT, y: 150 }, { tone: 'warn' });
    hide(legend, ext, clk.root, lock);
    return { p, c, go, legend, ext, clk, lock };
  },
  steps: [
    {
      title: 'דף המשימות: כל המחלקות, ישות אחת',
      text: `כל המשימות של כל המחלקות נמצאות ב[[ישות]] אחת, "משימות". לכל משימה יש פרויקט, [[מחלקה]], שלב ואחראי פנימי. כך כל אחד רואה את שלו, ומנהלת המשרד רואה הכול.`,
      where: 'בסרגל הדפים: "משימות". המשימות של פרויקט אחד נמצאות גם בכרטיס הפרויקט.',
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
      title: 'כרטיס משימה',
      text: `לוחצים על העיפרון ליד "להזמין מפה טופוגרפית". בכרטיס: שם, סטטוס, תאריך יעד, פרויקט, מחלקה ואחראי פנימי, כולם חובה. משימה שנוצרת מתוך הטבלה בכרטיס של שלב מקבלת את השלב לבד.`,
      noteTone: 'warn',
      note: 'בהקמה האמיתית [[חוק עבודה]] מעתיק גם את הפרויקט ואת המחלקה מהשלב. בארגז החול זה עובד רק כשיוצרים את המשימה מהטבלה בכרטיס הפרויקט.',
      async run(s, fx) {
        await s.go(s.p.root);
        await out(s.legend);
        await fx.click(s.p.pen('t2'));
        await s.go(s.c.root);
        for (const f of ['name', 'status', 'due', 'owner']) await fx.point(s.c.field(f), { ms: 360 });
        await fx.point(s.c.field('stage'));
      },
      focus: (s) => ['name', 'status', 'due', 'project', 'dept', 'owner', 'stage'].map((f) => s.c.field(f)),
    },
    {
      title: 'הכדור אצל: אצל מי המשימה תקועה',
      text: `[[הכדור אצל]] הוא איש קשר חיצוני שהמשימה מחכה לו, כאן המודדת. "גוף" הוא [[שדה מצביע]], ומראה לבד מאיזה גוף הוא. ${who('you', 'מיכל')} מסננת את הדף לפי "הכדור אצל", ורואה מה תקוע ואצל מי, בלי להתקשר לכל אחד.`,
      todo: 'כשהמשימה עוברת למישהו אחר, מעדכנים את "הכדור אצל".',
      async run(s, fx) {
        await s.go(s.c.root);
        await show(s.ext);
        await fx.point(s.c.field('ball'), { ms: 460 });
        await fx.point(s.c.field('body'));
      },
      focus: (s) => [s.c.field('ball'), s.c.field('body'), s.ext],
    },
    {
      title: 'נסו בעצמכם: תת משימה בוצעה',
      text: `תתי המשימות הן [[קבוצה חוזרת]] בתוך המשימה: שורה לכל פעולה קטנה, עם אחראי, תאריך יעד וסימון "בוצע". ${who('you', 'אתם')} מסמנים כאן, בלי לפתוח עוד כרטיס.`,
      todo: 'עורכים את תתי המשימות ישר בטבלה שבתוך המשימה. הן חלק קריטי מהעבודה, לא הערות.',
      async run(s, fx) {
        await s.go(s.c.root);
        await out(s.ext);
        const sub = s.c.sub('subs');
        await fx.invite(sub.row('b'), 'לחצו על "לשלוח למודדת את הגוש והחלקה"');
        await sub.toggle('b', true);
        await fx.toast('תת המשימה סומנה "בוצע"');
      },
      focus: (s) => s.c.group('subs'),
    },
    {
      title: 'תאריך יעד ואיחור',
      text: `לכל משימה יש תאריך יעד. בכל לילה ${who('sys', 'המערכת')} בודקת את המשימות הפתוחות. אם תאריך היעד עבר, היא מסמנת "באיחור", כותבת כמה ימים, ושולחת תזכורת לאחראי.`,
      when: 'בכל לילה, בסריקה היומית.',
      noteTone: 'warn',
      note: 'בהקמה האמיתית זו אוטומציה בשם x3. בארגז החול היא לא בנויה, ו"באיחור" נשאר ריק.',
      async run(s, fx) {
        await s.go(s.c.root);
        await fx.point(s.c.field('due'), { ms: 420 });
        await show(s.clk.root);
        await s.clk.set({ tone: 'warn' });
        await s.c.setField('late', 'כן');
        await s.c.setField('lateDays', '1');
        await fx.point(s.c.field('lateDays'));
      },
      focus: (s) => [s.c.field('due'), s.c.field('late'), s.c.field('lateDays'), s.clk.root],
    },
    {
      title: 'רק המאשרות מאשרות',
      text: `${who('you', 'יואב')} מסיים ומסמן "טופל וממתין לאישור". הוא לא יכול לבחור "מאושר", כי שדה הסטטוס [[נעילת שדה|נעול]] בשבילו. ${who('you', 'מיכל')} בודקת ומאשרת, והמשימה נסגרת: "פתוחה" יורד ל-0.`,
      todo: 'סיימתם משימה? מסמנים "טופל וממתין לאישור", והמאשרות יראו אותה.',
      async run(s, fx) {
        await s.go(s.c.root);
        await out(s.clk.root);
        const sub = s.c.sub('subs');
        await sub.toggle('c', true);
        await fx.click(s.c.fieldBox('status'));
        await s.c.setField('status', 'טופל וממתין לאישור');
        await show(s.lock);
        await fx.wait(900);
        await out(s.lock);
        await fx.toast(`${D.P.michal} אישרה את המשימה`);
        await s.c.setField('status', 'מאושר');
        await s.c.setField('open', '0');
        await s.c.setField('late', '');
        await s.c.setField('lateDays', '');
      },
      focus: (s) => [s.c.field('status'), s.c.field('open')],
    },
  ],
};
