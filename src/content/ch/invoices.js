// פרק: חשבוניות לקוח וספק. חשבונית לקוח מאבן דרך, תשלום חלקי, ושרשרת האישורים של חשבונית ספק.
import { D, page, card, flowBox, noteAt, screens, show, out, hide, who } from '../kit.js';

// חשבונית הלקוח של אבן הדרך "פתיחת בקשה להיתר" (נוספת לחשבונית המקדמה שבנתונים)
const C2 = { num: '30002', milestone: 'פתיחת בקשה להיתר', client: 'יזמות הגליל בע"מ', project: 'רמב"ם 12', amount: '120,000', date: '01/02/2027', terms: 'שוטף + 30', payDate: '31/03/2027', status: 'נשלח', left: '120,000' };
const V2 = D.SINVOICES.v2;

// כמה מסכים באותו מקום, כשכל מסך ממוסגר לפי הגודל שלו (המסכים המוסתרים לא נכנסים למסגור).
// groups: [[מסך, ...רכיבים שמופיעים רק איתו]]. פתרון מקומי: screens() ב-kit ממסגר את כל המסכים יחד.
function framedScreens(stage, groups) {
  const sw = screens(...groups.map((g) => g[0]));
  return async (n) => {
    groups.forEach((g) => g.forEach((x) => { if (g[0] === n) delete x.dataset.frame; else x.dataset.frame = 'skip'; }));
    stage.refit();
    await sw(n);
  };
}

export const invoicesChapter = {
  id: 'invoices', part: 'boards', icon: 'chart', minutes: 4,
  boards: ['cinvoices', 'sinvoices'],
  title: 'חשבוניות לקוח וספק',
  why: 'רואים מה כל לקוח עוד חייב, ושום חשבונית ספק לא משולמת בלי אישור',
  scene(stage) {
    const W = 1008;
    // 1. רשימת חשבוניות הלקוח
    const clist = page(stage, {
      page: 'חשבוניות לקוח', title: 'חשבוניות לקוח', newLabel: 'חשבונית חדשה',
      columns: D.CINV_COLS, rows: [D.cinv('c1')],
    }, { x: 16, y: 16, w: W, h: 370 });

    // 2. כרטיס חשבונית הלקוח החדשה
    const cc = card(stage, {
      entity: 'חשבוניות לקוח', mode: 'חדש',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'doc', title: 'המסמך', fields: [
          { id: 'num', label: 'מספר מסמך', value: '', req: true, w: 3 },
          { id: 'kind', label: 'סוג מסמך', value: 'חשבונית מס', req: true, w: 3 },
          { id: 'company', label: 'חברה מנפיקה', value: D.COMPANIES[1], req: true, w: 3 },
          { id: 'date', label: 'תאריך הפקה', value: C2.date, type: 'date', req: true, w: 3 },
          { id: 'client', label: 'לקוח', value: C2.client, type: 'link', req: true, w: 3 },
          { id: 'project', label: 'פרויקט', value: C2.project, type: 'link', req: true, w: 3 },
          { id: 'milestone', label: 'אבן דרך', value: C2.milestone, type: 'link', req: true, w: 3 },
          { id: 'file', label: 'קובץ', value: '', w: 3 },
        ] },
        { id: 'pay', title: 'תשלום', fields: [
          { id: 'amount', label: 'סכום', value: C2.amount, req: true, w: 2 },
          { id: 'payDate', label: 'מועד תשלום', value: C2.payDate, type: 'auto', w: 2 },
          { id: 'paid', label: 'שולם', value: '0', w: 2 },
          { id: 'left', label: 'נותר לתשלום', value: C2.left, type: 'auto', w: 2 },
          { id: 'status', label: 'סטטוס', value: 'נשלח', type: 'status', labels: D.CINV_STATUS, req: true, w: 2 },
          { id: 'late', label: 'באיחור', value: 'לא', w: 2 },
        ] },
      ] }],
    }, { x: 16, y: 16, w: W, h: 480 });

    // 3. כרטיס חשבונית ספק
    const sc = card(stage, {
      entity: 'חשבוניות ספק', mode: 'ערוך', pager: '2 - 2',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'doc', title: 'פרטי החשבונית', fields: [
          { id: 'num', label: 'מספר חשבונית', value: V2.num, req: true, w: 2 },
          { id: 'supplier', label: 'ספק', value: V2.supplier, type: 'link', req: true, w: 4 },
          { id: 'project', label: 'פרויקט', value: V2.project, type: 'link', req: true, w: 3 },
          { id: 'milestone', label: 'אבן דרך', value: 'חישובים סטטיים', type: 'link', w: 3 },
          { id: 'company', label: 'חברה משלמת', value: D.COMPANIES[1], req: true, w: 3 },
          { id: 'amount', label: 'סכום', value: V2.amount, req: true, w: 2 },
          { id: 'date', label: 'תאריך חשבונית', value: V2.date, type: 'date', req: true, w: 2 },
          { id: 'payDate', label: 'מועד תשלום', value: V2.payDate, type: 'auto', w: 2 },
          { id: 'file', label: 'קובץ', value: 'invoice-A-118.pdf', req: true, w: 3 },
          { id: 'status', label: 'סטטוס', value: V2.status, type: 'status', labels: D.SINV_STATUS, req: true, w: 4 },
        ] },
      ] }],
    }, { x: 16, y: 16, w: W, h: 400 });

    // 4. רשימת חשבוניות הספק, ולצידה שרשרת האישורים
    const slist = page(stage, {
      page: 'חשבוניות ספק', title: 'חשבוניות ספק', newLabel: 'חשבונית חדשה',
      columns: D.SINV_COLS, rows: [D.sinv('v1'), D.sinv('v2')],
    }, { x: 16, y: 16, w: 1008, h: 290 });
    const chain = flowBox(stage, {
      title: 'שרשרת האישורים', compact: true,
      nodes: [
        { id: 'got', icon: 'tag', title: 'התקבלה', sub: `${D.P.noa}, כספים` },
        { id: 'exec', icon: 'check', title: 'אושרה על ידי מנהל ביצוע', sub: D.P.uri },
        { id: 'rotem', icon: 'check', title: 'אושרה על ידי רותם', sub: D.P.rotem },
        { id: 'send', icon: 'money', title: 'הועברה לתשלום', sub: `${D.P.noa}, כספים` },
        { id: 'paid', icon: 'check', title: 'שולמה', sub: `${D.P.noa}, כספים` },
      ],
    }, { x: 16, y: 326, w: 1008 });

    const books = noteAt(stage, `<h5>רושמים כאן, מפיקים שם</h5><span style="font-size:13px">את החשבונית מפיקים בתוכנת הנהלת החשבונות, כמו היום. כאן רושמים את המספר שלה, כדי לדעת מה הלקוח עוד חייב ומתי.</span>`, { x: 40, y: 215, w: 320 }, { tone: 'second' });

    const go = framedScreens(stage, [[clist.root, books], [cc.root], [sc.root], [slist.root, chain.root]]);
    hide(books, chain.root);
    return { clist, cc, sc, slist, chain, books, go };
  },
  steps: [
    {
      title: 'חשבונית לקוח נרשמת כאן, לא מופקת כאן',
      text: `בישות "חשבוניות לקוח" יש שורה לכל חשבונית שיצאה ללקוח. ${who('you', 'הכספים')} מפיקים אותה בתוכנת הנהלת החשבונות, ומקלידים כאן את המספר. המערכת יודעת מה מגיע ומתי. תוכנת הנהלת החשבונות מנהלת את הספרים.`,
      where: 'בפס העליון של המערכת: "חשבוניות לקוח".',
      noteTone: 'warn',
      note: 'אין חיבור בין המערכת לתוכנת הנהלת החשבונות. כל מספר וכל תשלום מוקלדים כאן ביד.',
      async run(s, fx) {
        await s.go(s.clist.root);
        await show(s.books);
        await fx.point(s.clist.cell('c1', 'num'), { ms: 420 });
        await fx.point(s.clist.cell('c1', 'left'), { ms: 420 });
      },
      focus: (s) => [s.books, s.clist.row('c1')],
    },
    {
      title: 'מאבן דרך לחשבונית לקוח',
      text: `כשאבן דרך עוברת ל"מוכן לחשבון", ${who('you', 'נועה מהכספים')} מפיקה חשבונית בתוכנה, ויוצרת כאן חשבונית לקוח עם המספר שלה. מקשרים לקוח, פרויקט ו[[אבן דרך]], ומצרפים את הקובץ. "מועד תשלום" הוא [[נוסחה]] לפי תנאי התשלום של הלקוח.`,
      todo: 'אחרי השמירה מעבירים את אבן הדרך ל"נשלח חשבון".',
      async run(s, fx) {
        await out(s.books);
        await s.go(s.cc.root);
        await s.cc.typeField('num', C2.num);
        await s.cc.setField('file', 'invoice-30002.pdf');
        for (const f of ['milestone', 'payDate']) await fx.point(s.cc.field(f), { ms: 420 });
        await fx.toast('תנאי התשלום של יזמות הגליל: שוטף + 30');
      },
      focus: (s) => ['num', 'milestone', 'payDate'].map((f) => s.cc.field(f)),
    },
    {
      title: 'תשלום חלקי: שולם ונותר לתשלום',
      text: `כשהלקוח משלם חלק, ${who('you', 'הכספים')} מקלידים כמה נכנס בשדה "שולם" ומעבירים ל"שולם חלקית". "נותר לתשלום" מחושב לבד. כשהכול נכנס, מעבירים ל"שולם".`,
      when: 'כל לילה הסריקה היומית בודקת את מועד התשלום. חשבונית שלא שולמה בזמן מסומנת "באיחור".',
      async run(s, fx) {
        await s.go(s.cc.root);
        await fx.point(s.cc.field('paid'), { ms: 380 });
        await s.cc.setField('paid', '60,000');
        await s.cc.setField('left', '60,000');
        await s.cc.setField('status', 'שולם חלקית');
        await fx.point(s.cc.field('late'), { ms: 420 });
      },
      focus: (s) => ['paid', 'left', 'status', 'late'].map((f) => s.cc.field(f)),
    },
    {
      title: 'חשבונית ספק: מקלידים ומצרפים קובץ',
      text: `חשבונית שמגיעה מספק ${who('you', 'הכספים')} מקלידים ביד, ומצרפים את הקובץ שלה. בלי קובץ היא לא נשמרת. אפשר לקשר אותה לאבן דרך של הסכם הוצאה, אבל זה לא חובה.`,
      where: 'בפס העליון של המערכת: "חשבוניות ספק".',
      async run(s, fx) {
        await s.go(s.sc.root);
        for (const f of ['supplier', 'company', 'file']) await fx.point(s.sc.field(f), { ms: 400 });
        await fx.point(s.sc.field('status'), { ms: 420 });
      },
      focus: (s) => ['supplier', 'project', 'company', 'file', 'status'].map((f) => s.sc.field(f)),
    },
    {
      title: 'שרשרת האישורים: מי מאשר מה',
      text: `חשבונית ספק עוברת חמישה [[סטטוס|סטטוסים]], וכל אחד מהם ${who('you', 'אדם')} מעביר ביד. מנהל הביצוע מאשר שהעבודה נעשתה, רותם מאשרת, והכספים מעבירים לתשלום ומסמנים שולמה.`,
      noteTone: 'warn',
      note: 'עוד לא הוחלט סופית אם רותם נמצאת בשרשרת. אם לא, אחרי מנהל הביצוע החשבונית עוברת ישר לכספים.',
      async run(s, fx) {
        await s.go(s.slist.root);
        await show(s.chain.root);
        s.chain.reset();
        await s.chain.run(['got', 'exec', 'rotem', 'send', 'paid']);
        await fx.point(s.slist.cell('v1', 'status'), { ms: 420 });
        await fx.point(s.slist.cell('v2', 'status'), { ms: 420 });
      },
      focus: (s) => [s.chain.root, s.slist.colHead('status')],
    },
    {
      title: 'נסו בעצמכם: אישור של מנהל ביצוע',
      text: `החשבונית A-118 של קונסטרוקציות אלון עוד ב"התקבלה". ${who('you', 'אורי לוי')} בדק שהעבודה נעשתה, ומעביר אותה לאישור הבא.`,
      todo: 'כל אחד מעביר רק את האישור שלו. לא מדלגים על אף אישור.',
      async run(s, fx) {
        await s.go(s.slist.root);
        await show(s.chain.root);
        s.chain.reset();
        await s.chain.step('got', 'done');
        await fx.invite(s.slist.cell('v2', 'status'), 'לחצו על הסטטוס של A-118');
        await s.slist.set('v2', 'status', 'אושרה על ידי מנהל ביצוע');
        await s.chain.step('exec', 'done');
        await fx.toast('אורי אישר. החשבונית מחכה עכשיו לרותם');
      },
      focus: (s) => [s.slist.row('v2'), s.chain.node('exec')],
    },
    {
      title: 'שולמה, ונכנסת להוצאות של הפרויקט',
      text: `אחרי רותם, ${who('you', 'הכספים')} מעבירים ל"הועברה לתשלום", ואחרי ההעברה בבנק ל"שולמה". כל חשבוניות הספק של הפרויקט נסכמות לבד ב"סה"כ הוצאות" בכרטיס הפרויקט.`,
      where: 'כרטיס הפרויקט, לשונית "כספים", בשדה "סה"כ הוצאות".',
      async run(s, fx) {
        await s.go(s.slist.root);
        await show(s.chain.root);
        await s.slist.set('v2', 'status', 'אושרה על ידי רותם');
        await s.chain.step('rotem', 'done');
        await s.slist.set('v2', 'status', 'הועברה לתשלום');
        await s.chain.step('send', 'done');
        await s.slist.set('v2', 'status', 'שולמה');
        await s.chain.step('paid', 'done');
      },
      focus: (s) => [s.slist.row('v2'), s.chain.node('paid')],
    },
  ],
};
