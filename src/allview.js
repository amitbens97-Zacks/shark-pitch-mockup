// The end of the partner's offer (Amit 16.12): after the 12 products went by one after the other, all of them land
// on one screen: a small picture of each, its name in the sharks' words, and what it gives. A tap opens it again.
// The small pictures are drawn at about 100x60 and grow on a wide screen. They are the demo's (persona.md).
import { html, Icon, cx } from './lib.js';
import { HERO, PRICE } from './data.js';

const LOGO = 'assets/user/logo-football.png';
const bubble = (t, cls) => html`<span class=${cx('w-fit rounded-md px-1.5 py-[3px] text-[8px] font-bold leading-none', cls)}>${t}</span>`;

const MINI = {
  3: () => html`<div class="flex h-[58px] items-end gap-[3px]">${[['150', 18], ['320', 27], ['890', 38], ['2,700', 54]].map(([p, h], i) => html`<span key=${p} class=${cx('flex w-[25px] items-start justify-center rounded-t-md pt-1 text-[7.5px] font-black', i === 3 ? 'bg-brand-600 text-white' : 'bg-white text-money ring-1 ring-brand-200')} style=${{ height: `${h}px` }}>${p}</span>`)}</div>`,
  4: () => html`<div class="relative grid h-[60px] w-[60px] place-items-center rounded-full bg-brand-100 ring-1 ring-brand-200"><span class="grid h-[42px] w-[42px] place-items-center rounded-full bg-brand-300/70"><span class="grid h-[24px] w-[24px] place-items-center rounded-full bg-brand-600 text-white"><${Icon} name="user" size=${14} /></span></span></div>`,
  5: () => html`<div class="flex items-end gap-2.5"><span class="h-[36px] w-[22px] rounded-t-md bg-brand-200"></span><span class="h-[54px] w-[22px] rounded-t-md bg-brand-600"></span><span class="whitespace-nowrap pb-1 text-[8px] font-bold leading-[1.5] text-ink-2">15 פניות<br />8 שיחות<br /><b class="text-money">3 לקוחות</b></span></div>`,
  6: () => html`<div class="flex items-center gap-2"><span class="grid h-[54px] w-[54px] place-items-center rounded-xl bg-white p-1 ring-1 ring-line"><img src=${LOGO} alt="" class="max-h-full max-w-full" /></span><span class="flex flex-col gap-1">${['#2f346f', '#b73833', '#3f5792'].map((c) => html`<span key=${c} class="h-3.5 w-3.5 rounded-full" style=${{ background: c }}></span>`)}</span></div>`,
  7: () => html`<p class="w-[96px] rounded-lg bg-[#2f346f] px-2 py-2 text-center font-display text-[11px] font-black leading-tight text-white">הופכים כישרון ליכולת, ועולים להרכב.</p>`,
  8: () => html`<div class="w-[92px] rounded-lg bg-white px-2 py-1.5 ring-1 ring-line"><b class="block font-display text-[10px] font-black leading-none">השחקן הבא</b>${[64, 76, 52].map((w) => html`<span key=${w} class="mt-[5px] block h-[3px] rounded-full bg-line" style=${{ width: `${w}px` }}></span>`)}<span class="mt-1.5 flex items-baseline justify-between leading-none"><s class="text-[8px] text-muted">5,610</s><b class="font-display text-[12px] font-black text-money">2,700 ₪</b></span></div>`,
  9: () => html`<div class="h-[62px] w-[36px] overflow-hidden rounded-[7px] border-2 border-[#1d2433] bg-white"><span class="relative block h-[34px] bg-[#2f346f] bg-cover bg-center" style=${{ backgroundImage: `linear-gradient(#2f346f55, #2f346fdd), url(${HERO})` }}><span class="absolute bottom-1 start-1 h-[5px] w-[16px] rounded-full bg-[#b73833]"></span></span><span class="mx-1 mt-1 block h-[3px] rounded-full bg-line"></span><span class="mx-1 mt-[3px] block h-[3px] w-3 rounded-full bg-line"></span><span class="mx-1 mt-[4px] block h-[7px] rounded-[2px] bg-[#b73833]"></span></div>`,
  10: () => html`<div class="grid grid-cols-7 gap-[3px]">${Array.from({ length: 28 }, (_, i) => { const on = [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].indexOf(i); return html`<span key=${i} class=${cx('h-[11px] w-[11px] rounded-[3px]', on < 0 ? 'bg-white ring-1 ring-line' : ['bg-[#1877f2]', 'bg-[#c13584]', 'bg-[#0a66c2]'][on % 3])}></span>`; })}</div>`,
  11: () => html`<div class="grid grid-cols-5 gap-[3px]">${[['א׳', 2], ['ב׳', 1], ['ג׳', 2], ['ד׳', 1], ['ה׳', 2]].map(([d, n], i) => html`<span key=${d} class="flex h-[56px] w-[18px] flex-col items-center gap-[3px] rounded-[4px] bg-white pt-[3px] ring-1 ring-line"><b class="text-[7.5px] leading-none">${d}</b>${Array.from({ length: n }, (_, k) => html`<span key=${k} class=${cx('h-[14px] w-[13px] rounded-[3px]', i === 4 && !k ? 'bg-money/70' : k ? 'bg-brand-200' : 'bg-brand-400')}></span>`)}</span>`)}</div>`,
  12: () => html`<div class="flex w-[98px] flex-col gap-1">${bubble('2,700 ₪ זה הרבה', 'self-start bg-white ring-1 ring-line')}${bubble('מה לא עבד שם?', 'self-end bg-brand-600 text-white')}<span class="flex items-center gap-1 text-[8px] font-bold text-brand-700"><img src="assets/shark/shark-happy.svg" alt="" class="h-[17px] w-[17px] rounded-full bg-white" />שאלה מצוינת</span></div>`,
  13: () => html`<div class="flex w-[98px] flex-col gap-1 rounded-lg bg-[#ece5dd] p-1.5">${bubble('מתי יש מקום?', 'self-start bg-white')}${bubble('שלישי ב-17:00', 'self-end bg-[#d9fdd3]')}${bubble('מעולה, נקבע', 'self-start bg-white')}</div>`,
  14: () => html`<div class="grid grid-cols-3 gap-1">${[['פנייה', 3], ['שיחה', 2], ['לקוח', 2]].map(([t, n], i) => html`<span key=${t} class="flex w-[30px] flex-col gap-[3px]"><b class="text-center text-[7.5px] leading-none">${t}</b>${Array.from({ length: n }, (_, k) => html`<span key=${k} class=${cx('h-[13px] rounded-[3px] bg-white ring-1', i === 2 ? 'ring-money' : 'ring-line')}><span class=${cx('m-[4px] block h-[3px] rounded-full', i === 2 ? 'bg-money' : 'bg-brand-300')}></span></span>`)}</span>`)}</div>`,
};

// What each one gives, in a few words.
const GIVES = {
  3: 'מה מוכרים, ובכמה',
  4: 'הלקוח שבאמת קונה',
  5: 'כמה נשאר בסוף החודש',
  6: 'עסק עם שם שזוכרים',
  7: 'תשובה לכל התנגדות',
  8: 'שקשה להגיד לה לא',
  9: 'עובד בשבילך גם בלילה',
  10: 'פוסטים מוכנים מראש',
  11: 'מה עושים ביום ראשון',
  12: 'לפני השיחה האמיתית',
  13: 'עונה כשאין לך זמן',
  14: 'אף פנייה לא נופלת',
};

export function AllView({ items, asked, onOpen }) {
  return html`<section class="min-w-0 rounded-3xl bg-[#eef3fd] p-2.5 ring-1 ring-brand-200 md:p-4">
    <ul class="grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-3">
      ${items.map((b, k) => {
        const Mini = MINI[b.step];
        return html`<li key=${b.step} class="land-in" style=${{ animationDelay: `${k * 110}ms` }}>
          <button type="button" onClick=${() => onOpen(k)} class="group relative flex h-full w-full flex-col rounded-2xl bg-white p-1.5 text-start ring-1 ring-line hover:ring-2 hover:ring-brand-600 cursor-pointer md:p-2">
            <span aria-hidden="true" class="flex h-[64px] w-full items-center justify-center overflow-hidden rounded-xl bg-canvas md:h-[96px]"><span class="block shrink-0 scale-[.82] md:scale-[1.35]"><${Mini} /></span></span>
            <span class="shelf-pop absolute -end-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-white ring-2 ring-white" style=${{ animationDelay: `${k * 110 + 330}ms` }}><${Icon} name="check" size=${14} /></span>
            <b class="mt-1.5 block px-0.5 text-[13px] leading-tight md:px-1 md:text-[16px]">${asked[b.step]}</b>
            <span class="block px-1 pb-0.5 text-[13.5px] font-semibold leading-tight text-muted max-md:hidden">${GIVES[b.step]}</span>
          </button>
        </li>`;
      })}
    </ul>
    <p class="mt-2.5 px-1 text-[13px] font-semibold text-muted">חיבור הבוט לווצאפ של הלקוחות: תוספת, ${PRICE.bot} ₪ לחודש, רק אם רוצים.</p>
  </section>`;
}
