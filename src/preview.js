// The partner's offer (Amit 16.12): everything the system builds, shown one by one, for 1 ₪; the payment opens on
// this same screen (PayDialog in deal.js). A rail of 12 products (steps 3-14, the same 12 the sharks asked for);
// the open one shows what the pitch gave (from), the finished product as a simulation, and what gets developed
// in that step. It plays by itself until touched,
// and ends on one screen with all 12 together (allview.js, Amit 16.12). All the simulations are the demo's (persona.md).
// extra = what is NOT in the 1 ₪: said right there, never only in the small print.
import { html, useState, useEffect, Icon, cx, money } from './lib.js';
import { SharkAvatar } from './components.js';
import { HERO, LADDER, NEEDS, PRICE, REMINDER, FIRST_CHARGE, isDemoField } from './data.js';
import { Sim } from './pitch.js';
import { AllView } from './allview.js';

// The rail speaks in the sharks' own words, so it is clearly the same 12 things.
const ASKED = Object.fromEntries(NEEDS.flatMap((n) => n.items.map((x) => [x.step, x.t])));

const LOGO = 'assets/user/logo-football.png';
const P = 'rounded-2xl bg-white ring-1 ring-line';

// ---------- the simulations ----------
function Niche() {
  const rings = [
    ['ילדים', 'h-[290px] w-[290px] bg-brand-100', 'top-3'],
    ['בני 9-13 במחלקת נוער', 'h-[218px] w-[218px] bg-brand-200', 'top-4'],
    ['מתאמנים ועדיין על הספסל', 'h-[146px] w-[146px] bg-brand-600 text-white', 'top-[52px] px-4 leading-tight'],
  ];
  return html`<div class="flex flex-wrap items-center justify-center gap-5">
    <div class="relative grid h-[290px] w-[290px] shrink-0 place-items-center">
      ${rings.map(([t, box, at], i) => html`<div key=${t} class=${cx('ring-in absolute grid rounded-full', box)} style=${{ animationDelay: `${i * 420}ms` }}><span class=${cx('absolute inset-x-0 text-center text-[14px] font-bold', at)}>${t}</span></div>`)}
    </div>
    <dl class="min-w-[210px] max-w-[270px] flex-1 space-y-3 text-[15px] leading-snug">
      ${[['הרגע שבו הם מחפשים', 'חודש לפני מבחני מעבר שנתון'], ['איפה הם נמצאים', 'קבוצות הורים בוואטסאפ, וליד המגרש בשבת'], ['מה עוצר אותם', '"הוא כבר מתאמן 3 פעמים בשבוע"']].map(([k, v], i) => html`<div key=${k} class="rise" style=${{ animationDelay: `${900 + i * 200}ms` }}><dt class="text-[13px] font-bold text-muted">${k}</dt><dd class="font-bold">${v}</dd></div>`)}
    </dl>
  </div>`;
}
function Basket() {
  const rows = [LADDER[0], LADDER[1], LADDER[2], { id: 'core', name: 'השחקן הבא: 12 אימונים אישיים', kind: 'המוצר המרכזי', price: 2700, unit: '' }];
  return html`<ol class="mx-auto flex w-full max-w-[520px] flex-col gap-2">
    ${rows.map((r, i) => html`<li key=${r.id} class=${cx('rise flex items-center gap-3 rounded-2xl px-4 py-3 ring-1', r.id === 'core' ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-line')} style=${{ animationDelay: `${i * 180}ms`, marginInlineEnd: `${(3 - i) * 7}%` }}>
      <span class="min-w-0 flex-1"><b class="block text-[16px] leading-tight">${r.name}</b><small class=${cx('text-[13px] font-semibold', r.id === 'core' ? 'text-white/80' : 'text-muted')}>${r.kind}</small></span>
      <b class=${cx('whitespace-nowrap font-display text-[19px] font-black', r.id !== 'core' && 'text-money')}>${money(r.price)}${r.unit && html`<small class="text-[12px]">${r.unit}</small>`}</b>
    </li>`)}
  </ol>`;
}
function Numbers() {
  const bar = (label, v, h, cls, d) => html`<div class="flex w-[104px] flex-col items-center justify-end"><b class="mb-1 font-display text-[18px] font-black">${money(v)}</b><span class=${cx('grow w-full rounded-t-xl', cls)} style=${{ height: `${h}px`, transformOrigin: 'bottom', animationDelay: `${d}ms` }}></span><span class="mt-1.5 text-center text-[13px] font-bold leading-tight text-ink-2">${label}</span></div>`;
  return html`<div class="flex flex-wrap items-end justify-center gap-x-10 gap-y-4">
    <div class="flex items-end gap-4">${bar('רק אימונים אישיים', 10800, 133, 'bg-brand-200', 0)}${bar('עם כל הסל', 16260, 200, 'bg-brand-600', 260)}</div>
    <ul class="space-y-2.5 text-[15px] font-bold">${[['15', 'פניות בשבוע'], ['8', 'שיחות'], ['3', 'לקוחות חדשים']].map(([n, t]) => html`<li key=${t} class="flex items-center gap-3"><span class="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 font-display text-[20px] font-black text-brand-600">${n}</span>${t}</li>`)}</ul>
  </div>`;
}
const Brand = () => html`<div class="flex flex-wrap items-center justify-center gap-6">
  <div class="logo-in grid h-[230px] w-[230px] place-items-center rounded-3xl bg-white p-5 ring-1 ring-line"><img src=${LOGO} alt="לוגו נאמבר וואן" class="max-h-full max-w-full" /></div>
  <div class="rise space-y-3" style="animation-delay:.4s"><p class="font-display text-[36px] font-black leading-none text-[#2f346f]">נאמבר וואן</p><p class="text-[19px] font-semibold">הופכים כישרון ליכולת</p><div class="flex gap-2">${['#2f346f', '#b73833', '#3f5792'].map((c) => html`<span key=${c} class="h-10 w-10 rounded-full ring-2 ring-white shadow" style=${{ background: c }}></span>`)}</div></div>
</div>`;
const Messages = () => html`<div class="mx-auto max-w-[540px] space-y-3">
  <p class="write-in rounded-2xl bg-[#2f346f] px-5 py-4 text-center font-display text-[23px] font-black leading-snug text-white">הופכים כישרון ליכולת, ועולים להרכב.</p>
  ${[['"2,700 ₪ זה הרבה"', '225 ₪ לאימון אישי, עם דו״ח כל 4 שבועות.'], ['"הוא כבר מתאמן בקבוצה"', 'בקבוצה מסתכלים על 20. כאן רק עליו.'], ['"ניסינו, ולא ראינו שינוי"', 'האימון הראשון עלינו. לא מתאים? הכסף חוזר.']].map(([q, v], i) => html`<div key=${q} class=${cx(P, 'rise flex flex-wrap gap-x-3 px-4 py-2.5 text-[15px]')} style=${{ animationDelay: `${400 + i * 180}ms` }}><span class="w-[178px] shrink-0 font-semibold text-muted">${q}</span><b class="min-w-0 flex-1 basis-[200px]">${v}</b></div>`)}
</div>`;
const Offer = () => html`<div class=${cx(P, 'mx-auto max-w-[470px] p-5')}>
  <p class="font-display text-[27px] font-black leading-none">השחקן הבא</p><p class="mb-3 mt-1 text-[16px] font-bold text-brand-700">12 שבועות, עד שהוא נלחם על מקום בהרכב</p>
  <ul class="divide-y divide-dashed divide-line text-[15px]">${[['בדיקת השחקן', 450], ['התוכנית של השחקן הבא', 900], ['12 שבועות על המגרש', 3000], ['15 דקות בחצר', 300], ['הדו״ח החודשי', 240], ['4 בונוסים', 720]].map(([t, v], i) => html`<li key=${t} class="rise flex justify-between py-1.5" style=${{ animationDelay: `${i * 110}ms` }}><span class="font-semibold">${t}</span><span class="text-muted">${money(v)}</span></li>`)}</ul>
  <p class="mt-3 flex items-baseline justify-between"><span class="text-[16px] font-bold">שווי <s class="text-muted">5,610 ₪</s></span><b class="font-display text-[30px] font-black text-money">2,700 ₪</b></p>
  <p class="mt-2 rounded-xl bg-money-50 px-3 py-2 text-[14px] font-bold text-money">האימון הראשון עלינו. לא מתאים? כל הכסף חוזר.</p>
</div>`;
const Page = () => html`<div class="mx-auto h-[372px] w-[200px] shrink-0 rounded-[30px] bg-[#1d2433] p-[7px] shadow-[0_18px_34px_-16px_rgba(29,36,51,.6)]">
  <div class="h-full w-full overflow-hidden rounded-[24px] bg-white"><div class="page-scroll">
    <div class="flex h-9 items-center gap-1.5 px-2.5"><img src=${LOGO} alt="" class="h-7 w-7 object-contain" /><b class="text-[11px] text-[#2f346f]">נאמבר וואן</b></div>
    <div class="relative h-[208px] bg-[#2f346f]"><img src=${HERO} alt="" onError=${(e) => (e.currentTarget.style.display = 'none')} class="absolute inset-0 h-full w-full object-cover" /><span class="absolute inset-0" style=${{ background: 'linear-gradient(180deg, #2f346f33, #2f346ff2)' }}></span><div class="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 px-3 pb-3 text-white"><b class="font-display text-[18px] font-black leading-tight">הופכים כישרון ליכולת</b><span class="w-fit rounded-full bg-[#b73833] px-3 py-1 text-[10.5px] font-bold">לאימון היכרות</span></div></div>
    <ul class="space-y-1.5 px-3 py-3 text-[11px] font-semibold">${['אימון אישי בכל שבוע', 'ניתוח וידאו של משחק ליגה', 'דו״ח להורים כל 4 שבועות'].map((t) => html`<li key=${t} class="flex items-center gap-1.5"><span class="h-1.5 w-1.5 rounded-full bg-[#b73833]"></span>${t}</li>`)}</ul>
    <div class="mx-3 rounded-xl bg-[#eef0f8] p-3 text-[11px]"><b class="block text-[12px] text-[#2f346f]">השחקן הבא</b>12 אימונים אישיים<b class="mt-1 block font-display text-[16px] text-money">2,700 ₪</b></div>
    <div class="mx-3 mt-3 space-y-1.5 rounded-xl bg-[#2f346f] p-3 text-white"><b class="block text-[12px]">מתחילים באימון היכרות</b>${['שם', 'טלפון'].map((t) => html`<span key=${t} class="block rounded-md bg-white/95 px-2 py-1 text-[10px] text-muted">${t}</span>`)}<span class="block rounded-md bg-[#b73833] py-1 text-center text-[10.5px] font-bold">לשלוח</span></div>
    <div class="h-8"></div>
  </div></div>
</div>`;
const Content = () => html`<div class="flex flex-wrap items-center justify-center gap-5">
  <div class=${cx(P, 'w-[270px] overflow-hidden')}><p class="flex items-center gap-2 px-3 py-2.5 text-[13px] font-bold"><span class="grid h-7 w-7 place-items-center rounded-full bg-[#1877f2] text-[14px] font-black text-white">f</span>הורים לשחקני נוער · רמת השרון</p><div class="h-[112px] bg-cover bg-center" style=${{ backgroundImage: `url(${HERO})` }}></div><p class="px-3 pt-2.5 font-display text-[17px] font-black leading-snug">הוא מתאמן 3 פעמים בשבוע. אז למה הוא עדיין על הספסל?</p><p class="px-3 pb-3 pt-1 text-[13.5px] leading-snug text-ink-2">בשבת המאמן בוחר לפי 3 דברים שאף אחד לא מסביר לילד. הנה הראשון.</p></div>
  <div><p class="mb-2 text-[14px] font-bold">כל החודש, מוכן מראש</p><div class="grid grid-cols-7 gap-1.5">${Array.from({ length: 28 }, (_, i) => { const on = [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].indexOf(i); return html`<span key=${i} class=${cx('grid h-8 w-8 place-items-center rounded-lg', on < 0 ? 'bg-white ring-1 ring-line' : 'shelf-pop text-white', on >= 0 && ['bg-[#1877f2]', 'bg-[#c13584]', 'bg-[#0a66c2]'][on % 3])} style=${{ animationDelay: `${300 + Math.max(on, 0) * 90}ms` }}>${on >= 0 && html`<${Icon} name=${['image', 'video', 'file-text'][on % 3]} size=${15} />`}</span>`; })}</div><p class="mt-2 text-[13px] font-semibold text-muted">פייסבוק, אינסטגרם ולינקדאין</p></div>
</div>`;
const Week = () => html`<div class="mx-auto grid w-full max-w-[560px] grid-cols-5 gap-2">
  ${[['א׳', ['20 הודעות להורים', 'פוסט בקבוצה']], ['ב׳', ['4 שיחות היכרות']], ['ג׳', ['פולואפ ל-6', 'אימון היכרות']], ['ד׳', ['4 שיחות היכרות']], ['ה׳', ['2 סגירות', 'סיכום שבוע']]].map(([d, ts], i) => html`<div key=${d} class="rise" style=${{ animationDelay: `${i * 130}ms` }}><b class="mb-1.5 block text-center font-display text-[17px]">${d}</b><div class="min-h-[120px] space-y-1.5 rounded-2xl bg-white p-1.5 ring-1 ring-line">${ts.map((t, k) => html`<span key=${t} class=${cx('block rounded-lg px-1.5 py-2 text-center text-[13px] font-bold leading-tight', k ? 'bg-money-50 text-money' : 'bg-brand-50 text-brand-700')}>${t}</span>`)}</div></div>`)}
</div>`;
const Chat = ({ rows, wa }) => html`<div class=${cx('mx-auto flex w-full max-w-[430px] flex-col gap-2 rounded-3xl p-4', wa ? 'wa-screen' : 'bg-white ring-1 ring-line')}>
  ${rows.map(([me, t], i) => html`<span key=${t} class=${cx('rise text-[15px] leading-snug', wa ? cx('wa-bubble !text-[15px]', me ? 'wa-out' : 'wa-in') : cx('max-w-[84%] rounded-2xl px-3.5 py-2 font-semibold', me ? 'self-end bg-brand-600 text-white' : 'self-start bg-brand-50'))} style=${{ animationDelay: `${i * 420}ms` }}>${t}</span>`)}
</div>`;
const Practice = () => html`<div><${Chat} rows=${[[false, 'הילה: 2,700 ₪ זה הרבה כסף. ניסינו כבר מאמן פרטי.'], [true, 'מבין אותך. מה לא עבד שם?'], [false, 'האמת? אף אחד לא הסביר לנו מה הוא משפר.']]} /><p class="rise mx-auto mt-3 flex max-w-[430px] items-center gap-2.5 text-[15px] font-semibold" style="animation-delay:1.3s"><${SharkAvatar} size=${40} mood="happy" />שאלה מצוינת. עכשיו להראות לה את הדו״ח החודשי.</p></div>`;
const Bot = () => html`<${Chat} wa rows=${[[true, 'היי, הבן שלי בן 9. זה מתאים גם לו?'], [false, 'בדיוק בשביל זה. אפשר להתחיל באימון היכרות ובדיקת יכולות, 150 ₪. לקבוע?'], [true, 'כן! מתי יש מקום?'], [false, 'יום שלישי ב-17:00 או חמישי ב-16:30, ברמת השרון.']]} />`;
const Crm = () => html`<div class="mx-auto grid w-full max-w-[560px] grid-cols-3 gap-2.5">
  ${[['פנייה חדשה', [['קרן אוחיון', 'הילד בן 9, מהבוט'], ['ליאת ברגר', 'מדף הנחיתה']]], ['אחרי שיחה', [['הילה פרץ', 'הצעה נשלחה. לחזור היום'], ['דודי כהן', 'שיחה ביום ראשון']]], ['לקוחות', [['רונן שחר', '2,700 ₪ שולם'], ['אבי מזרחי', '320 ₪ לחודש']]]].map(([t, cs], i) => html`<div key=${t} class="rise" style=${{ animationDelay: `${i * 160}ms` }}><b class="mb-1.5 block text-[14px]">${t}</b><div class="space-y-2">${cs.map(([n, s]) => html`<div key=${n} class="rounded-xl bg-white p-2.5 ring-1 ring-line"><b class="block text-[15px] leading-tight">${n}</b><span class=${cx('text-[13px] font-semibold leading-tight', i === 2 ? 'text-money' : 'text-muted')}>${s}</span></div>`)}</div></div>`)}
</div>`;

// from = what the pitch already gave; deep = what gets developed in the step until it is sharp.
export const BUILT = [
  { step: 3, chap: 'שביל הכסף', name: 'סל מוצרים', icon: 'package', from: (a) => a.who, title: 'סל שלם, עם מחיר לכל דבר', deep: ['מחיר לפי השוק והשעות שלך', 'מוצר קל להתחיל ממנו', 'הכנסה שחוזרת כל חודש'], Sim: Basket },
  { step: 4, name: 'דיוק הנישה', icon: 'target', from: (a) => a.who, title: 'הלקוח האחד שקונה', deep: ['הרגע שבו הוא מחפש', 'המקום שבו הוא נמצא', 'מה עוצר אותו, ומה עונים'], Sim: Niche },
  { step: 5, name: 'העסק במספרים', icon: 'chart-column', from: '"כמה נשאר בסוף החודש?"', title: 'תוכנית עסקית, לא ניחוש', deep: ['כמה לקוחות צריך ליעד שלך', 'כל ההוצאות בפנים', 'יעד לכל שבוע'], Sim: Numbers },
  { step: 6, chap: 'המותג שלך', name: 'שם ולוגו', icon: 'palette', from: (a) => a.field, title: 'עסק עם שם שזוכרים', deep: ['שם וסלוגן מהסיפור שלך', 'לוגו', 'צבעים שנכנסים לכל מקום'], Sim: Brand },
  { step: 7, name: 'דף המסרים', icon: 'message-circle', from: (a) => a.why, title: 'המילים שמוכרות', deep: ['משפט אחד שמסביר הכול', 'תשובה לכל התנגדות', 'נכנס לכל דף, פוסט ושיחה'], Sim: Messages },
  { step: 8, name: 'הצעה מנצחת', icon: 'gift', from: (a) => a.pain, title: 'הצעה שקשה להגיד לה לא', deep: ['כל רכיב עם הערך שלו', 'בונוסים שעונים על התנגדות', 'אחריות שמורידה את הפחד'], Sim: Offer },
  { step: 9, name: 'דף נחיתה', icon: 'smartphone', from: 'הפתיחה של הפיץ\'', title: 'דף שעובד בשבילך גם בלילה', deep: ['הטקסט כבר כתוב', 'הצבעים והלוגו שלך', 'כל פנייה נכנסת לרשימה'], Sim: Page },
  { step: 10, chap: 'מביאים לקוחות', name: 'מכונת תוכן', icon: 'calendar-days', from: (a) => a.pain, title: 'חודש של תוכן, מוכן', deep: ['פוסטים שמדברים ללקוח שלך', 'לוח לכל החודש', 'מותאם לכל רשת'], Sim: Content },
  { step: 11, name: 'לקוחות משלמים', icon: 'footprints', from: 'השעות שיש לך בשבוע', title: 'מה עושים ביום ראשון בבוקר', deep: ['משימות לפי השעות שלך', 'יעד פניות, שיחות וסגירות', 'השבוע הבא לומד מהשבוע הזה'], Sim: Week },
  { step: 12, chap: 'מוכרים יותר', name: 'חדר התרגול', icon: 'mic', from: 'השאלות של הכרישים', title: 'מתאמנים לפני השיחה האמיתית', deep: ['לקוחות מדומים מהתחום שלך', 'ההתנגדויות שבאמת ישאלו', 'משוב אחרי כל שיחה'], Sim: Practice },
  { step: 13, name: 'בוט לווצאפ', icon: 'bot', from: 'כל מה שבנינו עד כאן', title: 'עונה גם כשאין לך זמן', deep: ['יודע את המחירים והשעות', 'עונה על התנגדויות', 'קובע שיחה במקומך'], extra: `בונים ומנסים אותו ב-1 ₪. החיבור לווצאפ של הלקוחות: תוספת, ${PRICE.bot} ₪ לחודש, רק אם רוצים.`, Sim: Bot },
  { step: 14, name: 'ניהול לקוחות', icon: 'users', from: 'כל פנייה שנכנסת', title: 'אף לקוח לא נופל בין הכיסאות', deep: ['כל הפניות במקום אחד', 'תזכורת למי לחזור היום', 'מי שילם, ומי עוד לא'], Sim: Crm },
];

function PriceCard({ name, onPay, onLater }) {
  return html`<aside class="rise relative rounded-3xl bg-white p-5 shadow-[0_20px_44px_-24px_rgba(45,62,102,.55)] ring-2 ring-brand-600">
    <p class="fb-eyebrow mb-1">ההצעה שלי ל${name || 'עסק שלך'}</p>
    <p class="flex items-baseline gap-2"><b class="font-display text-[62px] font-black leading-none text-brand-600">1 ₪</b><span class="text-[17px] font-bold leading-tight">לכל החודש<br />הראשון</span></p>
    <ul class="my-4 space-y-2 text-[16px] font-semibold">${['כל 12 הדברים, עד הסוף', 'אני בצד שלך, בכל שלב', 'ביטול בקליק, בכל רגע'].map((x) => html`<li key=${x} class="flex items-center gap-2"><${Icon} name="check" size=${18} class="shrink-0 text-brand-600" />${x}</li>`)}</ul>
    <button type="button" onClick=${onPay} class="fb-btn fb-btn-primary fb-btn-pencil inline-flex w-full items-center justify-center gap-2 !px-4 cursor-pointer"><${Icon} name="handshake" size=${22} />להתחיל ב-1 ₪</button>
    <ol class="mt-4 space-y-1 rounded-xl bg-canvas px-3 py-2.5 text-[14px]">
      ${[['היום', '1 ₪'], [REMINDER, 'תזכורת ממני'], [FIRST_CHARGE, `${PRICE.month} ₪ לחודש`]].map(([d, x]) => html`<li key=${d} class="flex justify-between"><b>${d}</b><span>${x}</span></li>`)}
    </ol>
    <button type="button" onClick=${onLater} class="mt-3 w-full text-center text-[14px] font-bold text-muted hover:text-brand-600 cursor-pointer">לא עכשיו</button>
  </aside>`;
}

const ALL = BUILT.length; // the last stop of the rail: everything on one screen
export function BigOffer({ a, seen, onSeen, onPay, onLater }) {
  const [at, setAt] = useState(seen ? ALL : 0);
  const [auto, setAuto] = useState(!seen);
  const whole = at === ALL;
  const it = BUILT[at];
  useEffect(() => {
    if (whole) return onSeen();
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => setAt((x) => x + 1), 4200);
    return () => clearTimeout(id);
  }, [at, auto]);
  // Keep the open product in view on the phone's rail (sideways only).
  useEffect(() => {
    const rail = document.querySelector('[data-rail]');
    const b = rail?.querySelector('[aria-selected="true"]');
    if (b && rail.scrollWidth > rail.clientWidth) rail.scrollBy({ left: b.getBoundingClientRect().left - rail.getBoundingClientRect().left - rail.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  }, [at]);
  const open = (k) => (setAuto(false), setAt(k));
  const again = () => (setAt(0), setAuto(true));
  return html`<div class="mx-auto max-w-[1280px] px-4 py-5 max-md:pb-28 md:px-7">
    <div class="mb-4 flex items-center gap-4">
      <${SharkAvatar} size=${84} mood="happy" />
      <div class="min-w-0">
        <h1 key=${whole} class=${cx('fb-h1 text-[27px] leading-tight md:text-[38px]', whole && 'pop-in')}>${whole ? 'הכול ביחד,' : 'כל מה שחסר כדי שיקנו,'} <span class="fb-marker">ב-1 ₪</span></h1>
        <p class="mt-1 text-[16px] text-ink-2 md:text-[17px]">${whole ? 'כל ה-12 על מסך אחד. נגיעה פותחת כל אחד מהם.' : 'אני בונה איתך את כל ה-12, מהפיץ\' שלנו.'}${!isDemoField(a) && ' ההדמיות כאן הן של יואב, מאמן כדורגל.'}</p>
      </div>
      ${whole && html`<button type="button" onClick=${again} class="ms-auto inline-flex shrink-0 items-center gap-1.5 text-[15px] font-bold text-brand-600 hover:underline cursor-pointer max-md:hidden"><${Icon} name="rotate-ccw" size=${16} />לראות שוב אחד אחד</button>`}
    </div>
    ${whole
      ? html`<div key="all" class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_272px]">
          <${AllView} items=${BUILT} asked=${ASKED} onOpen=${open} />
          <${PriceCard} name=${a.name} onPay=${onPay} onLater=${onLater} />
          <button type="button" onClick=${again} class="inline-flex items-center justify-center gap-1.5 text-[15px] font-bold text-brand-600 md:hidden"><${Icon} name="rotate-ccw" size=${16} />לראות שוב אחד אחד</button>
        </div>`
      : html`
    <div class="grid items-start gap-4 md:grid-cols-[196px_minmax(0,1fr)] lg:grid-cols-[196px_minmax(0,1fr)_272px]">
      <div data-rail role="tablist" aria-label="מה ייבנה" class="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-col md:gap-0.5 md:overflow-visible md:px-0">
        ${BUILT.map((b, k) => html`<button key=${b.step} type="button" role="tab" aria-selected=${k === at} onClick=${() => open(k)} class=${cx('relative flex shrink-0 items-center gap-2 overflow-hidden rounded-xl px-3 py-2 text-start text-[15px] font-bold cursor-pointer md:py-[7px]', k === at ? 'bg-brand-600 text-white' : 'bg-white ring-1 ring-line hover:bg-brand-50 md:bg-transparent md:ring-0')}>
          <${Icon} name=${b.icon} size=${18} class=${k === at ? '' : 'text-brand-600'} /><span class="whitespace-nowrap">${ASKED[b.step]}</span><${Icon} name="check" size=${16} class=${cx('ms-auto max-md:hidden', k === at ? 'text-white' : 'text-brand-600')} />
          ${k === at && auto && html`<span key=${at} class="rail-fill absolute inset-x-0 bottom-0 h-[3px] bg-gold"></span>`}
        </button>`)}
        <button type="button" role="tab" aria-selected="false" onClick=${() => open(ALL)} class="flex shrink-0 items-center gap-2 rounded-xl bg-white px-3 py-2 text-start text-[15px] font-bold text-brand-600 ring-[1.5px] ring-brand-600 hover:bg-brand-50 cursor-pointer md:mt-1.5 md:py-[7px]"><${Icon} name="layout-grid" size=${18} /><span class="whitespace-nowrap">הכול במסך אחד</span></button>
      </div>
      <section class="relative flex min-h-[500px] min-w-0 flex-col rounded-3xl bg-[#eef3fd] p-4 ring-1 ring-brand-200 md:p-5" onPointerDown=${() => setAuto(false)}>
        <div key=${`h${at}`} class="rise mb-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div><p class="text-[14px] font-bold text-muted">מבוסס על: <span class="text-ink-2">${typeof it.from === 'function' ? `"${it.from(a)}"` : it.from}</span></p><h2 class="font-display text-[23px] font-black leading-tight md:text-[27px]">${it.title}</h2></div>
          <${Sim} step=${it.step} name=${it.name} />
        </div>
        <div key=${at} class="flex min-h-[318px] flex-1 flex-col justify-center"><${it.Sim} /></div>
        <ul key=${`d${at}`} class="mt-4 grid gap-x-5 gap-y-1.5 text-[15px] font-bold md:grid-cols-3">${it.deep.map((t, i) => html`<li key=${t} class="rise flex items-center gap-2" style=${{ animationDelay: `${500 + i * 180}ms` }}><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-white"><${Icon} name="check" size=${14} /></span>${t}</li>`)}</ul>
        ${it.extra && html`<p class="rise mt-3 rounded-xl bg-warn-50 px-3 py-2 text-[14px] font-semibold text-warn">${it.extra}</p>`}
      </section>
      <div class="md:max-lg:col-span-2"><${PriceCard} name=${a.name} onPay=${onPay} onLater=${onLater} /></div>
    </div>`}
    <div class="pb-safe fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-line bg-white px-4 py-2.5 md:hidden">
      <span class="leading-tight"><b class="block font-display text-[20px] font-black">הכול ב-1 ₪</b><span class="text-[12px] text-muted">אחר כך ${PRICE.month} ₪ לחודש</span></span>
      <button type="button" onClick=${onPay} class="fb-btn fb-btn-primary fb-btn-pencil ms-auto !h-12 !px-6 !text-[17px] cursor-pointer">להתחיל</button>
    </div>
  </div>`;
}
