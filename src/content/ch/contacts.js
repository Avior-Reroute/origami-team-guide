// פרק: לקוחות, ספקים ואנשי קשר. מי משלם לנו, למי אנחנו משלמים, ומי האנשים שעובדים מולנו.
import { D, page, card, noteAt, show, out, hide, who, screens, dimmed } from '../kit.js';

// ---------- נתונים מקומיים לפרק ----------
// העמודות והשדות כמו בארגז החול (נבדק 09/12/2026). הטלפונים בדויים ומוסתרים, ובלי מיילים.
const CLIENT_PHONES = { galil: '05X-XXX-6020', levi: '05X-XXX-3391', self: '' };
const CLIENT_ROWS = ['galil', 'levi', 'self'].map((k) => D.row(D.CLIENTS, k, { phone: CLIENT_PHONES[k] }));
// בדף "לקוחות": שם, סוג לקוח, ח.פ / ת.ז, טלפון, מייל, כתובת, תנאי תשלום
const CLIENT_COLS = [
  { id: 'name', name: 'שם', w: 170 },
  { id: 'kind', name: 'סוג לקוח', w: 110 },
  { id: 'taxId', name: 'ח.פ / ת.ז', w: 90 },
  { id: 'phone', name: 'טלפון', w: 110 },
  { id: 'email', name: 'מייל', w: 110 },
  { id: 'address', name: 'כתובת', w: 100 },
  { id: 'terms', name: 'תנאי תשלום', w: 96 },
];
const SUPPLIER_PHONES = { alon: '05X-XXX-2210', vaada: '05X-XXX-7300', north: '05X-XXX-4185' };
const SUPPLIER_ROWS = ['alon', 'vaada', 'north'].map((k) => D.row(D.SUPPLIERS, k, { phone: SUPPLIER_PHONES[k] }));
// בדף "ספקים": שם, סוג ספק, תחום, ח.פ, טלפון, מייל, תנאי תשלום
const SUPPLIER_COLS = [
  { id: 'name', name: 'שם', w: 170 },
  { id: 'kind', name: 'סוג ספק', w: 110 },
  { id: 'field', name: 'תחום', w: 110 },
  { id: 'taxId', name: 'ח.פ', w: 90 },
  { id: 'phone', name: 'טלפון', w: 110 },
  { id: 'email', name: 'מייל', w: 110 },
  { id: 'terms', name: 'תנאי תשלום', w: 96 },
];
// לאיש קשר יש שני שדות קישור נפרדים: "לקוח" ו"ספק". גלעד שייך ללקוח, יוסי (מנהל עבודה) בלי שניהם
const CONTACTS = {
  ...D.CONTACTS,
  gilad: { name: 'גלעד פרץ', role: 'מנהל פרויקטים', kind: 'איש קשר', client: D.CLIENTS.galil.name, supplier: '' },
};
const PHONES = { ronit: '05X-XXX-1042', dana: '05X-XXX-4186', alon: '05X-XXX-2211', yossi: '05X-XXX-5530', gilad: '05X-XXX-8817' };
const contactRow = (k, over = {}) => ({ id: k, cells: { ...CONTACTS[k], phone: PHONES[k], ...over } });
// בדף "אנשי קשר": שם מלא, תפקיד, סוג, טלפון, מייל, לקוח, ספק
const CONTACT_COLS = [
  { id: 'name', name: 'שם מלא', w: 110 },
  { id: 'role', name: 'תפקיד', w: 120 },
  { id: 'kind', name: 'סוג', w: 86 },
  { id: 'phone', name: 'טלפון', w: 106 },
  { id: 'email', name: 'מייל', w: 90 },
  { id: 'client', name: 'לקוח', w: 130 },
  { id: 'supplier', name: 'ספק', w: 160 },
];
const CONTACT_KEYS = ['ronit', 'dana', 'alon', 'gilad', 'yossi'];
// כרטיס איש קשר וכרטיס משימה הם בלי לשוניות בארגז החול: מסתירים את פס הלשוניות
const noTabs = (c) => { c.root.querySelector('.ogc-tabs').style.display = 'none'; return c; };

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
    const cl = page(stage, { page: 'לקוחות', title: 'לקוחות', columns: CLIENT_COLS, rows: CLIENT_ROWS, newLabel: 'לקוח חדש' });
    const sp = page(stage, { page: 'ספקים', title: 'ספקים', columns: SUPPLIER_COLS, rows: SUPPLIER_ROWS, newLabel: 'ספק חדש' });
    const ct = page(stage, { page: 'אנשי קשר', title: 'אנשי קשר', columns: CONTACT_COLS, rows: CONTACT_KEYS.map((k) => contactRow(k)), newLabel: 'איש קשר חדש' });
    const go = screens(cl.root, sp.root, ct.root);

    // כרטיס הלקוח, עם חמש הלשוניות שלו כמו בארגז החול
    const g = D.CLIENTS.galil;
    const tbl = (id, title, columns, rows, newLabel) => ({ id, title, table: { columns, rows, newLabel } });
    const pick = (cols, ...ids) => ids.map((id) => cols.find((c) => c.id === id));
    const cc = card(stage, {
      entity: 'לקוחות', mode: 'ערוך', pager: '2 - 3',
      tabs: [
        { id: 'main', title: 'פרטי לקוח', groups: [
          { id: 'g', title: 'פרטי לקוח', fields: [
            { id: 'name', label: 'שם', value: g.name, req: true, w: 6 },
            { id: 'kind', label: 'סוג לקוח', value: g.kind, req: true, w: 3 },
            { id: 'taxId', label: 'ח.פ / ת.ז', value: g.taxId, w: 3 },
          ] },
          { id: 'c', title: 'התקשרות ותשלום', fields: [
            { id: 'phone', label: 'טלפון', value: CLIENT_PHONES.galil, w: 3 },
            { id: 'email', label: 'מייל', value: '', w: 3 },
            { id: 'address', label: 'כתובת', value: g.address, w: 3 },
            { id: 'terms', label: 'תנאי תשלום', value: g.terms, w: 3 },
          ] },
        ] },
        { id: 'contacts', title: 'אנשי קשר', groups: [
          tbl('אנשי קשר', 'אנשי הקשר של הלקוח', pick(CONTACT_COLS, 'name', 'role', 'kind', 'phone', 'email'), [contactRow('gilad')], 'איש קשר חדש'),
        ] },
        { id: 'projects', title: 'פרויקטים', groups: [
          tbl('projects', 'הפרויקטים של הלקוח', [
            ...pick(D.PROJECT_COLS, 'num', 'name', 'status', 'type'),
            { id: 'opened', name: 'תאריך פתיחה', type: 'date', w: 90 },
            { id: 'city', name: 'עיר', w: 70 },
          ], [D.project('rambam')], 'פרויקט חדש'),
        ] },
        { id: 'money', title: 'הסכמים וחשבוניות', groups: [
          tbl('agreements', 'הסכמים מול הלקוח', [
            ...pick(D.AGREEMENT_COLS, 'name', 'company'),
            { id: 'project', name: 'פרויקט', w: 80 },
            ...pick(D.AGREEMENT_COLS, 'amount', 'msTotal'),
          ], [D.agreement('inc')], 'הסכם חדש'),
          tbl('cinv', 'חשבוניות ללקוח', [
            ...pick(D.CINV_COLS, 'num', 'docType', 'status'),
            { id: 'project', name: 'פרויקט', w: 80 },
            ...pick(D.CINV_COLS, 'amount', 'paid', 'payDate'),
          ], [D.cinv('c1')], 'חשבונית חדשה'),
        ] },
        { id: 'legal', title: 'תיקים משפטיים', groups: [
          tbl('cases', 'תיקים משפטיים של הלקוח', [
            ...pick(D.CASE_COLS, 'num', 'subject', 'status', 'project', 'owner', 'deadline'),
          ], [D.legalCase('k1')], 'תיק חדש'),
        ] },
      ],
    }, { x: 300, y: 90, w: 724, h: 330, z: 5 });

    // כרטיס איש הקשר: בלי לשוניות, שתי קבוצות
    const r = CONTACTS.ronit;
    const pc = noTabs(card(stage, {
      entity: 'אנשי קשר', mode: 'ערוך', pager: '1 - 5',
      tabs: [{ id: 'main', title: '', groups: [
        { id: 'g', title: 'פרטי איש קשר', fields: [
          { id: 'name', label: 'שם מלא', value: r.name, req: true, w: 6 },
          { id: 'role', label: 'תפקיד', value: r.role, w: 3 },
          { id: 'kind', label: 'סוג', value: r.kind, req: true, w: 3 },
        ] },
        { id: 'c', title: 'שיוך והתקשרות', fields: [
          { id: 'phone', label: 'טלפון', value: PHONES.ronit, w: 3 },
          { id: 'email', label: 'מייל', value: '', w: 2 },
          { id: 'client', label: 'לקוח', value: r.client, type: 'link', w: 3 },
          { id: 'supplier', label: 'ספק', value: r.supplier, type: 'link', w: 4 },
        ] },
      ] }],
    }, { x: 300, y: 80, w: 724, h: 360, z: 5 }));

    // פתק החיפוש לפני יצירה
    const find = noteAt(stage, `<h5>קודם מחפשים</h5><div class="og-findbox" style="display:flex;align-items:center;gap:6px;background:#2a3034;color:#fff;border:1px solid rgba(179,164,143,.4);border-radius:8px;padding:6px 10px;font-size:13px;min-height:32px"><span style="opacity:.6">חיפוש:</span><b class="q" style="color:#fff"></b></div><div style="font-size:12.5px;margin-top:8px">רק אם לא נמצא, לוחצים "איש קשר חדש".</div>`, { x: 16, y: 410, w: 262 }, { tone: 'second' });

    // כרטיס משימה: בלי לשוניות. שלוש הקבוצות הראשונות, כמו בארגז החול. "שיוך" מוצגת מקופלת, כדי שהכרטיס ייכנס בגובה
    const t = D.TASKS.t2;
    const tc = noTabs(card(stage, {
      entity: 'משימות', mode: 'ערוך', pager: '2 - 7',
      tabs: [{ id: 'main', title: '', groups: [
        { id: 'g', title: 'פרטי המשימה', fields: [
          { id: 'name', label: 'שם משימה', value: t.name, req: true, w: 3 },
          { id: 'status', label: 'סטטוס', value: t.status, type: 'status', labels: D.TASK_STATUS, req: true, w: 3 },
          { id: 'owner', label: 'אחראי פנימי', value: t.owner, type: 'people', req: true, w: 3 },
          { id: 'due', label: 'תאריך יעד', value: t.due, type: 'date', req: true, w: 3 },
        ] },
        { id: 'link', title: 'שיוך' },
        { id: 'ext', title: 'גורמים חיצוניים', fields: [
          { id: 'field', label: 'מבצע בשטח', value: '', type: 'link', w: 4 },
          { id: 'ball', label: 'הכדור אצל', value: '', type: 'link', w: 4 },
          { id: 'body', label: 'גוף', value: '', type: 'link', w: 4 },
        ] },
      ] }],
    }, { x: 300, y: 70, w: 724, h: 400, z: 6 }));
    const warn = noteAt(stage, `<h5>אין הודעות החוצה</h5><span style="font-size:13px">דנה לא מקבלת שום הודעה מהמערכת. מי שצריך לדבר איתה מתקשר אליה בעצמו.</span>`, { x: 16, y: 390, w: 262 }, { tone: 'warn' });
    hide(cc.root, pc.root, find, tc.root, warn);
    return { cl, sp, ct, go, cc, pc, find, tc, warn };
  },
  steps: [
    {
      title: 'לקוחות: מי משלם לנו',
      text: `בישות "לקוחות" יש כל מי שמזמין עבודה. "סוג לקוח" אומר מי הוא: לקוח חיצוני, פרטי, או חברה בקבוצה. גם ${D.COMPANIES[0]} רשומה כלקוח, כי היא מזמינה תכנון מ${D.COMPANIES[1]}. כל לקוח נרשם פעם אחת, ומקושר מכל פרויקט, הסכם וחשבונית.`,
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
      text: `בלשונית הראשונה, "פרטי לקוח", יש שתי קבוצות: פרטי הלקוח, והתקשרות ותשלום. "תנאי תשלום" (למשל שוטף+30) קובע מתי החשבוניות שלו צריכות להשתלם. בשאר ה[[לשונית|לשוניות]] ${who('sys', 'Origami')} מראה לבד את כל מה שמקושר ללקוח: אנשי קשר, פרויקטים, הסכמים וחשבוניות, ותיקים משפטיים.`,
      where: 'בדף "לקוחות", לוחצים על העיפרון ליד שם הלקוח.',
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
      text: `בישות "ספקים" יש יועצים, קבלני משנה, ספקי חומרים, וגם העירייה והוועדה, בסוג "עירייה ורשות". "סוג ספק" אומר מה הוא, ו"תחום" אומר במה הוא עוסק. בכרטיס הספק יש לשוניות: אנשי קשר, פרויקטים, הסכמים וחשבוניות ספק.`,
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
      text: `בכרטיס איש הקשר יש שני [[שדה קישור|שדות קישור]]: "לקוח" ו"ספק". ממלאים את זה שמתאים. רונית כהן היא הבודקת בוועדה, ולכן היא מקושרת בשדה "ספק" ל"הוועדה המקומית לתכנון". החץ הסגול פותח את כרטיס הוועדה.`,
      where: 'בסרגל הדפים: "אנשי קשר". לוחצים על העיפרון ליד השם.',
      note: 'מנהל עבודה נרשם כאן עם הסוג "מנהל עבודה", כמו יוסי מזרחי. בוחרים אותו בכרטיס הפרויקט, בשדה "מנהל עבודה".',
      async run(s, fx) {
        await fx.click(s.sp.page('אנשי קשר'));
        await s.go(s.ct.root);
        await fx.point(s.ct.cell('ronit', 'supplier'), { ms: 500 });
        await fx.click(s.ct.pen('ronit'));
        await show(s.pc.root);
        await fx.click(s.pc.fieldBox('supplier').querySelector('.og-go'));
        await fx.toast('נפתח כרטיס הספק "הוועדה המקומית לתכנון"');
      },
      focus: (s) => s.pc.field('supplier'),
    },
    {
      title: 'נסו בעצמכם: מחפשים לפני שיוצרים',
      text: `לפני שמוסיפים איש קשר, ${who('you', 'אתם')} מחפשים אותו ברשימה. כך אותה מודדת לא נרשמת פעמיים, ואף משימה לא מקושרת לעותק הלא נכון. כאן מחפשים "שגיא", ודנה שגיא כבר קיימת.`,
      todo: 'לוחצים על המשפך, ומחפשים לפי שם או טלפון. רק אם לא נמצא, יוצרים חדש.',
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
      text: `כשמשימה מחכה למישהו מבחוץ, ${who('you', 'אתם')} בוחרים אותו בשדה [[הכדור אצל]]. בשדה "גוף" בוחרים את הספק שהוא שייך אליו. שניהם בקבוצה "גורמים חיצוניים" בכרטיס המשימה, ושניהם שדות קישור: "הכדור אצל" לאנשי קשר, ו"גוף" לספקים.`,
      where: 'בכרטיס המשימה, בקבוצה "גורמים חיצוניים". שם יש גם "מבצע בשטח", למי שעושה את העבודה בפועל.',
      noteTone: 'warn',
      note: 'גורמים חיצוניים לא מקבלים שום הודעה אוטומטית מהמערכת. "הכדור אצל" נועד לצוות בלבד.',
      async run(s, fx) {
        await out(s.find);
        CONTACT_KEYS.forEach((k) => dimmed(s.ct.row(k), false));
        await s.go(s.ct.root);
        await show(s.tc.root);
        await fx.click(s.tc.fieldBox('ball'));
        await setF(s.tc, 'ball', 'דנה שגיא');
        await fx.click(s.tc.fieldBox('body'));
        await setF(s.tc, 'body', 'מדידות הצפון');
        await show(s.warn);
      },
      focus: (s) => [s.tc.fieldBox('ball'), s.tc.fieldBox('body')],
    },
  ],
};
