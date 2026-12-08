// ההגדרות של המדריך: כל מה שמשתנה מלקוח ללקוח במעטפת, במקום אחד.
// זה מדריך לימוד: קבוצת החברות והאנשים בדויים לגמרי. המבנה לפי אפיון אמיתי של מערכת ב-Origami.
// הצבעים והגופנים של המעטפת ב-src/shell.css. התוכן ב-src/content.

export const CLIENT = {
  name: 'קבוצת גל-אור',
  short: 'גל-אור',
  // שם הקטגוריה בתפריט העליון של Origami
  category: 'קבוצת גל-אור',
  storageKey: 'galor-origami-team-guide-v1',
  audience: 'לכל הצוות במשרד',
};

export const HOME = {
  kicker: 'מדריך הצוות · לכל מי שעובד במשרד',
  title: `ככה עובדת המערכת<br>של ${CLIENT.name}`,
  lead: 'מהרגע שנפתח פרויקט ועד שהכסף נכנס: איפה כל דבר נמצא, מה אתם עושים, מה המערכת עושה לבד, ומי מאשר. כל מסך כאן מצויר עם נתוני דוגמה בדויים, ולכן אפשר ללחוץ ולנסות בלי לגעת בשום דבר אמיתי.',
  journeyTitle: 'המסע של פרויקט אחד: רמב"ם 12',
  journeyHint: 'לוחצים על תחנה כדי לראות אותה',
};

// אין הדרכה אחרת במערכת שצריך להפנות אליה
export const RELATED = null;

export const SEARCH = {
  all: 'מה מחפשים? למשל: שלב, אישור משימה, אבן דרך, חשבונית',
  faq: 'למשל: אישור, איחור, תיק משפטי',
};

// הטלפון המצויר (לא בשימוש במדריך הזה, אבל המנוע מצפה לו)
export const PHONE = {
  name: CLIENT.name,
  owner: 'הטלפון של העובד',
  icon: 'user',
};

// האיור בעמוד הפתיחה: קווי שרטוט של בניין עם מנוף, ב-viewBox של 200x220
export const HERO_ART = `
  <path pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation:draw 2.4s .2s var(--ease) forwards" d="M44 188V96h52v92M96 188V70h60v118M30 188h142"/>
  <path pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation:draw 2s .9s var(--ease) forwards;opacity:.7" d="M56 110h10M76 110h10M56 128h10M76 128h10M56 146h10M76 146h10M108 86h12M132 86h12M108 106h12M132 106h12M108 126h12M132 126h12M108 146h12M132 146h12M116 188v-22h20v22"/>
  <path pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation:draw 2.2s 1.4s var(--ease) forwards;opacity:.85" d="M168 188V30M150 40h46M168 30l-18 10M168 30l28 10M190 40v26M186 66h8v8h-8z"/>
  <circle cx="100" cy="204" r="2.4" fill="currentColor" stroke="none" style="opacity:0;animation:rise .6s 2.6s forwards"/>`;
