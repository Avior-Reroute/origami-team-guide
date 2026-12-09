// פרק: מה יקרה לבד. חוקי העבודה ב-Origami, התרחישים ב-Make, הסריקה הלילית, הדשבורד ומפת ההתראות.
// בארגז החול אף אחת מהאוטומציות האלה עוד לא בנויה. הפרק מתאר מה יקרה בהקמה האמיתית, ואומר את זה במפורש.
import { D, page, noteAt, bellAt, clockAt, flowBox, show, out, hide, who, el } from '../kit.js';
import { dashboard } from '../../stage.js';

// הפריסה: מסך Origami למעלה, ושורה תחתונה: זרימה מימין ופתק משמאל
const TOP = { x: 16, y: 16, w: 1008, h: 300 };
const FLOW = { x: 312, y: 328, w: 712 };
const SIDE = { x: 16, y: 328, w: 284 };

// עמודות מצומצמות לדף המשימות, כדי שכולן ייכנסו ברוחב (כולל "באיחור" ו"ימי איחור")
// באותו סדר כמו בדף "משימות" בארגז החול
const TASK_COLS = ['name', 'status', 'owner', 'due', 'project', 'dept', 'late', 'lateDays'].map((id) => D.TASK_PAGE_COLS.find((c) => c.id === id));

// מחליף בין כמה רכיבים באותו מקום. רכיב מוסתר לא תופס לחיצות.
function swapper(...nodes) {
  const all = nodes.flat();
  hide(all);
  all.forEach((n) => (n.style.pointerEvents = 'none'));
  let cur = [];
  return async (...next) => {
    next = next.flat().filter(Boolean);
    const gone = cur.filter((n) => !next.includes(n));
    const come = next.filter((n) => !cur.includes(n));
    gone.forEach((n) => (n.style.pointerEvents = 'none'));
    come.forEach((n) => (n.style.pointerEvents = ''));
    cur = next;
    if (gone.length) await out(gone);
    if (come.length) await show(come);
  };
}

// של מי המסך: השם והראשי התיבות בפינה של Origami
function asUser(pg, name) {
  const u = pg.root.querySelector('.og-user');
  u.querySelector('span').textContent = name;
  u.querySelector('i').textContent = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
}
// פעמון ריק: משתמש אחר, פעמון אחר
function resetBell(b) {
  b.root.querySelector('.bell-list').innerHTML = '';
  b.open(true);
  b.open(false);
  b.root.classList.remove('has', 'ring');
}

// טבלה קטנה בתוך פתק
function noteTable(head, rows, widths) {
  const th = head.map((h, i) => `<th style="text-align:start;font-size:11.5px;color:var(--muted);font-weight:700;padding:4px 8px;border-bottom:1px solid var(--line-strong);width:${widths[i]}px">${h}</th>`).join('');
  const tr = rows.map((r) => `<tr>${r.map((c, i) => `<td style="padding:5px 8px;border-bottom:1px solid var(--line);vertical-align:top;font-size:12.5px;line-height:1.4;${i === 0 ? 'font-weight:700;color:var(--ink)' : ''}">${c}</td>`).join('')}</tr>`).join('');
  return `<table style="border-collapse:collapse;width:100%;table-layout:fixed"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`;
}

// ווידג'ט עמודות נוסף לדשבורד (בדשבורד של הערכה יש רק אחד)
function barsWidget(title, items) {
  const max = Math.max(...items.map((b) => b.value), 1);
  return el('div', 'widget bars', `<div class="w-title">${title}</div><div class="bars-list">${items.map((b) => `<div class="bar"><span>${b.label}</span><div><i style="--v:${(b.value / max) * 100}%;--c:${b.color}"></i></div><b>${b.value}</b></div>`).join('')}</div>`);
}

export const autoChapter = {
  id: 'auto', part: 'auto', icon: 'bell', minutes: 5,
  boards: [],
  title: 'מה יקרה לבד',
  why: 'מה המערכת תעשה בלי שתלחצו, מי מקבל כל התראה, ומה עושים איתה',
  scene(stage) {
    // דף המשימות של רמב"ם 12
    const pg = page(stage, {
      page: 'משימות', title: 'משימות', columns: TASK_COLS, total: 7, newLabel: 'משימה חדשה',
      rows: [D.task('t3', { status: 'טופל וממתין לאישור' })],
    }, TOP);
    // דף השלבים של פרויקט חדש: מתמלא כשבוחרים מסלול
    const st = page(stage, { page: 'שלבים', title: 'שלבים', columns: D.STAGE_PAGE_COLS, rows: [], newLabel: 'שלב חדש', total: 0 }, TOP);

    // דשבורד ההנהלה. המספרים תואמים לנתוני הדוגמה אחרי השלבים הקודמים בפרק
    const dash = dashboard({
      title: 'דשבורד הנהלה',
      tiles: [
        { id: 'wait', label: 'ממתין לאישור', value: '1', sub: 'משימות שטופלו ומחכות למאשרות' },
        { id: 'late', label: 'משימות באיחור', value: '1', sub: 'תכנון · יואב בן דוד' },
        { id: 'ready', label: 'מוכן לחשבון', value: '120,000 ₪', sub: 'אבן דרך: פתיחת בקשה להיתר' },
        { id: 'debt', label: 'גבייה באיחור', value: '0 ₪', sub: 'אין חשבונית לקוח באיחור' },
        { id: 'active', label: 'פרויקטים פעילים', value: '1', sub: 'ועוד אחד בבחינה' },
      ],
      bars: { title: 'צפי הכנסות, באלפי ₪ (גל-אור אדריכלות)', items: [
        { label: 'חודש קדימה', value: 0, color: '#56A9E6' },
        { label: 'חודשיים קדימה', value: 120, color: '#56A9E6' },
        { label: '4 חודשים קדימה', value: 120, color: '#56A9E6' },
      ] },
    });
    dash.root.querySelector('.dash-head span').textContent = 'מתעדכן לבד מכל הישויות';
    const grid = dash.root.querySelector('.dash-grid');
    grid.style.gridTemplateColumns = 'repeat(5, 1fr)';
    dash.bars().style.gridColumn = 'span 3';
    const people = barsWidget('משימות פתוחות לפי אדם', [
      { label: D.P.yoav, value: 3, color: '#ED925C' },
      { label: D.P.uri, value: 1, color: '#ED925C' },
      { label: D.P.inbal, value: 1, color: '#ED925C' },
      { label: D.P.rotem, value: 1, color: '#ED925C' },
    ]);
    people.style.gridColumn = 'span 2';
    grid.append(people);
    stage.put(dash.root, { x: TOP.x, y: TOP.y, w: TOP.w });

    // מפת ההתראות
    const map = noteAt(stage, `<h5>מפת ההתראות</h5>${noteTable(
      ['ההתראה בפעמון', 'מה מפעיל אותה', 'מי מקבל', 'מה עושים'],
      [
        ['שויכה אליכם משימה', 'מישהו בחר אתכם כ"אחראי פנימי" במשימה', 'האחראי הפנימי', 'פותחים את המשימה מהפעמון ומתחילים לעבוד'],
        ['אבן דרך מוכנה לחשבון', 'נסגר השלב האחרון של אבן הדרך. ההתראה כוללת את הסכום', 'הכספים', 'מפיקים מסמך בתוכנת הנהלת החשבונות, ומזינים את המספר שלו בחשבונית לקוח'],
        ['אפשר להזמין תיק מידע', 'השלב "הפקדה" עבר ל"בתהליך", במסלול "שינוי תב"ע"', D.P.rotem, 'מחליטים אם להזמין תיק מידע כבר עכשיו, במקביל'],
        ['תזכורת: משימה באיחור', 'הסריקה הלילית מצאה משימה פתוחה שתאריך היעד שלה עבר', 'האחראי הפנימי', 'מטפלים במשימה, או מעדכנים את המאשרות למה היא תקועה'],
        ['דדליין משפטי מתקרב', 'הסריקה הלילית בודקת את הדדליינים של התיקים', 'עורכת הדין האחראית על התיק', 'פותחים את התיק ובודקים מה חסר עד הדדליין'],
      ],
      [170, 300, 160, 340],
    )}`, { x: TOP.x, y: TOP.y, w: TOP.w });

    // הזרימות בשורה התחתונה
    const fKinds = flowBox(stage, { nodes: [
      { id: 'rule', icon: 'flow', title: 'חוקי עבודה', sub: 'בתוך Origami, ברגע שמשהו משתנה ברשומה' },
      { id: 'make', icon: 'gear', title: 'תרחישים ב-Make', sub: 'כשנפתח פרויקט או כשבוחרים מסלול' },
      { id: 'scan', icon: 'clock', title: 'סריקה יומית', sub: 'כל לילה, לפי התאריך של היום' },
    ] }, FLOW);
    const fAssign = flowBox(stage, { nodes: [
      { id: 'new', icon: 'board', title: 'נוצרה משימה', sub: 'מתוך השלב "תיק מידע"' },
      { id: 'copy', icon: 'copy', title: 'פרויקט ומחלקה', sub: 'מועתקים מהשלב או מהתיק המשפטי' },
      { id: 'owner', icon: 'user', title: 'נבחר אחראי פנימי', sub: D.P.yoav },
      { id: 'bell', icon: 'bell', title: 'התראה בפעמון', sub: 'רק לאחראי הפנימי' },
    ] }, FLOW);
    const fClose = flowBox(stage, { nodes: [
      { id: 'ok', icon: 'check', title: 'המשימה האחרונה אושרה', sub: 'רותם או מיכל סימנו "מאושר"' },
      { id: 'stage', icon: 'flow', title: 'השלב "הושלם"', sub: '"הגשת בקשה להיתר"' },
      { id: 'ms', icon: 'money', title: 'אבן הדרך מוכנה', sub: 'זה היה השלב האחרון שלה' },
      { id: 'bell', icon: 'bell', title: 'התראה לכספים', sub: 'עם שם אבן הדרך והסכום' },
    ] }, FLOW);
    const fOpen = flowBox(stage, { nodes: [
      { id: 'proj', icon: 'board', title: 'נשמר פרויקט חדש', sub: 'הרצל 8, סוג: תכנון' },
      { id: 'folder', icon: 'link', title: 'תיקייה בשרת הקבצים', sub: 'תת-תיקייה לכל מחלקה, והנתיב בכרטיס' },
      { id: 'legal', icon: 'book', title: 'תיק משפטי', sub: 'באותו מספר, רק אם הסוג כולל משפטי' },
      { id: 'route', icon: 'flow', title: 'נבחר מסלול', sub: 'היתר בנייה: שלבי התבנית והמשימות' },
    ] }, FLOW);
    const fScan = flowBox(stage, { nodes: [
      { id: 'late', icon: 'calendar', title: 'משימות באיחור', sub: 'מסמנת "באיחור" וכותבת ימי איחור' },
      { id: 'remind', icon: 'bell', title: 'תזכורת לאחראי', sub: 'בפעמון של האחראי הפנימי' },
      { id: 'legal', icon: 'warn', title: 'דדליינים משפטיים', sub: 'התראה לעורכת הדין האחראית' },
      { id: 'inv', icon: 'money', title: 'חשבוניות לקוח', sub: 'מסמנת חשבונית שלא שולמה בזמן' },
    ] }, FLOW);

    // הפתקים בצד ובשורה התחתונה
    const small = (t) => `<span style="font-size:13px">${t}</span>`;
    const nSandbox = noteAt(stage, `<h5>בהקמה האמיתית</h5>${small('בארגז החול שבו מתאמנים, אף אחד מאלה עוד לא בנוי. עד ההקמה עושים את זה ידנית.')}`, SIDE, { tone: 'warn' });
    const nYoav = noteAt(stage, `<h5>המסך של יואב</h5>${small('ההתראה מגיעה רק למי שנבחר כאחראי פנימי. איש קשר מבחוץ לא מקבל כלום.')}`, SIDE, { tone: 'second' });
    const nLock = noteAt(stage, `<h5>רק רותם ומיכל מאשרות</h5>${small('זו לא אוטומציה. בהקמה האמיתית שדה הסטטוס נעול ל"מאושר" לכל השאר. בארגז החול הוא עוד לא נעול.')}`, SIDE, { tone: 'second' });
    const nTwice = noteAt(stage, `<h5>בחירה חוזרת לא מכפילה</h5>${small('בוחרים שוב את אותו מסלול? השלבים לא נפתחים פעם שנייה.')}`, SIDE, { tone: 'second' });
    const clock = clockAt(stage, { day: 'שישי', date: '11/12/2026', time: 'לילה', label: 'סריקה יומית' }, SIDE);
    const nWhy = noteAt(stage, `<span style="font-size:12.5px">נוסחה מחושבת רק כששומרים רשומה. לכן את האיחורים כותבת הסריקה, פעם בלילה.</span>`, { x: SIDE.x, y: SIDE.y + 76, w: SIDE.w });
    const nWho = noteAt(stage, `<h5>מי רואה</h5>${small('רותם ומיכל רואות הכול. הכספים צופים בלבד. לשאר הצוות אין דשבורד.')}`, SIDE, { tone: 'second' });
    const nDash = noteAt(stage, small('<b>מאיפה המספרים?</b> מהישויות עצמן, ואף אחד לא מקליד אותם. "משימות באיחור" ו"גבייה באיחור" מתעדכנים אחרי הסריקה הלילית, ולכן הם נכונים לבוקר.'), FLOW);
    const nOut = noteAt(stage, `<h5>שום דבר לא יוצא החוצה</h5>${small('לקוחות, ספקים, יועצים ועירייה לא מקבלים אף הודעה אוטומטית.')}`, SIDE, { tone: 'warn' });
    const nInv = noteAt(stage, small('<b>חשבונית לקוח באיחור לא מצלצלת.</b> הסריקה מסמנת אותה "באיחור", והיא מופיעה בדשבורד תחת "גבייה באיחור".'), FLOW);

    // הפעמון: על הפס העליון של Origami, ליד שם המשתמש. נוסף אחרון, כדי שיהיה מעל הכול
    const bell = bellAt(stage, { x: 132, y: 18 });

    const main = swapper(pg.root, st.root, dash.root, map);
    const bot = swapper(fKinds.root, fAssign.root, fClose.root, fOpen.root, fScan.root, nDash, nInv);
    const side = swapper(nSandbox, nYoav, nLock, nTwice, clock.root, nWhy, nWho, nOut);
    hide(bell.root);
    return { pg, st, dash, map, bell, clock, fKinds, fAssign, fClose, fOpen, fScan, nSandbox, nYoav, nLock, nTwice, nWhy, nWho, nDash, nOut, nInv, main, bot, side };
  },
  steps: [
    {
      title: 'שלושה דברים שקורים לבד',
      text: `${who('sys', 'המערכת')} תעשה לבד שלושה סוגים של עבודה. [[חוק עבודה|חוקי עבודה]] רצים בתוך Origami ברגע שמשהו משתנה. [[Make|תרחישים ב-Make]] פותחים תיקייה ושלבים לפרויקט חדש. [[סריקה יומית]] עוברת כל לילה על התאריכים.`,
      noteTone: 'warn',
      note: 'בארגז החול שבו מתאמנים, אף אחת מהאוטומציות בפרק הזה עוד לא בנויה. הפרק מתאר מה יקרה בהקמה האמיתית. עד אז, מה שמתואר כאן נעשה ידנית.',
      async run(s) {
        await s.main(s.pg.root);
        await s.bot(s.fKinds.root);
        await s.side(s.nSandbox);
        await s.fKinds.run(['rule', 'make', 'scan']);
      },
      focus: (s) => s.fKinds.root,
    },
    {
      title: 'נסו בעצמכם: משימה חדשה מצלצלת',
      text: `משימה שנוצרת מתוך שלב או מתוך תיק משפטי מקבלת לבד את הפרויקט ואת המחלקה. כשבוחרים [[אחראי פנימי]], ${who('sys', 'המערכת')} שולחת לו התראה ב[[פעמון]]. רק לו, ולא לאף אחד אחר.`,
      when: 'ברגע שנבחר אחראי פנימי, וגם כשמחליפים אחראי במשימה קיימת.',
      where: 'בפעמון, למעלה בפס העליון של Origami. לוחצים על ההתראה, והמשימה נפתחת.',
      noteTone: 'warn',
      note: 'כך זה יעבוד בהקמה האמיתית. בארגז החול אין עדיין חוקי עבודה: את הפרויקט ואת המחלקה בוחרים במשימה ידנית, ואין התראה.',
      async run(s, fx) {
        await s.main(s.pg.root);
        await s.bot(s.fAssign.root);
        await s.side(s.nYoav);
        asUser(s.pg, D.P.yoav);
        resetBell(s.bell);
        await show(s.bell.root);
        await s.pg.add(D.task('t2', { status: 'חדש' }), { top: true });
        await s.fAssign.run(['new', 'copy', 'owner', 'bell']);
        await s.bell.push('שויכה אליך משימה', '"להזמין מפה טופוגרפית" ברמב"ם 12');
        await fx.invite(s.bell.btn, 'לחצו על הפעמון');
        s.bell.open(true);
        await fx.wait(300);
      },
      focus: (s) => s.bell.root,
    },
    {
      title: 'שלב נסגר, אבן דרך מוכנה לחשבון',
      text: `${who('you', 'רותם')} מאשרת את המשימה האחרונה בשלב. ${who('sys', 'המערכת')} מעבירה את השלב ל"הושלם". אם זה היה השלב האחרון של [[אבן דרך]], היא עוברת ל"מוכן לחשבון", והכספים מקבלים התראה עם הסכום.`,
      todo: 'הכספים מפיקים את המסמך בתוכנת הנהלת החשבונות, ומזינים את המספר שלו בחשבונית לקוח.',
      note: 'מקדמה לא מחכה לשלבים. כשנוצרת אבן דרך של מקדמה בהסכם הכנסה, נפתחת משימה "קבלת מקדמה", והיא נשארת פתוחה עד שהמקדמה שולמה. גם זה בהקמה האמיתית. בארגז החול מעבירים את השלב ואת אבן הדרך ידנית.',
      async run(s, fx) {
        s.bell.open(false);
        await s.main(s.pg.root);
        await s.bot(s.fClose.root);
        await s.side(s.nLock);
        asUser(s.pg, D.P.rotem);
        resetBell(s.bell);
        await fx.point(s.pg.cell('t3', 'status'));
        await s.pg.set('t3', 'status', 'מאושר');
        await s.fClose.run(['ok', 'stage', 'ms', 'bell']);
        asUser(s.pg, D.P.noa);
        await fx.toast('עכשיו המסך של נועה מהכספים');
        await s.bell.push('אבן דרך מוכנה לחשבון', '"פתיחת בקשה להיתר" ברמב"ם 12 · 120,000 ₪');
        await fx.click(s.bell.btn);
        s.bell.open(true);
      },
      focus: (s) => [s.pg.row('t3'), s.bell.root],
    },
    {
      title: 'פרויקט חדש: תיקייה, תיק משפטי ושלבים',
      text: `${who('you', 'אתם')} שומרים פרויקט חדש. [[Make|תרחיש ב-Make]] פותח לו תיקייה בשרת הקבצים של החברה וכותב את הנתיב שלה בכרטיס. אם סוג הפרויקט כולל משפטי, נפתח גם תיק משפטי באותו מספר. כשבוחרים [[מסלול]], נפתחים לבד כל השלבים של התבנית, עם המשימות הקבועות שלהם.`,
      where: 'בכרטיס הפרויקט: הנתיב בלשונית "פרטים", בשדה "נתיב התיקייה בשרת". השלבים בלשונית של המחלקה, למשל "תכנון", עם סימון בעמודה "נוצר מתבנית".',
      noteTone: 'warn',
      note: 'בארגז החול אין עדיין תרחישים ב-Make. שם אין תיקייה, ואת השלבים פותחים ידנית. בהקמה האמיתית זה יקרה לבד.',
      async run(s, fx) {
        s.bell.open(false);
        await out(s.bell.root);
        await s.main(s.st.root);
        await s.bot(s.fOpen.root);
        await s.side(s.nTwice);
        await s.fOpen.step('proj');
        await s.fOpen.step('folder', 'done', 'נפתחה');
        await s.fOpen.step('legal', 'skip', 'לא בסוג הזה');
        await s.fOpen.step('route', 'done', '12 שלבים');
        for (const k of ['s1', 's2']) {
          await s.st.add({ id: 'n' + k, cells: { ...D.STAGES[k], project: 'הרצל 8', status: 'לא התחיל', milestone: '', due: '' } });
        }
        s.st.root.querySelector('.og-pager').innerHTML = '1 - 12 <span style="color:#8d9395">מתוך 12</span><i>›</i><i>‹</i>';
        await fx.point(s.st.cell('ns1', 'template'));
      },
      focus: (s) => [s.fOpen.root, s.st.colHead('template')],
    },
    {
      title: 'כל לילה: הסריקה היומית',
      text: `${who('sys', 'הסריקה')} עוברת כל לילה על כל המשימות. משימה פתוחה שתאריך היעד שלה עבר מסומנת "באיחור", עם מספר ימי האיחור, והאחראי מקבל תזכורת. באותה סריקה נבדקים גם דדליינים של תיקים משפטיים, וחשבוניות לקוח שלא שולמו בזמן.`,
      when: 'פעם בלילה. הסימון לא משתנה באמצע היום, גם אם סגרתם את המשימה.',
      todo: 'לא מקלידים בעצמכם "באיחור" או "ימי איחור". את השדות האלה כותבת רק הסריקה.',
      noteTone: 'warn',
      note: 'הסריקה תיבנה בהקמה האמיתית, כתרחיש ב-Make. בארגז החול היא עוד לא רצה, ולכן "באיחור" ו"ימי איחור" לא מתעדכנים שם.',
      async run(s, fx) {
        await s.main(s.pg.root);
        await s.bot(s.fScan.root);
        await s.side(s.clock.root, s.nWhy);
        asUser(s.pg, D.P.yoav);
        resetBell(s.bell);
        await show(s.bell.root);
        await s.pg.set('t2', 'status', 'בטיפול', { flash: false });
        await fx.point(s.clock.root);
        await s.fScan.step('late', 'done', 'משימה אחת');
        await s.pg.set('t2', 'late', true);
        await s.pg.set('t2', 'lateDays', '1');
        await s.fScan.step('remind', 'done', 'ליואב');
        await s.bell.push('תזכורת: משימה באיחור', '"להזמין מפה טופוגרפית" · יום אחד אחרי תאריך היעד', 'הבוקר');
        await s.fScan.step('legal');
        await s.fScan.step('inv', 'skip', 'אין הלילה');
        await fx.point(s.pg.cell('t2', 'lateDays'));
      },
      focus: (s) => [s.pg.cell('t2', 'late'), s.pg.cell('t2', 'lateDays'), s.clock.root],
    },
    {
      title: '[[דשבורד]] ההנהלה',
      text: 'מסך אחד לרותם ולמיכל, עם מה שצריך לטפל בו: משימות שממתינות לאישור, משימות באיחור, אבני דרך מוכנות לחשבון, גבייה באיחור ופרויקטים פעילים. מתחת: צפי ההכנסות לחודש, לחודשיים ול-4 חודשים, וכמה משימות פתוחות יש לכל אחד.',
      where: 'בהקמה האמיתית: בדף "דשבורד הנהלה" ב-Origami. הצפי מחושב מאבני הדרך להכנסה שעוד לא שולמו, לפי תאריך היעד שלהן.',
      noteTone: 'warn',
      note: 'הדשבורד ייבנה בהקמה האמיתית. בארגז החול אין אותו עדיין. הדף "דאשבורד" שבקטגוריה "ראשי" שייך לחשבון הניסיון, ואינו חלק מהמערכת.',
      async run(s, fx) {
        s.bell.open(false);
        await out(s.bell.root);
        await s.main(s.dash.root);
        await s.bot(s.nDash);
        await s.side(s.nWho);
        for (const t of ['wait', 'late', 'ready']) await fx.point(s.dash.tile(t), { ms: 420 });
        await fx.point(s.dash.bars());
      },
      focus: (s) => [s.dash.tile('wait'), s.dash.tile('late'), s.dash.tile('ready')],
    },
    {
      title: 'מפת ההתראות: מי מקבל מה',
      text: `בהקמה האמיתית, כל ההתראות האוטומטיות יגיעו ל[[פעמון]] של Origami, ורק לאנשי הצוות. בטבלה: מה מפעיל כל התראה, מי מקבל אותה ומה עושים איתה. ${who('sys', 'המערכת')} אף פעם לא שולחת הודעה לגורם חיצוני.`,
      todo: 'קיבלתם התראה ולא ברור למה? מחפשים אותה בטבלה, ופותחים את הרשומה מהפעמון.',
      async run(s, fx) {
        s.bell.open(false);
        await out(s.bell.root);
        await s.main(s.map);
        await s.bot(s.nInv);
        await s.side(s.nOut);
        await fx.point(s.map.querySelector('tbody tr:nth-child(2)'));
      },
      focus: (s) => s.map,
    },
  ],
};
