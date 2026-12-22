// What we already know (Amit 15.12): everything the visitor said in the pitch and to the sharks, put in the
// right place in the free chapters and after them. One function, bizOf(s), reads the whole state and gives
// each step its products, client, answers, costs and plan. Nothing is asked twice, and nothing of the demo
// shows up in another business. In the system the model does this from the same answers.
import { picks, joinHe, isDemoField, objectionOf, LADDER, CORE, STEP4, STEP5, MIX, MONTH_TASKS, BOT, PRICE_ASK } from './data.js';
import { fieldOf, whereOf } from './ideas.js';

const clean = (v) => String(v || '').trim().replace(/[.\s]+$/, '');
export const FROM_PITCH = 'מהפיץ\' שלך';
const FROM_STAGE = 'מהתיקון שלנו לפיץ\'';

// "איך זה עובד" → kinds of products.
const KINDS = [
  ['process', /תהליך|תוכנית|ליווי|\d+\s*(מפגשים|פגישות|אימונים|שבועות)/],
  ['camp', /מחנ|סדנ|הרצא/],
  ['group', /קבוצ/],
  ['online', /אונליין|זום|מרחוק|דיגיטל/],
  ['personal', /אישי|פרטי|אחד על אחד|פגיש|אימונ/],
];
const PRICE = /\s*(?:ב-?\s?)?(\d[\d,]{1,6})\s*(?:₪|ש"ח|שח|שקל)/;
const kindOf = (t) => KINDS.find(([, re]) => re.test(t))?.[0] || 'own';
const CORE_ORDER = ['process', 'personal', 'own', 'online', 'group', 'camp'];

export function bizOf(s) {
  const a = s.a || {};
  const said = Object.fromEntries(Object.entries(s.said || {}).filter(([, x]) => x?.t)); // an unanswered question is not an answer
  const edits = s.edits || {};
  const demo = isDemoField(a);
  const f = fieldOf(a);
  const name = clean(a.name) || 'יואב';
  const field = clean(a.field);
  const train = ['football', 'fitness'].includes(f.id);
  const ses = train ? ['אימון', 'אימונים'] : ['פגישה', 'פגישות'];
  const intro = train ? 'אימון היכרות' : 'פגישת היכרות';

  // ---- products: the core one comes from "איך זה עובד"; the rest of it opens the ladder.
  const hows = (a.how ? picks('how', a.how) : []).map((t) => ({ t, kind: kindOf(t) }));
  const has = (k) => hows.some((h) => h.kind === k);
  const core = CORE_ORDER.map((k) => hows.find((h) => h.kind === k)).find(Boolean) || { t: '', kind: 'personal' };
  const body = demo
    ? { personal: '12 אימונים אישיים', group: '12 שבועות בקבוצה קטנה', camp: 'מחנה של 4 בקרים', online: '12 אימונים אונליין' }[core.kind] || clean(core.t.replace(PRICE, ''))
    : { personal: `10 ${ses[1]} אישיות`.replace('אימונים אישיות', 'אימונים אישיים'), group: '10 מפגשים בקבוצה קטנה', camp: 'סדנה של יום אחד', online: `10 ${ses[1]} אונליין` }[core.kind] || clean(core.t.replace(PRICE, ''));
  const autoName = demo ? `השחקן הבא: ${body}` : field && field.split(/\s+/).length <= 4 ? `${field}: ${body}` : body;
  const coreName = edits.core || autoName;
  const coreShort = edits.core || (demo ? 'השחקן הבא' : body);

  const pool = demo
    ? LADDER
    : [
        { id: 'intro', name: intro, kind: 'כניסה', price: 150, unit: '', why: 'הדרך הקלה להגיד כן' },
        { id: 'group', name: 'קבוצה קטנה, פעם בשבוע', kind: 'מתמשך', price: 320, unit: ' לחודש', why: 'הכנסה שחוזרת כל חודש' },
        { id: 'camp', name: 'סדנה של ערב אחד', kind: 'ביניים', price: 190, unit: '', why: 'מכניסה הרבה אנשים בבת אחת' },
      ];
  const one = { id: 'one', name: `${ses[0]} ${train ? 'אישי' : 'אישית'} אחת`.replace('אישי אחת', 'אישי אחד'), kind: 'ביניים', price: 350, unit: '', why: 'למי שרוצה רק אותך' };
  const grows = said.scale ? ['group', ...(demo ? ['camp'] : [])] : [];
  const ladder = pool
    .map((p) => (p.id === core.kind ? one : p))
    .map((p) => ({ ...p, from: (p.id === 'one' ? false : has(p.id)) ? 'משלב 2' : grows.includes(p.id) ? FROM_STAGE : null }));
  const basket = s.basket || [];
  const inBasket = ladder.filter((p) => basket.includes(p.id));

  // A price that was already said in the pitch or on the stage.
  const told = [a.offer, a.why, a.how, a.pain, ...Object.values(said).map((x) => x.t)].join(' ').match(PRICE);
  const toldPrice = told ? Number(told[1].replace(/,/g, '')) : null;

  // ---- the client
  const ob = objectionOf(a);
  const row = (id, k, v, from) => ({ id, k, v: edits[id] || v, from });
  const client = [
    row('moment', 'הרגע שבו הם מחפשים', said.moment?.t || (demo ? STEP4.moment : `כשזה קורה שוב: ${clean(a.pain)}.`), said.moment && FROM_STAGE),
    row('where', 'איפה הם נמצאים', said.where?.t || whereOf(a), said.where && FROM_STAGE),
    // "יש פניות, אבל לא סוגרים": the objection is the one the shark said, and the answer was prepared together.
    row('objection', 'ההתנגדות הכי נפוצה', said.think ? '"אני אחשוב על זה"' : `"${ob.q}"`, said.think && FROM_STAGE),
    row('reply', 'מה עונים עליה', said.think?.t || ob.reply, said.think && FROM_STAGE),
  ];
  const by_ = Object.fromEntries(client.map((r) => [r.id, r]));

  // ---- step 2: what the pitch already tells, beyond the 5 answers
  const years = Math.max(0, ...[...String(a.why || '').matchAll(/(\d+)\s*(?:שנים|שנות|שנה)/g)].map((m) => Number(m[1])));
  const payer = demo || f.id === 'parents' ? 'ההורים (לקוח פרטי)' : f.id === 'business' ? 'העסק (לקוח עסקי)' : 'הלקוח עצמו (לקוח פרטי)';

  // ---- money
  const online = has('online') && !has('personal') && !has('group');
  const fixed = demo
    ? STEP5.fixed
    : [online ? { k: 'זום', v: 60 } : { k: train ? 'סטודיו לפי שעה' : 'חדר לפי שעה', v: 900 }, ...STEP5.fixed.slice(1)];
  const mixOf = (id) => (id === 'one' ? { n: 4, what: `${ses[1]} בודדות`.replace('אימונים בודדות', 'אימונים בודדים') } : demo ? MIX[id] : { n: MIX[id].n, what: { intro: train ? 'אימוני היכרות' : 'פגישות היכרות', group: 'אנשים בקבוצה', camp: 'משתתפים בסדנה' }[id] });
  const mix = [
    { n: MIX.core.n, what: `${demo ? 'משפחות' : 'לקוחות'} ב"${coreShort}"`, sum: MIX.core.n * (s.price || 0) },
    ...inBasket.map((p) => ({ ...mixOf(p.id), sum: mixOf(p.id).n * p.price })),
  ];

  const why = joinHe(picks('why', a.why));
  const proof = said.proof ? { t: said.proof.t, from: FROM_STAGE } : null;
  return {
    demo, name, field, intro,
    title: demo && name === 'יואב' ? 'יואב רז · אימוני כדורגל' : `${name}${field ? ` · ${field}` : ''}`,
    unit: demo ? 'משפחות' : 'לקוחות',
    core: { name: coreName, short: coreShort, said: clean(core.t), kind: CORE.kind, note: CORE.note },
    ladder, inBasket, toldPrice, proof, client, payer, years, fixed, mix,
    fixedSum: fixed.filter((x) => !(s.offFixed || []).includes(x.k)).reduce((t, x) => t + x.v, 0),
    priceHint: demo ? PRICE_ASK.hint : 'במוקאפ: דוגמאות. במערכת: מחירי השוק בתחום שלך',
    tasks: demo ? MONTH_TASKS : MONTH_TASKS.map((t) => ({ ...t, t: t.any || t.t })),
    bot: demo && /יואב/.test(name)
      ? { ...BOT, who: 'הורה', busy: 'באימון', away: 'על המגרש' }
      : {
          ...BOT,
          who: demo ? 'הורה' : 'לקוח', busy: train ? 'באימון' : 'בפגישה', away: train ? 'באימון' : 'בפגישה',
          first: { me: 'היי, ראיתי את הדף שלך. זה מתאים גם לי?', bot: `זה נבנה בדיוק בשביל ${clean(a.who)}. אפשר להתחיל ב${intro}, 150 ₪. לקבוע?` },
          asks: [
            { q: 'כמה זה עולה?', bot: `"${coreShort}": {price}, אפשר ב-3 תשלומים.${proof ? ` ${proof.t}` : ''}` },
            { q: 'יש עוד הרבה שעושים את זה. למה דווקא אצלכם?', bot: why ? `${why}. וזה בדיוק מה שמקבלים כאן.` : by_.reply.v },
            { q: `אפשר לקבוע ${intro}?`, bot: 'בטח. יש מקום ביום שלישי ב-17:00 או ביום חמישי ב-16:30. מה מתאים?', lead: true },
          ],
        },
  };
}

// For the home page and the top of each step: what is already in, and what is still asked.
export function knownIn(n, s) {
  const b = bizOf(s);
  if (n === 1) return { in: [b.field], left: [] };
  if (n === 2) return { in: ['התחום', 'הלקוח', 'הבעיה', 'מה מייחד', ...(s.a.how ? ['איך זה עובד'] : []), 'מי משלם', ...(b.years ? ['הניסיון'] : []), ...(s.hours ? ['שעות בשבוע'] : [])], left: [...(s.a.how ? [] : ['איך זה עובד']), ...(s.hours ? [] : ['שעות בשבוע'])] };
  if (n === 3) {
    const more = b.ladder.filter((p) => p.from).map((p) => p.name.split(/[:,]/)[0]);
    return { in: ['המוצר המרכזי', ...more, ...(b.proof ? ['איך רואים שזה עובד'] : []), ...(s.price || b.toldPrice ? ['המחיר'] : [])], left: [...(s.price || b.toldPrice ? [] : ['המחיר']), ...(more.length || s.basket?.length ? [] : ['מוצר משלים'])] };
  }
  if (n === 4) {
    const mine = b.client.filter((r) => r.from || s.drafts?.includes(r.id));
    return { in: ['הלקוח', 'הכאב', ...mine.map((r) => SHORT[r.id])], left: b.client.filter((r) => !mine.includes(r)).map((r) => SHORT[r.id]) };
  }
  return { in: [...(s.price ? ['המחירים'] : []), ...(s.hours ? ['השעות'] : []), 'ההוצאות (טיוטה)'], left: [...(s.stage ? [] : ['איפה העסק עומד']), ...(s.goal ? [] : ['היעד']), ...(s.cash == null ? ['הכסף של היום'] : [])] };
}
const SHORT = { moment: 'מתי הם מחפשים', where: 'איפה הם נמצאים', objection: 'ההתנגדות', reply: 'התשובה להתנגדות' };
