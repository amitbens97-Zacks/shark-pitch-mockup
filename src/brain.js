// The free chat with the partner (Amit 23.12): any question, in his words, in every place where we consult.
// ask() goes to Claude when there is a key (ai.js). Without one the partner answers from here: he recognises the
// subject, and answers from what the visitor said about THIS business. What he does not know, he says so.
// He is a partner and not a ghostwriter: he explains, checks an idea and offers one. The visitor decides (use).
//   ctx = { at: who | pain | offer | where | think | msg | wa | help, a, said, to, kind, lines, options }
//   answer = { bot, msg?, use?: { on, v, label } }     on = the field the visitor may fill with one press
import { sharpen, unclear, dunno, mash, painsOf, whereList } from './ideas.js';
import { byMeeting, partsOf, offerGap, offerIdeas, eachOf, weakAnswer, bestAdvice, ADVICE, messageOf, weakOffer, objectionOf, PRICE, MONEY, SAFE } from './data.js';
import { short } from './react.js';
import { hasAI, chatAI } from './ai.js';

const clean = (v) => String(v || '').trim().replace(/[.!\s]+$/, '');
const q = (v, n = 40) => `"${short(v, n)}"`;
const has = (v) => !!v && !unclear(v);
const ASKS = /\?\s*$|^(ו?אם|מה|איך|למה|מתי|איפה|מאיפה|כמה|האם|מי|את מי|איזה|איזו|אפשר|צריך|כדאי|אולי|יש לך|תן|תגיד|תכתוב|תעזור|תציע|תסביר|אתה|אני (לא|חושש|מפחד|מתלבט)|עוד|קצת|יותר|פחות|בלי|תעשה|תוסיף|תוריד|תשנה|שיהיה|שיישמע)(\s|$)/;
const nis = (p) => `${clean(p).replace(/^(\d{1,3})(\d{3})$/, '$1,$2')} ₪`;

// What is still missing in this business: the honest next thing to talk about.
function gapOf({ a }) {
  if (!has(a.who) || sharpen('who', a.who, a)) return has(a.who) ? `${q(a.who)} זה עוד רחב. הייתי מדייק את זה קודם.` : 'עוד לא ברור למי זה. משם הייתי מתחיל.';
  const g = offerGap(a.offer, a);
  return g === 'price' ? 'חסר מחיר בהצעה. את זה הייתי סוגר עכשיו.' : g === 'safe' ? 'להצעה חסרה שורה אחת, מה קורה אם זה לא עובד.' : g ? 'בהצעה עוד לא ברור מה מקבלים. את זה הייתי סוגר עכשיו.' : 'הבסיס שלך טוב: ברור למי זה, ומה מקבלים. עכשיו צריך להגיד את זה לאנשים.';
}

// An idea he brought, checked in the place we are in.
function check(ctx, v) {
  const { at, a } = ctx;
  if (at === 'who') {
    const no = sharpen('who', v, a);
    if (!no) return { bot: `${q(v)} זה מדויק. אפשר לדמיין אדם אחד כזה.`, use: { on: 'who', v, label: 'לבחור בזה' } };
    const near = no.options[0]?.t;
    return no.unclear ? { bot: `לא בטוח שהבנתי מי זה ${q(v, 24)}. איך היית מתאר אדם אחד כזה?` } : { bot: `${q(v, 24)} זה כיוון טוב, אבל רחב. באיזה רגע הם הכי צריכים אותך? למשל: ${near}.`, use: near && { on: 'who', v: near, label: 'לבחור בזה' } };
  }
  if (at === 'pain') return v.split(/\s+/).length < 4 ? { bot: `${q(v)} זה נכון, אבל עוד לא רואים את זה. איך זה נראה אצלם ביום רגיל?` } : { bot: `את זה אפשר לראות בעיניים. ככה גם הם יזהו את עצמם.`, use: { on: 'pain', v, label: 'לבחור בזה' } };
  if (at === 'where' || at === 'think') {
    const no = weakAnswer(at, v, a);
    if (!no) return { bot: at === 'where' ? `כן. ${q(v)} זה מקום אחד, והם יבינו.` : 'כן. זו שאלה, והוא יענה עליה.', use: { on: at, v, label: 'לענות את זה' } };
    const o = bestAdvice(at, a, v)[0].t;
    return { bot: `${no.tip} אני הייתי אומר: "${o}"`, use: { on: at, v: o, label: 'לענות את זה' } };
  }
  if (at === 'offer') {
    const p = partsOf(a.offer);
    const price = v.match(MONEY)?.[1];
    if (price && Number(price.replace(/\D/g, '')) >= 20) return { bot: `${nis(price)}. ${eachOf(a, { ...p, price })}אפשר להגיד את המספר הזה בקול בלי להתנצל? אז הוא נכון להתחלה.`, use: { on: 'price', v: nis(price).replace(' ₪', ''), label: 'לשים את המחיר' } };
    if (SAFE.test(v)) return { bot: weakOffer('safe', v, a) || `${q(v)}. את זה הלקוח צריך לשמוע. זה מוריד ממנו את הסיכון.`, use: weakOffer('safe', v, a) ? null : { on: 'safe', v, label: 'להוסיף להצעה' } };
    return weakOffer('what', v, a) ? { bot: weakOffer('what', v, a) } : { bot: `${q(v)}. זה מסביר מה מקבלים. עכשיו צריך גם מחיר, במספר.`, use: { on: 'what', v, label: 'לשים בהצעה' } };
  }
  return null;
}

// "עוד רעיון": another one each time, always of this audience and this field.
function idea(ctx, log) {
  const { at, a, options = [] } = ctx;
  const told = log.map((m) => m.bot || '').join(' ');
  const fresh = (l) => l.find((t) => !told.includes(t)) || l[0];
  if (at === 'who' && options.length) return ((v) => ({ bot: `הייתי חושב על "${v}". ${options.find((o) => o.t === v)?.why || ''} זה נשמע כמו הלקוחות שלך?`, use: { on: 'who', v, label: 'לבחור בזה' } }))(fresh(options.map((o) => o.t)));
  if (at === 'pain') {
    const v = fresh(painsOf(a));
    return v ? { bot: `למשל: "${v}". זה מה שהם אומרים לך?`, use: { on: 'pain', v, label: 'לבחור בזה' } } : { bot: `את ${q(a.who)} רק אתה מכיר. מה המשפט הראשון שהם אומרים לך בשיחה?` };
  }
  if (at === 'offer') {
    const g = offerGap(a.offer, a);
    const s = fresh(offerIdeas(a).safe);
    return g === 'price' ? { bot: 'את המחיר רק אתה קובע. מה המספר הראשון שעלה לך עכשיו? מתחילים ממנו.' } : { bot: `הייתי מוסיף: "${s}". זה משהו שנוח לך לעמוד מאחוריו?`, use: { on: 'safe', v: s, label: 'להוסיף להצעה' } };
  }
  if (at === 'where' || at === 'think') return ((v) => ({ bot: `הייתי עונה: "${v}"`, use: { on: at, v, label: 'לענות את זה' } }))(fresh(ADVICE[at].options(a).map((o) => o.t)));
  return { bot: `להתחיל מ${whereList(a)[0].t}. ${whereList(a)[0].why}` };
}

// The subjects, the precise ones first. say(ctx, text) → a text, or an answer.
const TOPICS = [
  [/רואה חשבון|עוסק (פטור|מורשה)|מע"?מ|(^|\s)מס(ים)?(\s|$)|חשבונית|חוזה/, () => 'את זה שואלים רואה חשבון או עורך דין, לא אותי. ללקוח הראשון קודם צריך שיחה. לפני שגובים כסף, בודקים את זה.'],
  [/flowbiz|פלוביז|(מערכת|מנוי) (עול|הזאת)|(עולה|עולים|מחיר|משלמים).*(מערכת|מנוי)|כמה אתם|1 ?₪/i, () => `החודש הראשון ב-1 ₪, ואחריו ${PRICE.month} ₪ לחודש. ביטול בקליק. הפיץ' הזה בחינם.`],
  [/מי אתה|אתה (אמיתי|רובוט|בוט|ai|בינה)/i, () => 'אני הכריש של FlowBiz, שותף עסקי דיגיטלי. לא בן אדם, אבל בצד שלך.'],
  [/אחשוב על זה|צריך לחשוב|רוצה לחשוב|אתייעץ עם/, () => 'זה בדרך כלל אומר שנשארה שאלה אחת. לא לוחצים. שואלים: "מה חשוב לך לדעת לפני שמחליטים?"'],
  [/יקר|הנחה|להוזיל|להוריד (את )?ה?מחיר|זול/, ({ a }) => {
    const p = partsOf(a.offer);
    return `לא מורידים מחיר לפני ששואלים. כשאומרים "יקר", שואלים: "ביחס למה?". ${p.price ? `${eachOf(a, p) || `המחיר שלך הוא ${nis(p.price)}. `}תגיד את זה, ותשתוק.` : 'אצלך עוד אין מחיר, אז אין גם ממה להוריד.'}`;
  }],
  [/לא (ענ|יענ|תענ|תחזור|יחזור|חזרה|הגיבה|עונ|חוזר|חזר|הגיב|מגיב)|מסננ|מסנן|נעלמ/, ({ at }) => (at === 'msg' || at === 'wa' ? 'מחכים יומיים ושולחים שורה אחת: "היי, ראית את ההודעה שלי? גם לא זו תשובה טובה". ובינתיים שולחים לעוד אחד.' : 'קורה לכולם. מחכים יומיים, שולחים שורה אחת, וממשיכים לאדם הבא.')],
  [/(^|\s)(ענו|ענה|ענתה|הגיב|הגיבו|חזרו אלי|חזר אלי|אמר(ו|ה)? (לי )?כן|מתעניינ)/, ({ a }) => `יופי. לא שולחים מחיר מיד. שואלים: "מה הכי מפריע היום?", מקשיבים, ומציעים שיחה של 10 דקות.${has(a.pain) ? ` אם הוא מספר על משהו כמו ${q(a.pain, 48)}, זה הלקוח שלך.` : ''}`],
  [/אחריות|להבטיח|מבטיח|הבטחה|לא (יעבוד|עובד|יצליח|מצליח להם)|החזר|להחזיר/, ({ a, at }) => {
    const v = offerIdeas(a).safe[0];
    return { bot: `תוצאה לא מבטיחים. מבטיחים רק מה שתלוי בך. ${partsOf(a.offer).safe ? `כבר יש לך: ${q(partsOf(a.offer).safe, 50)}. זה מספיק.` : `למשל: "${v}".`}`, use: at === 'offer' && !partsOf(a.offer).safe ? { on: 'safe', v, label: 'להוסיף להצעה' } : null };
  }],
  [/מחיר|לתמחר|תמחור|כמה (לגבות|לקחת|לבקש|כסף|זה עולה|עולה|זה שווה|שווה)|לגבות/, ({ a, at }) => {
    if (at === 'msg') return 'בהודעה הראשונה לא כותבים מחיר. היא רק פותחת שיחה. מחיר אומרים כשכבר יש עניין.';
    const p = partsOf(a.offer);
    return p.price ? `אמרת ${nis(p.price)}. ${eachOf(a, p)}השאלה היא כמה שווה ללקוח שהבעיה תיגמר. אם המספר יוצא לך מהפה בלי להתנצל, הוא טוב להתחלה.` : `חושבים כמה שווה ${has(a.who) && a.who.length <= 34 ? `ל${a.who.replace(/^ל(?=כל |כולם)/, '')} ` : 'ללקוח '}שהבעיה תיגמר, ולא כמה שעות זה לוקח. מה המספר הראשון שעלה לך? תכתוב לי אותו.`;
  }],
  [/כמה (מפגשים|פגישות|אימונים|שיעורים|זמן|חודשים|פעמים)|כל כמה/, ({ a }) => (byMeeting(a) ? 'מספיק מפגשים כדי שהלקוח ירגיש שינוי, ולא יותר. רבים מתחילים ב-8, פעם בשבוע. כמה לקח ללקוח האחרון שלך?' : 'אצלך לא מוכרים מפגשים. אומרים מה מקבלים, ותוך כמה ימים.')],
  [/מתחר|שונה (מ|אצל)|מיוחד|בידול|למה (שיבחרו|שיבואו|דווקא|אני)|יש (עוד )?הרבה כמוני/, ({ a }) => (has(a.why) ? `אמרת: ${q(a.why, 50)}. זה כבר משהו. להוסיף משפט אחד: מה הלקוח מרוויח מזה.` : 'לא צריך להיות הכי טוב. צריך להיות הכי מתאים לאדם אחד. מה עברת, או מה אתה רואה, שאחרים לא?')],
  [/אין לי (ניסיון|המלצות|לקוחות|עדויות)|בלי (ניסיון|המלצות)|רק (מתחיל|התחלתי)|תעודה|תואר/, ({ a }) => `אומרים את האמת: "אני בהתחלה, ולכן הראשונים מקבלים ממני הכי הרבה". ${has(a.why) ? `ויש לך גם ${q(a.why, 40)}.` : 'שניים ראשונים מספיקים, כדי שיהיה על מי לספר.'}`],
  [/מתבייש|מפחד|פחד|חושש|לא נעים|לוחץ|חפרן|להציק|ביטחון|קשה לי (למכור|לדבר|לפנות)|שונא למכור/, ({ a }) => `זה טבעי. לא מוכרים, שואלים. ${has(a.pain) ? `מספרים מה אתה רואה אצל אחרים, ${q(a.pain, 48)}, ושואלים אם זה מוכר.` : 'למשל: "מה הכי קשה לך עם זה היום?"'} ואז מקשיבים. מתחילים ממישהו שנוח לך איתו.`],
  [/כמה .*(יש (בישראל|בארץ|כאלה)|בישראל|בארץ|גדול השוק)/, () => 'מספר בדוק אין לי, ואני לא ממציא. בהתחלה גם לא צריך אותו: אם עולים לך 3 שמות של אנשים כאלה, יש עם מה להתחיל.'],
  [/שאר הלקוחות|(ה|ל)אחרים|לוותר|מפספס|להפסיד/, ({ a }) => `לא מוותרים על אף אחד. הם עדיין יכולים לקנות. רק המשפט הראשון מדבר אל ${has(a.who) ? q(a.who, 34) : 'אדם אחד'}.`],
  [/קטן מדי|קטן\?|מעט (אנשים|מדי)|מצומצם|מספיק (אנשים|לקוחות|גדול)|לא מספיק אנשים/, () => 'צריך כמה לקוחות בחודש, לא אלפים. אם עולים לך 3 שמות בראש, זה מספיק גדול.'],
  [/לוגו|אתר|דף נחיתה|דף (עסקי|אינטרנט)|כרטיס ביקור|(^|\s)שם לעסק|(^|\s)בוט(\s|$)/, () => 'את זה בונים ביחד אחר כך, בשלבים. ללקוח הראשון זה לא חסר. מספיקה הודעה אחת טובה.'],
  [/תוכן|פוסט|סרטונ|רילס|סטורי/, ({ a }) => `פוסט טוב מתחיל במשפט שהם אומרים בעצמם${has(a.pain) ? `. אצלך: ${q(a.pain, 54)}` : ''}. ואחריו עצה אחת קטנה. חודש שלם של תוכן נבנה בשלב 10.`],
  [/איפה|מאיפה|להשיג|להביא (לקוח|אנשים)|לקוחות חדשים|לפרסם|פרסום|שיווק|פייסבוק|אינסטגרם|טיקטוק|גוגל|קבוצ/, ({ a, at, said }) => {
    const l = whereList(a);
    const mine = said?.where?.t;
    if (at === 'where') return { bot: `מקום אחד מספיק. הייתי מתחיל כאן: ${l[0].t}. ${l[0].why}`, use: { on: 'where', v: l[0].t, label: 'לענות את זה' } };
    return mine ? `אמרת ${q(mine)}. שם הייתי מתחיל. ואם צריך עוד מקום: ${(l.find((o) => o.t !== mine) || l[0]).t}.` : `מקום אחד, לא חמישה. הייתי מתחיל כאן: ${l[0].t}. ${l[0].why} אחר כך: ${l[1].t}.`;
  }],
  [/הכריש(ים|ה)?|מה הם (ישאלו|יגידו|ירצו)|לשכנע אותם/, (ctx) => `הם מחפשים שני דברים: שיהיה ברור למי זה, ושיהיה קשה להגיד לא. ${gapOf(ctx)}`],
  [/מה (אומרים|להגיד|לומר|אני אומר|אני אגיד|כותבים|לכתוב|עונים|לענות)|איך (פותחים|מתחילים|להתחיל|אומרים|לפתוח|לדבר)/, (ctx) => {
    const { at, a, lines } = ctx;
    if (['who', 'pain', 'where', 'think'].includes(at)) return idea(ctx, []);
    const open = lines?.open || (has(a.pain) ? a.pain : '');
    return open ? `פותחים בבעיה, לא בעצמך: ${q(open, 80)}. ואז שואלים אם זה מוכר, ומקשיבים.` : 'פותחים בבעיה של הלקוח, לא בעצמך. ואז שאלה אחת, ומקשיבים.';
  }],
  [/מתנגד|התנגדות|לא (צריך|מעוניין|רוצה)|כבר יש לי/, ({ a }) => ((o) => `ההתנגדות שהכי תשמע: "${o.q}" עונים: "${o.reply}"`)(objectionOf(a))],
];
const PICK = /את מי|איזה|איזו|במי|לבחור|להתמקד|נישה|מה (היית|אתה) (בוחר|עונה|אומר|עושה|ממליץ|מציע)|ממליץ/;
const MORE = /רעיון|רעיונות|תציע|דוגמ|אפשרות|אפשרויות|לא יודע|אין לי מושג|תעזור|נתקע/;
const REVIEW = /מה דעתך|מה אתה חושב|זה טוב|טוב ככה|מה (חסר|לשפר|לשנות|לתקן)|תשפר|לשפר|מספיק טוב|נכון ככה/;
const DO_IT = /(תכתוב|תעשה|תבחר|תמלא|תחליט)( לי| את זה| במקומי|$|\s)/;
const ABOUT = /(?:מה (?:דעתך|אתה (?:חושב|אומר)) על|מה עם|ומה לגבי|לגבי|אולי|ואם (?:אני )?(?:אבחר|אלך על|אגיד|אענה|אכתוב)(?: ב)?|אפשר (?:לבחור|להגיד|לענות|לכתוב)|חשבתי על)\s+(.+?)\??$/;

function message(ctx, t) {
  const { a, to, kind } = ctx;
  const m = (tone) => messageOf(a, to, kind, tone);
  if (/קצר|ארוכ|לקצר|תוריד/.test(t)) return { bot: 'בטח. ככה זה קצר יותר:', msg: m('short') };
  if (/אישי|חם|חמה|חברי|פחות (רשמי|שיווקי|מכירתי)|רשמי|זורם/.test(t)) return { bot: 'פותחים בו, ורק אחר כך בעסק:', msg: m('warm') };
  if (/תכתוב|ננסח|נסח|נוסח|אחרת|תשנה|לשנות/.test(t)) return { bot: 'הנה דרך אחרת להגיד את אותו דבר:', msg: m('warm') };
  if (/כמה (הודעות|אנשים)|לכולם|תפוצה|רשימ/.test(t)) return { bot: 'אחת עכשיו, ועוד שתיים מחר. לכל אדם בשם שלו. הודעה שנשלחת לכולם נראית כמו פרסומת.' };
  if (/למי|את מי|לשלוח ל|איזה חבר/.test(t)) return { bot: `מישהו שדיברת איתו בחודש האחרון${ctx.said?.where ? `, או מישהו משם: ${short(ctx.said.where.t, 40)}` : ''}. השם הראשון שעלה לך הוא הנכון.` };
  if (/מתי|באיזו שעה|איזה יום/.test(t)) return { bot: 'היום. בשעה שגם אתה היית עונה לחבר. עדיף הודעה אחת עכשיו, מהודעה מושלמת מחר.' };
  return null;
}

// The partner without the model.
export function answerOf(text, ctx, log = []) {
  const t = clean(text);
  const wrap = (x) => (typeof x === 'string' ? { bot: x } : x);
  const said = log.filter((m) => m.bot).map((m) => m.bot);
  const again = (x) => (x && said.includes(x.bot) ? { bot: `זו עדיין התשובה שלי. ${gapOf(ctx)}` } : x);
  // What we wait for in this place, even when it looks like a question or starts with "אם".
  const plain = !/\?/.test(t);
  if (ctx.at === 'offer' && plain && (/^(ב-?|המחיר |מחיר )?[\d,]{2,7}\s*(₪|ש"ח|שח|שקלים|שקל)?$/.test(t) || (SAFE.test(t) && t.split(/\s+/).length > 3))) return again(check(ctx, t));
  if (ctx.at === 'think' && /\?/.test(t) && !/היית|לתת|אפשר|כדאי|צריך ל|עונים|אומרים|להגיד|לענות|הנחה/.test(t) && !weakAnswer('think', t, ctx.a)) return again(check(ctx, t));
  if (mash(t)) return { bot: 'לא הבנתי. אפשר לכתוב לי את זה במילים אחרות?' };
  if (/^(היי|הי|שלום|אהלן|מה נשמע|מה קורה)( כריש)?[\s?!]*$/.test(t)) return { bot: `היי ${ctx.a.name || ''}, אני כאן. מה מטריד אותך?`.replace(' ,', ',') };
  if (/^(תודה|מעולה|אחלה|סבבה|יופי|מצוין|הבנתי|אוקיי|אוקי)/.test(t) && t.split(/\s+/).length < 4) return { bot: 'בשמחה. אני כאן אם צץ עוד משהו.' };
  if (ctx.at === 'msg') {
    const m = message(ctx, t);
    if (m) return again(m);
  }
  const mine = t.match(ABOUT)?.[1];
  if (mine && mine.split(/\s+/).length < 14 && !/^(זה|ההצעה|המחיר|ההודעה|הפיץ')$/.test(mine)) {
    const c = check(ctx, clean(mine));
    if (c) return again(c);
  }
  if (DO_IT.test(t) && ['who', 'pain', 'offer'].includes(ctx.at)) return ((x) => ({ ...x, bot: `אני לא אחליט במקומך, כי רק אתה מכיר אותם. אבל אני אתן כיוון. ${x.bot}` }))(idea(ctx, log));
  if (REVIEW.test(t)) return again({ bot: ctx.at === 'msg' ? 'ההודעה טובה: היא אישית, קצרה, ושואלת דבר אחד. הייתי רק מוסיף את השם שלו ושולח.' : gapOf(ctx) });
  // A statement and not a question, where we wait for his answer: it is his idea, and we check it.
  if (!ASKS.test(t) && !dunno(t)) {
    const c = check(ctx, t);
    if (c) return again(c);
  }
  for (const [re, say] of TOPICS) if (re.test(t)) return again(wrap(say(ctx, t)));
  if (PICK.test(t) || MORE.test(t) || dunno(t)) return idea(ctx, log);
  if (/בעיה|כואב|קושי|קשה להם/.test(t)) return again({ bot: has(ctx.a.pain) ? `הבעיה שבחרת: ${q(ctx.a.pain, 60)}. אם אתה שומע את זה שוב ושוב, היא הנכונה.` : 'בוחרים את המשפט ששמעת הכי הרבה פעמים. תיזכר בשיחה האחרונה עם לקוח.' });
  if (/כמה זמן|מתי/.test(t)) return again({ bot: 'צעד ראשון אפשר היום: הודעה אחת לאדם אחד. כל השאר נבנה אחריה.' });
  return { bot: `על זה במוקאפ אני עוד לא יודע לענות. במערכת אענה על כל שאלה. ובינתיים, מה שהכי דחוף אצלך: ${gapOf(ctx)}`, blank: true };
}

// The one door. The ready questions have a ready answer; everything else is free.
export async function ask(text, ctx, log = [], ready = []) {
  const r = ready.find((x) => x.q === text);
  if (r) return { bot: r.bot, msg: r.msg };
  if (hasAI()) {
    try {
      return await chatAI(text, ctx, log);
    } catch (e) {
      console.warn('chat', e);
    }
  }
  return answerOf(text, ctx, log);
}
