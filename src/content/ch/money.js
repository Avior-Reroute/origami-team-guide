// פרק: הסכמים ואבני דרך. הסכם, אבני הדרך שלו, הקישור לשלבים, ו"מוכן לחשבון".
import { D, page, card, projectCard, noteAt, bellAt, screens, show, out, hide, who, pills } from '../kit.js';

const AGR = D.AGREEMENTS.inc;
const AGR_SHORT = 'הסכם תכנון וליווי עם יזמות הגליל';

// אבני הדרך כפי שהן נראות בתוך כרטיס ההסכם (בלי עמודת "הסכם", כי כולן שלו)
const MS_IN_AGR_COLS = [
  { id: 'name', name: 'שם אבן הדרך', w: 170 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: D.MILESTONE_STATUS, w: 104 },
  { id: 'amount', name: 'סכום', type: 'num', w: 80 },
  { id: 'pct', name: 'אחוז מההסכם', type: 'num', w: 90 },
  { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  { id: 'openStages', name: 'שלבים פתוחים', type: 'num', w: 90 },
];

// השלבים שאבן הדרך "פתיחת בקשה להיתר" מחכה להם. "שלב פתוח" הוא 1 או 0, ואבן הדרך סוכמת אותו
const LINKED_STAGE_COLS = [
  { id: 'name', name: 'שם שלב', w: 190 },
  { id: 'status', name: 'סטטוס', type: 'status', labels: D.STAGE_STATUS, w: 92 },
  { id: 'owner', name: 'אחראי', type: 'people', w: 110 },
  { id: 'due', name: 'תאריך יעד', type: 'date', w: 86 },
  { id: 'open', name: 'משימות פתוחות', type: 'num', w: 92 },
  { id: 'isOpen', name: 'שלב פתוח', type: 'num', w: 70 },
];
const linked = (k) => D.stage(k, { isOpen: D.STAGES[k].status === 'הושלם' ? '0' : '1' });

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

export const moneyChapter = {
  id: 'money', part: 'boards', icon: 'money', minutes: 4,
  boards: ['agreements', 'milestones'],
  title: 'הסכמים ואבני דרך',
  why: 'ההסכם אומר כמה כסף מגיע, ואבני הדרך אומרות מתי. שלבים שנגמרו פותחים את הכסף',
  scene(stage) {
    const W = 960;
    // 1. רשימת ההסכמים
    const list = page(stage, {
      page: 'הסכמים', title: 'הסכמים', newLabel: 'הסכם חדש',
      columns: D.AGREEMENT_COLS, rows: [D.agreement('inc'), D.agreement('exp')],
    }, { x: 16, y: 16, w: W, h: 310 });

    // 2. כרטיס הסכם ההכנסה, עם לשונית אבני דרך
    const agr = card(stage, {
      entity: 'הסכמים', mode: 'ערוך', pager: '1 - 2',
      tabs: [
        { id: 'details', title: 'פרטים', groups: [
          { id: 'main', title: 'פרטי ההסכם', fields: [
            { id: 'name', label: 'שם הסכם', value: AGR.name, req: true, w: 6 },
            { id: 'dir', label: 'כיוון', value: AGR.dir, type: 'status', labels: D.DIRECTION, req: true, w: 2 },
            { id: 'company', label: 'חברה מתקשרת', value: AGR.company, req: true, w: 4 },
            { id: 'project', label: 'פרויקט', value: AGR.project, type: 'link', req: true, w: 4 },
            { id: 'party', label: 'לקוח / ספק', value: AGR.party, type: 'link', req: true, w: 4 },
            { id: 'signed', label: 'תאריך חתימה', value: '01/09/2026', type: 'date', w: 4 },
          ] },
          { id: 'file', title: 'מסמכים', fields: [
            { id: 'pdf', label: 'הסכם חתום', value: 'agreement-rambam12.pdf', w: 6 },
          ] },
        ] },
        { id: 'ms', title: 'אבני דרך', groups: [
          { id: 'sum', title: 'בדיקת סכום', fields: [
            { id: 'amount', label: 'סכום הסכם', value: AGR.amount, w: 3 },
            { id: 'msTotal', label: 'סה"כ אבני דרך', value: '150,000', type: 'auto', w: 3 },
          ] },
          { id: 'אבני דרך', title: 'אבני דרך', table: {
            columns: MS_IN_AGR_COLS, newLabel: 'אבן דרך חדשה',
            rows: [D.milestone('m1'), D.milestone('m2')],
          } },
        ] },
      ],
    }, { x: 16, y: 16, w: W, h: 470 });

    // חלון "אבן דרך חדשה" שנפתח מתוך כרטיס ההסכם
    const nm = card(stage, {
      entity: 'אבני דרך לתשלום', mode: 'חדש',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי אבן הדרך', fields: [
          { id: 'name', label: 'שם אבן דרך', value: '', req: true, w: 12 },
          { id: 'agreement', label: 'הסכם', value: '', type: 'link', req: true, w: 12 },
          { id: 'amount', label: 'סכום', value: '', req: true, w: 4 },
          { id: 'pct', label: 'אחוז מההסכם', value: '', w: 4 },
          { id: 'due', label: 'תאריך יעד', value: '', type: 'date', req: true, w: 4 },
        ] },
      ] }],
    }, { x: 470, y: 110, w: 480, h: 300, z: 5 });

    // 3. כרטיס אבן הדרך "פתיחת בקשה להיתר", עם השלבים שהיא מחכה להם
    const m = D.MILESTONES.m2;
    const ms = card(stage, {
      entity: 'אבני דרך לתשלום', mode: 'ערוך', pager: '2 - 6',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'main', title: 'פרטי אבן הדרך', fields: [
          { id: 'name', label: 'שם אבן דרך', value: m.name, req: true, w: 4 },
          { id: 'agreement', label: 'הסכם', value: AGR_SHORT, type: 'link', req: true, w: 5 },
          { id: 'status', label: 'סטטוס', value: m.status, type: 'status', labels: D.MILESTONE_STATUS, req: true, w: 3 },
          { id: 'project', label: 'פרויקט', value: AGR.project, type: 'auto', w: 3 },
          { id: 'dir', label: 'כיוון', value: m.dir, type: 'auto', w: 2 },
          { id: 'company', label: 'חברה', value: AGR.company, type: 'auto', w: 4 },
          { id: 'advance', label: 'מקדמה', value: 'לא', w: 3 },
          { id: 'amount', label: 'סכום', value: m.amount, req: true, w: 3 },
          { id: 'pct', label: 'אחוז מההסכם', value: m.pct, w: 3 },
          { id: 'due', label: 'תאריך יעד', value: m.due, type: 'date', req: true, w: 3 },
          { id: 'openStages', label: 'שלבים פתוחים', value: m.openStages, type: 'auto', w: 3 },
        ] },
        { id: 'שלבים', title: 'שלבים שאבן הדרך מחכה להם', table: {
          columns: LINKED_STAGE_COLS, newLabel: 'קישור שלב',
          rows: ['s1', 's2', 's3', 's4'].map(linked),
        } },
      ] }],
    }, { x: 16, y: 16, w: W, h: 600 });
    const bell = bellAt(stage, { x: 680, y: 20 }); // על פס הכרטיס, כדי שהחלונית תיפתח בתוך המסגרת

    // 4. כרטיס הפרויקט, לשונית כספים
    const pc = projectCard(stage, { active: 'money', pos: { x: 16, y: 16, w: W, h: 608 } });

    const statuses = noteAt(stage, `<h5>מי מעביר כל סטטוס</h5><div class="statlist">
      ${pills(D.MILESTONE_STATUS, ['ממתין'])}<span>כך כל אבן דרך מתחילה</span>
      ${pills(D.MILESTONE_STATUS, ['מוכן לחשבון'])}<span>המערכת, כשכל השלבים שלה הושלמו</span>
      ${pills(D.MILESTONE_STATUS, ['נשלח חשבון'])}<span>הכספים, אחרי שהפיקו חשבונית</span>
      ${pills(D.MILESTONE_STATUS, ['שולם'])}<span>הכספים, כשהכסף נכנס</span>
    </div>`, { x: 36, y: 330, w: 360 }, { tone: 'second' });

    const go = framedScreens(stage, [[list.root], [agr.root, nm.root], [ms.root, bell.root, statuses], [pc.root]]);
    hide(nm.root, statuses, bell.root);
    return { list, agr, nm, ms, bell, pc, statuses, go };
  },
  steps: [
    {
      title: 'הסכם: מי משלם למי, ובכמה',
      text: `כל הסכם הוא [[רשומה]] בישות "הסכמים". ${who('you', 'הכספים')} מקלידים אותו לפי החוזה החתום. "כיוון" אומר אם זה כסף שנכנס מלקוח או כסף שיוצא לספק, ו"חברה מתקשרת" אומרת על שם איזו [[חברה]] בקבוצה.`,
      where: 'בפס העליון של המערכת: "הסכמים". ההסכמים של פרויקט אחד מופיעים גם בלשונית "כספים" בכרטיס הפרויקט.',
      async run(s, fx) {
        await s.go(s.list.root);
        await fx.point(s.list.cell('inc', 'dir'), { ms: 420 });
        await fx.point(s.list.cell('exp', 'dir'), { ms: 420 });
        await fx.point(s.list.cell('inc', 'company'), { ms: 420 });
      },
      focus: (s) => [s.list.colHead('dir'), s.list.colHead('company'), s.list.colHead('party')],
    },
    {
      title: 'כרטיס ההסכם: מה חובה',
      text: `${who('you', 'אתם')} ממלאים שם, כיוון, פרויקט, חברה מתקשרת ולקוח או ספק. בהסכם הכנסה "לקוח / ספק" הוא הלקוח, ובהסכם הוצאה הוא הספק. את החוזה החתום מצרפים כקובץ, כדי שכל אחד יוכל לבדוק מה סוכם.`,
      todo: 'קודם בוחרים כיוון. לפיו יודעים אם לקשר ללקוח או לספק.',
      async run(s, fx) {
        await s.go(s.agr.root);
        for (const f of ['dir', 'project', 'company', 'party']) await fx.point(s.agr.field(f), { ms: 400 });
        await fx.point(s.agr.field('pdf'), { ms: 400 });
      },
      focus: (s) => ['name', 'dir', 'project', 'company', 'party'].map((f) => s.agr.field(f)),
    },
    {
      title: 'נסו בעצמכם: אבן דרך חדשה מתוך ההסכם',
      text: `[[אבן דרך]] היא חלק מהתשלום שקבוע בחוזה. ${who('you', 'אתם')} יוצרים אותה מתוך הלשונית "אבני דרך" בכרטיס ההסכם, ו${who('sys', 'המערכת')} ממלאת לבד את ההסכם. "סה"כ אבני דרך" הוא [[סיכום]]: כשהוא שווה ל"סכום הסכם", כל החוזה מחולק.`,
      todo: 'אחרי שמוסיפים את כל אבני הדרך, בודקים ששני הסכומים שווים. אבן דרך יכולה להיות גם של 0 ש"ח.',
      async run(s, fx) {
        await s.go(s.agr.root);
        await fx.click(s.agr.tab('ms'));
        await s.agr.selectTab('ms');
        await fx.point(s.agr.field('msTotal'), { ms: 420 });
        const t = s.agr.table('אבני דרך');
        await fx.invite(t.newBtn(), 'לחצו על "אבן דרך חדשה"');
        await show(s.nm.root);
        await s.nm.typeField('name', 'החלטת ועדה');
        await s.nm.setField('agreement', AGR_SHORT);
        await fx.toast('ההסכם התמלא לבד');
        await s.nm.typeField('amount', '150,000');
        await s.nm.setField('pct', '50');
        await s.nm.setField('due', '30/06/2027');
        await fx.click(s.nm.save());
        await out(s.nm.root);
        await t.add(D.milestone('m3'));
        await s.agr.setField('msTotal', '300,000');
        await fx.toast('סה"כ אבני דרך שווה עכשיו לסכום ההסכם');
      },
      focus: (s) => [s.agr.table('אבני דרך').row('m3'), s.agr.group('sum')],
    },
    {
      title: 'אבן דרך מחכה לשלבים',
      text: `כל אבן דרך מקושרת לשלבים שהיא תלויה בהם. "פתיחת בקשה להיתר" מחכה לארבעה שלבי תכנון. כל שלב שלא הושלם נספר כאחד, ו"שלבים פתוחים" סוכם אותם. כאן נשארו שניים.`,
      noteTone: 'warn',
      note: 'מקדמה לא מחכה לשום שלב. כשמסמנים "מקדמה", אבן הדרך לא תלויה בהתקדמות העבודה.',
      async run(s, fx) {
        await s.go(s.ms.root);
        const t = s.ms.table('שלבים');
        await fx.point(t.cell('s3', 'isOpen'), { ms: 420 });
        await fx.point(t.cell('s4', 'isOpen'), { ms: 420 });
        await fx.point(s.ms.field('openStages'), { ms: 500 });
      },
      focus: (s) => [s.ms.field('openStages'), s.ms.table('שלבים').row('s3'), s.ms.table('שלבים').row('s4')],
    },
    {
      title: 'השלב האחרון נסגר: מוכן לחשבון',
      text: `כשהשלבים האחרונים הושלמו, "שלבים פתוחים" יורד ל-0. אז ${who('sys', 'המערכת')} מעבירה את אבן הדרך ל"מוכן לחשבון", ושולחת לכספים התראה ב[[פעמון]] עם הסכום. מעכשיו אפשר להוציא ללקוח חשבונית.`,
      noteTone: 'warn',
      note: 'המעבר הזה הוא [[חוק עבודה]] של ההקמה המלאה. עד שהוא פעיל, הכספים מעבירים ל"מוכן לחשבון" ביד, כשכל השלבים הושלמו.',
      async run(s, fx) {
        await s.go(s.ms.root);
        await show(s.bell.root);
        const t = s.ms.table('שלבים');
        await t.set('s3', 'open', '0');
        await t.set('s3', 'status', 'הושלם');
        await t.set('s3', 'isOpen', '0');
        await s.ms.setField('openStages', '1');
        await fx.wait(250);
        await t.set('s4', 'open', '0');
        await t.set('s4', 'status', 'הושלם');
        await t.set('s4', 'isOpen', '0');
        await s.ms.setField('openStages', '0');
        await fx.wait(250);
        await s.ms.setField('status', 'מוכן לחשבון');
        await s.bell.push('אבן דרך מוכנה לחשבון', 'רמב"ם 12: "פתיחת בקשה להיתר", 120,000 ש"ח');
        s.bell.open(true);
      },
      focus: (s) => [s.ms.field('status'), s.ms.field('openStages'), s.bell.root],
    },
    {
      title: 'ארבעה סטטוסים, ומי מעביר כל אחד',
      text: `רק את "מוכן לחשבון" ${who('sys', 'המערכת')} מסמנת. את השאר ${who('you', 'הכספים')} מעבירים: "נשלח חשבון" אחרי שהפיקו את החשבונית, ו"שולם" כשהכסף נכנס לחשבון הבנק.`,
      todo: 'הכספים מעבירים ל"נשלח חשבון" רק אחרי שהחשבונית נרשמה בישות "חשבוניות לקוח".',
      async run(s, fx) {
        await s.go(s.ms.root);
        s.bell.open(false);
        await show(s.statuses);
        await fx.point(s.ms.field('status'), { ms: 400 });
        await s.ms.setField('status', 'נשלח חשבון');
        await fx.toast('נועה מהכספים העבירה ל"נשלח חשבון"');
      },
      focus: (s) => [s.statuses, s.ms.field('status')],
    },
    {
      title: 'בכרטיס הפרויקט: כל הכסף של הפרויקט',
      text: `בלשונית "כספים" בכרטיס הפרויקט רואים את כל ההסכמים ואבני הדרך שלו. ${who('sys', 'המערכת')} סוכמת לבד את אבני הדרך של הסכמי ההכנסה ל"סה"כ הכנסות". אף אחד לא מקליד את המספר הזה.`,
      where: 'כרטיס הפרויקט, לשונית "כספים".',
      async run(s, fx) {
        await out(s.statuses);
        s.bell.open(false);
        await out(s.bell.root);
        const t = s.pc.table('אבני דרך לתשלום');
        await t.set('m2', 'status', 'נשלח חשבון', { flash: false });
        await t.set('m2', 'openStages', '0', { flash: false });
        await s.go(s.pc.root);
        await fx.point(t.cell('m2', 'status'), { ms: 420 });
        await fx.point(s.pc.field('income'), { ms: 500 });
      },
      focus: (s) => [s.pc.field('income'), s.pc.group('אבני דרך לתשלום')],
    },
  ],
};
