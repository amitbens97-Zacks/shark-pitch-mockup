// The 12 simulations of the partner's offer (preview.js). Each one is the finished product of its step at work, not a
// drawing of it: the customer climbs the basket, the crowd narrows to one person, the bot answers and books.
// Every one ends within about 3.5 seconds and stays on its final picture. All of them are the demo's (persona.md).
// Only transforms and opacity move, except the short climb in Basket.
import { html, useState, useEffect, Icon, cx, money } from './lib.js';
import { SharkAvatar } from './components.js';
import { HERO, LADDER, MIX, STEP5, WEEK } from './data.js';

const LOGO = 'assets/user/logo-football.png';
const NAVY = '#2f346f';
const RED = '#b73833';
const CARD = 'rounded-2xl bg-white shadow-[0_12px_28px_-20px_rgba(45,62,102,.6)] ring-1 ring-line';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const d = (ms) => ({ animationDelay: `${ms}ms` });

// 0 → 1 → 2 … at the given moments.
function useSteps(...at) {
  const [n, setN] = useState(still() ? at.length : 0);
  useEffect(() => {
    if (still()) return;
    const ids = at.map((ms, i) => setTimeout(() => setN(i + 1), ms));
    return () => ids.forEach(clearTimeout);
  }, []);
  return n;
}
function Count({ to, from = 0, delay = 0, ms = 900, fmt = (v) => v }) {
  const [v, setV] = useState(still() ? to : from);
  useEffect(() => {
    if (still()) return setV(to);
    let id;
    const start = performance.now() + delay;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / ms));
      setV(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [to]);
  return html`<span class="tabular-nums">${fmt(v)}</span>`;
}
const Tick = ({ on, delay = 0, class: cls = '' }) => html`<span class=${cx('grid h-6 w-6 shrink-0 place-items-center rounded-full', on ? 'shelf-pop bg-brand-600 text-white' : 'bg-white ring-[1.5px] ring-line', cls)} style=${d(delay)}>${on && html`<${Icon} name="check" size=${14} />`}</span>`;
const Dots = () => html`<span class="flex gap-1 py-1">${[0, 1, 2].map((i) => html`<span key=${i} class="pulse-dot h-1.5 w-1.5 rounded-full bg-muted" style=${d(i * 180)}></span>`)}</span>`;

// 3: a ladder one customer climbs.
function Basket() {
  const steps = [
    { name: 'אימון היכרות', p: LADDER[0].price, h: 92, say: 'רק מנסה' },
    { name: 'קבוצת טכניקה', p: LADDER[1].price, unit: 'לחודש', h: 134, say: 'כל שבוע' },
    { name: LADDER[2].name, p: LADDER[2].price, h: 178, say: 'גם בחופש' },
    { name: 'השחקן הבא', p: 2700, unit: '12 אימונים', h: 226, say: 'הולכים על זה' },
  ];
  const at = Math.min(3, useSteps(900, 1650, 2400));
  return html`<div class="relative mx-auto flex h-[318px] w-full max-w-[600px] items-end gap-1.5 md:gap-2.5">
    ${steps.map((s, i) => html`<div key=${s.name} class=${cx('grow flex min-w-0 flex-1 flex-col justify-start rounded-t-2xl px-1 pt-3 text-center md:px-3', i === 3 ? 'bg-brand-600 text-white' : 'bg-white ring-1 ring-brand-200')} style=${{ height: `${s.h}px`, transformOrigin: 'bottom', ...d(i * 120) }}>
      <b class=${cx('whitespace-nowrap font-display text-[16px] font-black leading-none md:text-[25px]', i < 3 && 'text-money')}>${money(s.p)}</b>
      <span class="mt-1.5 text-[13px] font-bold leading-tight md:text-[15.5px]">${s.name}</span>
      ${s.unit && html`<small class=${cx('mt-0.5 text-[12px] font-semibold md:text-[13px]', i === 3 ? 'text-white/80' : 'text-muted')}>${s.unit}</small>`}
    </div>`)}
    <div class="absolute flex w-[25%] flex-col items-center gap-1 transition-[right,bottom] duration-500 ease-out" style=${{ right: `${at * 25}%`, bottom: `${steps[at].h + 6}px` }} aria-hidden="true">
      <span key=${at} class="shelf-pop whitespace-nowrap rounded-full bg-[#101b3d] px-2.5 py-0.5 text-[12.5px] font-bold text-white">${steps[at].say}</span>
      <span class="grid h-11 w-11 place-items-center rounded-full bg-gold text-[#111a35] ring-[3px] ring-white"><${Icon} name="user-round" size=${24} /></span>
    </div>
  </div>`;
}

// 4: a crowd, three filters, one person.
const KEEP = [
  new Set([0, 2, 3, 5, 7, 8, 10, 11, 13, 16, 18, 19, 21, 22, 24, 26, 27, 29, 31, 32, 34, 37, 38]),
  new Set([3, 8, 11, 18, 19, 21, 27, 32, 37]),
  new Set([19]),
];
function Niche() {
  const n = useSteps(700, 1500, 2300);
  return html`<div class="mx-auto grid w-full max-w-[640px] items-center gap-4 md:grid-cols-[1.05fr_1fr] md:gap-6">
    <div>
      <div class="mb-3 flex flex-wrap gap-1.5">${['ילדים', 'בני 9-13 במחלקת נוער', 'מתאמנים, ועדיין על הספסל'].map((t, i) => html`<span key=${t} class=${cx('rounded-full px-3 py-1 text-[13.5px] font-bold transition-colors duration-300', n > i ? 'bg-brand-600 text-white' : 'bg-white text-muted ring-1 ring-line')}>${t}</span>`)}</div>
      <div class="grid grid-cols-8 gap-y-1.5" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => {
        const on = !n || KEEP[n - 1].has(i);
        const one = n === 3 && on;
        return html`<span key=${i} class=${cx('grid h-9 place-items-center transition-[transform,opacity] duration-500 md:h-10', on ? 'opacity-100' : 'scale-75 opacity-[.16]', one && 'scale-125')}><span class=${cx('grid h-8 w-8 place-items-center rounded-full md:h-9 md:w-9', one ? 'bg-gold text-[#111a35] ring-[3px] ring-white' : 'bg-brand-200 text-brand-700')}><${Icon} name="user-round" size=${19} /></span></span>`;
      })}</div>
    </div>
    <div class=${cx(CARD, 'p-4 transition-[transform,opacity] duration-500', n === 3 ? '' : 'translate-y-3 opacity-0')}>
      <p class="mb-3 flex items-center gap-2.5 border-b border-dashed border-line pb-3"><span class="grid h-11 w-11 place-items-center rounded-full bg-gold text-[#111a35]"><${Icon} name="user-round" size=${24} /></span><span class="leading-tight"><b class="block font-display text-[19px] font-black">הלקוחה שלך</b><span class="text-[14.5px] font-semibold text-muted">אמא של שחקן במחלקת נוער</span></span></p>
      <dl class="space-y-2.5 text-[15.5px] leading-snug">${[['clock', 'מתי היא מחפשת', 'חודש לפני מבחני המעבר'], ['map-pin', 'איפה היא', 'ליד המגרש בשבת'], ['message-circle', 'מה עוצר אותה', '"הוא כבר מתאמן 3 פעמים"']].map(([icon, k, v]) => html`<div key=${k} class="flex gap-2.5"><${Icon} name=${icon} size=${19} class="mt-0.5 shrink-0 text-brand-600" /><span><dt class="text-[13px] font-bold text-muted">${k}</dt><dd class="font-bold">${v}</dd></span></div>`)}</dl>
    </div>
  </div>`;
}

// 5: the month in money, and what it takes every week.
function Numbers() {
  const parts = [
    ['השחקן הבא', MIX.core.n * 2700, 'bg-brand-600'],
    ['מחנה חופשה', MIX.camp.n * LADDER[2].price, 'bg-brand-400'],
    ['קבוצות', MIX.group.n * LADDER[1].price, 'bg-brand-300'],
    ['היכרות', MIX.intro.n * LADDER[0].price, 'bg-gold'],
  ];
  const income = parts.reduce((s, p) => s + p[1], 0);
  const cost = STEP5.fixed.reduce((s, f) => s + f.v, 0);
  const tiles = [['נכנס בחודש', income, ''], ['הוצאות קבועות', cost, 'text-error'], ['נשאר, לפני מס', income - cost, 'text-money']];
  return html`<div class="mx-auto w-full max-w-[620px] space-y-3">
    <div class="grid grid-cols-3 gap-2 md:gap-3">${tiles.map(([k, v, cls], i) => html`<div key=${k} class=${cx(CARD, 'rise px-2 py-3 text-center md:px-4', i === 2 && '!ring-2 !ring-money')} style=${d(i * 500)}><p class="text-[13px] font-bold leading-tight text-muted md:text-[14.5px]">${k}</p><b class=${cx('whitespace-nowrap font-display text-[16px] font-black md:text-[30px]', cls)}><${Count} to=${v} delay=${i * 500} fmt=${money} /></b></div>`)}</div>
    <div class=${cx(CARD, 'p-3.5 md:p-4')}>
      <p class="mb-2 text-[14.5px] font-bold">מאיפה הכסף מגיע</p>
      <div class="flex h-9 gap-[3px] overflow-hidden rounded-xl">${parts.map(([t, v, c], i) => html`<span key=${t} class=${cx('grow-x', c)} style=${{ width: `${Math.max(3, (v / income) * 100)}%`, ...d(300 + i * 220) }}></span>`)}</div>
      <p class="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] font-semibold">${parts.map(([t, v, c]) => html`<span key=${t} class="flex items-center gap-1.5"><span class=${cx('h-2.5 w-2.5 rounded-full', c)}></span>${t} <b>${money(v)}</b></span>`)}</p>
    </div>
    <div class="flex items-stretch gap-1.5 md:gap-2">${WEEK.map((w, i) => html`<div key=${w.what} class="rise flex flex-1 items-center gap-1.5 md:gap-2" style=${d(1500 + i * 350)}>${i > 0 && html`<${Icon} name="chevron-left" size=${20} class="shrink-0 text-brand-300" />`}<span class=${cx('flex flex-1 items-baseline justify-center gap-1.5 rounded-xl py-2.5 text-[14px] font-bold md:text-[16px]', i === 2 ? 'bg-money text-white' : 'bg-brand-200 text-brand-900')}><b class="font-display text-[23px] font-black leading-none">${w.n}</b>${w.what}</span></div>`)}</div>
    <p class="text-center text-[14px] font-semibold text-muted">זה כל מה שצריך בשבוע</p>
  </div>`;
}

// 6: the logo, and right away the things it is on.
const Shirt = () => html`<svg viewBox="0 0 200 170" class="h-full w-full" aria-hidden="true"><path d="M70 14 L34 30 L10 74 L38 90 L48 76 L48 160 L152 160 L152 76 L162 90 L190 74 L166 30 L130 14 C122 30 78 30 70 14 Z" fill=${NAVY} stroke="#1d2433" stroke-width="3" stroke-linejoin="round" /><path d="M70 14 C78 30 122 30 130 14 L122 11 C114 22 86 22 78 11 Z" fill=${RED} /><path d="M14 68 L41 83 M186 68 L159 83" stroke=${RED} stroke-width="6" /><circle cx="100" cy="86" r="31" fill="#fff" /><image href=${LOGO} x="77" y="63" width="46" height="46" /></svg>`;
const Brand = () => html`<div class="mx-auto grid w-full max-w-[640px] gap-3 md:grid-cols-[1.1fr_1fr]">
  <div class=${cx(CARD, 'flex flex-col items-center justify-center gap-2 px-4 py-5 text-center')}>
    <img src=${LOGO} alt="הלוגו של נאמבר וואן" class="logo-in h-[128px] w-auto md:h-[150px]" />
    <p class="write-in font-display text-[34px] font-black leading-none md:text-[40px]" style=${{ color: NAVY, ...d(600) }}>נאמבר וואן</p>
    <p class="write-in text-[17px] font-semibold md:text-[19px]" style=${d(1050)}>הופכים כישרון ליכולת</p>
    <div class="mt-1 flex gap-2">${[NAVY, RED, '#3f5792'].map((c, i) => html`<span key=${c} class="shelf-pop h-8 w-8 rounded-full ring-2 ring-white shadow" style=${{ background: c, ...d(1400 + i * 120) }}></span>`)}</div>
  </div>
  <div class="grid grid-cols-2 gap-3 md:grid-cols-1">
    <div class="shelf-pop grid h-[150px] place-items-center overflow-hidden rounded-2xl bg-[#dfe8d8] p-2 md:h-[168px]" style=${d(1800)}><${Shirt} /></div>
    <div class="shelf-pop flex flex-col justify-between gap-2 rounded-2xl p-3.5 text-white shadow-lg md:h-[140px] md:-rotate-2" style=${{ background: NAVY, ...d(2250) }}>
      <span class="flex items-center gap-2"><span class="grid h-10 w-10 place-items-center rounded-full bg-white p-1"><img src=${LOGO} alt="" class="max-h-full" /></span><b class="font-display text-[17px] font-black">נאמבר וואן</b></span>
      <span class="leading-tight"><b class="block text-[17px]">יואב רז</b><span class="text-[13.5px] text-white/85">אימוני כדורגל אישיים, רמת השרון</span></span>
      <span class="h-1.5 w-16 rounded-full" style=${{ background: RED }}></span>
    </div>
  </div>
</div>`;

// 7: the main sentence, and three doubts that turn into answers.
function Messages() {
  const line = 'הופכים כישרון ליכולת, ועולים להרכב.';
  const cards = [['2,700 ₪ זה הרבה', '225 ₪ לאימון אישי, עם דו״ח כל 4 שבועות.'], ['הוא כבר מתאמן בקבוצה', 'בקבוצה מסתכלים על 20. כאן רק עליו.'], ['ניסינו, ולא ראינו שינוי', 'האימון הראשון לא מתאים? הכסף חוזר.']];
  return html`<div class="mx-auto w-full max-w-[640px]">
    <p class="mb-2 text-[14.5px] font-bold text-muted">המשפט שמסביר הכול</p>
    <p class="rounded-2xl px-4 py-5 text-center font-display text-[23px] font-black leading-snug text-white md:text-[31px]" style=${{ background: NAVY }}><span class="write-in inline-block" style=${{ animationDuration: '1.1s' }}>${line}</span></p>
    <p class="mb-2 mt-4 text-[14.5px] font-bold text-muted">מה הם חושבים, ומה עונים</p>
    <div class="grid gap-2.5 md:grid-cols-3">${cards.map(([q, v], i) => html`<div key=${q} class="flip-box h-[84px] md:h-[136px]"><div class="flip-in relative h-full" style=${d(1250 + i * 650)}>
      <p class="flip-face flex items-center justify-center rounded-2xl bg-white px-3 text-center text-[17px] font-bold text-muted ring-1 ring-line">"${q}"</p>
      <div class="flip-face flip-back flex flex-col justify-center rounded-2xl bg-white px-4 ring-2 ring-brand-600"><span class="text-[13px] font-semibold text-muted">"${q}"</span><b class="text-[16.5px] leading-snug text-brand-900">${v}</b></div>
    </div></div>`)}</div>
  </div>`;
}

// 8: what is inside adds up, and only then the price.
function Offer() {
  const items = [['בדיקת השחקן', 450], ['התוכנית של השחקן הבא', 900], ['12 שבועות על המגרש', 3000], ['15 דקות בחצר', 300], ['הדו״ח החודשי', 240], ['4 בונוסים', 720]];
  const n = useSteps(...items.map((_, i) => 250 + i * 270), 2300, 2750);
  const sum = items.slice(0, n).reduce((s, x) => s + x[1], 0);
  return html`<div class="mx-auto grid w-full max-w-[640px] gap-3 md:grid-cols-[1.25fr_1fr]">
    <div class=${cx(CARD, 'p-4')}>
      <p class="font-display text-[26px] font-black leading-none">השחקן הבא</p><p class="mb-2 mt-1.5 text-[15px] font-bold text-brand-700">12 שבועות, עד שהוא נלחם על מקום בהרכב</p>
      <ul>${items.map(([t, v], i) => html`<li key=${t} class=${cx('flex items-center gap-2.5 py-[5px] text-[15.5px] font-semibold transition-opacity duration-300 md:py-[7px]', n > i ? '' : 'opacity-25')}><${Tick} on=${n > i} />${t}<span class="ms-auto text-muted">${money(v)}</span></li>`)}</ul>
    </div>
    <div class="flex flex-col justify-center rounded-2xl bg-[#101b3d] p-4 text-center text-white">
      <p class="text-[15px] font-bold text-white/80">שווה ביחד</p>
      <p class="relative mx-auto w-fit font-display text-[30px] font-black leading-tight">${money(sum)}${n > 6 && html`<span class="strike-x absolute inset-x-[-6px] top-1/2 h-[4px] rounded-full bg-[#ff7a6e]"></span>`}</p>
      <p class=${cx('mt-2 text-[15px] font-bold text-white/80', n < 7 && 'opacity-0')}>המחיר</p>
      <p class="min-h-[56px]">${n > 6 && html`<b class="stamp-in inline-block font-display text-[50px] font-black leading-none text-gold">2,700 ₪</b>`}</p>
      <p class=${cx('mt-3 flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-[14.5px] font-bold leading-snug text-money transition-opacity duration-300', n < 8 && 'opacity-0')}><${Icon} name="shield-check" size=${24} class="shrink-0" />האימון הראשון לא מתאים? כל הכסף חוזר.</p>
    </div>
  </div>`;
}

// 9: the site on a computer and on a phone, and a lead that comes in at night.
const Hero = ({ big }) => html`<div class=${cx('relative overflow-hidden', big ? 'h-[186px]' : 'h-[176px]')} style=${{ background: NAVY }}><img src=${HERO} alt="" onError=${(e) => (e.currentTarget.style.display = 'none')} class="absolute inset-0 h-full w-full object-cover" /><span class="absolute inset-0" style=${{ background: big ? `linear-gradient(270deg, ${NAVY}f5 30%, ${NAVY}30)` : `linear-gradient(180deg, ${NAVY}33, ${NAVY}f2)` }}></span>
  <div class=${cx('absolute flex flex-col items-start text-white', big ? 'inset-y-0 right-0 w-[62%] justify-center gap-2 px-5' : 'inset-x-0 bottom-0 gap-1.5 px-3 pb-3')}><b class=${cx('font-display font-black leading-tight', big ? 'text-[25px]' : 'text-[17px]')}>הופכים כישרון ליכולת</b>${big && html`<span class="text-[13px] font-semibold leading-snug">אימוני כדורגל אישיים לילדים בני 9-13 שכבר משחקים במחלקת נוער</span>`}<span class=${cx('rounded-full font-bold', big ? 'mt-1 px-4 py-1.5 text-[13px]' : 'px-3 py-1 text-[10.5px]')} style=${{ background: RED }}>לאימון היכרות</span></div></div>`;
const Page = () => html`<div class="relative mx-auto h-[330px] w-full max-w-[640px]">
  <div class="stage-in absolute right-0 top-0 h-[300px] w-[86%] overflow-hidden rounded-xl bg-white shadow-[0_18px_34px_-18px_rgba(29,36,51,.6)] ring-1 ring-line max-md:hidden">
    <p class="flex h-7 items-center justify-end gap-1.5 bg-[#e8ebf2] px-3" dir="ltr">${['#ff6159', '#ffbd2e', '#28c941'].map((c) => html`<span key=${c} class="h-2.5 w-2.5 rounded-full" style=${{ background: c }}></span>`)}</p>
    <p class="flex h-10 items-center gap-2 px-4"><img src=${LOGO} alt="" class="h-7" /><b class="text-[14px]" style=${{ color: NAVY }}>נאמבר וואן</b><span class="ms-auto flex gap-3 text-[12px] font-semibold text-muted"><span>איך זה עובד</span><span>מחיר</span><span>שאלות</span></span></p>
    <${Hero} big />
    <ul class="flex gap-5 px-5 py-2.5 text-[12px] font-bold">${['אימון אישי בכל שבוע', 'ניתוח וידאו', 'דו״ח להורים'].map((t) => html`<li key=${t} class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full" style=${{ background: RED }}></span>${t}</li>`)}</ul>
  </div>
  <div class="stage-in absolute bottom-0 left-0 h-[318px] w-[168px] rounded-[28px] bg-[#1d2433] p-[6px] shadow-[0_18px_34px_-14px_rgba(29,36,51,.75)] max-md:left-1/2 max-md:-ml-[84px]" style=${d(350)}>
    <div class="h-full overflow-hidden rounded-[22px] bg-white"><div class="page-scroll">
      <p class="flex h-9 items-center gap-1.5 px-2.5"><img src=${LOGO} alt="" class="h-6" /><b class="text-[11px]" style=${{ color: NAVY }}>נאמבר וואן</b></p>
      <${Hero} />
      <ul class="space-y-1.5 px-3 py-3 text-[11px] font-semibold">${['אימון אישי בכל שבוע', 'ניתוח וידאו של משחק ליגה', 'דו״ח להורים כל 4 שבועות'].map((t) => html`<li key=${t} class="flex items-center gap-1.5"><span class="h-1.5 w-1.5 rounded-full" style=${{ background: RED }}></span>${t}</li>`)}</ul>
      <div class="mx-3 rounded-xl bg-[#eef0f8] p-3 text-[11px]"><b class="block text-[12px]" style=${{ color: NAVY }}>השחקן הבא</b>12 אימונים אישיים<b class="mt-1 block font-display text-[16px] text-money">2,700 ₪</b></div>
      <div class="mx-3 mt-3 space-y-1.5 rounded-xl p-3 text-white" style=${{ background: NAVY }}><b class="block text-[12px]">מתחילים באימון היכרות</b>${['קרן אוחיון', '050-0000000'].map((t) => html`<span key=${t} class="block rounded-md bg-white px-2 py-1 text-[10px] font-semibold text-ink">${t}</span>`)}<span class="block rounded-md py-1 text-center text-[10.5px] font-bold" style=${{ background: RED }}>לשלוח</span></div>
      <div class="h-8"></div>
    </div></div>
  </div>
  <p class="shelf-pop absolute bottom-3 right-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-[0_16px_34px_-14px_rgba(29,36,51,.65)] ring-2 ring-brand-600 max-md:inset-x-0 max-md:mx-auto max-md:w-fit" style=${d(3000)}><span class="grid h-10 w-10 place-items-center rounded-full bg-[#101b3d] text-gold"><${Icon} name="moon" size=${20} /></span><span class="leading-tight"><b class="block text-[16px]">פנייה חדשה: קרן אוחיון</b><span class="text-[14px] font-semibold text-muted">02:14 בלילה, דרך הדף</span></span></p>
</div>`;

// 10: the same idea, written for each network, and a month that fills up.
function Content() {
  const head = (letter, color, t) => html`<p class="flex items-center gap-2 px-3 py-2 text-[13.5px] font-bold"><span class="grid h-6 w-6 place-items-center rounded-full text-[13px] font-black text-white" style=${{ background: color }}>${letter}</span>${t}</p>`;
  const post = (i, body, cls = '') => html`<div class=${cx(CARD, 'stage-in h-[204px] overflow-hidden', cls)} style=${d(i * 320)}>${body}</div>`;
  const kinds = [['bg-[#1877f2]', 'image'], ['bg-[#c13584]', 'video'], ['bg-[#0a66c2]', 'file-text']];
  const on = [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26];
  return html`<div class="mx-auto w-full max-w-[660px]">
    <div class="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3">
      ${post(0, html`${head('f', '#1877f2', 'פייסבוק')}<div class="h-[64px] bg-cover md:h-[76px] bg-center" style=${{ backgroundColor: NAVY, backgroundImage: `url(${HERO})` }}></div><p class="px-3 pt-2 font-display text-[14px] font-black leading-snug md:text-[15px]">הוא מתאמן 3 פעמים בשבוע. אז למה הוא עדיין על הספסל?</p>`)}
      ${post(1, html`<div class="relative h-full bg-cover bg-center text-white" style=${{ backgroundColor: NAVY, backgroundImage: `linear-gradient(#c1358455, ${NAVY}f0), url(${HERO})` }}>${head('◎', '#c13584', 'אינסטגרם')}<span class="absolute left-1/2 top-[70px] grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full bg-white/90 text-[#c13584]"><${Icon} name="play" size=${22} /></span><b class="absolute inset-x-3 bottom-3 font-display text-[16px] font-black leading-snug">3 דברים שהמאמן בודק בשבת</b></div>`)}
      ${post(2, html`${head('in', '#0a66c2', 'לינקדאין')}<p class="px-3 text-[14px] leading-snug"><b class="mb-1.5 block font-display text-[15.5px] font-black">מה למדתי מ-6 שנים במחלקת נוער</b>הכישרון לא נעלם. הוא פשוט מחכה שמישהו יסביר לו מה לעשות איתו.</p>`, 'max-md:hidden')}
    </div>
    <p class="mb-2 mt-4 flex items-baseline justify-between text-[15px] font-bold">החודש שלך<span class="text-muted"><${Count} to=${12} delay=${1000} ms=${1500} /> פוסטים מוכנים</span></p>
    <div class="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1 md:gap-1.5" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => {
      const k = on.indexOf(i);
      return html`<span key=${i} class=${cx('grid h-7 place-items-center rounded-lg md:h-9', k < 0 ? 'bg-white ring-1 ring-line' : cx('shelf-pop text-white', kinds[k % 3][0]))} style=${d(1000 + Math.max(k, 0) * 130)}>${k >= 0 && html`<${Icon} name=${kinds[k % 3][1]} size=${15} />`}</span>`;
    })}</div>
  </div>`;
}

// 11: the week, checked off one by one, and the goals fill with it.
function Week() {
  const days = [
    ['א׳', [['9:00', 'הודעה ל-20 הורים'], ['11:00', 'פוסט בקבוצה']]],
    ['ב׳', [['10:00', '4 שיחות']]],
    ['ג׳', [['9:00', 'לחזור ל-6 הורים'], ['17:00', 'אימון היכרות']]],
    ['ד׳', [['10:00', '4 שיחות']]],
    ['ה׳', [['9:30', 'לסגור 3 לקוחות'], ['12:00', 'סיכום שבוע']]],
  ];
  const n = useSteps(700, 1050, 1400, 1750, 2100, 2450, 2800, 3150);
  const goals = [[[0, 9, 15, 15, 15, 15, 15, 15, 15], 15, 'פניות'], [[0, 0, 0, 4, 4, 4, 8, 8, 8], 8, 'שיחות'], [[0, 0, 0, 0, 0, 0, 0, 3, 3], 3, 'לקוחות']];
  let k = 0;
  return html`<div class="mx-auto w-full max-w-[640px]">
    <div class="mb-3 grid grid-cols-3 gap-2 md:gap-3">${goals.map(([at, of, t], g) => html`<div key=${t} class=${cx(CARD, 'px-2.5 py-2.5 md:px-4')}><p class="flex items-baseline justify-between text-[14px] font-bold md:text-[15.5px]">${t}<span dir="ltr"><b class=${cx('font-display text-[21px] font-black', at[n] === of && 'text-money')}>${at[n]}</b><span class="text-muted">/${of}</span></span></p><span class="mt-1.5 block h-2 overflow-hidden rounded-full bg-brand-100"><span class=${cx('block h-full origin-right rounded-full transition-transform duration-500', at[n] === of ? 'bg-money' : 'bg-brand-600')} style=${{ transform: `scaleX(${at[n] / of})` }}></span></span></div>`)}</div>
    <div class="grid grid-cols-5 gap-1.5 md:gap-2.5">${days.map(([day, tasks]) => html`<div key=${day}><b class="mb-1.5 block text-center font-display text-[17px]">${day}</b><div class=${cx(CARD, 'min-h-[206px] space-y-1.5 p-1 md:p-1.5')}>${tasks.map(([h, t]) => {
      const done = n > k++;
      return html`<div key=${t} class=${cx('flex min-h-[90px] flex-col rounded-xl px-1 py-1.5 transition-colors duration-300 md:px-2', done ? 'bg-money-50' : 'bg-brand-50')}><span class="flex items-center justify-between text-[10.5px] font-bold text-muted md:text-[12.5px]">${h}<span class=${cx('grid h-3.5 w-3.5 shrink-0 place-items-center md:h-[18px] md:w-[18px] rounded-full', done ? 'shelf-pop bg-money text-white' : 'bg-white ring-1 ring-line max-md:hidden')}>${done && html`<${Icon} name="check" size=${12} />`}</span></span><b class="mt-1 text-[12.5px] leading-tight md:text-[14.5px]">${t}</b></div>`;
    })}</div></div>`)}</div>
  </div>`;
}

// 12: a practice call, and what the partner heard in it.
function Practice() {
  const n = useSteps(900, 1900, 2700, 3050, 3400);
  const talk = [['הילה', '2,700 ₪ זה הרבה כסף. ניסינו כבר מאמן פרטי.'], ['אתה', 'מבין אותך. מה לא עבד שם?'], ['הילה', 'האמת? אף אחד לא הסביר לנו מה הוא משפר.']];
  const now = Math.min(n, 2);
  return html`<div class="mx-auto grid w-full max-w-[640px] gap-3 md:grid-cols-[1.15fr_1fr]">
    <div class="flex flex-col items-center rounded-3xl bg-[#101b3d] px-4 py-5 text-center text-white">
      <span class="relative grid h-[76px] w-[76px] place-items-center"><span class="call-ring absolute inset-0 rounded-full bg-brand-300/40"></span><span class="relative grid h-[68px] w-[68px] place-items-center rounded-full bg-brand-300 font-display text-[28px] font-black text-[#101b3d]">ה</span></span>
      <b class="mt-2 font-display text-[20px] font-black leading-tight">הילה, אמא של שחקן</b><span class="text-[14px] text-white/75">לקוחה מדומה · <span dir="ltr" class="tabular-nums">0:<${Count} from=${41} to=${56} ms=${3600} /></span></span>
      <div class="my-3 flex h-8 items-center gap-[4px]" aria-hidden="true">${[12, 22, 30, 16, 26, 32, 18, 28, 14, 24, 30, 12].map((h, i) => html`<span key=${i} class="wave w-[4px] rounded-full bg-gold" style=${{ height: `${h}px`, ...d(i * 90) }}></span>`)}</div>
      <p key=${now} role="status" class=${cx('rise w-full rounded-2xl px-4 py-3 text-start text-[16px] font-semibold leading-snug', talk[now][0] === 'אתה' ? 'bg-brand-400' : 'bg-white text-ink')}><b class="block text-[13px] opacity-75">${talk[now][0]}</b>${talk[now][1]}</p>
    </div>
    <div class=${cx(CARD, 'flex flex-col justify-center gap-3 p-4')}>
      <p class="flex items-center gap-2.5 font-display text-[19px] font-black"><${SharkAvatar} size=${46} mood="happy" />מה שמעתי</p>
      <ul class="space-y-2.5 text-[16px] font-bold leading-snug">${['לא נבהלת מהמחיר', 'שאלת מה לא עבד'].map((t, i) => html`<li key=${t} class=${cx('flex items-center gap-2.5 transition-opacity duration-300', n > i + 2 ? '' : 'opacity-25')}><${Tick} on=${n > i + 2} />${t}</li>`)}</ul>
      <p class=${cx('rounded-xl bg-warn-50 px-3 py-2.5 text-[15.5px] leading-snug transition-opacity duration-300', n < 5 && 'opacity-0')}><b class="block text-warn">בפעם הבאה</b>להראות לה את הדו״ח, ורק אז לחזור למחיר.</p>
    </div>
  </div>`;
}

// 13: he is on the field, and the bot closes a meeting.
function Bot() {
  const n = useSteps(500, 1200, 1900, 2500, 3200);
  const chat = [['in', 'היי, הבן שלי בן 9. זה מתאים גם לו?'], ['out', 'בדיוק בשביל זה. אפשר להתחיל באימון היכרות, 150 ₪. לקבוע?'], ['in', 'כן! יש מקום השבוע?'], ['out', 'יום שלישי ב-17:00, ברמת השרון. רשמתי אותך.']];
  const shown = Math.min(n, 4);
  return html`<div class="mx-auto grid w-full max-w-[640px] items-center gap-4 md:grid-cols-[1.25fr_1fr] md:gap-5">
    <div class="overflow-hidden rounded-3xl shadow-[0_18px_34px_-18px_rgba(29,36,51,.6)] ring-1 ring-line">
      <p class="flex items-center gap-2.5 bg-[#075e54] px-3.5 py-2.5 text-white"><span class="grid h-9 w-9 place-items-center rounded-full bg-white p-1"><img src=${LOGO} alt="" class="max-h-full" /></span><span class="leading-tight"><b class="block text-[16px]">נאמבר וואן</b><span class="text-[12.5px] text-white/85">${shown % 2 ? 'מקליד...' : 'מחובר'}</span></span></p>
      <div class="wa-screen flex h-[240px] flex-col justify-end gap-2 px-3 py-3">
        ${chat.slice(0, shown).map(([side, t]) => html`<span key=${t} class=${cx('pop-in wa-bubble !text-[15px] leading-snug', side === 'in' ? 'wa-in' : 'wa-out')}>${t}</span>`)}
        ${shown % 2 === 1 && html`<span class="wa-bubble wa-out"><${Dots} /></span>`}
      </div>
    </div>
    <div>
      <p class="mb-3 flex items-center gap-2 text-[16px] font-bold"><span class="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-white"><${Icon} name="bot" size=${19} /></span>בזמן שאתה על המגרש</p>
      <ul class="space-y-2.5 text-[16px] font-bold">${[['ענה מיד', 2], ['אמר את המחיר', 2], ['קבע אימון', 4]].map(([t, at]) => html`<li key=${t} class=${cx('flex items-center gap-2.5 transition-opacity duration-300', n >= at ? '' : 'opacity-25')}><${Tick} on=${n >= at} />${t}</li>`)}</ul>
      <div class="mt-4 min-h-[66px]">${n >= 5 && html`<p class=${cx(CARD, 'shelf-pop flex items-center gap-3 p-2.5')}><span class="grid w-[52px] shrink-0 overflow-hidden rounded-xl text-center ring-1 ring-line"><span class="bg-brand-600 text-[11px] font-bold text-white">שלישי</span><b class="font-display text-[17px] font-black leading-[1.6]">17:00</b></span><span class="leading-tight"><b class="block text-[16px]">קרן אוחיון</b><span class="text-[14px] font-semibold text-muted">נכנסה ליומן שלך</span></span></p>`}</div>
    </div>
  </div>`;
}

// 14: whoever has to be called today turns into a customer.
function Crm() {
  const n = useSteps(900, 1900, 2500);
  const paid = n > 2;
  const box = 'h-[64px] rounded-xl bg-white px-2.5 py-2 ring-1 ring-line';
  const card = (name, note, cls) => html`<div key=${name} class=${box}><b class="block truncate text-[14.5px] leading-tight md:text-[16px]">${name}</b><span class=${cx('block truncate text-[12.5px] font-semibold md:text-[13.5px]', cls || 'text-muted')}>${note}</span></div>`;
  return html`<div class="mx-auto w-full max-w-[640px]">
    <div class="mb-3 grid grid-cols-2 gap-2.5 md:gap-3">
      <p class=${cx(CARD, 'flex items-center gap-2.5 px-3 py-2.5 text-[15px] font-bold leading-tight md:text-[16.5px]')}><span class=${cx('grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-300', paid ? 'bg-money text-white' : 'bg-warn-50 text-warn')}><${Icon} name=${paid ? 'check' : 'phone'} size=${18} /></span>${paid ? 'חזרת להילה. נסגר!' : 'לחזור היום: הילה פרץ'}</p>
      <p class=${cx(CARD, 'flex items-center justify-between gap-2 px-3 py-2.5 text-[14px] font-bold leading-tight md:text-[16.5px]')}>שולם החודש<b class="whitespace-nowrap font-display text-[20px] font-black text-money md:text-[24px]"><${Count} from=${3020} to=${paid ? 5720 : 3020} ms=${700} fmt=${money} /></b></p>
    </div>
    <div class="grid grid-cols-3 gap-2 md:gap-3">${[
      ['פנייה חדשה', html`${card('קרן אוחיון', 'מהבוט')}${card('ליאת ברגר', 'מדף הנחיתה')}`],
      ['אחרי שיחה', html`${card('דודי כהן', 'שיחה מחר')}
        <div class=${cx(box, 'relative z-10 transition-transform duration-700 ease-in-out', n > 0 && '!ring-2', paid ? '!ring-money' : n > 0 && '!ring-gold', n > 1 && 'crm-go')}><b class="block truncate text-[14.5px] leading-tight md:text-[16px]">הילה פרץ</b><span class=${cx('block truncate text-[12.5px] font-semibold md:text-[13.5px]', paid ? 'text-money' : 'text-warn')}>${paid ? '2,700 ₪ שולם' : 'לחזור היום'}</span></div>`],
      ['לקוחות', html`${card('רונן שחר', '2,700 ₪ שולם', 'text-money')}${card('אבי מזרחי', '320 ₪ לחודש', 'text-money')}`],
    ].map(([t, body]) => html`<div key=${t} class="rounded-2xl bg-brand-200/60 p-1.5 md:p-2"><b class="mb-1.5 block px-1 text-[14px] md:text-[15.5px]">${t}</b><div class="h-[208px] space-y-2">${body}</div></div>`)}</div>
  </div>`;
}

export const SIMS = { 3: Basket, 4: Niche, 5: Numbers, 6: Brand, 7: Messages, 8: Offer, 9: Page, 10: Content, 11: Week, 12: Practice, 13: Bot, 14: Crm };
