// כל הפרקים של המדריך, לפי סדר, והחלוקה לחלקים.
// פרקים לפי המסע העסקי, בארבעה חלקים: מתחילים, הישויות, המערכת עושה לבד, ניהול ושינויים.
import { introChapter } from './ch/intro.js';
import { journeyChapter } from './ch/journey.js';
import { projectChapter } from './ch/project.js';
import { stagesChapter } from './ch/stages.js';
import { tasksChapter } from './ch/tasks.js';
import { moneyChapter } from './ch/money.js';
import { invoicesChapter } from './ch/invoices.js';
import { legalChapter } from './ch/legal.js';
import { contactsChapter } from './ch/contacts.js';
import { autoChapter } from './ch/auto.js';
import { manageChapter } from './ch/manage.js';

// מפת המסע בעמוד הפתיחה: תחנה לכל שלב במסע של פרויקט
export const JOURNEY = [
  { title: 'פתיחת פרויקט', sub: 'מספר אחד לכל המחלקות', icon: 'board', chapter: 'project' },
  { title: 'שלבים ומשימות', sub: 'לפי המסלול והמחלקה', icon: 'flow', chapter: 'stages' },
  { title: 'אישור', sub: 'רק המאשרות', icon: 'check', chapter: 'tasks' },
  { title: 'אבן דרך', sub: 'מוכנה לחשבון', icon: 'money', chapter: 'money' },
  { title: 'חשבונית ותשלום', sub: 'לקוח וספק', icon: 'chart', chapter: 'invoices' },
];

export const CHAPTERS = [introChapter, journeyChapter, projectChapter, stagesChapter, tasksChapter, moneyChapter, invoicesChapter, legalChapter, contactsChapter, autoChapter, manageChapter];

const ALL_PARTS = [
  { id: 'start', title: 'מתחילים', sub: 'איך המערכת בנויה, והמסע מקצה לקצה' },
  { id: 'boards', title: 'הישויות', sub: 'מה יש בכל דף ובכל כרטיס, ומה עושים בו' },
  { id: 'auto', title: 'המערכת עושה לבד', sub: 'התראות, חוקים וסריקה יומית' },
  { id: 'manage', title: 'ניהול ושינויים', sub: 'מה לא לשנות, ומה המערכת לא עושה' },
];
export const PARTS = ALL_PARTS.filter((p) => CHAPTERS.some((c) => c.part === p.id));

export const TOUR = CHAPTERS.map((c) => c.id);

// באיזה פרק נפתח המדריך, לפי ?page= בכתובת של הווידג'ט
export const BOARD_CHAPTER = {};
CHAPTERS.forEach((c) => (c.boards || []).forEach((b) => { if (!BOARD_CHAPTER[b]) BOARD_CHAPTER[b] = c.id; }));
