// פרק: ניהול ושינויים. מה משנים לבד, אילו שמות לא משנים, מי מעביר כל סטטוס, הרשאות,
// מה המערכת לא עושה בשלב הזה, ואיפה המדריך נמצא.
import { D, page, card, noteAt, show, out, hide, who, pills } from '../kit.js';
import { CLIENT } from '../../config.js';

const CARD = { x: 312, y: 16, w: 712, h: 608 };
const LEFTN = { x: 16, y: 16, w: 284 };
const WIDE = { x: 16, y: 16, w: 1008 };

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

// טבלה קטנה בתוך פתק
function noteTable(head, rows, widths) {
  const th = head.map((h, i) => `<th style="text-align:start;font-size:11.5px;color:var(--muted);font-weight:700;padding:4px 8px;border-bottom:1px solid var(--line-strong);width:${widths[i]}px">${h}</th>`).join('');
  const tr = rows.map((r) => `<tr>${r.map((c, i) => `<td style="padding:5px 8px;border-bottom:1px solid var(--line);vertical-align:middle;font-size:12.5px;line-height:1.4;${i === 0 ? 'font-weight:700;color:var(--ink)' : ''}">${c}</td>`).join('')}</tr>`).join('');
  return `<table style="border-collapse:collapse;width:100%;table-layout:fixed"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`;
}

// תגית הרשאה. הכוכבית: עוד מחכה להחלטה לפני ההקמה
const PERM_STYLE = {
  'מלא': 'background:var(--ok-soft);color:var(--ok)',
  'עריכה': 'background:var(--second-soft);color:var(--second-ink)',
  'אישור': 'background:var(--second-soft);color:var(--second-ink)',
  'צפייה': 'background:var(--panel);color:var(--ink-2);box-shadow:inset 0 0 0 1px var(--line-strong)',
  'סטטוס בלבד': 'background:var(--panel);color:var(--ink-2);box-shadow:inset 0 0 0 1px var(--line-strong)',
  'אין': 'color:var(--muted)',
};
const perm = (v) => {
  const star = v.endsWith('*');
  const k = v.replace('*', '');
  return `<span style="display:inline-block;padding:1px 9px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;${PERM_STYLE[k]}">${k}${star ? ' *' : ''}</span>`;
};
// תגית שם של שדה
const fieldTag = (t) => `<code>${t}</code>`;

export const manageChapter = {
  id: 'manage', part: 'manage', icon: 'gear', minutes: 4,
  boards: [],
  title: 'ניהול ושינויים',
  why: 'מה אפשר לשנות לבד, מה לא נוגעים בו, ומה המערכת לא עושה בשלב הזה',
  scene(stage) {
    // כרטיס המשימה "להזמין מפה טופוגרפית". בארגז החול הוא בלי לשוניות: שש קבוצות אחת מתחת לשנייה.
    // "שיוך", "תתי משימות" ו"קבצים והערות" מוצגות מקופלות, כדי שהכרטיס ייכנס בגובה
    const t = D.TASKS.t2;
    const c = card(stage, {
      entity: 'משימות', mode: 'ערוך', pager: '2 - 7',
      tabs: [
        { id: 'main', title: '', groups: [
          { id: 'g', title: 'פרטי המשימה', fields: [
            { id: 'name', label: 'שם משימה', value: t.name, req: true, w: 3 },
            { id: 'status', label: 'סטטוס', value: t.status, type: 'status', labels: D.TASK_STATUS, req: true, w: 3 },
            { id: 'owner', label: 'אחראי פנימי', value: t.owner, type: 'people', req: true, w: 3 },
            { id: 'due', label: 'תאריך יעד', value: t.due, type: 'date', req: true, w: 3 },
          ] },
          { id: 'link', title: 'שיוך' },
          { id: 'ext', title: 'גורמים חיצוניים', fields: [
            { id: 'field', label: 'מבצע בשטח', value: '', type: 'link', w: 4 },
            { id: 'ball', label: 'הכדור אצל', value: t.ball, type: 'link', w: 4 },
            { id: 'body', label: 'גוף', value: t.body, type: 'link', w: 4 },
          ] },
          { id: 'subs', title: 'תתי משימות' },
          { id: 'files', title: 'קבצים והערות' },
          { id: 'sys', title: 'מעקב (נכתב על ידי x3)', fields: [
            { id: 'open', label: 'פתוחה', value: '1', type: 'auto', w: 4 },
            { id: 'late', label: 'באיחור', value: '', type: 'auto', w: 4 },
            { id: 'lateDays', label: 'ימי איחור', value: '', type: 'auto', w: 4 },
          ] },
        ] },
      ],
    }, CARD);
    c.root.querySelector('.ogc-tabs').style.display = 'none';

    const nFree = noteAt(stage, `<h5>משנים לבד</h5><span style="font-size:13px">
      ערכים בתוך רשומות: סטטוס עד "טופל וממתין לאישור", הכדור אצל, תאריכים, אחראי, הערות, קבצים ותתי משימות.<br><br>
      רשומות חדשות: משימות, שלבים, אנשי קשר, ספקים ולקוחות.<br><br>
      הכול לפי ההרשאות של כל אחד.</span>`, LEFTN, { tone: 'ok' });
    const nNames = noteAt(stage, `<h5>שמות שלא משנים</h5><span style="font-size:12.5px">
      חוקי העבודה והסריקה הלילית מחפשים את השמות האלה בדיוק. שינוי שם לא מראה שגיאה. החוק פשוט מפסיק לעבוד.</span>
      <div style="margin-top:8px;font-size:11.5px;font-weight:700;color:var(--muted)">ערכי סטטוס</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${pills(D.TASK_STATUS, Object.keys(D.TASK_STATUS))} ${pills(D.STAGE_STATUS, ['בתהליך', 'הושלם'])} ${pills(D.MILESTONE_STATUS, ['מוכן לחשבון', 'שולם'])} ${pills(D.PROJECT_STATUS, ['פעיל'])}</div>
      <div style="margin-top:8px;font-size:11.5px;font-weight:700;color:var(--muted)">שמות של שדות</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px 2px;margin-top:4px;font-size:12px">${['סטטוס', 'אחראי פנימי', 'תאריך יעד', 'פרויקט', 'מחלקה', 'שלב', 'סוג פרויקט', 'מסלול', 'מקדמה', 'פתוחה', 'באיחור', 'ימי איחור', 'נתיב התיקייה בשרת', 'דדליין'].map(fieldTag).join(' ')}</div>
      <div style="margin-top:8px;font-size:12px">וגם שמות המסלולים ושמות השלבים בתבנית, למשל "הפקדה".</div>`, LEFTN, { tone: 'warn' });

    // מי מעביר כל סטטוס
    const statuses = noteAt(stage, `<h5>מי מעביר כל סטטוס</h5>${noteTable(
      ['ישות', 'הסטטוסים, לפי הסדר', 'מי מעביר'],
      [
        ['משימה', pills(D.TASK_STATUS, Object.keys(D.TASK_STATUS)), 'האחראי, עד "טופל וממתין לאישור". רק רותם ומיכל מעבירות ל"מאושר"'],
        ['שלב', pills(D.STAGE_STATUS, Object.keys(D.STAGE_STATUS)), '"הושלם" לבד, כשאין בשלב משימות פתוחות'],
        ['אבן דרך', pills(D.MILESTONE_STATUS, Object.keys(D.MILESTONE_STATUS)), '"מוכן לחשבון" לבד. את השאר מעבירים הכספים'],
        ['חשבונית לקוח', pills(D.CINV_STATUS, Object.keys(D.CINV_STATUS)), 'הכספים'],
        ['חשבונית ספק', pills(D.SINV_STATUS, Object.keys(D.SINV_STATUS)), 'כל אחד בשרשרת, כשמגיע התור שלו'],
        ['תיק משפטי', pills(D.CASE_STATUS, Object.keys(D.CASE_STATUS)), 'עורכת הדין האחראית על התיק'],
        ['פרויקט', pills(D.PROJECT_STATUS, Object.keys(D.PROJECT_STATUS)), 'מיכל או רותם'],
      ],
      [110, 590, 300],
    )}`, WIDE);
    statuses.querySelectorAll('td .pill').forEach((p) => (p.style.margin = '2px 0'));

    // הרשאות
    const R = (name, ...v) => [name, ...v.map(perm)];
    const perms = noteAt(stage, `<h5>מי רואה ומי עורך</h5>${noteTable(
      ['ישות', `${D.P.rotem.split(' ')[0]} (הנהלה)`, `${D.P.michal.split(' ')[0]} (משרד)`, `${D.P.inbal.split(' ')[0]} (משפטי)`, `${D.P.uri.split(' ')[0]} (ביצוע)`, `${D.P.noa.split(' ')[0]} (כספים)`],
      [
        R('פרויקטים', 'מלא', 'מלא', 'צפייה', 'צפייה', 'צפייה'),
        R('שלבים ומשימות של המחלקה שלכם', 'מלא', 'מלא', 'עריכה', 'עריכה', 'אין'),
        R('משימות של מחלקות אחרות', 'מלא', 'מלא', 'צפייה*', 'צפייה*', 'אין'),
        R('תיקים משפטיים', 'מלא', 'מלא', 'מלא', 'אין', 'אין'),
        R('הסכמים ואבני דרך', 'מלא', 'מלא', 'צפייה*', 'צפייה', 'מלא'),
        R('חשבוניות לקוח', 'מלא', 'מלא', 'סטטוס בלבד*', 'אין', 'מלא'),
        R('חשבוניות ספק', 'מלא', 'מלא', 'אין', 'אישור', 'מלא'),
        R('דשבורד הנהלה', 'מלא', 'מלא', 'אין', 'אין', 'צפייה'),
      ],
      [250, 140, 140, 150, 140, 140],
    )}<div style="margin-top:8px;font-size:12.5px">* עוד מחכה להחלטה לפני ההקמה. מנהל מכירות, אם ייכנס, יערוך רק שלבים ומשימות של המכר.</div>`, WIDE);

    // מה המערכת לא עושה בשלב הזה
    const head = noteAt(stage, `<h5>מה המערכת לא עושה בשלב הזה</h5><span style="font-size:13px">כדי שלא תחפשו משהו שלא קיים. כל אחד מאלה הוא הרחבה נפרדת, שאולי תיבנה בהמשך.</span>`, { ...WIDE }, { tone: 'second' });
    const COLW = (WIDE.w - 3 * 14) / 4;
    const list = (items) => `<ul style="margin:0;padding-inline-start:18px;font-size:13.5px;line-height:1.45;display:flex;flex-direction:column;gap:5px">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
    const groups = [
      ['מכר וכספים', ['דירות ורוכשים. בלשונית "מכר" יש בינתיים רק שלבים ומשימות', 'חוזה מכר בלחיצה', 'דוח חודשי במייל', 'סנכרון עם תוכנת הנהלת החשבונות. "שולם" מעדכנים ידנית', 'התראה על איחור במסירה']],
      ['ביצוע ושטח', ['משימות ותזכורות בוואטסאפ למנהלי עבודה', 'דיווח עובדים יומי', 'תעודות משלוח', 'חשבוניות ספקים מהמייל. מזינים אותן ידנית', 'התאמה חודשית מול מה שהגיע', 'דשבורד ביצוע']],
      ['AI ומסמכים', ['קריאה של תיק מידע והחלטת ועדה', 'משימות מפרוטוקול משפטי', 'קריאת מיילים מהרשות', 'ספירת 60 הימים בתב"ע', 'דוח ריכוז לעירייה', 'סנכרון מסמכי ביצוע']],
      ['וגם לא', ['לידים ומסלול מכירה', 'הצעות מחיר מתוך המערכת', 'הנהלת חשבונות בתוך המערכת', 'בקרת הוצאות מול תקציב', 'מידע היסטורי, מעבר לפרויקטים הפעילים', 'בדשבורד: צפי הוצאות ורווחיות לפרויקט']],
    ];
    const cols = groups.map(([title, items], i) => noteAt(stage, `<h5 style="font-size:17px">${title}</h5>${list(items)}`, { x: WIDE.x + WIDE.w - (i + 1) * COLW - i * 14, y: 112, w: COLW, h: 300 }));

    // איפה המדריך נמצא: דף משימות, ודף "מדריך הצוות" עם ווידג'ט חיצוני
    const pgTasks = page(stage, { page: 'משימות', title: 'משימות', columns: D.TASK_PAGE_COLS, rows: ['t1', 't2', 't3', 't6', 't7'].map((k) => D.task(k)), newLabel: 'משימה חדשה', total: 7 }, { ...WIDE, h: 440 });
    const pgGuide = page(stage, { page: 'מדריך הצוות', title: 'מדריך הצוות', columns: [{ id: 'x', name: '' }], rows: [] }, { ...WIDE, h: 440 });
    const panel = pgGuide.root.querySelector('.og-panel');
    panel.querySelector('.og-toolbar').remove();
    panel.querySelector('.og-table').remove();
    panel.querySelector('.og-icons').remove();
    const widget = document.createElement('div');
    widget.style.cssText = 'flex:1;margin:12px 14px 14px;border-radius:10px;background:var(--surface);color:var(--ink);font-family:var(--font-ui);display:flex;flex-direction:column;overflow:hidden;box-shadow:inset 0 0 0 1px var(--line)';
    widget.innerHTML = `
      <div style="padding:6px 12px;font-size:11px;color:var(--muted);border-bottom:1px solid var(--line);font-family:var(--font-og)">ווידג'ט חיצוני · מדריך הצוות</div>
      <div style="padding:22px 26px;display:flex;flex-direction:column;gap:8px">
        <span style="font-size:12px;font-weight:700;color:var(--accent)">מדריך הצוות · לכל מי שעובד במשרד</span>
        <b style="font-family:var(--font-display);font-weight:var(--display-weight);font-size:30px;line-height:1.15">ככה עובדת המערכת של ${CLIENT.name}</b>
        <span style="font-size:13.5px;color:var(--ink-2);max-width:620px">מהרגע שנפתח פרויקט ועד שהכסף נכנס. כל מסך מצויר, עם נתוני דוגמה בדויים.</span>
        <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">${['מתחילים', 'הישויות', 'המערכת עושה לבד', 'ניהול ושינויים'].map((p) => `<span style="padding:8px 14px;border-radius:12px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);font-size:13px;font-weight:700">${p}</span>`).join('')}</div>
      </div>`;
    panel.append(widget);

    const main = swapper(c.root, statuses, perms, [head, ...cols], pgTasks.root, pgGuide.root);
    const side = swapper(nFree, nNames);
    return { c, nFree, nNames, statuses, perms, head, cols, pgTasks, pgGuide, widget, main, side };
  },
  steps: [
    {
      title: 'מה משנים לבד',
      text: `${who('you', 'אתם')} מעדכנים ערכים ברשומות כל הזמן, וזה בדיוק מה שהמערכת צריכה. בדוגמה: המפה נשלחה לוועדה, ולכן [[הכדור אצל]] עובר לרונית כהן, "גוף" עובר לוועדה, והמשימה עוברת ל"טופל וממתין לאישור". גם רשומות חדשות פותחים לבד.`,
      where: 'בכרטיס של כל רשומה. בדוגמה: המשימה "להזמין מפה טופוגרפית".',
      todo: 'מה שכל אחד רואה ועורך נקבע בהרשאות. עליהן בהמשך הפרק.',
      async run(s, fx) {
        await s.main(s.c.root);
        await s.side(s.nFree);
        await fx.point(s.c.field('due'), { ms: 420 });
        await fx.point(s.c.field('ball'));
        await s.c.setField('ball', D.CONTACTS.ronit.name);
        await s.c.setField('body', D.CONTACTS.ronit.supplier);
        await fx.point(s.c.field('status'));
        await s.c.setField('status', 'טופל וממתין לאישור');
      },
      focus: (s) => [s.c.field('ball'), s.c.field('body'), s.c.field('status')],
    },
    {
      title: 'נסו בעצמכם: שמות שלא משנים',
      text: `[[חוק עבודה|חוקי העבודה]] והסריקה הלילית מזהים סטטוסים ושדות לפי השם שלהם. אם משנים שם של ערך סטטוס או של שדה, ${who('sys', 'המערכת')} לא מראה שגיאה. החוק פשוט מפסיק לעבוד, ואף אחד לא שם לב.`,
      todo: 'רוצים לשנות שם, להוסיף ערך לסטטוס או למחוק שדה? מבקשים מרותם, והיא מעבירה לצוות ההקמה.',
      noteTone: 'warn',
      note: 'השדות בקבוצה "מעקב (נכתב על ידי x3)" נכתבים רק על ידי הסריקה הלילית, שנקראת x3. לא מקלידים בהם.',
      async run(s, fx) {
        await s.main(s.c.root);
        await s.side(s.nFree);
        await fx.invite(s.c.fieldBox('status'), 'לחצו על הסטטוס של המשימה');
        await s.side(s.nNames);
        await fx.toast('את השם "טופל וממתין לאישור" לא משנים. הדשבורד סופר לפיו', { tone: 'warn' });
        await fx.point(s.c.group('sys'));
      },
      focus: (s) => [s.c.field('status'), s.c.group('sys'), s.nNames],
    },
    {
      title: 'מי מעביר כל סטטוס',
      text: `לכל ישות יש סטטוסים קבועים, ולכל אחד יש מי שמעביר אותו. שניים זזים לבד: שלב עובר ל"הושלם" ואבן דרך עוברת ל"מוכן לחשבון". רק [[מאשרות|רותם ומיכל]] מסמנות משימה "מאושר".`,
      noteTone: 'warn',
      note: 'בארגז החול אין עדיין חוקי עבודה. שם מעבירים גם את "הושלם" ואת "מוכן לחשבון" ידנית, ושדה הסטטוס של המשימה עוד לא נעול, כך שכל אחד יכול לסמן "מאושר". בהקמה האמיתית השלב ואבן הדרך יזוזו לבד, והסטטוס "מאושר" ייפתח רק לרותם ולמיכל.',
      async run(s, fx) {
        await s.side();
        await s.main(s.statuses);
        const rows = s.statuses.querySelectorAll('tbody tr');
        for (const i of [0, 1, 2]) await fx.point(rows[i].lastElementChild, { ms: 480 });
      },
      focus: (s) => [...s.statuses.querySelectorAll('tbody tr')].slice(0, 3),
    },
    {
      title: 'הרשאות: מי רואה ומי עורך',
      text: 'לכל אחד בצוות יש משתמש משלו, ומה שהוא רואה נקבע לפי התפקיד. רותם ומיכל רואות ועורכות הכול. כל מחלקה עורכת את השלבים והמשימות שלה. הכספים מנהלים את ההסכמים והחשבוניות.',
      when: 'ההרשאות נסגרות לפני ההקמה. שינוי אחרי ההקמה הוא בקשה לרותם.',
      async run(s, fx) {
        await s.side();
        await s.main(s.perms);
        const rows = s.perms.querySelectorAll('tbody tr');
        await fx.point(rows[1]);
        await fx.point(rows[6]);
      },
      focus: (s) => s.perms,
    },
    {
      title: 'מה המערכת לא עושה בשלב הזה',
      text: 'השלב הראשון בונה את הליבה: פרויקטים, שלבים, משימות, כסף ומשפטי. דירות ורוכשים, וואטסאפ, AI, מייל נכנס וסנכרון עם הנהלת החשבונות לא נמצאים בו. אם חסר לכם משהו מהרשימה, זה לא באג.',
      todo: 'רוצים משהו מהרשימה? מבקשים מרותם. כל תוספת נבנית בנפרד, ולא "על הדרך".',
      async run(s, fx) {
        await s.side();
        await s.main([s.head, ...s.cols]);
        for (const n of s.cols) await fx.point(n.querySelector('h5'), { ms: 380 });
      },
      focus: (s) => s.cols,
    },
    {
      title: 'נסו בעצמכם: איפה המדריך הזה',
      text: `המדריך הוא [[ווידג'ט חיצוני]] בדף "מדריך הצוות", בסרגל הדפים של Origami. נכנסים אליו מכל מקום במערכת. כל המסכים בו מצוירים, עם נתונים בדויים, ולכן הוא לא משנה שום דבר במערכת.`,
      where: 'בסרגל הדפים, הדף האחרון: "מדריך הצוות".',
      note: 'בקטגוריה "ראשי" למעלה יש גם דפים בשם "דאשבורד" ו"משימות". הם של חשבון הניסיון, ולא חלק מהמערכת. המשימות שלנו נמצאות בדף "משימות" שבקטגוריה של הקבוצה.',
      async run(s, fx) {
        await s.side();
        await s.main(s.pgTasks.root);
        await fx.invite(s.pgTasks.page('מדריך הצוות'), 'לחצו על "מדריך הצוות" בסרגל הדפים');
        await s.main(s.pgGuide.root);
        await fx.point(s.widget);
      },
      focus: (s) => [s.pgGuide.page('מדריך הצוות'), s.widget],
    },
  ],
};
