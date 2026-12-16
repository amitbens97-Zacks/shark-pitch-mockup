// "הפיץ' לכריש": one story with one character, in three acts (order changed by Amit, 16.12).
//   1. Signup first, then the pitch: 5 core questions → the partner writes 6 spoken lines → the stage with three
//      hard sharks and one partner → 3 decisions → the three sharks say what it takes to become a successful
//      business: the 12 things the system builds (NEEDS), each one an empty box.
//   2. The partner's offer: all 12, shown one by one, for 1 ₪, and the payment opens on that same screen.
//   3. Building: the steps, already filled from the pitch and from the answers to the sharks (known.js), then the
//      business plan and the plan for the month.
//      "לא עכשיו" on the offer → the two free chapters stay open, and the offer waits on the home page and comes
//      back at the end of step 5 (plan → month → bot → deal).
// Demo = the shared football coach (persona.md), addressed as "אתה".

import { sayOfPain, whereOf } from './ideas.js';

export const PARTNER = { name: 'הכריש', role: 'השותף העסקי' };
export const DEMO = 'football';

// ---------- act 1: the pitch to the sharks, with one shark on your side ----------
// The name comes from the signup. Then the core questions of step 2 "אני והעסק" (app ids: digital_service_field,
// target_digital_audience, customer_pain_point, unique_selling_point, delivery_model).
// The field has NO suggestions (Amit 15.12). "למי" and "הבעיה" get the partner's smart suggestions, and
// an answer that is too general gets sharpened in the same direction (ideas.js).
// tip = the partner's whisper. options: t = the answer, say = how it sounds on stage.
export const PITCH_Q = [
  { id: 'name', label: 'השם', q: 'איך קוראים לך?', tip: 'אני הכריש השותף שלך. מכאן אנחנו ביחד.', place: 'השם הפרטי' },
  { id: 'field', label: 'התחום', q: 'מה התחום שלך?', tip: 'במילים שלך, כמו שמספרים לחבר. הניסוח עליי.' },
  { id: 'who', label: 'למי', q: 'למי מוכרים?', tip: 'כמה שיותר מדויק. "לכולם" זה אף אחד.', smart: true },
  { id: 'pain', label: 'הבעיה', q: 'איזו בעיה זה פותר להם?', tip: 'רגע אחד שרואים בעיניים שווה יותר מהסבר ארוך.', smart: true },
  {
    id: 'why', label: 'מה מייחד', q: 'למה דווקא אתם?', tip: 'כאן מספרים עובדים הכי טוב. אפשר לבחור כמה.', multi: true,
    options: [
      { t: '8 שנים שחקן בליגה הלאומית', say: '8 שנים שיחקתי בליגה הלאומית', pro: true },
      { t: '6 שנים מאמן במחלקת נוער', say: '6 שנים אימנתי במחלקת נוער', pro: true },
      { t: 'מאמן מוסמך מווינגייט', say: 'יש לי תעודת מאמן מווינגייט' },
    ],
    starters: ['עברתי את זה בעצמי', 'יש לי שיטה שבניתי לבד', '10 שנות ניסיון ב'],
  },
  {
    id: 'how', label: 'איך זה עובד', q: 'איך זה עובד?', tip: 'משפט אחד מספיק. אפשר לבחור כמה.', multi: true,
    options: [{ t: 'אימונים אישיים' }, { t: 'קבוצות קטנות של עד 6 ילדים' }, { t: 'מחנות בחופשות' }, { t: 'אונליין' }],
    general: [{ t: 'פגישות אישיות' }, { t: 'קבוצה קטנה' }, { t: 'תהליך של 10 מפגשים' }, { t: 'אונליין' }],
  },
];
export const DEMO_PITCH = {
  name: 'יואב',
  field: 'אימוני כדורגל',
  who: 'ילדים בני 9-13 שכבר משחקים במחלקת נוער',
  pain: 'מתאמן 3 פעמים בשבוע ועדיין יושב על הספסל',
  why: '8 שנים שחקן בליגה הלאומית, 6 שנים מאמן במחלקת נוער',
  how: 'אימונים אישיים, קבוצות קטנות של עד 6 ילדים',
};
export const isDemoField = (a) => /כדורגל/.test(a.field || '');

// The script: the partner turns the answers into 6 spoken lines. A short hello first (Amit 15.12), then
// the problem. First person without gender. In the system the model writes it.
export const BEATS = [
  { id: 'hi', label: 'קודם כול, שלום', note: 'קצר. שם ומה עושים, וממשיכים.', whisper: 'לחייך, להגיד שלום. אני לידך.', needs: ['name', 'field'] },
  { id: 'open', label: 'הבעיה', note: 'כאן הם מפסיקים להסתכל בטלפון.', whisper: 'עכשיו הבעיה. לאט, שיראו אותה.', needs: ['pain'] },
  { id: 'what', label: 'למי זה', note: 'מי שזה בשבילו מזהה את עצמו.', whisper: 'עכשיו למי. מדויק זה חזק.', needs: ['who'] },
  { id: 'why', label: 'למה דווקא אני', note: 'שנים ומספרים, לא סיסמאות.', whisper: 'פה להאט. זה החלק שאי אפשר להעתיק.', needs: ['why'] },
  { id: 'how', label: 'איך זה עובד', note: 'קצר. הפרטים מגיעים בשאלות.', whisper: 'קצר ופשוט. אם חסר להם, הם ישאלו.', needs: ['how'] },
  { id: 'close', label: 'מה קונים באמת', note: 'זה המשפט שהם יזכרו.', whisper: 'המשפט האחרון. להסתכל להם בעיניים.', needs: ['name', 'field', 'who', 'pain', 'why', 'how'] },
];
const clean = (v) => String(v || '').trim().replace(/[.\s]+$/, '');
const parts = (v) => clean(v).split(/,\s+|,(?!\d)/).filter(Boolean);
// The chosen suggestions one by one, and whatever was typed stays as it was typed (its own commas included).
export const picks = (id, v) => {
  const q = PITCH_Q.find((x) => x.id === id);
  const known = [...(q.options || []), ...(q.general || [])].map((o) => o.t);
  const all = parts(v);
  const own = all.filter((x) => !known.includes(x)).join(', ');
  return [...all.filter((x) => known.includes(x)), own].filter(Boolean);
};
export const joinHe = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${/^[א-ת]/.test(l.at(-1)) ? 'ו' : 'ו-'}${l.at(-1)}`);
const optOf = (id, t) => PITCH_Q.find((q) => q.id === id).options.find((o) => o.t === t);
export function scriptOf(a) {
  const why = picks('why', a.why);
  const pro = why.some((w) => optOf('why', w)?.pro);
  return {
    hi: a.name ? `היי, אני ${clean(a.name)}${a.field ? `, ויש לי עסק של ${clean(a.field)}` : ''}.` : '',
    open: a.pain ? sayOfPain(a.pain) || `הבעיה שחוזרת אצל הלקוחות שלי: ${clean(a.pain)}.` : '',
    what: a.who ? `העסק שלי נבנה בדיוק בשביל זה: ${clean(a.who).replace(/^ל(?=כל |כולם)/, '')}.` : '',
    why: a.why ? `למה דווקא אני? ${joinHe(why.map((w) => optOf('why', w)?.say || w))}.${pro && isDemoField(a) ? ' ברור לי מה מאמן בודק כשהוא בוחר הרכב.' : ''}` : '',
    how: a.how ? `איך זה עובד: ${joinHe(picks('how', a.how))}.` : '',
    close: isDemoField(a) ? 'ההורים לא קונים אימונים. הם קונים את השבת שבה הבן עולה בהרכב.' : 'הלקוחות שלי לא קונים שירות. הם קונים את היום שבו הבעיה הזאת מאחוריהם.',
  };
}

// While the partner shark writes (show the work).
export const WRITING = ['פותח בשלום קצר', 'שם את הבעיה לפני הכול', 'הופך תשובות למשפטים שאומרים', 'מוסיף סיום שזוכרים'];

// The panel: our own characters, no names anywhere (Amit 16.12). asks = what they still want to know in that step.
export const PANEL = [
  { id: 'numbers', asks: 'כמה נשאר בסוף החודש?', step: 5, yes: 'חיפשתי איפה זה נופל. לא מצאתי. אני בפנים.', no: 'קרוב. עוד תשובה אחת עם מספר, ואני בפנים.' },
  { id: 'growth', asks: 'כמה זה עולה?', step: 3, yes: 'אני רואה כמה גדול זה יכול להיות. אני בפנים.', no: 'יש פה משהו. תשובה אחת יותר חדה, ואני בפנים.' },
  { id: 'clients', asks: 'איפה מוצאים את הלקוחות?', step: 4, yes: 'אני כבר יודעת למי לספר על זה. אני בפנים.', no: 'אני רוצה להכיר את הלקוח יותר טוב. ואז אני בפנים.' },
];

// What it takes to become a successful business, said by the sharks one after the other (Amit 16.12).
// Every item is a product of the system (step = BUILT in preview.js).
export const NEEDS = [
  { who: 2, t: 'קודם הלקוחות. לדעת בדיוק מי הם, ומה אומרים להם.', items: [{ step: 4, t: 'נישה מדויקת' }, { step: 7, t: 'מסרים שמוכרים' }, { step: 11, t: 'תוכנית לכל שבוע' }, { step: 12, t: 'אימון לשיחות מכירה' }] },
  { who: 0, t: 'ואני רוצה סדר. מה מוכרים, בכמה, וכמה נשאר.', items: [{ step: 3, t: 'סל מוצרים עם מחירים' }, { step: 8, t: 'הצעה מנצחת' }, { step: 5, t: 'תוכנית עסקית' }, { step: 14, t: 'ניהול לקוחות' }] },
  { who: 1, t: 'וכדי לגדול, שימצאו אותך גם כשאין לך זמן.', items: [{ step: 6, t: 'שם ולוגו' }, { step: 9, t: 'דף נחיתה' }, { step: 10, t: 'תוכן לכל החודש' }, { step: 13, t: 'בוט לווצאפ' }] },
];

// ---------- the stage: 6 lines, 3 hard questions, 3 decisions ----------
// The order on stage. { ask: i } = PANEL[i] stops the pitch with a question.
export const SHOW = ['hi', 'open', 'what', { ask: 1 }, 'why', 'how', { ask: 0 }, { ask: 2 }, 'close'];
// After each line: who reacts, what they say, and how much interest every shark gains.
export const REACT = {
  hi: { who: 2, t: 'נעים מאוד. אז מה הסיפור?', gain: [2, 2, 5] },
  open: { who: 0, t: 'הבעיה ברורה. נראה אם יש פתרון.', gain: [7, 5, 6], mood: 'doubt', time: 10 },
  what: { who: 1, t: 'מדויק. סוף סוף לא "לכולם".', gain: [4, 7, 6] },
  why: { who: 2, t: 'רגע, עכשיו זה מעניין.', gain: [6, 6, 7], time: 10 },
  how: { who: 1, t: 'פשוט. אני בעד פשוט.', gain: [6, 6, 4] },
  close: { who: 2, t: 'וואו. את המשפט הזה אני לוקחת הביתה.', gain: [7, 7, 8], mood: 'wow' },
};
// The minute (Amit 16.12): the clock runs from the first word, and the sharks keep adding time: for a line that
// caught them (time above), for a strong answer, and for a comeback. Nobody is cut off: when it gets low they add more
// (rescue), once per moment, and after that the clock waits.
export const CLOCK = { start: 60, strong: 15, saved: 10, low: 5, rescue: 15 };
export const METER = { start: 25, in: 70, strong: 30, ok: 8, weak: -10, saved: { ok: 18, weak: 34 } };
// Each question: 3 ready answers. The strong one convinces. On the others the shark pushes back, and
// the partner steps in with the same direction, sharper (boost). So nobody is ever left alone or fails.
const A = (strong, ok, weak) => [{ k: 'weak', t: weak[0], re: weak[1] }, { k: 'strong', t: strong[0], re: strong[1] }, { k: 'ok', t: ok[0], re: ok[1] }];
const DEMO_ASKS = [
  {
    1: { q: 'הוא כבר מתאמן בקבוצה 3 פעמים בשבוע. אז בשביל מה צריך אותך?', hint: 'בקבוצה יש 20 ילדים ומאמן אחד.', boost: 'אותו כיוון, עם מספר:',
      opts: A(['בקבוצה המאמן מסתכל על 20 ילדים. אצלי כל האימון עליו.', 'טוב. זה מחזיק.'], ['האימונים שלי אישיים, אז יש יותר תשומת לב.', 'את זה כולם אומרים.'], ['עוד אימון אף פעם לא מזיק.', 'בשביל זה לא פותחים ארנק.']) },
    0: { q: 'איך ההורה יודע שזה עובד, ולא סתם משלם?', hint: 'לתת לו משהו שאפשר לבדוק.', boost: 'אותה כוונה, רק שאפשר לבדוק אותה:',
      opts: A(['כל 4 שבועות ההורים מקבלים דו״ח: מה השתפר, ומה עובדים עליו עכשיו.', 'סוף סוף מישהו שמודד.'], ['רואים את זה על המגרש.', 'מי רואה? מתי?'], ['זה תהליך, צריך לתת לזה זמן.', 'תהליך זה לא תוצאה.']) },
    2: { q: 'איזה הורה מתקשר אליך הערב? ולמה דווקא הערב?', hint: 'לחשוב על הורה אחד, בדרך הביתה מהמשחק.', boost: 'אותו הורה, ברגע אחד מדויק:',
      opts: A(['הורה שהבן שלו חזר היום מהמשחק ולא עלה לדקה. הערב זה כואב.', 'אני רואה אותו מול העיניים.'], ['הורים שרוצים שהילד ישתפר.', 'אלה כל ההורים בארץ.'], ['כל מי שהילד שלו אוהב כדורגל.', 'כולם זה אף אחד.']) },
  },
  {
    1: { q: 'הורה אומר לך "אני אחשוב על זה". מה עונים לו?', hint: 'לא לוותר ולא ללחוץ. לשאול.', boost: 'אותה נימה, רק שהשיחה ממשיכה:',
      opts: A(['מה חשוב לך לדעת לפני שמחליטים? אימון ההיכרות עונה בדיוק על זה.', 'יפה. השיחה עוד בחיים.'], ['בסדר גמור, אני כאן אם צריך.', 'הוא לא יחזור.'], ['יש הנחה אם סוגרים עכשיו.', 'מכרת בזול לפני שהוא ביקש.']) },
    0: { q: 'ביום יש 24 שעות. איך העסק הזה גדל?', hint: 'אותה שעה, יותר ילדים.', boost: 'אותו כיוון, עם דרך:',
      opts: A(['קבוצות קטנות של עד 6 ילדים ומחנות בחופשות. אותה שעה, יותר ילדים.', 'זה כבר מודל.'], ['עם הזמן המחיר יעלה.', 'לכמה? ומי ישלם?'], ['אפשר לעבוד יותר שעות.', 'אז זה לא עסק, זו עבודה.']) },
    2: { q: 'איפה מוצאים 20 הורים כאלה כבר מחר?', hint: 'ליד מי הם עומדים בשבת?', boost: 'אותו כיוון, עם כתובת:',
      opts: A(['בקבוצות הווצאפ של ההורים במחלקה, ובשבת ליד המגרש.', 'ברור לאן הולכים מחר בבוקר.'], ['ברשתות החברתיות.', 'איפה בדיוק? יש שם מיליונים.'], ['הם כבר ימצאו אותי.', 'איך? הם עוד לא שמעו עליך.']) },
  },
];
const otherAsks = (a) => {
  const why = joinHe(picks('why', a.why).slice(0, 2)) || 'ניסיון שאין לאחרים';
  const who = clean(a.who) || 'מי שצריך את זה עכשיו';
  return [
    {
      1: { q: 'יש עוד הרבה שעושים את זה. למה דווקא אצלך?', hint: 'לחזור למה שיש רק לך. בלי להתנצל.', boost: 'אותו כיוון, עם מה שיש רק לך:',
        opts: A([`כי יש לי משהו שאין להם: ${why}.`, 'טוב. זה מחזיק.'], ['כי אכפת לי מהלקוחות שלי.', 'לכולם אכפת.'], ['כי המחיר שלי נמוך יותר.', 'מחר יהיה מישהו זול יותר.']) },
      0: { q: 'איך הלקוח יודע שזה עובד, ולא סתם משלם?', hint: 'לתת לו משהו שאפשר לבדוק.', boost: 'אותה כוונה, רק שאפשר לבדוק אותה:',
        opts: A(['בפגישה הראשונה קובעים יעד אחד. כל חודש בודקים אותו ביחד.', 'סוף סוף מישהו שמודד.'], ['הלקוחות מרגישים את זה.', 'הרגשה זה לא מספר.'], ['זה תהליך, צריך לתת לזה זמן.', 'תהליך זה לא תוצאה.']) },
      2: { q: 'מי מתקשר אליך הערב? ולמה דווקא הערב?', hint: 'לחשוב על אדם אחד, ולא על קהל.', boost: 'אותם אנשים, ברגע אחד מדויק:',
        opts: A([`${who}. הערב זה קרה להם שוב, ונמאס להם.`, 'אני רואה אותם מול העיניים.'], ['אנשים שצריכים עזרה.', 'כולם צריכים עזרה במשהו.'], ['כל מי שרוצה.', 'כולם זה אף אחד.']) },
    },
    {
      1: { q: 'לקוח אומר לך "אני אחשוב על זה". מה עונים לו?', hint: 'לא לוותר ולא ללחוץ. לשאול.', boost: 'אותה נימה, רק שהשיחה ממשיכה:',
        opts: A(['מה חשוב לך לדעת לפני שמחליטים? אפשר לענות על זה עכשיו.', 'יפה. השיחה עוד בחיים.'], ['בסדר גמור, אני כאן אם צריך.', 'הוא לא יחזור.'], ['יש הנחה אם סוגרים עכשיו.', 'מכרת בזול לפני שהוא ביקש.']) },
      0: { q: 'ביום יש 24 שעות. איך העסק הזה גדל?', hint: 'אותה שעה, יותר לקוחות.', boost: 'אותו כיוון, עם דרך:',
        opts: A(['חלק מהעבודה אישית, וחלק בקבוצה קטנה. אותה שעה, יותר לקוחות.', 'זה כבר מודל.'], ['עם הזמן המחיר יעלה.', 'לכמה? ומי ישלם?'], ['אפשר לעבוד יותר שעות.', 'אז זה לא עסק, זו עבודה.']) },
      2: { q: 'איפה מוצאים 20 לקוחות כאלה כבר מחר?', hint: 'איפה הם כבר שואלים על זה?', boost: 'אותו כיוון, עם כתובת:',
        opts: A([whereOf(a), 'ברור לאן הולכים מחר בבוקר.'], ['ברשתות החברתיות.', 'איפה בדיוק? יש שם מיליונים.'], ['הם כבר ימצאו אותי.', 'איך? הם עוד לא שמעו עליך.']) },
    },
  ];
};
// round 0 = the first time; "עוד סיבוב" asks new questions.
export const asksOf = (a, round = 0) => (isDemoField(a) ? DEMO_ASKS : otherAsks(a))[round % 2];

// Where each answer on the stage lands in the free chapters (known.js): [round][shark].
// Only a convincing answer, or one in the visitor's own words, is kept.
export const FILLS = [{ 0: 'proof', 1: 'objection', 2: 'moment' }, { 0: 'scale', 1: 'think', 2: 'where' }];
export const DEMO_SAID = Object.fromEntries([0, 1, 2].map((i) => [FILLS[0][i], { t: DEMO_ASKS[0][i].opts.find((o) => o.k === 'strong').t }]));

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
