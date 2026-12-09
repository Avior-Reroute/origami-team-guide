// פרק: הסכמים ואבני דרך. הסכם, אבני הדרך שלו, הקישור לשלבים, ו"מוכן לחשבון".
// הכרטיסים והעמודות כמו בארגז החול (נבדק 09/12/2026):
// כרטיס ההסכם: לשונית "פרטי ההסכם" (פרטי ההסכם, סכום וחתימה, בקרה) ולשונית "אבני דרך".
// כרטיס אבן הדרך: בלי לשוניות ובלי טבלה, שלוש קבוצות (פרטי אבן הדרך, מההסכם, מערכת).
// הקישור בין שלב לאבן דרך נמצא בצד של השלב (השדה "אבן דרך לתשלום"), ולכן מראים אותו בטבלת השלבים בכרטיס הפרויקט.
import { D, page, card, projectCard, noteAt, bellAt, screens, show, out, hide, who, pills } from '../kit.js';

const AGR = D.AGREEMENTS.inc;
const AGR_SHORT = AGR.name;
// עמודות הדף "הסכמים" כמו בארגז החול. רוחב מקומי, כדי שהשם ותאריך החתימה לא יתקצרו
const PAGE_W = { name: 260, company: 100, client: 110, supplier: 120, signed: 100, msTotal: 92 };
const AGR_PAGE_COLS = D.AGREEMENT_PAGE_COLS.map((c) => (PAGE_W[c.id] ? { ...c, w: PAGE_W[c.id] } : c));

// כרטיס בלי לשוניות: מסתירים את פס הלשוניות
const noTabs = (c) => { const t = c.root.querySelector('.ogc-tabs'); if (t) t.style.display = 'none'; return c; };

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
    // 1. דף ההסכמים. לפני שנוספה "החלטת ועדה", אבני הדרך של ההסכם מסתכמות ב-150,000
    const list = page(stage, {
      page: 'הסכמים', title: 'הסכמים', newLabel: 'הסכם חדש',
      columns: AGR_PAGE_COLS, rows: [D.agreement('inc', { msTotal: '150,000' }), D.agreement('exp')],
    }, { x: 16, y: 16, w: 1008, h: 310 });

    // 2. כרטיס הסכם ההכנסה: לשונית "פרטי ההסכם" ולשונית "אבני דרך"
    const agr = card(stage, {
      entity: 'הסכמים', mode: 'ערוך', pager: '1 - 2',
      tabs: [
        { id: 'details', title: 'פרטי ההסכם', groups: [
          { id: 'main', title: 'פרטי ההסכם', fields: [
            { id: 'name', label: 'שם הסכם', value: AGR.name, req: true, w: 6 },
            { id: 'dir', label: 'כיוון', value: AGR.dir, type: 'status', labels: D.DIRECTION, req: true, w: 2 },
            { id: 'company', label: 'חברה מתקשרת', value: AGR.company, req: true, w: 4 },
            { id: 'project', label: 'פרויקט', value: AGR.project, type: 'link', req: true, w: 4 },
            { id: 'client', label: 'לקוח', value: AGR.client, type: 'link', w: 4 },
            { id: 'supplier', label: 'ספק', value: AGR.supplier, type: 'link', w: 4 },
          ] },
          { id: 'file', title: 'סכום וחתימה', fields: [
            { id: 'amount', label: 'סכום הסכם', value: AGR.amount, w: 4 },
            { id: 'signed', label: 'תאריך חתימה', value: AGR.signed, type: 'date', w: 4 },
            { id: 'pdf', label: 'הסכם חתום', value: 'agreement-rambam12.pdf', w: 4 },
          ] },
          { id: 'sum', title: 'בקרה', fields: [
            { id: 'msTotal', label: 'סה"כ אבני דרך', value: '150,000', type: 'auto', w: 4 },
          ] },
        ] },
        { id: 'ms', title: 'אבני דרך', groups: [
          { id: 'אבני דרך', title: 'אבני הדרך של ההסכם', table: {
            columns: D.MILESTONE_AGR_COLS, newLabel: 'אבן דרך חדשה',
            rows: [D.milestone('m1'), D.milestone('m2')],
          } },
        ] },
      ],
    }, { x: 16, y: 16, w: W, h: 600 });

    // חלון "אבן דרך חדשה" שנפתח מתוך כרטיס ההסכם (הקבוצה הראשונה בכרטיס אבן הדרך)
    const nm = noTabs(card(stage, {
      entity: 'אבני דרך לתשלום', mode: 'חדש',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'g', title: 'פרטי אבן הדרך', fields: [
          { id: 'name', label: 'שם אבן דרך', value: '', req: true, w: 6 },
          { id: 'agreement', label: 'הסכם', value: '', type: 'link', req: true, w: 6 },
          { id: 'status', label: 'סטטוס', value: 'ממתין', type: 'status', labels: D.MILESTONE_STATUS, req: true, w: 4 },
          { id: 'amount', label: 'סכום', value: '', req: true, w: 4 },
          { id: 'pct', label: 'אחוז מההסכם', value: '', w: 4 },
          { id: 'advance', label: 'מקדמה', value: '', w: 4 },
          { id: 'due', label: 'תאריך יעד', value: '', type: 'date', req: true, w: 4 },
        ] },
      ] }],
    }, { x: 420, y: 100, w: 540, h: 300, z: 5 }));

    // 3. כרטיס אבן הדרך "פתיחת בקשה להיתר"
    const m = D.MILESTONES.m2;
    const ms = noTabs(card(stage, {
      entity: 'אבני דרך לתשלום', mode: 'ערוך', pager: '2 - 6',
      tabs: [{ id: 'main', title: 'פרטים', groups: [
        { id: 'main', title: 'פרטי אבן הדרך', fields: [
          { id: 'name', label: 'שם אבן דרך', value: m.name, req: true, w: 4 },
          { id: 'agreement', label: 'הסכם', value: AGR_SHORT, type: 'link', req: true, w: 5 },
          { id: 'status', label: 'סטטוס', value: m.status, type: 'status', labels: D.MILESTONE_STATUS, req: true, w: 3 },
          { id: 'amount', label: 'סכום', value: m.amount, req: true, w: 3 },
          { id: 'pct', label: 'אחוז מההסכם', value: m.pct, w: 3 },
          { id: 'advance', label: 'מקדמה', value: '', w: 3 },
          { id: 'due', label: 'תאריך יעד', value: m.due, type: 'date', req: true, w: 3 },
        ] },
        { id: 'from', title: 'מההסכם', fields: [
          { id: 'project', label: 'פרויקט', value: m.project, type: 'link', w: 4 },
          { id: 'dir', label: 'כיוון', value: m.dir, type: 'auto', w: 3 },
          { id: 'company', label: 'חברה', value: m.company, type: 'auto', w: 5 },
        ] },
        { id: 'sys', title: 'מערכת', fields: [
          { id: 'incomeAmt', label: 'סכום להכנסה', value: m.incomeAmt, type: 'auto', w: 4 },
          { id: 'openStages', label: 'שלבים פתוחים', value: m.openStages, type: 'auto', w: 4 },
        ] },
      ] }],
    }, { x: 296, y: 16, w: 728, h: 515 }));
    const bell = bellAt(stage, { x: 700, y: 20 }); // על פס הכרטיס, כדי שהחלונית תיפתח בתוך המסגרת

    // 4. כרטיס הפרויקט: לשונית "תכנון" (השלבים ואבני הדרך שלהם) ולשונית "כספים"
    const pc = projectCard(stage, { active: 'plan', pos: { x: 16, y: 16, w: W, h: 608 } });

    const statuses = noteAt(stage, `<h5>מי מעביר כל סטטוס</h5><div class="statlist">
      ${pills(D.MILESTONE_STATUS, ['ממתין'])}<span>כך כל אבן דרך מתחילה</span>
      ${pills(D.MILESTONE_STATUS, ['מוכן לחשבון'])}<span>בהקמה האמיתית המערכת, כשכל השלבים הושלמו</span>
      ${pills(D.MILESTONE_STATUS, ['נשלח חשבון'])}<span>הכספים, אחרי שהפיקו חשבונית</span>
      ${pills(D.MILESTONE_STATUS, ['שולם'])}<span>הכספים, כשהכסף נכנס</span>
    </div>`, { x: 16, y: 16, w: 268 }, { tone: 'second' });

    const go = framedScreens(stage, [[list.root], [agr.root, nm.root], [ms.root, bell.root, statuses], [pc.root]]);
    hide(nm.root, statuses, bell.root);
    return { list, agr, nm, ms, bell, pc, statuses, go };
  },
  steps: [
    {
      title: 'הסכם: מי משלם למי, ובכמה',
      text: `כל הסכם הוא [[רשומה]] בישות "הסכמים". ${who('you', 'הכספים')} מקלידים אותו לפי החוזה החתום. "כיוון" אומר אם זה כסף שנכנס מלקוח או כסף שיוצא לספק. "חברה מתקשרת" אומרת על שם איזו [[חברה]] בקבוצה. בהסכם הכנסה ממולאת העמודה "לקוח", ובהסכם הוצאה העמודה "ספק".`,
      where: 'בפס הדפים של הקבוצה: "הסכמים". ההסכמים של פרויקט אחד מופיעים גם בלשונית "כספים" בכרטיס הפרויקט.',
      async run(s, fx) {
        await s.go(s.list.root);
        await fx.point(s.list.cell('inc', 'dir'), { ms: 420 });
        await fx.point(s.list.cell('exp', 'dir'), { ms: 420 });
        await fx.point(s.list.cell('inc', 'company'), { ms: 420 });
        await fx.point(s.list.cell('inc', 'client'), { ms: 420 });
        await fx.point(s.list.cell('exp', 'supplier'), { ms: 420 });
      },
      focus: (s) => ['dir', 'company', 'client', 'supplier'].map((c) => s.list.colHead(c)),
    },
    {
      title: 'כרטיס ההסכם: מה חובה',
      text: `לוחצים על העיפרון ליד ההסכם. בלשונית "פרטי ההסכם" ${who('you', 'אתם')} ממלאים שם, כיוון, חברה מתקשרת ופרויקט. אלה החובה, עם כוכבית. "לקוח" ו"ספק" הם שני שדות נפרדים: בהסכם הכנסה בוחרים לקוח, ובהסכם הוצאה בוחרים ספק. בקבוצה "סכום וחתימה" מקלידים את הסכום ואת תאריך החתימה, ומצרפים את החוזה החתום כקובץ.`,
      todo: 'קודם בוחרים כיוון. לפיו יודעים אם למלא "לקוח" או "ספק".',
      async run(s, fx) {
        await s.go(s.agr.root);
        for (const f of ['name', 'dir', 'company', 'project']) await fx.point(s.agr.field(f), { ms: 360 });
        await fx.point(s.agr.field('client'), { ms: 400 });
        await fx.point(s.agr.field('supplier'), { ms: 400 });
        await fx.point(s.agr.field('pdf'), { ms: 400 });
      },
      focus: (s) => [s.agr.group('main'), s.agr.group('file')],
    },
    {
      title: 'נסו בעצמכם: אבן דרך חדשה מתוך ההסכם',
      text: `[[אבן דרך]] היא חלק מהתשלום שקבוע בחוזה. ${who('you', 'אתם')} יוצרים אותה בלשונית "אבני דרך" בכרטיס ההסכם, בכפתור "אבן דרך חדשה", וההסכם כבר ממולא. אחר כך חוזרים ללשונית "פרטי ההסכם". בקבוצה "בקרה", "סה"כ אבני דרך" הוא [[סיכום]] של כל אבני הדרך. כשהוא שווה ל"סכום הסכם", כל החוזה מחולק.`,
      todo: 'אחרי שמוסיפים את כל אבני הדרך, בודקים ששני הסכומים שווים. אבן דרך יכולה להיות גם של 0 ש"ח.',
      async run(s, fx) {
        await s.go(s.agr.root);
        await fx.click(s.agr.tab('ms'));
        await s.agr.selectTab('ms');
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
        await fx.click(s.agr.tab('details'));
        await s.agr.selectTab('details');
        await s.agr.setField('msTotal', '300,000');
        await fx.point(s.agr.field('msTotal'), { ms: 420 });
        await fx.toast('סה"כ אבני דרך שווה עכשיו לסכום ההסכם');
      },
      focus: (s) => [s.agr.field('amount'), s.agr.group('sum')],
    },
    {
      title: 'אבן דרך מחכה לשלבים',
      text: `את הקישור עושים בכרטיס השלב: בשדה "אבן דרך לתשלום" בוחרים לאיזו אבן דרך השלב שייך. בכרטיס הפרויקט, בלשונית "תכנון", רואים ש"פתיחת בקשה להיתר" מחכה לארבעה שלבים. שניים כבר הושלמו. בכרטיס אבן הדרך, בקבוצה "מערכת", "שלבים פתוחים" סופר את השלבים שעוד לא הושלמו. כאן נשארו שניים.`,
      noteTone: 'warn',
      note: 'מקדמה לא מחכה לשום שלב. באבן דרך שמשולמת לפני שהעבודה מתחילה, מסמנים "מקדמה".',
      async run(s, fx) {
        await s.go(s.pc.root);
        await s.pc.selectTab('plan');
        const t = s.pc.table('שלבי תכנון');
        for (const k of ['s1', 's2', 's3', 's4']) await fx.point(t.cell(k, 'milestone'), { ms: 320 });
        await fx.point(t.cell('s3', 'status'), { ms: 380 });
        await fx.point(t.cell('s4', 'status'), { ms: 380 });
        await s.go(s.ms.root);
        await fx.point(s.ms.field('openStages'), { ms: 500 });
      },
      focus: (s) => [s.ms.field('openStages')],
    },
    {
      title: 'השלבים האחרונים הושלמו: מוכן לחשבון',
      text: `כשגם "תיק מידע" ו"הגשת בקשה להיתר" הושלמו, "שלבים פתוחים" יורד ל-0. בהקמה האמיתית ${who('sys', 'המערכת')} מעבירה אז את אבן הדרך ל"מוכן לחשבון", ושולחת לכספים התראה ב[[פעמון]] עם הסכום. מעכשיו אפשר להוציא ללקוח חשבונית.`,
      noteTone: 'warn',
      note: 'המעבר הזה הוא [[חוק עבודה]] של ההקמה האמיתית (i5). בארגז החול אין חוקי עבודה, ולכן גם אין התראה. עד שהחוק פעיל, הכספים מעבירים ל"מוכן לחשבון" ביד, כשכל השלבים הושלמו.',
      async run(s, fx) {
        await s.go(s.pc.root);
        await s.pc.selectTab('plan');
        const t = s.pc.table('שלבי תכנון');
        await t.set('s3', 'open', '0');
        await t.set('s3', 'status', 'הושלם');
        await fx.wait(250);
        await t.set('s4', 'open', '0');
        await t.set('s4', 'status', 'הושלם');
        await fx.wait(250);
        await s.go(s.ms.root);
        await show(s.bell.root);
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
      text: `בהקמה האמיתית רק את "מוכן לחשבון" ${who('sys', 'המערכת')} מסמנת. את השאר ${who('you', 'הכספים')} מעבירים: "נשלח חשבון" אחרי שהפיקו את החשבונית, ו"שולם" כשהכסף נכנס לחשבון הבנק.`,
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
      text: `בלשונית "כספים" בכרטיס הפרויקט רואים את ההסכמים, אבני הדרך, חשבוניות הלקוח וחשבוניות הספק שלו. למעלה ${who('sys', 'המערכת')} מחשבת לבד ארבעה מספרים: סה"כ הכנסות, סה"כ הוצאות, רווח גולמי ואחוז רווח. "סה"כ הכנסות" סוכם את "סכום להכנסה" של אבני הדרך, ו"סה"כ הוצאות" סוכם את חשבוניות הספק. אף אחד לא מקליד אותם.`,
      where: 'כרטיס הפרויקט, לשונית "כספים".',
      async run(s, fx) {
        await out(s.statuses);
        s.bell.open(false);
        await out(s.bell.root);
        const t = s.pc.table('אבני דרך לתשלום');
        await t.set('m2', 'status', 'נשלח חשבון', { flash: false });
        await t.set('m2', 'openStages', '0', { flash: false });
        await s.go(s.pc.root);
        await s.pc.selectTab('money');
        await fx.point(t.cell('m2', 'status'), { ms: 420 });
        await fx.point(s.pc.field('income'), { ms: 420 });
        await fx.point(s.pc.field('expense'), { ms: 420 });
        // "גלילה" למטה בלשונית: החשבוניות נמצאות מתחת להסכמים ולאבני הדרך
        ['הסכמים', 'אבני דרך לתשלום'].forEach((g) => { s.pc.group(g).style.display = 'none'; });
        await fx.toast('גללנו למטה: חשבוניות הלקוח והספק של הפרויקט');
        await fx.point(s.pc.group('חשבוניות לקוח'), { ms: 420 });
        await fx.point(s.pc.group('חשבוניות ספק'), { ms: 420 });
      },
      focus: (s) => [s.pc.group('kpi'), s.pc.group('חשבוניות לקוח'), s.pc.group('חשבוניות ספק')],
    },
  ],
};
