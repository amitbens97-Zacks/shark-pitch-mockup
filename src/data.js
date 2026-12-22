// "הפיץ' לכריש": one story in three acts (order and content approved by Amit, 22.12).
// The problem it solves: "אני טוב במה שאני עושה, אבל אין לי מספיק לקוחות, ואני לא יודע למה".
//   1. Signup → 4 short questions → round 1, ALONE, in the visitor's own words. Nobody is in, and each shark says
//      out loud what customers think and never say (reasonsOf). The fourth shark gets up from their table, crosses to
//      the visitor's side and stays there for good. Together they fix the 3 reasons → round 2, TOGETHER →
//      one message to a real customer, today → what the system builds against each reason (NEEDS, 12 items).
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

// ---------- why customers do not buy: one reason per shark, from what was really said in round 1 ----------
// kind = what gets fixed. The clients shark never says "לא הבנתי אם זה בשבילי" to somebody who was already precise.
// In the system the model writes the three reasons and the options from the answers.
export function reasonsOf(raw) {
  const broad = !!sharpen('who', raw.who, raw);
  return [
    broad
      ? { who: 2, kind: 'who', say: `"${clean(raw.who)}"? לא הבנתי אם זה בשבילי.` }
      : { who: 2, kind: 'moment', say: 'הבנתי למי זה. לא הבנתי למה דווקא עכשיו.' },
    { who: 0, kind: 'pain', say: 'הבנתי מי אתה. לא הבנתי למה לשלם על זה.' },
    raw.today === 'think'
      ? { who: 1, kind: 'think', say: 'הייתי אומר לך "אני אחשוב על זה", ונעלם.' }
      : raw.today === 'start'
        ? { who: 1, kind: 'where', say: 'אין עוד לקוחות. אז מאיפה יגיע הראשון?' }
        : { who: 1, kind: 'where', say: 'בלי הדלת הזאת לא הייתי יודע שאתה קיים.' },
  ];
}
// The fix of each reason: the question, and one line from the partner.
export const FIX = {
  who: { q: 'למי זה, בדיוק?', tip: 'כשזה מדויק, הלקוח הנכון מזהה את עצמו.' },
  moment: { q: 'מתי הם מחפשים אותך?', tip: 'ברגע הזה הם מחליטים. נדבר עליו.' },
  pain: { q: 'איזו בעיה נגמרת?', tip: 'אנשים משלמים כדי שבעיה תיגמר.' },
  where: { q: 'איפה הלקוח הבא שלך?', tip: 'מקום אחד, שבו הם כבר נמצאים.' },
  think: { q: 'ומה עונים ל"אני אחשוב על זה"?', tip: 'לא לוותר ולא ללחוץ. לשאול.' },
};
const THINK = ['מה חשוב לך לדעת לפני שמחליטים?', 'מה היה צריך לקרות כדי שזה יהיה כן?', 'בוא נקבע עכשיו מתי מדברים שוב. יום שלישי מתאים?'];
export function fixOptions(kind, raw) {
  if (kind === 'who') return sharpen('who', raw.who, raw).options.map((o) => o.t);
  if (kind === 'pain') return ideasFor('pain', raw).map((o) => o.t);
  return kind === 'moment' ? momentList(raw) : kind === 'where' ? whereList(raw) : THINK;
}
// Where an answer of the fix is kept: in the pitch itself, or for step 4 (known.js).
export const inPitch = (kind) => kind === 'who' || kind === 'pain';
export const DEMO_SAID = { where: { t: 'קבוצות הווצאפ של ההורים במחלקה' } };

// ---------- what the system builds against each reason (12 products, step = BUILT in preview.js) ----------
export const NEEDS = [
  { who: 2, t: '"זה לא בשבילי"', items: [{ step: 4, t: 'נישה מדויקת' }, { step: 7, t: 'מסרים שמוכרים' }, { step: 6, t: 'שם ולוגו' }, { step: 9, t: 'דף נחיתה' }] },
  { who: 0, t: '"למה לשלם על זה?"', items: [{ step: 3, t: 'סל מוצרים עם מחירים' }, { step: 8, t: 'הצעה מנצחת' }, { step: 5, t: 'תוכנית עסקית' }, { step: 12, t: 'אימון לשיחות מכירה' }] },
  { who: 1, t: '"לא הכרתי אותך"', items: [{ step: 10, t: 'תוכן לכל החודש' }, { step: 11, t: 'תוכנית לכל שבוע' }, { step: 13, t: 'בוט לווצאפ' }, { step: 14, t: 'ניהול לקוחות' }] },
];

// ---------- one message to a real customer, today ----------
// to = the first name typed on the screen. The pitch's own words, ready to send.
export function messageOf(a, to) {
  const hi = `היי ${clean(to) || '___'}, מה שלומך? זה ${clean(a.name)}.`;
  const pain = sayOfPain(a.pain) || `${clean(a.pain)}. זה משהו שחוזר אצל הרבה אנשים.`;
  if (a.today === 'think') return `${hi}\nחשבתי על השיחה שלנו.\nמה חשוב לך לדעת לפני שמחליטים? אפשר לסגור את זה ב-10 דקות, היום או מחר.`;
  if (isDemoField(a)) return `${hi}\n${pain} אני עובד בדיוק עם הילדים האלה.\nזה מוכר לך מהבית, או מהורה אחר? אשמח לדבר 10 דקות.`;
  return `${hi}\n${pain} בזה בדיוק העסק שלי עוזר.\nזה מוכר לך, או למישהו קרוב? אשמח לדבר 10 דקות.`;
}
export const MESSAGE_TO = {
  few: 'לאדם אחד שכבר מכיר אותך.',
  think: 'למי שאמר לך "אני אחשוב על זה".',
  start: 'לאדם אחד שכבר מכיר אותך.',
};

// ---------- the stage ----------
// Round 1, alone: 3 lines, and nobody adds time. Round 2, together: 4 lines and one question ({ ask }).
export const SHOW = { 1: ['hi', 'who', 'why'], 2: ['open', 'what', 'why', { ask: 1 }, 'close'] };
export const reactOf = (round, id, raw) =>
  round === 1
    ? { hi: { who: 2, t: 'נעים מאוד.', gain: [2, 2, 4] }, who: { who: 0, t: sharpen('who', raw.who, raw) ? 'רגע. למי בדיוק?' : 'אוקיי. ברור למי.', gain: [2, 2, 2], mood: 'doubt' }, why: { who: 1, t: 'שמענו.', gain: [3, 2, 2] } }[id]
    : {
        open: { who: 0, t: 'עכשיו אני מבין על מה משלמים.', gain: [28, 10, 10], time: 10 },
        what: { who: 2, t: 'את האדם הזה אני מכירה.', gain: [6, 6, 24], time: 10 },
        why: { who: 0, t: 'ועכשיו גם ברור למה דווקא אצלך.', gain: [10, 6, 6] },
        close: { who: 2, t: 'וואו. את המשפט הזה אני לוקחת הביתה.', gain: [12, 6, 14], mood: 'wow' },
      }[id];
// The minute (Amit 16.12): in round 2 the sharks keep adding time. Nobody is cut off: when it gets low they add
// more (rescue), once per moment, and after that the clock waits. In round 1 it only waits.
export const CLOCK = { start: 60, strong: 15, low: 5, rescue: 15 };
export const METER = { start: 25, out: -8, in: 70, answer: 16 };
// The question of round 2 comes from the third shark, about the next customer. The answer is the one just prepared.
export const askOf = (a) => (a.today === 'think' ? 'אני הלקוח, ואני אומר: "אני אחשוב על זה". מה עונים לי?' : 'ומאיפה יגיע הלקוח הבא שלך?');
// Who is in at the end: the one whose reason was fixed. The third always waits for a real customer.
export const YES = { 0: 'עכשיו ברור לי למה לשלם. אני בפנים.', 2: 'עכשיו זה בשבילי. אני בפנים.' };
export const NOT_YET = 'עדיין לא הבנתי אם זה בשבילי.';
export const conditionOf = (a) => ({ few: 'תביא לקוח אחד חדש, ואני בפנים.', think: 'תסגור לקוח אחד, ואני בפנים.', start: 'תביא לקוח ראשון, ואני בפנים.' })[a.today] || 'תביא לקוח אחד, ואני בפנים.';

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
