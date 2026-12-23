// What the partner knows about the visitor's field: who to offer (aims.js), how an answer sounds in a sentence, and
// the sharpening of an answer that is too general, always in the SAME direction the visitor wrote.
// In the system the model writes all of this. A problem always belongs to the audience that was chosen (Amit 22.12).
import { AIMS, generalAim } from './aims.js';

// The field, for the ready products (kits.js) and for the places.
const FIELDS = [
  { id: 'general', re: /גרפי|לוגו|מיתוג|אתרים/ },
  { id: 'dogs', re: /כלב|אילוף/ },
  { id: 'beauty', re: /קוסמטיק|איפור|מאפר|ציפורנ|גבות|ריסים|שיער|מספרה|טיפולי פנים|(^|\s)[הבל]?עור(\s|$)/ },
  { id: 'photo', re: /צילום|צלמ|צלם/ },
  { id: 'bake', re: /עוג|אפי|קונדיטור|מתוקים|קינוח|בייק/ },
  { id: 'craft', re: /^(?!.*טיפול).*(קרמיק|יצירה|ציור|תכשיט|סריג|נגרות|אומנות|אמנות|נרות)/ },
  { id: 'music', re: /מוזיק|פסנתר|גיטרה|שירה|נגינה|תופים|פיתוח קול/ },
  { id: 'teach', re: /מורה(?!.*(יוגה|פילאטיס|מדיטציה|נהיגה))|מתמטיקה|אנגלית|הוראה|שיעורים פרטיים|לימוד|לקויות/ },
  { id: 'design', re: /עיצוב|מעצב|הום סטיילינג|אדריכל|גרפי/ },
  { id: 'football', re: /כדורגל/ },
  { id: 'couples', re: /זוגי|זוגות|נישואי/ },
  { id: 'parents', re: /הורים|הורות|תינוק|יועצת שינה|שינה/ },
  { id: 'food', re: /תזונ|דיאט|ירידה במשקל|אכילה/ },
  { id: 'money', re: /פיננס|כלכל|משכנת|פנסי|השקע|כסף|ביטוח/ },
  { id: 'career', re: /קריירה|ראיונות|השמה|תעסוק/ },
  { id: 'fitness', re: /כושר|פילאטיס|יוגה|אימונ|מתאמנ|פיזיו|תנועה/ },
  { id: 'therapy', re: /טיפול|מטפל|רגשי|פסיכו|cbt|חרד|nlp|מיינדפולנס/i },
  { id: 'business', re: /ייעוץ|יועץ|יועצת|ליווי|עסק|שיווק|דיגיטל|מכיר|אסטרטג/ },
];
export const fieldOf = (a) => FIELDS.find((f) => f.re.test(a.field || '')) || { id: 'general' };
// "איפה הלקוח הבא שלך?": three ready answers per field.
const WHERE = {
  dogs: ["קבוצות של בעלי כלבים בפייסבוק", "גינות הכלבים בשכונה", "וטרינרים באזור"],
  beauty: ["קבוצות נשים בפייסבוק", "אינסטגרם", "לקוחות קודמות, וחברות שלהן"],
  photo: ["קבוצות הורים בפייסבוק", "אינסטגרם", "לקוחות קודמים, וחברים שלהם"],
  bake: ["קבוצות הווצאפ של הגן והכיתה", "אינסטגרם", "קבוצות הורים בפייסבוק"],
  craft: ["קבוצות נשים בפייסבוק", "אינסטגרם", "משתתפות קודמות, וחברות שלהן"],
  music: ["קבוצות הווצאפ של ההורים בכיתה", "קבוצות הורים בפייסבוק", "חברים של ילד שכבר לומד אצלי"],
  teach: ["קבוצות הווצאפ של ההורים בכיתה", "קבוצות הורים בפייסבוק", "יועצות ומורות בבית הספר"],
  design: ["קבוצות של דיירים חדשים בפייסבוק", "אינסטגרם", "קבלנים וסוכני נדל\"ן באזור"],
  football: ['קבוצות הווצאפ של ההורים במחלקה', 'ההורים שעומדים ליד המגרש בשבת', 'חברים של ילד שכבר מתאמן אצלי'],
  couples: ['קבוצות הורים בפייסבוק', 'זוגות שכבר היו אצלי בתהליך, וחברים שלהם', 'יועצות וגננות שפוגשות את הזוגות האלה'],
  parents: ['קבוצות הווצאפ של הגן והכיתה', 'קבוצות הורים בפייסבוק', 'גננות ויועצות בשכונה'],
  food: ['קבוצות בריאות בפייסבוק', 'רופאי משפחה באזור', 'חברים של לקוחות שהצליחו'],
  money: ['קבוצות של משפחות בפייסבוק', 'יועצי משכנתאות שעובדים עם המשפחות האלה', 'משפחות שכבר עזרתי להן, וחברים שלהן'],
  career: ['לינקדאין', 'קבוצות דרושים בפייסבוק', 'קולגות לשעבר'],
  fitness: ['קבוצות של השכונה בפייסבוק', 'פיזיותרפיסטים באזור', 'חברים של מי שכבר מתאמן אצלי'],
  therapy: ['רופאים ומטפלים שמפנים אליי', 'קבוצות תמיכה בפייסבוק', 'המלצות של מי שכבר היה אצלי'],
  business: ['קבוצות של בעלי עסקים בפייסבוק', 'לינקדאין', 'לקוחות קודמים, וחברים שלהם'],
  general: ['לקוחות קודמים, וחברים שלהם', 'קבוצות בפייסבוק שבהן כבר שואלים על זה', 'אנשי מקצוע שפוגשים את אותם לקוחות'],
};
// Why each place works, by its kind.
const whyWhere = (t) =>
  /המגרש/.test(t) ? 'הם רואים את הבעיה קורית מולם.' : /חברים|קודמים|היו אצלי|עזרתי|המלצות|קולגות/.test(t) ? 'מגיעים עם אמון. קל להתחיל מהם.' : /קבוצ/.test(t) ? 'שם כבר מדברים על זה, כל יום.' : /לינקדאין/.test(t) ? 'שם רואים מה העבודה שלך.' : 'הם פוגשים את הלקוחות האלה לפניך.';
export const whereList = (a) => WHERE[fieldOf(a).id].map((t) => ({ t, why: whyWhere(t) }));
export const whereOf = (a) => `${WHERE[fieldOf(a).id].slice(0, 2).join(', ')}.`;
const clean = (v) => String(v || '').trim().replace(/[.!\s]+$/, '');
const words = (v) => clean(v).split(/\s+/).filter(Boolean);

// ---------- feminine ----------
export const isFem = (who) => /^[הל]?(נשים|אמהות|בנות|כלות|מטופלות|לקוחות קבועות)(\s|$)/.test(clean(who));
const isShe = (who) => isFem(who) || /^ל?משפחות(\s|$)/.test(clean(who));
const VERBS = 'אוהבים|אוכלים|אומרים|אשמים|בודקים|בטוחים|גומרים|גרים|דוחים|הולכים|זוכרים|חוזרים|חוסכים|חושבים|חייבים|חיים|חלשים|טובים|יודעים|יוצאים|יורדים|יושבים|יכולים|ישנים|כותבים|לומדים|לוקחים|מאבדים|מאחרים|מארגנים|מארחים|מאשימים|מבזבזים|מביאים|מבינים|מבקשים|מבשלים|מגיעים|מגישים|מגלים|מדברים|מוותרים|מוכנים|מוכרים|מוצאים|מורידים|מזוהים|מזמינים|מחזיקים|מחזירים|מחכים|מחליטים|מחליפים|מחפשים|מחשבים|מכבים|מנהלים|מסבירים|מסיימים|מסתירים|מסתכלים|מעלים|מפסיקים|מצטלמים|מצליחים|מצלמים|מקבלים|מרגישים|מרדימים|משאירים|משחקים|משלמים|מתאכזבים|מתאמנים|מתביישים|מתבלבלים|מתחילים|מתחתנים|מתייאשים|מתכוונים|מתכוננים|מתכננים|מתנצלים|מתעוררים|מתעייפים|מתקשרים|מתרגשים|מתרוצצים|נופלים|נותנים|נלחצים|נמצאים|נעלמים|נעצרים|נראים|נרדמים|נשארים|נשברים|נתקעים|סומכים|סופרים|עובדים|עוברים|עונים|עושים|עייפים|עמוסים|עסוקים|ערים|פוחדים|פותחים|צועקים|צריכים|קונים|קמים|קפואים|רבים|רואים|רועדים|רוצים|רציניים|שוכחים|שומעים|שומרים|שואלים|שולחים|שמים|תקועים|מפחדים|משקיעים|סובלים|נרשמים|שונאים|מנסים|מוציאים|מתקשים|מתלבטים|מתמודדים|מתלוננים|לובשים|שוכרים|בונים|מנגנים|מתפקדים|מלאים';
const fem = (t) => String(t).replace(new RegExp(`(^|[\\s,])(ש?ו?)(${VERBS})(?=[\\s,."]|$)`, 'g'), (_, a, b, v) => `${a}${b}${v.slice(0, -2)}ות`).replace(/(^|\s)(ש?)הם(?=[\s,.]|$)/g, '$1$2הן').replace(/(ל|אצל|ב|אות|עצמ|עלי|אית)(הם|ם)(?=[\s,.]|$)/g, (x, a, b) => (b === 'ם' && !/^(אות|עצמ|אית)$/.test(a) ? x : a + b.slice(0, -1) + 'ן')).replace(/אצלם/g, 'אצלן');
const asWho = (who, t) => (isFem(who) ? fem(t).replace(/^בני (?=\d)/, 'בנות ') : isShe(who) ? fem(t) : t);
export const KIDS = /^(ילד|נוער|בני נוער|תינוק|תלמיד|נערים|נערות|שחקני)/;
export const peopleOf = (who) => nounOf(who);
const nounOf = (who) => {
  const n = clean(who).replace(/^ל(?=כל |כולם)/, '').match(/^(בעלי עסקים קטנים|בעלי \S+|\S+)/)?.[0].replace(/,$/, '') || '';
  if (/^בעלי |(ים|ות)$/.test(n)) return n;
  return clean(who).match(/^\S{3,}י [א-ת]+(?=\s|,|$)/)?.[0] || 'אנשים'; // "שחקני נוער"
};

// ---------- the audience and its problems ----------
const aimOf = (a) => AIMS.find((x) => x.re.test(a.field || '') && (!x.forWho || x.forWho.test(`${a.field} ${a.who || ''}`))) || generalAim(a.field);
const tailIn = (who, tail) => [tail, asWho('נשים', tail), asWho('משפחות', tail)].some((x) => clean(who).endsWith(x));
const rowOf = (a) => [...aimOf(a).who, ...generalAim(a.field).who].find(([tail]) => tailIn(a.who, tail));
const same = (x, y) => clean(x) === clean(y);
// The three problems of exactly this audience. Empty when he described it in his own words: then only he knows.
export const painsOf = (a) => (rowOf(a)?.[2] || []).map((t) => asWho(a.who, t));
const KNOWN = new Set([...AIMS, generalAim('')].flatMap((x) => x.who.flatMap((w) => w[2])).flatMap((t) => [t, fem(t)]));
// "ש..." only when it really continues the sentence: a ready problem, or his own words that open with a verb.
const START = new RegExp(`^(לא |כבר |כל הזמן |תמיד |רק )*(${VERBS}|${VERBS.split('|').map((v) => `${v.slice(0, -2)}ות`).join('|')})(?=[\\s,]|$)`);
const goesOn = (t) => {
  const p = clean(t).replace(/^(הם|הן) /, '');
  return KNOWN.has(p) || START.test(p) ? p : null;
};
// How a problem sounds on stage: "יש זוגות שרבים כל שבוע...". null = it does not fit into a sentence like this.
export const sayOfPain = (t, who) => (goesOn(t) ? `יש ${nounOf(who)} ש${goesOn(t)}.` : null);
// One sentence that says exactly who it is for: the audience and the problem chosen together, and nothing else.
// A ready problem of ANOTHER audience never gets in. Better a short message than a sentence that is not about them.
export function whoAndPain(a) {
  const who = clean(a.who).replace(/^ל(?=כל |כולם)/, '');
  const pain = clean(a.pain);
  if (!pain || unclear(pain) || (KNOWN.has(pain) && !painsOf(a).some((p) => same(p, pain)))) return `${who}.`;
  const p = goesOn(pain);
  return p ? `${who}. כאלה ש${p}.` : `${who}. הקושי שחוזר ${isShe(who) ? 'אצלן' : 'אצלם'}: ${pain}.`;
}
// "יש לך בראש ___?": the same people again, one of them.
export const oneOf = (who) => {
  const n = nounOf(who);
  return isFem(who) ? 'מישהי כזאת' : /^זוגות/.test(n) ? 'זוג כזה' : /^משפחות/.test(n) ? 'משפחה כזאת' : /^הורים/.test(n) ? 'הורים כאלה' : /^(ילדים|תלמידים)/.test(n) ? 'ילד כזה' : /^בעלי עסקים/.test(n) ? 'בעל עסק כזה' : 'מישהו כזה';
};

// ---------- an answer that says nothing ----------
const EMPTY = /^(לא יודעת?|אין לי( מושג| תשובה| רעיון)?|לא בטוחה?|לא חשבתי( על זה)?|מה שבא|סתם|כלום|נו|טוב|אוקיי|אוקי|בסדר|בדיקה|טסט|test|משהו|מישהו|כן|לא|אולי|חח+|בלה.*)$/i;
export const dunno = (v) => EMPTY.test(clean(v)) || /^(אני )?לא יודעת?(\s|$)|אין לי מושג/.test(clean(v));
// Letters with no words in them: the same letter three times, a final letter in the middle, or no word at all.
export const mash = (v) => !/[א-תa-z]{2,}/i.test(v) || /([א-הז-תa-z])\1\1/i.test(v) || /[ךםןףץ][א-ת]/.test(v) || /(^|\s)(asd|qwe|שדג|דגכ|גכע)/i.test(v);
export const unclear = (v) => dunno(v) || mash(v);

// Ready suggestions for a question: { t, why }.
export function ideasFor(id, a) {
  if (id === 'who') return optionsOf(a, aimOf(a).base);
  if (id === 'pain') return painsOf(a).map((t) => ({ t }));
  return [];
}
// The noun with the three moments of this field. When they do not fit him (children in a field of adults): the general ones.
function optionsOf(a, noun) {
  let aim = aimOf(a);
  if (aim.fix) noun = aim.base;
  else if (aim.kids && /^(הורים|אבות|אמהות)$/.test(noun)) noun = `${noun} לילדים`;
  else if (noun !== aim.base && !!aim.kids !== /^(ילד|נוער|בני נוער|תינוק|תלמיד|נערים|נערות|\S+י נוער)/.test(noun)) aim = generalAim(a.field);
  const rows = aim.who.filter(([t]) => !(/גברים|אבות/.test(noun) && /לידה|הריון/.test(t)));
  return rows.map(([tail, why]) => ({ t: `${noun} ${/ לילדים$/.test(noun) ? tail : asWho(noun, tail)}`, why }));
}

const ALL = /^(כולם|כל אחד|כל מי|כל האנשים|כל העולם|אנשים|מי ש|לקוחות|קהל)/;
// A moment, a number or a condition makes an audience specific enough.
const SHARP_WHO = /\d|לפני|אחרי|עם |בלי|(^|\s)ש[א-ת]{3,}|במינוס|ראשונ/;

// Is this audience too general? null when it is good, or { options }: his noun, at one exact moment.
export function sharpen(id, text, a) {
  const t = clean(text);
  const base = aimOf({ ...a, who: t }).base;
  if (unclear(t)) return { unclear: true, options: optionsOf({ ...a, who: t }, base) };
  if (rowOf({ ...a, who: t })) return null;
  if (SHARP_WHO.test(t) && words(t).length >= 4) return null;
  if (/\d|לפני|אחרי|ראשונ/.test(t) && words(t).length === 3) return null; // "נשים אחרי לידה"
  const noun = clean(t.replace(/^ל(?=כל |כולם)/, '').replace(/^כל ה?/, ''));
  const mine = !ALL.test(t) && /^בעלי |^\S+(ים|ות)(\s|$)|^\S{3,}י [א-ת]/.test(noun);
  const his = words(noun).length > 2 && !/^בעלי /.test(noun) ? nounOf(noun) : noun;
  return { unclear: !mine && !ALL.test(t) && words(noun).length < 3, options: optionsOf({ ...a, who: t }, mine ? his : base) };
}
