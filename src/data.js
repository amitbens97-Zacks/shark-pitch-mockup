// "הפיץ' לכריש": one story in three acts (order and content approved by Amit, 22.12).
// The problem it solves: "אני טוב במה שאני עושה, אבל אין לי מספיק לקוחות, ואני לא יודע למה".
//   1. Signup → 5 short questions → the stage, ALONE, in the visitor's own words. The sharks ask, and every question
//      gets two tries. After the second miss the partner gets up from their table and swims over to his side.
//      They leave the room and get ready together (prep.js): why a precise audience matters, a direction HE chooses
//      and develops, and the offer. Then they go in again, together → usually one is in, and the others have a
//      condition: something the system builds with him.
//      The partner never does it for him: he explains, offers, and answers. The visitor chooses and writes.
//      Then: what we build for each condition (NEEDS) → one message to a real person, today.
//   2. The partner's offer: all 12, shown one by one, for 1 ₪, and the payment opens on that same screen.
//   3. Building: the steps, already filled from the pitch (known.js), the business plan and the plan for the month.
//      "לא עכשיו" on the offer → the two free chapters stay open, and the offer waits on the home page and comes
//      back at the end of step 5 (plan → month → bot → deal).
// Demo = the shared football coach (persona.md), addressed as "אתה".

import { sayOfPain, whoAndPain, oneOf, sharpen, unclear, dunno, whereList } from './ideas.js';
import { NO_MEET } from './aims.js';

export const PARTNER = { name: 'הכריש', role: 'השותף העסקי' };
export const DEMO = 'football';

// ---------- act 1: the pitch to the sharks ----------
// The name comes from the signup. These 5 are asked before round 1, with no help on purpose: the sharks react to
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
  { id: 'offer', q: 'מה מציעים להם?', place: 'למשל: 10 פגישות' },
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
export const DEMO_RAW = { name: 'יואב', today: 'few', field: 'אימוני כדורגל', who: 'ילדים', offer: 'אימונים אישיים', why: '8 שנים שחקן בליגה הלאומית, 6 שנים מאמן במחלקת נוער' };
export const DEMO_PITCH = { ...DEMO_RAW, who: 'ילדים בני 9-13 שכבר משחקים במחלקת נוער', pain: 'מתאמנים 3 פעמים בשבוע, ובשבת יושבים על הספסל', offer: '12 אימונים אישיים ב-2,700 ₪' };
export const DEMO_HOW = 'אימונים אישיים, קבוצות קטנות של עד 6 ילדים';
export const isDemoField = (a) => /כדורגל/.test(a.field || '');

// The pitch: 6 lines. First person without gender. In the system the model writes them.
// whisper = what the partner says beside the line in round 2.
export const BEATS = [
  { id: 'hi' },
  { id: 'open', whisper: 'פותחים בבעיה. לאט, שיראו אותה.' },
  { id: 'what', whisper: 'עכשיו למי. מדויק זה חזק.' },
  { id: 'offer', whisper: 'את המחיר אומרים, ושותקים.' },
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
  offer: a.offer ? `מה מקבלים? ${clean(a.offer)}.` : '',
  why: a.why ? `למה דווקא אצלי? ${whySay(a)}.` : '',
});
// Round 2: after the fix.
export function scriptOf(a) {
  const pro = picks('why', a.why).some((w) => optOf(w)?.pro);
  return {
    hi: hiOf(a),
    open: a.pain ? sayOfPain(a.pain, a.who) || `הבעיה שחוזרת אצל הלקוחות שלי: ${clean(a.pain)}.` : '',
    what: `זה בשביל ${forWho(a.who)}.`,
    offer: a.offer ? `מה מקבלים? ${clean(a.offer)}.` : '',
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

// ---------- the offer: what you get, how many meetings (a service), for how much, and what if it does not work ----------
export const OFFER_Q = [
  { id: 'what', q: 'מה מקבלים?', place: 'למשל: פגישות אישיות' },
  { id: 'count', q: 'כמה מפגשים?', place: 'למשל: 10' }, // only for a service that is given in meetings (byMeeting)
  { id: 'price', q: 'בכמה?', place: 'למשל: 2,400' },
  { id: 'safe', q: 'ומה אם זה לא עובד?', place: 'למשל: מחזירים את הכסף' },
];
const SAFE = /אחריות|מחזיר|החזר|לא משלמ|בלי תשלום|בלי לשלם|לא עובד|לא מתאים|עד ש|רק אחרי/;
const MONEY = /(?:ב-?\s?)?(\d[\d,]{2,6})\s*(?:₪|ש"ח|שח|שקלים|שקל)?/;
// How many meetings: "12 אימונים", "עשר פגישות", "מפגש אחד", "פעמיים בשבוע". Without it a service is too general (Amit 22.12).
const MEET = '(?:אימונ|אימון|פגיש|מפגש|שיעור|טיפול|שיחות|שיחה|סדנא|סדנה)[א-ת]*';
const NUM = '(?:\\d{1,3}|שני|שתי|שלוש|שלושה|ארבע|ארבעה|חמש|חמישה|שש|שישה|שבע|שבעה|שמונה|תשע|תשעה|עשר|עשרה)';
const COUNT = new RegExp(`(?:^|\\s)(${NUM}) (?=${MEET})|${MEET} (?:אחד|אחת)(?=\\s|[,.]|$)|(?:פעם|פעמיים|פעמים) בשבוע`);
// Things, and work that is not given in meetings: there the number of meetings says nothing.
export const byMeeting = (a) => !NO_MEET.test(a?.field || '');
// The first thing that is missing, or null: a really good offer.
export function offerGap(t, a) {
  t = clean(t);
  if (/^\S+$/.test(t)) return 'what';
  if (byMeeting(a) && !COUNT.test(t)) return 'count';
  if (!MONEY.test(t)) return 'price';
  return SAFE.test(t) ? null : 'safe';
}
export const strongOffer = (a) => !offerGap(a.offer, a);
// The answer from the questions, split into the fields of the prep, and back into one sentence.
export function partsOf(t) {
  const all = clean(t).split(/\.\s+/);
  const k = Math.max(0, all.findIndex((x) => MONEY.test(x) && !SAFE.test(x))); // the price can come in a later sentence
  let [first, ...rest] = [all.slice(0, k + 1).join(', '), ...all.slice(k + 1)];
  if (MONEY.test(first) && SAFE.test(first)) {
    const end = first.match(MONEY).index + first.match(MONEY)[0].length; // "… ב-4500, לא עובד? לא משלמים"
    [first, rest] = [first.slice(0, end), [first.slice(end).replace(/^[,.\s]+/, ''), ...rest].filter(Boolean)];
  }
  const safe = rest.join('. ') || (SAFE.test(first) && !MONEY.test(first) ? first : '');
  const what = clean(first === safe ? '' : first.replace(MONEY, '')).replace(/[,\s]+$/, '');
  const n = what.match(COUNT);
  // "12 אימונים אישיים" → 12 + "אימונים אישיים". "ליווי, 12 מפגשים" → "ליווי" + 12. Anything else stays as he wrote it.
  const own = n?.[1] && (n.index === 0 ? what.slice(n[0].length) : what.replace(new RegExp(`,? ${n[1]} מפגשים$`), ''));
  return { what: clean(own || what), count: n?.[1] || '', price: (first.match(MONEY)?.[1] || '').replace(/,+$/, ''), safe };
}
const withCount = (what, count) => {
  [what, count] = [clean(what), clean(count)];
  if (!what || !count) return what;
  const has = what.match(COUNT);
  if (has) return has[1] ? what.replace(has[1], count) : what;
  return new RegExp(`^(?:אימונים|פגישות|מפגשים|שיעורים|טיפולים|שיחות|סדנאות)(?=\\s|$)`).test(what) && count !== '1' ? `${count} ${what}` : `${what}, ${count === '1' ? 'מפגש אחד' : `${count} מפגשים`}`;
};
export const offerOf = ({ what, count, price, safe }) => [`${withCount(what, count)}${clean(price) ? ` ב-${clean(price).replace(/\s*(₪|ש"ח|שח|שקלים|שקל)$/, '')} ₪` : ''}`, clean(safe)].filter(Boolean).join('. ');
const train = (a) => /כושר|פילאטיס|יוגה|אימונ|מתאמנ/.test(a.field || '');
export const offerIdeas = (a) => {
  const [many, one] = train(a) ? ['אימונים אישיים', 'האימון הראשון'] : ['פגישות אישיות', 'הפגישה הראשונה'];
  const him = train(a);
  return {
    what: [many, 'ליווי אישי'],
    count: [['8', '8, חודשיים'], ['12', '12, שלושה חודשים']], // once a week
    price: [],
    safe: byMeeting(a) ? [`${one} לא ${him ? 'מתאים' : 'מתאימה'}? מחזירים את כל הכסף`, `משלמים רק אחרי ${one}`] : ['לא אהבת? מחזירים את כל הכסף', 'משלמים רק אחרי שמקבלים'],
  };
};
export const countQ = (a) => (train(a) ? 'כמה אימונים?' : 'כמה מפגשים?');
// What it comes to for one meeting: easy to say, and easy to compare.
export const eachOf = (a, { count, price }) => {
  const [n, sum] = [Number(count), Number(String(price).replace(/\D/g, ''))];
  return n > 1 && sum > n ? `יוצא ${Math.round(sum / n).toLocaleString('en-US')} ₪ ל${train(a) ? 'אימון' : 'מפגש'}. ` : '';
};
export const PRICE_NOTE = (a) => (isDemoField(a) ? 'מחיר שוק לתוכנית כזאת: 1,800-3,900 ₪. את המחיר קובע אתה.' : 'מספר שנוח לך להגיד בקול. בשלב 3 נבדוק אותו מול השוק.');

// ---------- the questions of the sharks (Amit 22.12): alone, two tries for each ----------
// who (index 0) if the audience is broad → offer (2) if something is missing in it → the next customer (1), always.
// A good answer moves on to the next one. Two misses = the partner gets up. In the system the model judges.
const NEXT = (raw) =>
  raw.today === 'think'
    ? { who: 1, kind: 'think', ask: 'אני הלקוח, ואני אומר: "אני אחשוב על זה". מה עונים לי?' }
    : { who: 1, kind: 'where', ask: raw.today === 'start' ? 'ומאיפה יגיע הלקוח הראשון?' : 'נניח שהשתכנעתי. איך הייתי מגיע אליך?' };
export function questionsOf(raw) {
  const gap = offerGap(raw.offer, raw);
  const priced = MONEY.test(raw.offer || '');
  return [
    sharpen('who', raw.who, raw) && { who: 0, kind: 'who', ask: `"${clean(raw.who)}" זה רחב מדי. מי זה, בדיוק?` },
    gap && { who: 2, kind: 'offer', ask: gap === 'safe' ? 'ואם אני משלמת, וזה לא עובד?' : gap === 'price' ? 'ובכמה זה?' : `"${clean(raw.offer)}" זה עוד כללי. ${byMeeting(raw) ? (priced ? 'כמה מפגשים מקבלים?' : 'כמה מפגשים, ובכמה?') : 'מה מקבלים, ובכמה?'}` },
    NEXT(raw),
  ].filter(Boolean);
}
export const nextQuestion = NEXT;
// ok = it landed (v = what is kept). Otherwise say = the reaction: after the first try it also helps, by asking smaller.
function addUp(old, v, a) {
  if (!v) return old;
  if (byMeeting(a) && clean(old) && !COUNT.test(old) && /^\d{1,2}$/.test(v)) return offerOf({ ...partsOf(old), count: v });
  const rest = v.replace(MONEY, '').replace(/המחיר|מחיר|עולה|רק/g, '');
  const bare = new RegExp(`^\\s*${NUM} ${MEET}[\\s,.]*$`).test(rest); // "12 מפגשים ב-2,700": a number, not a new offer
  if (bare && partsOf(old).what) return offerOf({ ...partsOf(old), count: rest.match(COUNT)[1], price: v.match(MONEY)?.[1] || partsOf(old).price });
  const names = /[א-ת]{3}/.test(v.split(MONEY)[0].replace(/המחיר|מחיר|עולה|רק/g, '')); // says what you get, not only how much
  if (!MONEY.test(v)) {
    const was = partsOf(old);
    if (SAFE.test(v)) return offerOf({ ...was, safe: v });
    return offerGap(old, a) === 'safe' || /לא יודע|אין לי/.test(v) || v.split(/\s+/).length < 2 ? old : offerOf({ ...was, what: v });
  }
  if (names) return SAFE.test(old) && !SAFE.test(v) ? `${v}. ${partsOf(old).safe}` : v;
  const p = partsOf(old);
  return offerOf({ ...p, price: v.match(MONEY)[1], safe: SAFE.test(v) ? clean(v.replace(MONEY, '')).replace(/^[.,\s]+/, '') : p.safe });
}
// ---------- an answer that is not good enough, and why (Amit 22.12) ----------
// The same check alone and together. tip = what the partner says when he is already on this side and steps in.
const PLACE = /קבוצ|פייסבוק|אינסטגרם|טיקטוק|לינקדאין|ו?וו?אטסאפ|וו?צאפ|יוטיוב|גוגל|גן |גנים|גינ|פארק|בית ספר|בתי ספר|כיתה|מגרש|מחלקה|מועדון|חוג|מכון|סטודיו|רופא|וטרינר|מטפל|פיזיו|יועצ|גננ|מור(ה|ים|ות)|חבר|לקוח|המלצ|שכונ|שכנ|מרכז|מתנ|חנות|קניון|שוק|יריד|כנס|אירוע|משרד|עבודה|קהיל|הורים|מרפא|קופת|בניי?ן|עירונ|בריכ|ספרי|בית קפה|אולמ|סוכנ|קבל[נן]|משפח|פורומ|פודקאסט|ניוזלטר|דוכן|לוח מודעות/;
const BROAD_PLACE = /בכל מקום|אינטרנט|ברשת|רשתות|פרסו|שיווק|קמפיין|ממומן|מפה לאוזן|פה לאוזן|כולם|כל מקום|מודעות$/;
const ONLY_NET = /^(ב|דרך |ה)?(פייסבוק|אינסטגרם|טיקטוק|גוגל|יוטיוב|לינקדאין|וו?צאפ|וו?אטסאפ|קבוצות|חברים|לקוחות)$/;
export function weakAnswer(kind, v, a) {
  v = clean(v);
  if (kind === 'where') {
    if (whereList(a).some((o) => o.t === v)) return null;
    if (dunno(v)) return { id: 'none', say: 'אז איך אמצא אותך?', tip: 'לא צריך להיות בכל מקום. מספיק אחד, שבו הם כבר נמצאים.' };
    if (unclear(v)) return { id: 'mash', say: 'לא הבנתי את התשובה.', tip: 'הם לא הבינו. מקום אחד, במילים פשוטות.' };
    if (ONLY_NET.test(v)) return { id: 'wide', say: 'זה ענק. איפה שם, בדיוק?', tip: `"${v}" זה כיוון נכון, אבל רחב. צריך מקום אחד, בשם.` };
    if (BROAD_PLACE.test(v)) return { id: 'wide', say: 'זה עוד לא מקום.', tip: 'זה עדיין בכל מקום. איפה אפשר לפגוש אותם כבר השבוע?' };
    if (!PLACE.test(v)) return { id: 'off', say: 'שאלתי איפה. לא שמעתי מקום.', tip: 'הם שאלו איפה. צריך לענות במקום אחד, שהלקוח כבר נמצא בו.' };
    return null;
  }
  if (dunno(v)) return { id: 'none', say: 'ככה הלקוח הולך הביתה.', tip: 'לא מוותרים, וגם לא לוחצים. שואלים שאלה אחת.' };
  if (unclear(v)) return { id: 'mash', say: 'לא הבנתי את התשובה.', tip: 'הם לא הבינו. שאלה אחת, במילים פשוטות.' };
  if (/הנחה|פחות|להוריד|זול|מבצע|חינם/.test(v)) return { id: 'cut', say: 'כבר הנחה? עוד לא אמרתי שזה יקר.', tip: 'הנחה עכשיו מורידה לנו את הערך. קודם שואלים מה עצר אותו.' };
  if (/עכשיו או|נגמר|תפסיד|חבל|אחרון|חייב/.test(v)) return { id: 'push', say: 'עכשיו אני רק רוצה לברוח.', tip: 'לחץ מרחיק אותו. שאלה אחת תעשה יותר.' };
  if (!/\?|(^|\s)[ושב]?(מה|איך|מתי|האם|למה|איזה|איזו|מי|כמה|נקבע|לקבוע)(\s|$)/.test(v)) return { id: 'off', say: 'ככה אני הולך הביתה, ולא חוזר.', tip: 'ככה השיחה נגמרת. צריך לסיים בשאלה, כדי שהוא יענה.' };
  return v.split(/\s+/).length < 3 ? { id: 'short', say: 'זה קצר מדי. מה השאלה?', tip: 'שאלה שלמה, שקל לענות עליה.' } : null;
}
// The place closest to what he wrote comes first: "פייסבוק" → the group on Facebook.
export const bestAdvice = (kind, a, v) => {
  const list = ADVICE[kind].options(a);
  const words = clean(v).replace(/^ב/, '').split(/\s+/).filter((w) => w.length > 3);
  const near = (o) => words.some((w) => o.t.includes(w.replace(/^ב/, '').slice(0, 5)));
  return [...list.filter(near), ...list.filter((o) => !near(o))];
};
// The offer in the prep, field by field: null, or what the partner says about it.
export function weakOffer(id, v, a) {
  v = clean(v);
  if (!v) return null;
  if (id === 'what') return unclear(v) ? 'לא הבנתי מה הם מקבלים. מה קורה אצלך בפועל?' : v.split(/\s+/).length < 2 && v.length < 14 ? `"${v}" זה עוד כללי. מה בדיוק מקבלים?` : null;
  if (id === 'count') return new RegExp(`^${NUM}$`).test(v) && Number(v) !== 0 ? null : 'כאן צריך מספר. כמה פעמים נפגשים?';
  if (id === 'price') return Number(v.replace(/[^\d.]/g, '')) >= 20 && !/[א-ת]/.test(v.replace(/ש"ח|שח|שקלים|שקל/g, '')) ? null : `כאן צריך מחיר אחד, במספר.${/תלוי|משתנה/.test(v) ? ' "תלוי" גורם להם לברוח.' : ''}`;
  if (/100%|תוצאות? מובטח|מבטיח תוצא|בטוח שיצליח/.test(v)) return 'תוצאה אי אפשר להבטיח. מבטיחים רק מה שתלוי בנו.';
  return unclear(v) || !(SAFE.test(v) || /ניסיון|חינם|מפסיק|להפסיק|לבטל|ביטול|מתחייב|נמשיך|ממשיכ|מתקנ|מחליפ|החלפה/.test(v)) ? 'זה עוד לא עונה להם. מה הם מקבלים אם זה לא עובד?' : null;
}
export function judge(kind, v, a, second) {
  v = clean(v);
  if (kind === 'who') {
    if (v && !sharpen('who', v, a)) return { ok: true, v, say: 'עכשיו ברור לי מי זה.' };
    return { say: second ? 'עדיין לא הבנתי מי זה.' : v ? 'עדיין רחב לי. תתאר אדם אחד. מה קורה לו עכשיו?' : 'אני מחכה. תתאר לי אדם אחד.' };
  }
  if (kind === 'offer') {
    // The tries add up: first the price, and then what happens if it does not work.
    const whole = unclear(v) && !/\d/.test(v) ? a.offer : addUp(a.offer, v, a);
    const gap = offerGap(whole, a);
    if (!gap) return { ok: true, v: whole, say: 'על זה כבר קשה לי להגיד לא.' };
    return { v: whole, say: second ? 'ככה עוד קל לי להגיד לא.' : !v ? `אני מחכה. ${byMeeting(a) ? 'כמה מפגשים, ובכמה?' : 'מה מקבלים, ובכמה?'}` : gap === 'safe' ? 'ואם זה לא עובד, מה קורה?' : gap === 'count' ? 'עדיין כללי. כמה מפגשים זה?' : gap === 'price' ? 'לא שמעתי מחיר. בכמה זה?' : 'לא הבנתי מה מקבלים.' };
  }
  const weak = weakAnswer(kind, v, a);
  if (!weak) return { ok: true, v, say: kind === 'where' ? 'סוף סוף מקום אחד, וברור.' : 'על זה כבר הייתי צריך לענות.' };
  return { weak, say: second ? weak.say : kind === 'where' ? 'תגיד לי מקום אחד. איפה בדיוק?' : 'במשפט אחד. מה שואלים אותו?' };
}
const THINK = [
  { t: 'מה חשוב לך לדעת לפני שמחליטים?', why: 'מגלה מה באמת עוצר אותו.' },
  { t: 'מה היה צריך לקרות כדי שזה יהיה כן?', why: 'הוא אומר לך בעצמו איך לסגור.' },
  { t: 'בוא נקבע עכשיו מתי מדברים שוב. יום שלישי מתאים?', why: 'השיחה לא נעלמת.' },
];
// What the partner whispers inside the room, only when he is asked.
export const ADVICE = {
  where: { tip: 'לא צריך להיות בכל מקום. מספיק אחד, שבו הם כבר נמצאים.', options: whereList },
  think: { tip: 'לא מוותרים, וגם לא לוחצים. שואלים.', options: () => THINK },
};
export const DEMO_SAID = { where: { t: 'קבוצות הווצאפ של ההורים במחלקה' } };

// Who is in at the end. One is always in. Two only with a precise audience AND a really good offer (Amit).
// The other ones have a condition, and every condition is something the system builds (NEEDS, same who).
export function verdictOf(a) {
  const broad = !!sharpen('who', a.who, a);
  const strong = strongOffer(a);
  const ins = [!broad, false, broad || strong];
  const says = [
    ins[0] ? 'עכשיו אני יודע בדיוק למי זה. אני בפנים.' : 'תדייק למי זה, ואני בפנים.',
    conditionOf(a),
    strong ? 'על הצעה כזאת קשה להגיד לא. אני בפנים.' : ins[2] ? 'את הבעיה הזאת אני מכירה מקרוב. אני בפנים.' : 'תבנה הצעה שקשה להגיד לה לא, ואני בפנים.',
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
const PERSON = /^(אני )?(מאמנ|מאמן|מטפל|יועצ|יועץ|מלוו|מורה|צלמ|צלם|מעצב|קוסמטיקאי|נטורופת|תזונאי|מדריכ|מדריך|עורכ|עורך)/; // a field answered with a profession
export function messageOf(a, to, kind, tone = '') {
  const n = clean(to);
  const hey = n ? `היי ${n}` : 'היי';
  const hi = tone === 'warm' ? `${hey}, מה שלומך? יש לי משהו לספר לך.` : `${hey}, מה שלומך?`;
  // The business comes first: it exists, and it has something to sell (Amit 22.12).
  const biz = PERSON.test(clean(a.field)) ? `הקמתי עסק חדש. אני ${clean(a.field).replace(/^אני /, '')}` : `הקמתי עסק חדש ל${clean(a.field)}`;
  const p = partsOf(a.offer);
  const thing = withCount(p.what, byMeeting(a) ? p.count : '') || clean(a.field);
  const you = 'וישר חשבתי עליך.';
  // Then exactly the people we chose together, with the problem we chose. Never a general sentence (Amit 22.12).
  const them = `זה מיועד ל${whoAndPain(a)}`;
  const one = `יש לך בראש ${oneOf(a.who)}?`; // the question is about the same people too
  const ask = `${one} גם שם אחד יעזור לי מאוד.`;
  const start = kind === 'past' ? `פתחתי משהו חדש${PERSON.test(clean(a.field)) || thing.includes(clean(a.field)) ? '' : ` ב${clean(a.field)}`}: ${thing}` : biz;
  if (kind === 'think') {
    const now = `מאז השיחה שלנו דייקתי את ההצעה: ${thing} ל${forWho(a.who)}.`;
    return tone === 'short' ? `${hey}, ${now}\nנשארה לך שאלה פתוחה? אענה כאן, בלי לחץ.` : `${hi}\n${now}\nכשאומרים "אני אחשוב על זה", בדרך כלל נשארה שאלה אחת פתוחה. מה השאלה שלך? אענה כאן, בלי לחץ.`;
  }
  if (tone === 'short') return `${hey}, ${start}, ${you}\n${them}\n${kind === 'direct' ? 'זה מוכר לך?' : one}`;
  if (kind === 'past') return `${hi} איך הולך מאז שעבדנו ביחד?\n${start}, ${you}\n${them}\n${ask}`;
  if (kind === 'direct') return `${hi}\n${start}, ${you}\n${them}\nזה מוכר לך? אם כן, אשמח להקשיב 10 דקות ולהגיד מה הייתי עושה במקומך. ואם לא, הכול טוב.`;
  return `${hi}\n${start}, ${you}\n${them}\n${ask}`;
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
// Alone: his own words. Together: the same business after the prep, and one question on the way (ASK).
export const ASK = 'ask';
export const SHOW = { alone: ['hi', 'who', 'offer', 'why'], together: ['open', 'what', 'offer', ASK, 'close'] };
export function reactOf(round, id, a) {
  if (round === 'alone') return { hi: { who: 2, t: 'נעים מאוד.' }, who: { who: 0, t: 'אני רושם.', mood: 'doubt' }, offer: { who: 2, t: 'אוקיי.', mood: 'doubt' }, why: { who: 1, t: 'שמענו.' } }[id];
  const broad = sharpen('who', a.who, a);
  const strong = strongOffer(a);
  return {
    open: { who: 2, t: 'עכשיו אני מבינה על מה משלמים.', time: 15 },
    what: broad ? { who: 0, t: 'עדיין רחב לי.', mood: 'doubt' } : { who: 0, t: 'ככה מציגים עסק.', time: 15 },
    offer: strong ? { who: 2, t: 'על זה כבר קשה לי להגיד לא.', mood: 'wow', time: 15 } : { who: 2, t: 'זאת התחלה. עדיין קל לי להגיד לא.', mood: 'doubt' },
    close: { who: 1, t: 'את המשפט הזה אני אזכור.', mood: 'wow' },
  }[id];
}
// The minute (Amit 16.12): it runs while he speaks and at every try alone (`alone` seconds). It waits while he
// types and while the "?" is open. Together nobody is rushed at the question, and the sharks add time.
export const CLOCK = { start: 60, alone: 25, low: 5, rescue: 15 };

// ---------- the prep, only the two of them (prep.js) ----------
// Ready questions to the partner. pick = he says what he would do, and gives the choice back.
export const PREP_ASK = {
  who: (o) => [
    { q: 'איזה היית בוחר?', bot: o[0] ? `הייתי מתחיל מ"${o[0].t}". ${o[0].why || ''} אבל אותם אתה מכיר, לא אני.` : 'את מי שהכי קל לך להגיע אליו מחר.' },
    { q: 'זה לא קטן מדי?', bot: 'צריך כמה לקוחות בחודש, לא אלפים. אם עולים לך 3 שמות בראש, זה מספיק גדול.' },
    { q: 'ומה עם כל השאר?', bot: 'הם עדיין יכולים לקנות. רק המשפט הראשון מדבר אל אדם אחד.' },
  ],
  pain: () => [
    { q: 'איך בוחרים?', bot: 'את המשפט ששמעת הכי הרבה פעמים. תיזכר בשיחה האחרונה עם לקוח.' },
    { q: 'אפשר כמה בעיות?', bot: 'אחת. זאת שחוזרת הכי הרבה. השאר ייכנסו אחר כך.' },
  ],
  offer: () => [
    { q: 'איך קובעים מחיר?', bot: 'חושבים כמה שווה ללקוח שהבעיה תיגמר, ולא כמה שעות זה לוקח. ואז אומרים את המספר בקול. אם הקול רועד, מתאמנים.' },
    { q: 'קשה לי להבטיח', bot: 'לא מבטיחים תוצאה. מבטיחים רק מה שתלוי בך. למשל את המפגש הראשון.' },
    { q: 'מה הכי משכנע?', bot: 'השורה האחרונה. היא מורידה מהלקוח את הסיכון, ומעט עסקים אומרים אותה.' },
  ],
};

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
