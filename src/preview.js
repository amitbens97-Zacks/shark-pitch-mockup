// The partner's offer (Amit 16.12): everything the system builds, shown one by one, for 1 ₪; the payment opens on
// this same screen (PayDialog in deal.js). A rail of 12 products (steps 3-14, the same 12 the sharks asked for);
// the open one shows what the pitch gave (from), the finished product at work (sims.js), and what gets developed
// in that step. It plays by itself until touched,
// and ends on one screen with all 12 together (allview.js, Amit 16.12). All the simulations show the visitor's own business (kits.js).
// extra = what is NOT in the 1 ₪: said right there, never only in the small print.
import { html, useState, useEffect, useMemo, Icon, cx } from './lib.js';
import { SharkAvatar } from './components.js';
import { NEEDS, PRICE, REMINDER, FIRST_CHARGE } from './data.js';
import { Sim } from './pitch.js';
import { AllView, PriceBand } from './allview.js';
import { SIMS } from './sims.js';
import { kitOf } from './kits.js';

// The rail speaks in the sharks' own words, so it is clearly the same 12 things.
const ASKED = Object.fromEntries(NEEDS.flatMap((n) => n.items.map((x) => [x.step, x.t])));

// from = what the pitch already gave; deep = what gets developed in the step until it is sharp.
export const BUILT = [
  { step: 3, chap: 'שביל הכסף', name: 'סל מוצרים', icon: 'package', from: (a) => a.who, title: 'סל שלם, עם מחיר לכל דבר', deep: ['מחיר לפי השוק והשעות שלך', 'מוצר קל להתחיל ממנו', 'הכנסה שחוזרת כל חודש'] },
  { step: 4, name: 'דיוק הנישה', icon: 'target', from: (a) => a.who, title: 'הלקוח האחד שקונה', deep: ['הרגע שבו הוא מחפש', 'המקום שבו הוא נמצא', 'מה עוצר אותו, ומה עונים'] },
  { step: 5, name: 'העסק במספרים', icon: 'chart-column', from: '"כמה נשאר בסוף החודש?"', title: 'תוכנית עסקית, לא ניחוש', deep: ['כמה לקוחות צריך ליעד שלך', 'כל ההוצאות בפנים', 'יעד לכל שבוע'] },
  { step: 6, chap: 'המותג שלך', name: 'שם ולוגו', icon: 'palette', from: (a) => a.field, title: 'עסק עם שם שזוכרים', deep: ['שם וסלוגן מהסיפור שלך', 'לוגו', 'צבעים שנכנסים לכל מקום'] },
  { step: 7, name: 'דף המסרים', icon: 'message-circle', from: (a) => a.why, title: 'המילים שמוכרות', deep: ['משפט אחד שמסביר הכול', 'תשובה לכל התנגדות', 'נכנס לכל דף, פוסט ושיחה'] },
  { step: 8, name: 'הצעה מנצחת', icon: 'gift', from: (a) => a.pain, title: 'הצעה שקשה להגיד לה לא', deep: ['כל רכיב עם הערך שלו', 'בונוסים שעונים על התנגדות', 'אחריות שמורידה את הפחד'] },
  { step: 9, name: 'דף נחיתה', icon: 'smartphone', from: 'הפתיחה של הפיץ\'', title: 'דף שעובד בשבילך גם בלילה', deep: ['הטקסט כבר כתוב', 'הצבעים והלוגו שלך', 'כל פנייה נכנסת לרשימה'] },
  { step: 10, chap: 'מביאים לקוחות', name: 'מכונת תוכן', icon: 'calendar-days', from: (a) => a.pain, title: 'חודש של תוכן, מוכן', deep: ['פוסטים שמדברים ללקוח שלך', 'לוח לכל החודש', 'מותאם לכל רשת'] },
  { step: 11, name: 'לקוחות משלמים', icon: 'footprints', from: 'השעות שיש לך בשבוע', title: 'מה עושים ביום ראשון בבוקר', deep: ['משימות לפי השעות שלך', 'יעד פניות, שיחות וסגירות', 'השבוע הבא לומד מהשבוע הזה'] },
  { step: 12, chap: 'מוכרים יותר', name: 'חדר התרגול', icon: 'mic', from: 'השאלות של הכרישים', title: 'מתאמנים לפני השיחה האמיתית', deep: ['לקוחות מדומים מהתחום שלך', 'ההתנגדויות שבאמת ישאלו', 'משוב אחרי כל שיחה'] },
  { step: 13, name: 'בוט לווצאפ', icon: 'bot', from: 'כל מה שבנינו עד כאן', title: 'עונה גם כשאין לך זמן', deep: ['יודע את המחירים והשעות', 'עונה על התנגדויות', 'קובע שיחה במקומך'], extra: `בונים ומנסים אותו ב-1 ₪. החיבור לווצאפ של הלקוחות: תוספת, ${PRICE.bot} ₪ לחודש, רק אם רוצים.` },
  { step: 14, name: 'ניהול לקוחות', icon: 'users', from: 'כל פנייה שנכנסת', title: 'אף לקוח לא נופל בין הכיסאות', deep: ['כל הפניות במקום אחד', 'תזכורת למי לחזור היום', 'מי שילם, ומי עוד לא'] },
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
export function BigOffer({ a, said, seen, onSeen, onPay, onLater }) {
  const [at, setAt] = useState(seen ? ALL : 0);
  const [auto, setAuto] = useState(!seen);
  const whole = at === ALL;
  const it = BUILT[at];
  const kit = useMemo(() => kitOf(a, said), [a, said]);
  const Product = !whole && SIMS[it.step];
  useEffect(() => {
    if (whole) return onSeen();
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => setAt((x) => x + 1), 5400);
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
      ${!whole && html`<${SharkAvatar} size=${84} mood="happy" />`}
      <div class="min-w-0">
        <h1 key=${whole} class=${cx('fb-h1 text-[27px] leading-tight md:text-[38px]', whole && 'pop-in')}>${whole ? 'הכול ביחד,' : 'כל מה שחסר כדי שיקנו,'} <span class="fb-marker">ב-1 ₪</span></h1>
        <p class="mt-1 text-[16px] text-ink-2 md:text-[17px]">${whole ? 'מה שהכרישים ביקשו, תנאי אחרי תנאי. נגיעה פותחת כל אחד.' : 'ככה זה ייראה בעסק שלך. בונים את כל ה-12 ביחד.'}</p>
      </div>
      ${whole && html`<button type="button" onClick=${again} class="ms-auto inline-flex shrink-0 items-center gap-1.5 text-[15px] font-bold text-brand-600 hover:underline cursor-pointer max-md:hidden"><${Icon} name="rotate-ccw" size=${16} />לראות שוב אחד אחד</button>`}
    </div>
    ${whole
      ? html`<div key="all"><${AllView} items=${BUILT} kit=${kit} onOpen=${open} /><${PriceBand} onPay=${onPay} onLater=${onLater} />
          <button type="button" onClick=${again} class="mt-4 inline-flex w-full items-center justify-center gap-1.5 text-[15px] font-bold text-brand-600 md:hidden"><${Icon} name="rotate-ccw" size=${16} />לראות שוב אחד אחד</button>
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
        <div key=${at} class="flex min-h-[318px] flex-1 flex-col justify-center"><${Product} k=${kit} /></div>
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
