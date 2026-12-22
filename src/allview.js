// The end of the partner's offer (Amit 16.12): after the 12 products went by one after the other, all of them land
// on one screen, in 3 columns: each shark's condition and the 4 things that meet it. A full column = he is in too
// (Amit 22.12). Under them, one band with the price. A tap on a product opens it again.
// The small pictures are drawn at about 100x60 and grow on a wide screen. They show the visitor's own business (kits.js).
import { html, useState, useEffect, Icon, cx } from './lib.js';
import { HERO, PRICE, NEEDS, PANEL, REMINDER, FIRST_CHARGE } from './data.js';
import { SharkAvatar } from './components.js';
import { SharkHead } from './arena.js';
import { Mark } from './logo.js';
import { play } from './sound.js';

const bubble = (t, cls) => html`<span class=${cx('w-fit rounded-md px-1.5 py-[3px] text-[8px] font-bold leading-none', cls)}>${t}</span>`;

const MINI = {
  3: (k) => html`<div class="flex h-[58px] items-end gap-[3px]">${[18, 27, 38, 54].map((h, i) => [k.steps[i].p.toLocaleString('en-US'), h]).map(([p, h], i) => html`<span key=${p} class=${cx('flex w-[25px] items-start justify-center rounded-t-md pt-1 text-[7.5px] font-black', i === 3 ? 'bg-brand-600 text-white' : 'bg-white text-money ring-1 ring-brand-200')} style=${{ height: `${h}px` }}>${p}</span>`)}</div>`,
  4: () => html`<div class="relative grid h-[60px] w-[60px] place-items-center rounded-full bg-brand-100 ring-1 ring-brand-200"><span class="grid h-[42px] w-[42px] place-items-center rounded-full bg-brand-300/70"><span class="grid h-[24px] w-[24px] place-items-center rounded-full bg-brand-600 text-white"><${Icon} name="user" size=${14} /></span></span></div>`,
  5: () => html`<div class="flex items-end gap-2.5"><span class="h-[36px] w-[22px] rounded-t-md bg-brand-200"></span><span class="h-[54px] w-[22px] rounded-t-md bg-brand-600"></span><span class="whitespace-nowrap pb-1 text-[8px] font-bold leading-[1.5] text-ink-2">15 פניות<br />8 שיחות<br /><b class="text-money">3 לקוחות</b></span></div>`,
  6: (k) => html`<div class="flex items-center gap-2"><span class="grid h-[54px] w-[54px] place-items-center rounded-xl bg-white p-1 ring-1 ring-line"><${Mark} id=${k.id} c=${k.c} letter=${k.letter} src=${k.logo} class="h-full max-w-full" /></span><span class="flex flex-col gap-1">${k.c.map((c) => html`<span key=${c} class="h-3.5 w-3.5 rounded-full" style=${{ background: c }}></span>`)}</span></div>`,
  7: (k) => html`<p style=${{ background: k.c[0] }} class="w-[96px] rounded-lg px-2 py-2 text-center font-display text-[11px] font-black leading-tight text-white">${k.line}</p>`,
  8: (k) => html`<div class="w-[92px] rounded-lg bg-white px-2 py-1.5 ring-1 ring-line"><b class="block font-display text-[10px] font-black leading-none">${k.core}</b>${[64, 76, 52].map((w) => html`<span key=${w} class="mt-[5px] block h-[3px] rounded-full bg-line" style=${{ width: `${w}px` }}></span>`)}<span class="mt-1.5 flex items-baseline justify-between leading-none"><s class="text-[8px] text-muted">${k.items.reduce((s, x) => s + x[1], 0).toLocaleString('en-US')}</s><b class="font-display text-[12px] font-black text-money">${k.money}</b></span></div>`,
  9: (k) => html`<div class="h-[62px] w-[36px] overflow-hidden rounded-[7px] border-2 border-[#1d2433] bg-white"><span class="relative block h-[34px] bg-cover bg-center" style=${{ backgroundColor: k.c[0], backgroundImage: k.photo ? `linear-gradient(#2f346f55, #2f346fdd), url(${HERO})` : undefined }}>${!k.photo && html`<${Mark} id=${k.id} c=${k.c} letter=${k.letter} class="absolute left-1 top-1 h-[18px] w-[18px] rounded-full bg-white p-[2px]" />`}<span class="absolute bottom-1 start-1 h-[5px] w-[16px] rounded-full" style=${{ background: k.c[1] }}></span></span><span class="mx-1 mt-1 block h-[3px] rounded-full bg-line"></span><span class="mx-1 mt-[3px] block h-[3px] w-3 rounded-full bg-line"></span><span class="mx-1 mt-[4px] block h-[7px] rounded-[2px]" style=${{ background: k.c[1] }}></span></div>`,
  10: () => html`<div class="grid grid-cols-7 gap-[3px]">${Array.from({ length: 28 }, (_, i) => { const on = [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].indexOf(i); return html`<span key=${i} class=${cx('h-[11px] w-[11px] rounded-[3px]', on < 0 ? 'bg-white ring-1 ring-line' : ['bg-[#1877f2]', 'bg-[#c13584]', 'bg-[#0a66c2]'][on % 3])}></span>`; })}</div>`,
  11: () => html`<div class="grid grid-cols-5 gap-[3px]">${[['א׳', 2], ['ב׳', 1], ['ג׳', 2], ['ד׳', 1], ['ה׳', 2]].map(([d, n], i) => html`<span key=${d} class="flex h-[56px] w-[18px] flex-col items-center gap-[3px] rounded-[4px] bg-white pt-[3px] ring-1 ring-line"><b class="text-[7.5px] leading-none">${d}</b>${Array.from({ length: n }, (_, k) => html`<span key=${k} class=${cx('h-[14px] w-[13px] rounded-[3px]', i === 4 && !k ? 'bg-money/70' : k ? 'bg-brand-200' : 'bg-brand-400')}></span>`)}</span>`)}</div>`,
  12: (k) => html`<div class="flex w-[98px] flex-col gap-1">${bubble(`${k.money} זה הרבה`, 'self-start bg-white ring-1 ring-line')}${bubble('מה לא עבד שם?', 'self-end bg-brand-600 text-white')}<span class="flex items-center gap-1 text-[8px] font-bold text-brand-700"><img src="assets/shark/shark-happy.svg" alt="" class="h-[17px] w-[17px] rounded-full bg-white" />שאלה מצוינת</span></div>`,
  13: (k) => html`<div class="flex w-[98px] flex-col gap-1 rounded-lg bg-[#ece5dd] p-1.5">${bubble('מתי יש מקום?', 'self-start bg-white')}${bubble(k.when.join(' ב-'), 'self-end bg-[#d9fdd3]')}${bubble('מעולה, נקבע', 'self-start bg-white')}</div>`,
  14: () => html`<div class="grid grid-cols-3 gap-1">${[['פנייה', 3], ['שיחה', 2], ['לקוח', 2]].map(([t, n], i) => html`<span key=${t} class="flex w-[30px] flex-col gap-[3px]"><b class="text-center text-[7.5px] leading-none">${t}</b>${Array.from({ length: n }, (_, k) => html`<span key=${k} class=${cx('h-[13px] rounded-[3px] bg-white ring-1', i === 2 ? 'ring-money' : 'ring-line')}><span class=${cx('m-[4px] block h-[3px] rounded-full', i === 2 ? 'bg-money' : 'bg-brand-300')}></span></span>`)}</span>`)}</div>`,
};

// One column for each shark: what he asked for, and the 4 things that answer it. When a column is full, he is in.
const ROW = 170; // ms between two products
const START = (k) => 250 + k * (4 * ROW + 420);
export const ALL_MS = START(3);
export function AllView({ items, kit, onOpen }) {
  const [full, setFull] = useState(matchMedia('(prefers-reduced-motion: reduce)').matches ? 3 : 0);
  useEffect(() => {
    if (full === 3) return;
    const ids = [0, 1, 2].map((k) => setTimeout(() => (setFull(k + 1), play('nod')), START(k) + 4 * ROW + 200));
    return () => ids.forEach(clearTimeout);
  }, []);
  return html`<div class="grid gap-3 md:grid-cols-3 md:gap-4">
    ${NEEDS.map((n, k) => html`<section key=${n.who} class=${cx('rounded-3xl bg-white p-2 ring-2 transition-shadow duration-500', full > k ? 'ring-brand-600' : 'ring-line')}>
      <header class="flex items-center gap-2.5 rounded-[18px] bg-[#101b3d] px-3 py-1.5 text-white">
        <${SharkHead} id=${PANEL[n.who].id} mood=${full > k ? 'smile' : 'listen'} size=${50} />
        <h2 class="min-w-0 flex-1 font-display text-[17px] font-black leading-tight">${n.goal}</h2>
        ${full > k && html`<span class="shelf-pop shrink-0 rounded-lg bg-gold px-2 py-0.5 font-display text-[14px] font-black text-[#111a35]">בפנים</span>`}
      </header>
      <ul class="mt-2 grid grid-cols-2 gap-1.5 md:grid-cols-1 md:gap-1">${n.items.map((x, i) => {
        const Mini = MINI[x.step];
        return html`<li key=${x.step} class="land-in" style=${{ animationDelay: `${START(k) + i * ROW}ms` }}>
          <button type="button" onClick=${() => onOpen(items.findIndex((b) => b.step === x.step))} class="flex h-full w-full gap-1.5 rounded-2xl p-1 text-start hover:bg-brand-50 cursor-pointer max-md:flex-col md:items-center md:gap-3">
            <span aria-hidden="true" class="flex h-[72px] md:h-[62px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-canvas max-md:w-full md:w-[112px]">${Mini(kit)}</span>
            <span class="min-w-0 leading-tight max-md:px-1 max-md:pb-1"><b class="block text-[15.5px] md:text-[17px]">${x.t}</b><span class="text-[13.5px] font-semibold text-muted md:text-[14.5px]">${x.g}</span></span>
          </button>
        </li>`;
      })}</ul>
    </section>`)}
  </div>`;
}

// The price of all of it, across the whole width. The dates are said here, not in the small print. The WhatsApp add-on is said at the bot itself (preview.js).
export function PriceBand({ onPay, onLater }) {
  return html`<section class="rise mt-3 rounded-3xl bg-[#101b3d] px-5 py-3.5 text-white md:px-7" style=${{ animationDelay: `${Math.min(900, ALL_MS)}ms` }}>
    <div class="flex flex-wrap items-center gap-x-7 gap-y-4">
      <div class="flex items-center gap-4"><${SharkAvatar} size=${76} mood="happy" /><p class="font-display text-[20px] font-black leading-tight md:text-[24px]">12 דברים.<br />ושותף אחד, לאורך כל הדרך.</p></div>
      <p class="flex items-center gap-3 md:ms-auto"><b class="font-display text-[64px] font-black leading-none text-gold md:text-[76px]">1 ₪</b><span class="text-[17px] font-bold leading-tight">לכל החודש<br />הראשון</span></p>
      <div class="max-md:w-full"><button type="button" data-go onClick=${onPay} class="fb-btn fb-btn-primary fb-btn-pencil inline-flex w-full items-center max-md:hidden justify-center gap-2 !px-7 cursor-pointer"><${Icon} name="handshake" size=${22} />להתחיל ב-1 ₪</button>
        <button type="button" onClick=${onLater} class="mt-2 w-full text-center text-[14.5px] font-bold text-white/75 hover:text-white cursor-pointer">לא עכשיו</button></div>
    </div>
    <p class="mt-2 border-t border-white/15 pt-2 text-[14px] font-semibold text-white/85">היום 1 ₪. ב-${REMINDER} תזכורת ממני, ומ-${FIRST_CHARGE} ${PRICE.month} ₪ לחודש. ביטול בקליק, בכל רגע.</p>
  </section>`;
}
