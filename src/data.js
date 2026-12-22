// "הפיץ' לכריש": one story in three acts (order and content approved by Amit, 22.12).
// The problem it solves: "אני טוב במה שאני עושה, אבל אין לי מספיק לקוחות, ואני לא יודע למה".
//   1. Signup → 4 short questions → the stage, ALONE, in the visitor's own words. The first shark asks a question he
//      cannot answer (mostly: who is it for, exactly?), and only then the partner leaves their table and stands
//      beside him for good. The next two sharks are answered TOGETHER → the pitch again, in the new words →
//      usually one is in, and the other two have a condition: something the system builds with him.
//      Then: what we build for each condition (NEEDS) → one message to a real person, today.
//   2. The partner's offer: all 12, shown one by one, for 1 ₪, and the payment opens on that same screen.
//   3. Building: the steps, already filled from the pitch (known.js), the business plan and the plan for the month.
//      "לא עכשיו" on the offer → the two free chapters stay open, and the offer waits on the home page and comes
//      back at the end of step 5 (plan → month → bot → deal).
// Demo = the shared football coach (persona.md), addressed as "אתה".

import { sayOfPain, sharpen, ideasFor, whereList, momentList } from './ideas.js';

export const PARTNER = { name: 'הכריש', role: 'השותף העסקי' };
export const DEMO = 'football';

// ---------- act 1: the pitch to the sharks ----------
// The name comes from the signup. These 4 are asked before round 1, with no help on purpose: the sharks react to
// what the visitor really says. "today" decides what the third shark says and which message goes out at the end.
export const TODAY_IS = [
  { id: 'few', t: 'כמעט אין פניות' },
  { id: 'think', t: 'יש פניות, אבל לא סוגרים' },
  { id: 'start', t: 'עוד אין לקוחות' },
];
export const PITCH_Q = [
  { id: 'today', q: 'מה קורה אצלך היום?', pick: TODAY_IS },
  { id: 'field', q: 'מה התחום שלך?', place: 'למשל: טיפול זוגי' },
  { id: 'who', q: 'למי מוכרים?', place: 'במילים שלך' },
  { id: 'why', q: 'למה דווקא אצלך?', place: 'למשל: 10 שנות ניסיון' },
];
// The rows of step 2 that the pitch fills. "איך זה עובד" is asked there (HOW).
export const PITCH_ROWS = [{ id: 'field', label: 'התחום' }, { id: 'who', label: 'למי' }, { id: 'pain', label: 'הבעיה' }, { id: 'why', label: 'מה מייחד' }, { id: 'how', label: 'איך זה עובד' }];
export const HOW = {
  q: 'איך זה עובד? אפשר לבחור כמה',
  options: ['אימונים אישיים', 'קבוצות קטנות של עד 6 ילדים', 'מחנות בחופשות', 'אונליין'],
  general: ['פגישות אישיות', 'קבוצה קטנה', 'תהליך של 10 מפגשים', 'אונליין'],
};
// Known answers to "why", and how each one sounds on stage.
const WHY = [
  { t: '8 שנים שחקן בליגה הלאומית', say: '8 שנים שיחקתי בליגה הלאומית', pro: true },
  { t: '6 שנים מאמן במחלקת נוער', say: '6 שנים אימנתי במחלקת נוער', pro: true },
];
// What Yoav answers alone, and what it became after the fix.
export const DEMO_RAW = { name: 'יואב', today: 'few', field: 'אימוני כדורגל', who: 'ילדים', why: '8 שנים שחקן בליגה הלאומית, 6 שנים מאמן במחלקת נוער' };
export const DEMO_PITCH = { ...DEMO_RAW, who: 'ילדים בני 9-13 שכבר משחקים במחלקת נוער', pain: 'מתאמן 3 פעמים בשבוע ועדיין יושב על הספסל' };
export const DEMO_HOW = 'אימונים אישיים, קבוצות קטנות של עד 6 ילדים';
export const isDemoField = (a) => /כדורגל/.test(a.field || '');

// The pitch: 5 lines. First person without gender. In the system the model writes them.
// whisper = what the partner says beside the line in round 2.
export const BEATS = [
  { id: 'hi' },
  { id: 'open', whisper: 'פותחים בבעיה. לאט, שיראו אותה.' },
  { id: 'what', whisper: 'עכשיו למי. מדויק זה חזק.' },
  { id: 'why', whisper: 'פה להאט. את זה אי אפשר להעתיק.' },
  { id: 'close', whisper: 'המשפט שהם יזכרו.' },
];
const clean = (v) => String(v || '').trim().replace(/[.\s]+$/, '');
const parts = (v) => clean(v).split(/,\s+|,(?!\d)/).filter(Boolean);
// The chosen suggestions one by one, and whatever was typed stays as it was typed (its own commas included).
export const picks = (id, v) => {
  const known = id === 'why' ? WHY.map((o) => o.t) : id === 'how' ? [...HOW.options, ...HOW.general] : [];
  const all = parts(v);
  const own = all.filter((x) => !known.includes(x)).join(', ');
  return [...all.filter((x) => known.includes(x)), own].filter(Boolean);
};
export const joinHe = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${/^[א-ת]/.test(l.at(-1)) ? 'ו' : 'ו-'}${l.at(-1)}`);
const optOf = (t) => WHY.find((o) => o.t === t);
const forWho = (v) => clean(v).replace(/^ל(?=כל |כולם)/, '');
const hiOf = (a) => `היי, אני ${clean(a.name)}, ויש לי עסק של ${clean(a.field)}.`;
const whySay = (a) => joinHe(picks('why', a.why).map((w) => optOf(w)?.say || w));
// Round 1: exactly what the visitor wrote, nothing improved.
export const firstLines = (a) => ({
  hi: a.name && a.field ? hiOf(a) : '',
  who: a.who ? `זה בשביל ${forWho(a.who)}.` : '',
  why: a.why ? `למה דווקא אצלי? ${whySay(a)}.` : '',
});
// Round 2: after the fix.
export function scriptOf(a, said = {}) {
  const pro = picks('why', a.why).some((w) => optOf(w)?.pro);
  return {
    hi: hiOf(a),
    open: a.pain ? sayOfPain(a.pain) || `הבעיה שחוזרת אצל הלקוחות שלי: ${clean(a.pain)}.` : '',
    what: `זה בשביל ${forWho(a.who)}.${said.moment ? ` הם מחפשים אותי ${clean(said.moment.t)}.` : ''}`,
    why: `למה דווקא אצלי? ${whySay(a)}.${pro && isDemoField(a) ? ' ברור לי מה מאמן בודק כשהוא בוחר הרכב.' : ''}`,
    close: isDemoField(a) ? 'ההורים לא קונים אימונים. הם קונים את השבת שבה הבן עולה בהרכב.' : 'הלקוחות שלי לא קונים שירות. הם קונים את היום שבו הבעיה הזאת מאחוריהם.',
  };
}

// The panel: our own characters, no names anywhere (Amit 16.12). asks = what they still want to know in that step.
// The fourth one at the table is the partner (index 3 on stage). He never judges; he gets up.
export const PANEL = [
  { id: 'numbers', asks: 'כמה נשאר בסוף החודש?', step: 5 },
  { id: 'growth', asks: 'כמה זה עולה?', step: 3 },
  { id: 'clients', asks: 'מתי הם מחפשים אותך?', step: 4 },
];

// ---------- the three challenges (Amit 22.12): alone at the first one, together from then on ----------
// Order: who is it for (or: why now, when he was already precise) → why pay, and what is the offer → the next customer.
// kind = which answer gets fixed. In the system the model writes the questions and the options from the answers.
export const WHY_NOW = 'למה שיקנו עכשיו, ולא בעוד שנה?';
export function challengesOf(raw) {
  const broad = !!sharpen('who', raw.who, raw);
  return [
    broad ? { who: 0, kind: 'who', ask: `"${clean(raw.who)}" זה רחב מדי. מי זה, בדיוק?`, again: 'אז מי זה, בדיוק?' } : { who: 0, kind: 'moment', ask: `הבנתי למי זה. ${WHY_NOW}`, again: `אז ${WHY_NOW}` },
    { who: 2, kind: 'pain', ask: 'אוקיי. ולמה שאשלם על זה?' },
    raw.today === 'think'
      ? { who: 1, kind: 'think', ask: 'אני הלקוח, ואני אומר: "אני אחשוב על זה". מה עונים לי?' }
      : { who: 1, kind: 'where', ask: raw.today === 'start' ? 'ומאיפה יגיע הלקוח הראשון?' : 'נניח שהשתכנעתי. איך הייתי מגיע אליך?' },
  ];
}
// What the partner brings to each one: tip = before the answer, gem = what else this answer is good for.
export const HELP = {
  who: { tip: 'לא מוותרים על אף אחד. בוחרים עם מי מדברים קודם.', gem: 'עם המשפט הזה ייפתחו גם הדף וגם הפוסטים שלך.' },
  moment: { tip: 'קונים ברגע מסוים. בוא נמצא אותו.', gem: 'ברגע הזה גם כדאי לפרסם.' },
  pain: { tip: 'לא משלמים על שירות. משלמים כדי שבעיה תיגמר.', gem: 'מעכשיו פותחים בזה כל שיחה.' },
  offer: { tip: 'הצעה חזקה אומרת מה מקבלים, תוך כמה זמן, ומה קורה אם זה לא עובד.', gem: 'זה מה שמוריד את הפחד לשלם.', none: 'נבנה אותה ביחד, בשלב 8.' },
  where: { tip: 'לא צריך להיות בכל מקום. מספיק אחד, שבו הם כבר נמצאים.', gem: 'ושם לא מוכרים. שואלים שאלה אחת.' },
  think: { tip: 'לא מוותרים, וגם לא לוחצים. שואלים.', gem: 'ואז שותקים, ונותנים לו לענות.' },
};
const THINK = [
  { t: 'מה חשוב לך לדעת לפני שמחליטים?', why: 'מגלה מה באמת עוצר אותו.' },
  { t: 'מה היה צריך לקרות כדי שזה יהיה כן?', why: 'הוא אומר לך בעצמו איך לסגור.' },
  { t: 'בוא נקבע עכשיו מתי מדברים שוב. יום שלישי מתאים?', why: 'השיחה לא נעלמת.' },
];
export function helpOptions(kind, raw) {
  if (kind === 'who') return sharpen('who', raw.who, raw)?.options || [];
  if (kind === 'pain') return ideasFor('pain', raw);
  return kind === 'moment' ? momentList(raw) : kind === 'where' ? whereList(raw) : THINK;
}
// Where an answer is kept: in the pitch itself, or beside it (said), for steps 3 and 4 (known.js).
export const inPitch = (kind) => kind === 'who' || kind === 'pain';
// How the answer sounds, said out loud together.
export const sayOf = (kind, v, a) =>
  ({ who: () => `זה בשביל ${forWho(v)}.`, moment: () => `הם מחפשים אותי ${clean(v)}.`, pain: () => sayOfPain(v) || `${clean(v)}. זה מה שנגמר כשעובדים איתי.`, where: () => `${clean(v)}. שם הם כבר נמצאים.`, offer: () => (v ? `${clean(v)}.` : 'עוד אין לי הצעה כזאת. אני בונה אותה עכשיו.') })[kind]?.() || v;
export const DEMO_OFFER = '12 אימונים אישיים ב-2,700 ₪, תוך 3 חודשים. אם האימון הראשון לא מתאים, מחזירים את כל הכסף';
export const DEMO_SAID = { where: { t: 'קבוצות הווצאפ של ההורים במחלקה' } };

// A really good offer: what you get with a number, and what happens if it does not work.
export const strongOffer = (t) => clean(t).split(/\s+/).length >= 7 && /\d/.test(t) && /אחריות|מחזיר|החזר|לא משלמ|בלי לשלם|לא עובד|לא מתאים|עד ש/.test(t);
// Who is in at the end. One is always in. Two only with a precise audience AND a really good offer (Amit).
// The other ones have a condition, and every condition is something the system builds (NEEDS, same who).
export function verdictOf(a, said) {
  const broad = !!sharpen('who', a.who, a);
  const strong = strongOffer(said.offer?.t || '');
  const ins = [!broad, false, broad || strong];
  const says = [
    ins[0] ? 'עכשיו אני יודע בדיוק למי זה. אני בפנים.' : 'תדייק למי זה, ואני בפנים.',
    conditionOf(a),
    strong ? 'על הצעה כזאת קשה להגיד לא. אני בפנים.' : ins[2] ? 'את הבעיה הזאת אני מכירה מקרוב. אני בפנים.' : said.offer?.t ? 'תחזק את ההצעה, ואני בפנים.' : 'תבנה הצעה שקשה להגיד לה לא, ואני בפנים.',
  ];
  return { ins, says, marks: ins.map((x) => (x ? 'in' : 'wait')), order: [1, ...[2, 0].sort((x, y) => ins[x] - ins[y])] };
}
export const conditionOf = (a) => ({ few: 'תביא לקוח חדש אחד, ואני בפנים.', think: 'תסגור לקוח אחד, ואני בפנים.', start: 'תביא לקוח ראשון, ואני בפנים.' })[a.today] || 'תביא לקוח אחד, ואני בפנים.';

// ---------- what the system builds for each condition (12 products, step = BUILT in preview.js) ----------
// who = the shark who asks for it, goal = what it is for, g = what each one gives.
export const NEEDS = [
  { who: 0, goal: 'שיהיה ברור למי זה', yes: 'כי ברור למי זה.', items: [{ step: 4, icon: 'target', t: 'נישה מדויקת', g: 'הלקוח שבאמת קונה' }, { step: 7, icon: 'message-circle', t: 'מסרים שמוכרים', g: 'המילים שגורמות לו לעצור' }, { step: 6, icon: 'palette', t: 'שם ולוגו', g: 'עסק שזוכרים' }, { step: 9, icon: 'smartphone', t: 'דף נחיתה', g: 'מסביר ומוכר, גם בלילה' }] },
  { who: 2, goal: 'שיהיה קשה להגיד לך לא', yes: 'כי ההצעה חזקה.', items: [{ step: 8, icon: 'gift', t: 'הצעה מנצחת', g: 'עם בונוסים ואחריות' }, { step: 3, icon: 'package', t: 'סל מוצרים עם מחירים', g: 'מה מוכרים, ובכמה' }, { step: 5, icon: 'chart-column', t: 'תוכנית עסקית', g: 'כמה נשאר בסוף החודש' }, { step: 12, icon: 'mic', t: 'אימון לשיחות מכירה', g: 'לפני השיחה האמיתית' }] },
  { who: 1, goal: 'שיגיעו לקוחות', yes: '', items: [{ step: 11, icon: 'footprints', t: 'תוכנית לכל שבוע', g: 'מה עושים ביום ראשון' }, { step: 10, icon: 'calendar-days', t: 'תוכן לכל החודש', g: 'פוסטים מוכנים מראש' }, { step: 13, icon: 'bot', t: 'בוט לווצאפ', g: 'עונה כשאין לך זמן' }, { step: 14, icon: 'users', t: 'ניהול לקוחות', g: 'אף פנייה לא נופלת' }] },
];

// ---------- one message to a real person, today: the condition of the third shark ----------
// Three kinds of people, by what is happening today. It never sells: it asks one thing that is easy to answer.
export const SEND_TO = {
  friend: { t: 'חבר או מכר', why: 'הוא לא צריך לקנות. רק לחשוב על שם אחד.' },
  past: { t: 'לקוח קודם', why: 'הוא כבר סומך עליך, ומכיר אנשים כמוהו.' },
  think: { t: 'מי שאמר "אחשוב על זה"', why: 'הוא כבר רצה. נשארה לו שאלה אחת.' },
  direct: { t: 'מישהו שזה מתאים לו', why: 'שואלים אם זה מוכר לו. לא מוכרים כלום.' },
};
export const sendList = (a) => ({ think: ['think', 'friend', 'past'], start: ['friend', 'direct'] })[a.today] || ['friend', 'past', 'direct'];
// tone: '' | 'short' | 'warm'
export function messageOf(a, to, kind, tone = '') {
  const n = clean(to) || '___';
  const hi = tone === 'short' ? `היי ${n}, שאלה קצרה.` : tone === 'warm' ? `היי ${n}, חשבתי עליך היום. מה שלומך?` : `היי ${n}, מה שלומך?`;
  const pain = sayOfPain(a.pain) || `אני רוצה לעזור ל${clean(a.who).replace(/^ל(?=כל |כולם)/, '')}, עם דבר אחד: ${clean(a.pain)}.`;
  const help = sayOfPain(a.pain) ? ' אני רוצה לעזור בדיוק להם.' : '';
  if (kind === 'think') return tone === 'short' ? `היי ${n}, נשארה לך שאלה פתוחה מהשיחה שלנו? אענה כאן, בלי לחץ.` : `${hi}\nחשבתי על השיחה שלנו. כשאומרים "אני אחשוב על זה", בדרך כלל נשארה שאלה אחת פתוחה.\nמה השאלה שלך? אענה כאן, בלי לחץ.`;
  if (tone === 'short') return `${hi}\n${pain}\n${kind === 'direct' ? 'זה מוכר לך?' : 'עולה לך מישהו כזה לראש?'}`;
  if (kind === 'past') return `${hi} איך הולך מאז שעבדנו ביחד?\nרציתי להתייעץ איתך. ${pain}${help}\nעולה לך מישהו כזה לראש? גם שם אחד עוזר לי.`;
  if (kind === 'direct') return `${hi}\n${pain} זה מוכר לך?\nאם כן, אשמח להקשיב 10 דקות ולהגיד מה הייתי עושה במקומך. ואם לא, הכול טוב.`;
  return `${hi}\n${pain}${help}\nעולה לך מישהו כזה לראש? גם שם אחד עוזר לי.`;
}
// "להתייעץ עם הכריש": tone = he offers another wording, otherwise an answer.
export const CONSULT = (a, said) => [
  { q: 'אפשר קצר יותר?', tone: 'short', bot: 'בטח. נשארה רק השאלה:' },
  { q: 'שיישמע יותר אישי', tone: 'warm', bot: 'פותחים בו, ורק אחר כך בעסק:' },
  { q: 'את מי לבחור?', bot: `מישהו שדיברת איתו בחודש האחרון.${said.where ? ` אפשר לחפש שם כאן: ${clean(said.where.t)}.` : ''} לא לחשוב הרבה. השם הראשון שעולה הוא הנכון.` },
  { q: 'ואם לא יענו לי?', bot: 'מחכים יומיים ושולחים שורה אחת: "היי, ראית את ההודעה שלי? גם לא זו תשובה טובה". ובינתיים שולחים לעוד אחד.' },
  { q: 'ענו לי. מה עכשיו?', bot: 'לא שולחים מחיר. שואלים: "מה הכי מפריע היום?", מקשיבים, ומציעים שיחה של 10 דקות.' },
];

// ---------- the stage ----------
// The first 3 lines are said alone, in his own words. The last 3 are the same business, after the answers.
export const SHOW = ['hi', 'who', 'why', 'open', 'what', 'close'];
export const TOGETHER_AT = 3;
export const REACT = {
  hi: { who: 2, t: 'נעים מאוד.' },
  who: { who: 0, t: 'אני רושם.', mood: 'doubt' },
  why: { who: 1, t: 'שמענו.' },
  open: { who: 2, t: 'עכשיו אני מבינה על מה משלמים.', time: 15 },
  what: { who: 0, t: 'ככה מציגים עסק.', time: 15 },
  close: { who: 2, t: 'את המשפט הזה אני אזכור.', mood: 'wow' },
};
// After each answer. A broad audience and a missing offer get an honest reaction.
export function reactTo(kind, v, a) {
  if (kind === 'who') return sharpen('who', v, a) ? 'עדיין רחב לי. נראה בסוף.' : 'עכשיו ברור לי מי זה.';
  if (kind === 'offer') return strongOffer(v || '') ? 'על זה כבר קשה לי להגיד לא.' : v ? 'זאת התחלה. עדיין קל לי להגיד לא.' : 'אהבתי את הכנות. אבל בלי הצעה קשה לי להיכנס.';
  return { moment: 'אז יש רגע שבו זה דחוף. הבנתי.', pain: 'על זה אני מוכנה לשלם.', where: 'סוף סוף מקום אחד, וברור.', think: 'על זה כבר הייתי צריך לענות.' }[kind];
}
// The minute (Amit 16.12): it runs while he speaks and while he is stuck alone (then only `alone` seconds are
// left). It waits while he types, and from the moment the partner is here nobody is rushed; the sharks add time.
export const CLOCK = { start: 60, alone: 20, low: 5, rescue: 15 };

// ---------- the objection of the field, and its answer: step 4 drafts (known.js) ----------
export const objectionOf = (a) =>
  isDemoField(a)
    ? { q: 'הוא כבר מתאמן בקבוצה 3 פעמים בשבוע. בשביל מה עוד?', reply: 'בקבוצה המאמן מסתכל על 20 ילדים. אצלי כל האימון עליו.' }
    : { q: 'יש עוד הרבה שעושים את זה. למה דווקא אצלך?', reply: `כי יש לי משהו שאין להם: ${joinHe(picks('why', a.why).slice(0, 2)) || 'ניסיון שאין לאחרים'}.` };

// The demo's photo (preview.js).
export const HERO = 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=700&q=70&auto=format&fit=crop';

// ---------- act 2: the base of the business (free chapters) ----------
export const CHECKS = [
  { id: 'biz', label: 'העסק', step: 2 },
  { id: 'price', label: 'המחיר', step: 3 },
  { id: 'client', label: 'הלקוח', step: 4 },
  { id: 'numbers', label: 'המספרים', step: 5 },
];

// The journey (Nov 2026: 15 steps, 6 chapters). Chapters 1-2 are free.
export const CHAPTERS = [
  { n: 1, name: 'אפיון', free: true, steps: [{ n: 1, name: 'מציאת רעיון', optional: true }, { n: 2, name: 'אני והעסק' }] },
  { n: 2, name: 'שביל הכסף', free: true, steps: [{ n: 3, name: 'סל מוצרים' }, { n: 4, name: 'צייד הלקוחות' }, { n: 5, name: 'העסק במספרים' }] },
  { n: 3, name: 'בניית מותג אישי', steps: [{ n: 6, name: 'שם ולוגו' }, { n: 7, name: 'דף המסרים' }, { n: 8, name: 'הצעה מנצחת' }, { n: 9, name: 'דף נחיתה' }] },
  { n: 4, name: 'מביאים לקוחות', steps: [{ n: 10, name: 'מכונת תוכן שיווקי' }, { n: 11, name: 'לקוחות משלמים' }] },
  { n: 5, name: 'מגדילים מכירות', steps: [{ n: 12, name: 'חדר התרגול' }, { n: 13, name: 'שירות לקוחות אוטומטי' }] },
  { n: 6, name: 'העסק שתמיד רצית', steps: [{ n: 14, name: 'ניהול לקוחות' }, { n: 15, name: 'ליווי עסקי אנושי' }] },
];
export const STEP_MINS = { 2: 4, 3: 7, 4: 6, 5: 8 }; // with the pitch in (today about 10-15 each)

// Step 2 "אני והעסק": the core answers came from the pitch; what's left is asked here.
export const STEP2 = { ask: { q: 'כמה שעות בשבוע יש לך לעבודה בעסק?', options: ['10', '20', '30'], unit: 'שעות' } };

// Step 3 "סל מוצרים": the product itself comes from "איך זה עובד" (known.js); the price is asked here.
export const CORE = { kind: 'המוצר המרכזי', note: 'אפשר ב-3 תשלומים' };
export const PRICE_ASK = { q: 'כמה זה עולה?', options: [1800, 2700, 3900], hint: 'מחיר שוק לתוכנית כזאת: 1,800-3,900 ₪' };
export const LADDER = [
  { id: 'intro', name: 'אימון היכרות ובדיקת יכולות', kind: 'כניסה', price: 150, unit: '', why: 'הדרך הקלה להגיד כן' },
  { id: 'group', name: 'קבוצת טכניקה שבועית', kind: 'מתמשך', price: 320, unit: ' לחודש', why: 'הכנסה שחוזרת כל חודש' },
  { id: 'camp', name: 'מחנה חופשה: 4 בקרים', kind: 'ביניים', price: 890, unit: '', why: 'מכניס הרבה ילדים בבת אחת' },
];

// Step 4 "צייד הלקוחות": who + pain from the pitch, the rest from the stage (known.js). This is the
// partner's draft for the demo when that question was not answered.
export const STEP4 = { moment: 'כשהבן לא נבחר להרכב בתחילת העונה, או חודש לפני מבחני מעבר שנתון.' };

// Step 5 "העסק במספרים": the stage, the goal and today's money are asked here.
export const STEP5 = {
  stage: { q: 'איפה העסק עומד היום?', options: ['עוד אין לקוחות משלמים', 'יש לקוחות, לא כל חודש', 'יש הכנסה כל חודש'] },
  goal: { q: 'כמה צריך להישאר לך בחודש?', options: [8000, 12000, 20000] },
  cash: { q: 'כמה כסף יש היום לעסק?', demo: 10000 },
  fixed: [
    { k: 'מגרש סינטטי', v: 1300 },
    { k: 'הנהלת חשבונות', v: 350 },
    { k: 'Canva', v: 55 },
    { k: 'FlowBiz', v: 87 },
  ],
};

// ---------- act 3: the plan, the bot and the deal ----------
// The monthly mix (persona.md, "העסק במספרים" with 50% lead→call and 35% call→close).
// The core line uses the price from step 3; the rest only if it is in the basket.
export const MIX = { core: { n: 4, what: 'משפחות ב"השחקן הבא"' }, intro: { n: 2, what: 'אימוני היכרות' }, group: { n: 5, what: 'ילדים בקבוצות' }, camp: { n: 4, what: 'ילדים במחנה' } };
export const WEEK = [
  { n: 15, what: 'פניות' },
  { n: 8, what: 'שיחות' },
  { n: 3, what: 'סגירות' },
];

// The month: what is left after step 5, in order, with how long each takes (minutes).
export const MONTH_TASKS = [
  { t: 'שם ולוגו', step: 6, m: 30 },
  { t: 'דף המסרים', step: 7, m: 30 },
  { t: 'הצעה מנצחת', step: 8, m: 40 },
  { t: 'לצלם 3 תמונות מהמגרש', any: 'לצלם 3 תמונות לדף', m: 40 },
  { t: 'דף נחיתה', step: 9, m: 40 },
  { t: 'חודש של תוכן', step: 10, m: 45 },
  { t: 'לצלם 2 סרטונים קצרים', m: 60 },
  { t: 'רשימה של 20 הורים שאתה מכיר', any: 'רשימה של 20 אנשים שאתה מכיר', step: 11, m: 30 },
  { t: 'הודעה אישית ל-20 הורים', any: 'הודעה אישית ל-20 אנשים', m: 60 },
  { t: 'פוסט ב-5 קבוצות הורים', any: 'פוסט ב-5 קבוצות', m: 60 },
  { t: 'לענות ולקבוע שיחות', m: 60 },
  { t: '6 שיחות היכרות', m: 180 },
  { t: 'פולואפ ל"אחשוב על זה"', m: 40 },
];
export const HOURS = { min: 2, max: 8, demo: 3 };

// The WhatsApp bot (step 13 "שירות לקוחות אוטומטי"), shown before the paywall (Amit 14.12).
// The user plays a parent; the bot answers from what he built. {price} = the core price from step 3.
export const BOT = {
  step: 13,
  parent: 'קרן אוחיון',
  first: { me: 'היי, הבן שלי בן 9 ומשחק במחלקת נוער. זה מתאים גם לו?', bot: 'בדיוק בשביל זה. יואב מאמן ילדים בני 9-13 שכבר משחקים במחלקה ורוצים לעלות להרכב. אפשר להתחיל באימון היכרות ובדיקת יכולות, 150 ₪. לקבוע?' },
  asks: [
    { q: 'כמה עולה התוכנית?', bot: '"השחקן הבא": 12 אימונים אישיים, {price}, אפשר ב-3 תשלומים. כולל ניתוח וידאו של משחק ליגה ודו״ח התקדמות כל 4 שבועות.' },
    { q: 'הוא כבר מתאמן 3 פעמים בשבוע, למה עוד?', bot: 'בקבוצה המאמן מסתכל על 20 ילדים. כאן כל האימון עליו, על מה שבודקים כשבוחרים הרכב. והאימון הראשון עלינו: לא מתאים? מחזירים את הכסף.' },
    { q: 'אפשר לבוא לאימון ניסיון?', bot: 'בטח. יש מקום ביום שלישי ב-17:00 או ביום חמישי ב-16:30, במגרש ברמת השרון. מה מתאים?', lead: true },
  ],
  knows: [
    { k: 'למי זה מתאים', from: 'הפיץ\'' },
    { k: 'המוצרים והמחירים', from: 'שלב 3' },
    { k: 'התשובה להתנגדות', from: 'שלב 4' },
    { k: 'ההצעה והאחריות', from: 'שלב 8' },
    { k: 'שעות ומקום', from: 'שלב 13' },
  ],
};

export const TODAY = new Date(2026, 11, 14); // Monday 14.12.2026
export const PRICE = { first: 1, month: 87, bot: 149 }; // bot = connecting it to the customers' WhatsApp, an add-on (Amit 15.12)
export const REMINDER = '10.1'; // day 27
export const FIRST_CHARGE = '14.1';
