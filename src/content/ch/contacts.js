// פרק: לקוחות, ספקים ואנשי קשר. מי משלם לנו, למי אנחנו משלמים, ומי האנשים שעובדים מולנו.
import { D, page, card, noteAt, show, out, hide, who, screens, dimmed } from '../kit.js';

// ---------- נתונים מקומיים לפרק ----------
// סוגי הלקוח והספק ותנאי התשלום לפי הרשימות של הישויות (שוטף, שוטף + 30 וכו')
const CLIENT_ROWS = [
  D.row(D.CLIENTS, 'galil', { kind: 'לקוח חיצוני', terms: 'שוטף + 30' }),
  D.row(D.CLIENTS, 'levi', { kind: 'פרטי', terms: 'שוטף' }),
  D.row(D.CLIENTS, 'self', { kind: 'חברה בקבוצה', terms: '' }),
];
const CLIENT_COLS = [
  { id: 'name', name: 'שם', w: 170 },
  { id: 'kind', name: 'סוג לקוח', w: 110 },
  { id: 'terms', name: 'תנאי תשלום', w: 100 },
  { id: 'city', name: 'עיר', w: 90 },
  { id: 'phone', name: 'טלפון', w: 110 },
];
const SUPPLIER_ROWS = [
  D.row(D.SUPPLIERS, 'alon', { field: 'קונסטרוקציה', phone: '05X-XXX-2210' }),
  D.row(D.SUPPLIERS, 'vaada', { kind: 'עירייה ורשות', field: 'רישוי ובנייה', terms: '', phone: '05X-XXX-7300' }),
  D.row(D.SUPPLIERS, 'north', { kind: 'יועץ', field: 'מדידות', phone: '05X-XXX-4185' }),
];
const SUPPLIER_COLS = [
  { id: 'name', name: 'שם', w: 170 },
  { id: 'kind', name: 'סוג ספק', w: 110 },
  { id: 'field', name: 'תחום', w: 110 },
  { id: 'terms', name: 'תנאי תשלום', w: 100 },
  { id: 'phone', name: 'טלפון', w: 110 },
];
// איש קשר שייך ללקוח או לספק. גלעד שייך ללקוח, השאר לספקים
const CONTACTS = {
  ...D.CONTACTS,
  gilad: { name: 'גלעד פרץ', role: 'מנהל פרויקטים', org: D.CLIENTS.galil.name },
};
const CONTACT_KIND = { yossi: 'מנהל עבודה' };
const PHONES = { ronit: '05X-XXX-1042', dana: '05X-XXX-4186', alon: '05X-XXX-2211', yossi: '05X-XXX-5530', gilad: '05X-XXX-8817' };
const contactRow = (k, over = {}) => ({ id: k, cells: { ...CONTACTS[k], kind: CONTACT_KIND[k] || 'איש קשר', phone: PHONES[k], ...over } });
const CONTACT_COLS = [
  { id: 'name', name: 'שם מלא', w: 120 },
  { id: 'role', name: 'תפקיד', w: 130 },
  { id: 'kind', name: 'סוג', w: 90 },
  { id: 'org', name: 'לקוח / ספק', w: 170 },
  { id: 'phone', name: 'טלפון', w: 110 },
];
// יוסי הוא מנהל העבודה של רמב"ם 12. הגוף שלו הוא קבלן המשנה, ולכן כאן הוא בלי גוף
const CONTACT_KEYS = ['ronit', 'dana', 'alon', 'gilad', 'yossi'];

// עקיפה מקומית: setField בכרטיס מוסיף לתיבת השדה את המחלקה og-field בזמן ההבהוב,
// והחץ הסגול של שדה קישור יורד לשורה חדשה. מסירים אותה אחרי העדכון
async function setF(c, id, v) {
  await c.setField(id, v);
  c.fieldBox(id)?.classList.remove('og-field');
}

export const contactsChapter = {
  id: 'contacts', part: 'boards', icon: 'users', minutes: 4,
  boards: ['clients', 'suppliers', 'contacts'],
  title: 'לקוחות, ספקים ואנשי קשר',
  why: 'מי משלם לנו, למי אנחנו משלמים, ומי האנשים שעובדים מולנו. כל אחד פעם אחת, ומקושר לכל מקום',
  scene(stage) {
    const cl = page(stage, { page: 'לקוחות', title: 'לקוחות', columns: CLIENT_COLS, rows: CLIENT_ROWS.map((r) => ({ ...r, cells: { ...r.cells, phone: r.id === 'galil' ? '05X-XXX-6020' : r.id === 'levi' ? '05X-XXX-3391' : '' } })), newLabel: 'לקוח חדש' });
    const sp = page(stage, { page: 'ספקים', title: 'ספקים', columns: SUPPLIER_COLS, rows: SUPPLIER_ROWS, newLabel: 'ספק חדש' });
    const ct = page(stage, { page: 'אנשי קשר', title: 'אנשי קשר', columns: CONTACT_COLS, rows: CONTACT_KEYS.map((k) => contactRow(k, k === 'yossi' ? { org: '' } : {})), newLabel: 'איש קשר חדש' });
    const go = screens(cl.root, sp.root, ct.root);

    // כרטיס הלקוח, עם הלשוניות שלו
    const g = D.CLIENTS.galil;
    const cc = card(stage, {
      entity: 'לקוחות', mode: 'ערוך', pager: '1 - 3',
      tabs: [
        { id: 'main', title: 'פרטים', groups: [
          { id: 'g', title: 'פרטי הלקוח', fields: [
            { id: 'name', label: 'שם', value: g.name, req: true, w: 6 },
            { id: 'kind', label: 'סוג לקוח', value: 'לקוח חיצוני', req: true, w: 3 },
            { id: 'terms', label: 'תנאי תשלום', value: 'שוטף + 30', w: 3 },
            { id: 'phone', label: 'טלפון', value: '05X-XXX-6020', w: 4 },
            { id: 'city', label: 'כתובת', value: g.city, w: 8 },
          ] },
        ] },
        { id: 'contacts', title: 'אנשי קשר', groups: [
          { id: 'אנשי קשר', title: 'אנשי קשר', table: { columns: CONTACT_COLS.filter((c) => c.id !== 'org'), rows: [contactRow('gilad')], newLabel: 'איש קשר חדש' } },
        ] },
        { id: 'projects', title: 'פרויקטים', groups: [] },
        { id: 'money', title: 'הסכמים וחשבוניות', groups: [] },
        { id: 'legal', title: 'תיקים משפטיים', groups: [] },
      ],
    }, { x: 300, y: 90, w: 724, h: 330, z: 5 });

    // כרטיס איש הקשר
    const r = CONTACTS.ronit;
    const pc = card(stage, {
      entity: 'אנשי קשר', mode: 'ערוך', pager: '1 - 5',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי איש הקשר', fields: [
          { id: 'name', label: 'שם מלא', value: r.name, req: true, w: 6 },
          { id: 'kind', label: 'סוג', value: 'איש קשר', req: true, w: 3 },
          { id: 'role', label: 'תפקיד', value: r.role, w: 3 },
          { id: 'phone', label: 'טלפון', value: PHONES.ronit, w: 4 },
          { id: 'email', label: 'מייל', value: '', w: 4 },
          { id: 'org', label: 'לקוח / ספק', value: r.org, type: 'link', w: 4 },
        ] },
      ] }],
    }, { x: 300, y: 120, w: 724, h: 340, z: 5 });

    // פתק החיפוש לפני יצירה
    const find = noteAt(stage, `<h5>קודם מחפשים</h5><div class="og-findbox" style="display:flex;align-items:center;gap:6px;background:#2a3034;color:#fff;border:1px solid rgba(179,164,143,.4);border-radius:8px;padding:6px 10px;font-size:13px;min-height:32px"><span style="opacity:.6">חיפוש:</span><b class="q" style="color:#fff"></b></div><div style="font-size:12.5px;margin-top:8px">רק אם לא נמצא, לוחצים "איש קשר חדש".</div>`, { x: 16, y: 410, w: 262 }, { tone: 'second' });

    // כרטיס משימה: "הכדור אצל" ו"גוף"
    const t = D.TASKS.t2;
    const tc = card(stage, {
      entity: 'משימות', mode: 'ערוך', pager: '2 - 7',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי המשימה', fields: [
          { id: 'name', label: 'שם משימה', value: t.name, req: true, w: 6 },
          { id: 'status', label: 'סטטוס', value: t.status, type: 'status', labels: D.TASK_STATUS, req: true, w: 3 },
          { id: 'due', label: 'תאריך יעד', value: t.due, type: 'date', req: true, w: 3 },
          { id: 'owner', label: 'אחראי פנימי', value: t.owner, type: 'people', req: true, w: 4 },
          { id: 'ball', label: 'הכדור אצל', value: '', type: 'link', w: 4 },
          { id: 'body', label: 'גוף', value: '', type: 'auto', w: 4 },
        ] },
      ] }],
    }, { x: 300, y: 120, w: 724, h: 340, z: 6 });
    const warn = noteAt(stage, `<h5>אין הודעות החוצה</h5><span style="font-size:13px">דנה לא מקבלת שום הודעה מהמערכת. מי שצריך לדבר איתה מתקשר אליה בעצמו.</span>`, { x: 16, y: 390, w: 262 }, { tone: 'warn' });
    hide(cc.root, pc.root, find, tc.root, warn);
    return { cl, sp, ct, go, cc, pc, find, tc, warn };
  },
  steps: [
    {
      title: 'לקוחות: מי משלם לנו',
      text: `בישות "לקוחות" יש כל מי שמזמין עבודה: חברה חיצונית, אדם פרטי, וגם חברה מהקבוצה. גם ${D.COMPANIES[0]} רשומה כלקוח, כי היא מזמינה תכנון מ${D.COMPANIES[1]}. כל לקוח נרשם פעם אחת, ומקושר מכל פרויקט, הסכם וחשבונית.`,
      where: 'בסרגל הדפים: "לקוחות".',
      async run(s, fx) {
        await s.go(s.cl.root);
        await fx.point(s.cl.cell('self', 'kind'), { ms: 520 });
        await fx.point(s.cl.cell('galil', 'terms'), { ms: 520 });
      },
      focus: (s) => s.cl.colHead('kind'),
    },
    {
      title: 'כרטיס הלקוח: הכול במקום אחד',
      text: `בכרטיס הלקוח יש [[לשונית|לשוניות]]: אנשי קשר, פרויקטים, הסכמים וחשבוניות, ותיקים משפטיים. ${who('sys', 'המערכת')} מראה בהן לבד כל מה שמקושר ללקוח. "תנאי תשלום" קובע מתי החשבוניות שלו צריכות להשתלם.`,
      where: 'לוחצים על העיפרון ליד הלקוח.',
      async run(s, fx) {
        await s.go(s.cl.root);
        await fx.click(s.cl.pen('galil'));
        await show(s.cc.root);
        await fx.point(s.cc.field('terms'), { ms: 500 });
        await fx.click(s.cc.tab('contacts'));
        await s.cc.selectTab('contacts');
        await fx.point(s.cc.table('אנשי קשר').row('gilad'));
      },
      focus: (s) => s.cc.group('אנשי קשר'),
    },
    {
      title: 'ספקים: למי אנחנו משלמים',
      text: `בישות "ספקים" יש יועצים, קבלני משנה, ספקי חומרים, וגם העירייה והוועדה. "סוג ספק" אומר מה הוא, ו"תחום" אומר במה הוא עוסק. מכרטיס הספק רואים את ההסכמים ואת חשבוניות הספק שלו.`,
      where: 'בסרגל הדפים: "ספקים".',
      async run(s, fx) {
        await out(s.cc.root);
        await s.cc.selectTab('main');
        await fx.click(s.cl.page('ספקים'));
        await s.go(s.sp.root);
        await fx.point(s.sp.cell('vaada', 'kind'), { ms: 520 });
        await fx.point(s.sp.cell('alon', 'field'), { ms: 520 });
      },
      focus: (s) => [s.sp.colHead('kind'), s.sp.colHead('field')],
    },
    {
      title: 'איש קשר שייך לגוף אחד',
      text: `כל איש קשר שייך ללקוח או לספק, ב[[שדה קישור]] "לקוח / ספק". רונית כהן היא הבודקת בוועדה, ולכן היא מקושרת לספק "הוועדה המקומית לתכנון". החץ הסגול פותח את כרטיס הוועדה.`,
      where: 'בסרגל הדפים: "אנשי קשר". לוחצים על העיפרון ליד השם.',
      async run(s, fx) {
        await fx.click(s.sp.page('אנשי קשר'));
        await s.go(s.ct.root);
        await fx.point(s.ct.cell('ronit', 'org'), { ms: 500 });
        await fx.click(s.ct.pen('ronit'));
        await show(s.pc.root);
        await fx.click(s.pc.fieldBox('org').querySelector('.og-go'));
        await fx.toast('נפתח כרטיס הספק "הוועדה המקומית לתכנון"');
      },
      focus: (s) => s.pc.field('org'),
    },
    {
      title: 'נסו בעצמכם: מחפשים לפני שיוצרים',
      text: `לפני שמוסיפים איש קשר, ${who('you', 'אתם')} מחפשים אותו ברשימה. כך אותה מודדת לא נרשמת פעמיים, ואף משימה לא מקושרת לעותק הלא נכון. כאן מחפשים "שגיא", ודנה שגיא כבר קיימת.`,
      todo: 'לוחצים על המשפך, מחפשים לפי שם או טלפון. רק אם לא נמצא, יוצרים חדש.',
      async run(s, fx) {
        await out(s.pc.root);
        await s.go(s.ct.root);
        await fx.invite(s.ct.filterBtn(), 'לחצו על המשפך כדי לחפש');
        await show(s.find);
        s.find.querySelector('.q').textContent = 'שגיא';
        CONTACT_KEYS.filter((k) => k !== 'dana').forEach((k) => dimmed(s.ct.row(k)));
        await fx.point(s.ct.row('dana'));
        await fx.toast('דנה שגיא כבר קיימת. לא יוצרים אותה שוב');
      },
      focus: (s) => s.ct.row('dana'),
    },
    {
      title: 'הכדור אצל: איש קשר במשימה',
      text: `כשמשימה מחכה למישהו מבחוץ, ${who('you', 'אתם')} בוחרים אותו בשדה [[הכדור אצל]]. ${who('sys', 'המערכת')} מראה לבד את הגוף שלו ב[[שדה מצביע]] "גוף". הגוף לא מועתק, הוא מגיע מאיש הקשר.`,
      where: 'כרטיס המשימה, ליד "אחראי פנימי".',
      noteTone: 'warn',
      note: 'גורמים חיצוניים לא מקבלים שום הודעה אוטומטית מהמערכת. "הכדור אצל" נועד לצוות בלבד.',
      async run(s, fx) {
        await out(s.find);
        CONTACT_KEYS.forEach((k) => dimmed(s.ct.row(k), false));
        await s.go(s.ct.root);
        await show(s.tc.root);
        await fx.click(s.tc.fieldBox('ball'));
        await setF(s.tc, 'ball', 'דנה שגיא');
        await setF(s.tc, 'body', 'מדידות הצפון');
        await fx.point(s.tc.field('body'));
        await show(s.warn);
      },
      focus: (s) => [s.tc.fieldBox('ball'), s.tc.fieldBox('body')],
    },
  ],
};
