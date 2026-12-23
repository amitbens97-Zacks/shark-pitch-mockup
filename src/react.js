// What the sharks say back, sentence by sentence (Amit 23.12): every reaction is built from the words that were just
// said, never a line that fits everybody. In the system, and in the mockup with a key (ai.js), the model writes them;
// here they come from checks of the words. A reaction has to fit in the bubble: about 75 letters.
import { fieldOf, sharpen, unclear, dunno, mash, isFem, peopleOf } from './ideas.js';
import { byMeeting, partsOf, offerGap, strongOffer, weakAnswer, addUp, scriptOf } from './data.js';

const clean = (v) => String(v || '').trim().replace(/[.!\s]+$/, '');
// His words, short enough for the bubble: the first part of the sentence, whole words only.
export function short(v, max = 26) {
  v = clean(v).replace(/"/g, '');
  if (v.length <= max) return v;
  const first = v.split(/[,.]\s/)[0];
  if (first.length <= max && first.length > 5) return first;
  let out = '';
  for (const w of v.split(/\s+/)) {
    if (`${out} ${w}`.trim().length > max) break;
    out = `${out} ${w}`.trim();
  }
  return `${(out || v.slice(0, max)).replace(/[,\s]+$/, '').replace(/\s(של|עם|על|את|לפני|אחרי|בלי|בני|בנות|כל|לא|שלא|שכבר|של[וא]|זה|יש)$/, '')}...`;
}
const q = (v, max) => `"${short(v, max)}"`;
const nis = (p) => `${clean(p).replace(/\s*(₪|ש"ח|שח|שקלים|שקל)$/, '').replace(/^(\d{1,3})(\d{3})$/, '$1,$2')} ₪`;
const nov = (v) => clean(v).replace(/^ו(?=אם )/, '');
const whoOf = (v) => clean(v).replace(/^ל(?=כל |כולם)/, '');
const EVERY = /^(ל?כולם|ל?כל |אנשים|מי ש|לקוחות|קהל)/;

// ---------- alone: the first pitch, as he wrote it ----------
const FIELD_SAY = {
  football: 'ההורים משלמים, והילד משחק. נראה אל מי תדבר.',
  couples: 'לזה מגיעים אחרי הרבה היסוסים. נראה מה יגרום להם להתקשר.',
  parents: 'להורים אין זמן. נראה למה שיעצרו דווקא אצלך.',
  food: 'מי שמגיע לשם כבר ניסה משהו. נראה מה שונה אצלך.',
  money: 'כסף זה נושא רגיש. נראה אם אני סומכת עליך.',
  career: 'מי שמחפש עבודה סופר כל שקל. נראה למה שישלם.',
  fitness: 'קל להתחיל, וקשה להתמיד. נראה מה שונה אצלך.',
  therapy: 'קשה לבקש עזרה כזאת. נראה איך תקל על זה.',
  business: 'לבעל עסק כבר הבטיחו הרבה. נראה למה שיאמין לך.',
  dogs: 'הכלב לא מתקשר. בעל הכלב כן. נראה אם תדבר אליו.',
  beauty: 'יש לי מישהי כזאת בכל רחוב. נראה למה לבחור בך.',
  photo: 'לכולם יש מצלמה בטלפון. נראה למה צריך אותך.',
  bake: 'בתמונה הכול נראה טעים. נראה למה להזמין ממך.',
  craft: 'יפה זה עוד לא סיבה לקנות. נראה למי זה חשוב.',
  music: 'קל להתחיל, וקשה להתמיד. נראה מה שונה אצלך.',
  teach: 'שיעורים יש בשפע. נראה מה משתנה אחרי שלך.',
  design: 'כולם אוהבים עיצוב. נראה למה לשלם עליו.',
  general: 'יש עוד הרבה שעושים את זה. נראה מה שונה אצלך.',
};
const WHY_SAY = [
  [/זול|מחיר (טוב|נוח|נמוך|הוגן)|מחירים|הנחה/, (v) => ({ t: `${q(v)}. זול זו לא סיבה לסמוך על מישהו.`, mood: 'doubt' })],
  [/עברתי|בעצמי|גם אני|אני הייתי|על בשרי/, (v) => ({ t: `${q(v)}. את זה אף אחד לא יכול להעתיק.`, mood: 'smile' })],
  [/לקוחות|מטופלים|המלצ|עדויות|הצלח|%|תוצא/, (v) => ({ t: `${q(v)}. עם זה הייתי פותח, לא מסיים.`, mood: 'smile' })],
  [/\d|שנה|שנים|שנות|ניסיון|ותק/, (v) => ({ t: `${q(v)}. יפה. ומה הלקוח מרוויח מזה?`, mood: 'listen' })],
  [/תואר|הסמכ|מוסמכ|תעוד|קורס|למדתי|בוגר|דיפלומ/, (v) => ({ t: `${q(v)}. זה מראה שלמדת. מה יוצא מזה ללקוח?`, mood: 'listen' })],
  [/יחס אישי|מקצועי|שירות|איכות|אכפת|הכי טוב|אמינ|אוהב|אהבה|מסור|סבלנ|זמינ|טובה?$/, (v) => ({ t: `${q(v)}. את זה אומרים לי כולם.`, mood: 'doubt' })],
];
function alone(id, a) {
  if (id === 'hi') return { who: 2, ...(mash(a.field || '') ? { t: 'לא הבנתי מה העסק. נקשיב.', mood: 'doubt' } : { t: `${short(a.field, 24).replace(/\.+$/, '')}. ${FIELD_SAY[fieldOf(a).id]}` }) };
  if (id === 'who') {
    const v = whoOf(a.who);
    const no = sharpen('who', a.who, a);
    if (dunno(v)) return { who: 0, t: 'אם לא ברור לך מי זה, גם הוא לא יידע.', mood: 'doubt' };
    if (mash(v)) return { who: 0, t: `${q(v)}? לא הבנתי מי זה.`, mood: 'doubt' };
    if (!no) return { who: 0, t: `${q(v)}. את אלה אני כבר מצליח לדמיין.`, mood: 'smile' };
    return { who: 0, t: EVERY.test(v) ? `${q(v)}. כשזה לכולם, אף אחד לא מרגיש שזה בשבילו.` : `${q(v)}. רשמתי. זה הרבה אנשים שונים.`, mood: 'doubt' };
  }
  if (id === 'offer') {
    if (unclear(a.offer)) return { who: 2, t: 'לא הבנתי מה מקבלים אצלך.', mood: 'doubt' };
    const [p, gap] = [partsOf(a.offer), offerGap(a.offer, a)];
    if (!gap) return { who: 2, t: `${nis(p.price)}, וגם ברור מה קורה אם זה לא עובד. ככה מציעים.`, mood: 'smile' };
    if (gap === 'safe') return { who: 2, t: `${nis(p.price)}. סוף סוף מישהו אומר מחיר.`, mood: 'listen' };
    if (p.price) return { who: 2, t: `${nis(p.price)}. ועל מה בדיוק אני משלמת?`, mood: 'doubt' };
    if (gap === 'price') return { who: 2, t: `${q(a.offer)}. הבנתי מה מקבלים. עוד לא שמעתי כמה.`, mood: 'doubt' };
    return { who: 2, t: `${q(a.offer)}. זה יכול להיות כל דבר.`, mood: 'doubt' };
  }
  if (unclear(a.why)) return { who: 1, t: 'אם לך אין תשובה, גם ללקוח אין.', mood: 'doubt' };
  // The reason itself, out of a list of reasons: the quote is the part that the reaction is about.
  const list = clean(a.why).split(/,\s+/);
  for (const [re, say] of WHY_SAY) {
    const hit = list.find((x) => re.test(x));
    if (hit) return { who: 1, ...say(hit) };
  }
  return { who: 1, t: `${q(a.why)}. מה זה נותן ללקוח?`, mood: 'listen' };
}

// ---------- together: the lines as they stand now, his own edits included ----------
// What was really said: a line he changed at the end of the prep counts, for the reactions and for the decision.
export function heardOf(a, own) {
  const was = scriptOf(a);
  const mine = (id, re) => (own?.[id] && own[id] !== was[id] ? clean(own[id].replace(re, '')) : null);
  const [who, offer] = [mine('what', /^זה בשביל /), mine('offer', /^מה מקבלים\?\s*/)];
  return { ...a, ...(who && { who }), ...(offer && { offer }) };
}
// The strongest part of the problem is usually its end: "מתאמנים 3 פעמים בשבוע, ובשבת יושבים על הספסל".
const painBit = (t) => {
  const all = clean(t).replace(/^יש \S+( \S+)? ש(?=[א-ת])/, '').split(/,\s+/);
  const end = all.at(-1);
  return all.length > 1 && end.split(/\s+/).length > 1 ? end.replace(/^ו(?=[א-ת]{2})/, '') : all[0];
};
function together(id, a, lines) {
  const line = clean(lines[id]);
  if (unclear(line)) return { who: { open: 2, what: 0, offer: 2, close: 1 }[id], t: 'את המשפט הזה לא הבנתי.', mood: 'doubt' };
  if (id === 'open') {
    if (line.split(/\s+/).length < 4) return { who: 2, t: `${q(line)}. זה קצר לי. מה קורה להם?`, mood: 'doubt' };
    return { who: 2, t: `${q(lines.open === scriptOf(a).open && a.pain ? painBit(a.pain) : painBit(line), 34)}. על זה כבר משלמים.`, time: 15 };
  }
  if (id === 'what') return sharpen('who', a.who, a) ? { who: 0, t: `${q(whoOf(a.who))} עדיין רחב לי.`, mood: 'doubt' } : { who: 0, t: `${q(whoOf(a.who), 30)}. עכשיו אני רואה אותם.`, time: 15 };
  if (id === 'offer') {
    const [p, gap] = [partsOf(a.offer), offerGap(a.offer, a)];
    if (!gap) return { who: 2, t: `${q(nov(p.safe), 32)}. לזה כבר קשה לי להגיד לא.`, mood: 'wow', time: 15 };
    if (gap === 'safe') return { who: 2, t: `${nis(p.price)}, ברור. אבל אם זה לא עובד, אני לבד עם זה.`, mood: 'doubt' };
    if (gap === 'price') return { who: 2, t: 'הבנתי מה מקבלים. בלי מחיר אני לא יכולה להחליט.', mood: 'doubt' };
    return { who: 2, t: p.price ? `${nis(p.price)}, ועדיין לא ברור לי על מה.` : `${q(a.offer)} עדיין כללי לי.`, mood: 'doubt' };
  }
  const buy = line.match(/(?:הם|הן) (?:קונים|קונות|רוצים|רוצות|משלמים על|משלמות על) (?:את )?(.+)$/)?.[1];
  return line.split(/\s+/).length < 4 ? { who: 1, t: `${q(line)}. זה עוד לא נשאר לי בראש.`, mood: 'doubt' } : { who: 1, t: `${q(buy || line, 34)}. את זה אני אזכור.`, mood: 'wow' };
}
export const reactOf = (round, id, a, lines) => (round === 'alone' ? alone(id, a) : together(id, a, lines));

// ---------- the answers to their questions ----------
const lacks = (gap, a) => (gap === 'safe' ? 'ואם זה לא עובד, מה קורה?' : gap === 'price' ? 'ובכמה זה?' : gap === 'count' ? 'כמה מפגשים זה?' : byMeeting(a) ? 'כמה מפגשים, ובכמה?' : 'מה בדיוק מקבלים, ובכמה?');
// A good answer to "אני אחשוב על זה" is a question, so the customer answers it.
const customer = (v) =>
  /מתי|נקבע|לקבוע|יום |מחר|שבוע/.test(v) ? 'טוב, בוא נקבע. כשיש מועד אני באמת חוזר.'
  : /חשוב|לדעת/.test(v) ? 'מה חשוב לי? שזה יתאים גם לי. טוב ששאלת.'
  : /צריך|צריכים|כדי ש|יגרום/.test(v) ? 'האמת? הייתי צריך להבין מה קורה אם זה לא עובד.'
  : /עוצר|מפריע|חושש|מתלבט|לחשוב|מטריד|חסר/.test(v) ? 'מה עוצר אותי? כבר ניסיתי פעם, וזה לא עבד.'
  : /יקר|מחיר|תקציב|כסף/.test(v) ? 'כן, גם המחיר. טוב ששאלת ישר.'
  : 'שאלה טובה. על זה אני כבר חייב לענות.';
export const okSay = (kind, v) => (kind === 'where' ? `${q(v, 34)}. סוף סוף מקום אחד, וברור.` : customer(v));
// ok = it landed (v = what is kept). Otherwise say = the reaction to exactly this answer; the first time he also asks smaller.
export function judge(kind, v, a, second) {
  v = clean(v);
  if (kind === 'who') {
    const no = v ? sharpen('who', v, a) : null;
    if (v && !no) return { ok: true, v, say: `${q(v, 32)}. עכשיו ברור לי מי זה.` };
    const why = !v ? 'אני מחכה.' : dunno(v) ? 'אם לך לא ברור מי זה, גם לו לא.' : mash(v) ? 'לא הבנתי מי זה.' : EVERY.test(v) ? `${q(v)} זה אף אחד.` : `${q(v)} עדיין רחב לי.`;
    return { say: second ? (v ? why : 'אז אתה עוד לא יודע מי זה.') : `${why} תתאר אדם אחד. מה קורה לו עכשיו?` };
  }
  if (kind === 'offer') {
    // The tries add up: first the price, and then what happens if it does not work.
    const whole = (unclear(v) && !/\d/.test(v)) || /^(אני|אנחנו) (הכי|מקצועי|מעולה|טוב)/.test(v) ? a.offer : addUp(a.offer, v, a);
    const [was, now, gap] = [partsOf(a.offer), partsOf(whole), offerGap(whole, a)];
    if (!gap) return { ok: true, v: whole, say: `${q(nov(now.safe), 32)}. לזה כבר קשה לי להגיד לא.` };
    const got = !v ? 'אני מחכה.' : dunno(v) ? 'אם לך לא ברור, איך אני אקנה?' : now.price && now.price !== was.price ? `${nis(now.price)}, שמעתי.` : now.count && now.count !== was.count ? `${now.count} מפגשים, הבנתי.` : now.safe && now.safe !== was.safe ? `${q(nov(now.safe))}. יפה.` : mash(v) ? 'לא הבנתי.' : now.what !== was.what && !/הכי טוב|מקצועי|מעולה|איכות|יחס אישי|שווה את זה|תאמינו/.test(v) ? `${q(now.what)}. קצת יותר ברור.` : `${q(v)}. לא על זה שאלתי.`;
    return { v: whole, say: `${got} ${second ? 'ככה עוד קל לי להגיד לא.' : lacks(gap, a)}` };
  }
  const weak = v ? weakAnswer(kind, v, a) : { id: 'none' };
  if (!weak) return { ok: true, v, say: okSay(kind, v) };
  if (!v) return { weak, say: second ? (kind === 'where' ? 'אז איך אמצא אותך?' : 'ככה הלקוח הולך הביתה.') : kind === 'where' ? 'אני מחכה. תגיד לי מקום אחד.' : 'אני מחכה. במשפט אחד, מה שואלים אותי?' };
  const more = kind === 'where' ? (/איפה/.test(weak.say) ? '' : ' תגיד לי מקום אחד.') : /\?/.test(weak.say) ? '' : ' מה שואלים אותי?';
  return { weak, say: `${weak.say}${second ? '' : more}` };
}

// ---------- the decision ----------
// One is always in. Two only with a precise audience AND a really good offer (Amit). The others have a condition,
// taken from what was missing in THIS pitch, and every condition is something the system builds (NEEDS, same who).
export function verdictOf(a, said = {}) {
  const broad = !!sharpen('who', a.who, a);
  const strong = strongOffer(a);
  const p = partsOf(a.offer);
  const gap = offerGap(a.offer, a);
  const ins = [!broad, false, broad || strong];
  const says = [
    ins[0] ? `${q(whoOf(a.who), 30)}. עכשיו אני יודע בדיוק למי זה. אני בפנים.` : `${unclear(a.who) ? '' : `${q(whoOf(a.who))} זה רחב. `}תדייק למי זה, ואני בפנים.`,
    conditionOf(a, said),
    strong ? `${nis(p.price)}, ובלי סיכון שלי. קשה להגיד לא. אני בפנים.` : ins[2] ? (a.pain && !unclear(a.pain) ? `${q(painBit(a.pain), 30)}. את זה אני מכירה מקרוב. אני בפנים.` : 'את הבעיה הזאת אני מכירה מקרוב. אני בפנים.')
      : gap === 'safe' ? 'מחיר יש. תוריד ממני את הסיכון, ואני בפנים.' : gap === 'price' ? 'תגיד לי מחיר אחד וברור, ואני בפנים.' : 'תגיד לי בדיוק מה מקבלים ובכמה, ואני בפנים.',
  ];
  return { ins, says, marks: ins.map((x) => (x ? 'in' : 'wait')), order: [1, ...[2, 0].sort((x, y) => ins[x] - ins[y])] };
}
const COND = { few: 'תביא לקוח חדש אחד', think: 'תסגור לקוח אחד', start: 'תביא לקוח ראשון' };
export const conditionOf = (a, said) => (said?.where?.t ? `אמרת ${q(said.where.t, 28)}. ${a.today === 'start' ? 'תביא לקוח ראשון משם' : 'תביא לקוח אחד משם'}, ואני בפנים.` : `${COND[a.today] || 'תביא לקוח אחד'}, ואני בפנים.`);
export { isFem, peopleOf };
