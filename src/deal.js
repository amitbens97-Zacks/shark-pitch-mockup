// The plan, the month, the second offer and the payment.
//   plan    - "התוכנית העסקית שלך", the end of step 5: only the core product next to the basket he built
//   month   - the "שבוע מושלם" board grown to 4 weeks, from step 6 on, packed by the hours he gives it; one
//             slider moves the first-paying-client date. Who paid goes on to step 6 from here.
//   bot     - (bot.js) and deal: only for whoever said "לא עכשיו" to the first offer (preview.js)
//   PayDialog - the payment, opened on top of the offer he is looking at; then the welcome.
// All numbers in code; the model writes only lines.
import { html, useState, useEffect, useMemo, Icon, cx, money, confetti } from './lib.js';
import { Button, SharkAvatar } from './components.js';
import { WEEK, MONTH_TASKS, HOURS, TODAY, PRICE, REMINDER, FIRST_CHARGE } from './data.js';
import { BigShark, Says, Duo } from './pitch.js';
import { EmptyChair } from './arena.js';
import { bizOf } from './known.js';

const dm = (d) => `${d.getDate()}.${d.getMonth() + 1}`;

// ---------- the business plan: only the core product vs. the basket he built ----------
export function planOf(s) {
  const { mix } = bizOf(s);
  return { mix, revenue: mix.reduce((t, m) => t + m.sum, 0) };
}

export function Plan({ s, onNext }) {
  const { fixedSum: fixed, unit } = bizOf(s);
  const { price, goal } = s;
  const fam = Math.ceil(goal / price);
  const famNet = fam * price - fixed;
  const { mix, revenue } = planOf(s);
  const net = revenue - fixed;
  return html`<div class="mx-auto max-w-[1060px] px-5 py-6 md:px-8">
    <p class="fb-eyebrow mb-1">סוף שלב 5 · העסק במספרים</p>
    <h1 class="fb-h1 mb-5 text-[30px] md:text-[38px]">התוכנית העסקית <span class="fb-marker">שלך</span></h1>
    <div class="grid items-stretch gap-4 md:grid-cols-[0.8fr_auto_1.2fr]">
      <section class="rise rounded-2xl bg-white/70 p-4 ring-1 ring-line">
        <p class="fb-eyebrow mb-2 !text-muted">רק המוצר המרכזי</p>
        <p class="font-display text-[26px] font-black">${fam} ${unit}</p>
        <p class="text-[17px] font-semibold text-ink-2">ב-${money(price)} = ${money(fam * price)}</p>
        <p class="mt-3 rounded-xl bg-warn-50 px-3 py-2 text-[15px] font-semibold text-warn">אחרי הוצאות קבועות של ${money(fixed)} נשארים ${money(famNet)}. ${famNet < goal ? `לא מגיע ליעד של ${money(goal)}.` : ''}</p>
      </section>
      <div class="grid place-items-center text-brand-600 max-md:rotate-90"><${Icon} name="arrow-left" size=${30} /></div>
      <section class="rise rounded-2xl bg-white p-4 ring-2 ring-brand-600" style="animation-delay:.25s">
        <p class="fb-eyebrow mb-2">הסל שבנית</p>
        <p class="mb-2 flex flex-wrap items-baseline gap-x-3 font-display text-[26px] font-black"><span><span class="text-money">${money(revenue)}</span> הכנסה</span><span class="text-[17px] font-bold text-ink-2">${money(net)} אחרי הוצאות</span>${net >= goal && html`<span class="rounded-full bg-money-50 px-2.5 py-0.5 text-[13px] font-bold text-money">מעל היעד של ${money(goal)}</span>`}</p>
        <ul class="mb-3 grid grid-cols-2 gap-2">${mix.map((m) => html`<li key=${m.what} class="rounded-xl bg-canvas px-3 py-2"><b class="font-display text-[22px] font-black">${m.n}</b> <span class="text-[14px] font-semibold">${m.what}</span><span class="block text-[13px] text-money">${money(m.sum)}</span></li>`)}</ul>
        <p class="flex flex-wrap items-center gap-x-3 text-[15px] font-bold">בכל שבוע:${WEEK.map((w) => html`<span key=${w.what} class="rounded-full bg-brand-50 px-3 py-1 text-brand-700">${w.n} ${w.what}</span>`)}</p>
        <p class="mt-2 text-[13px] text-muted">התמהיל מהסל שבנית, בחודש מלא. מפנייה לשיחה 50%, משיחה לסגירה 35%.</p>
      </section>
    </div>
    <div class="mt-6 flex flex-wrap items-end gap-4">
      <${Says} class="max-w-[46ch]">עכשיו יש לך תוכנית. בוא נראה מתי זה קורה.<//>
      <${Button} onClick=${onNext}>בוא נבנה תוכנית לחודש הקרוב<${Icon} name="arrow-left" size=${20} /><//>
    </div>
  </div>`;
}

// ---------- the month: pack what's left after step 5 into his hours ----------
export function packMonth(hours, tasks = MONTH_TASKS) {
  const days = [];
  for (let d = new Date(TODAY); days.length < 80; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    if (d.getDay() === 5 || d.getDay() === 6) continue; // Sunday-Thursday
    days.push(d);
  }
  const perDay = (hours * 60) / 5;
  let day = 0;
  let left = perDay;
  const placed = tasks.map((t) => {
    const start = day;
    let m = t.m;
    while (m > 0) {
      const take = Math.min(m, left);
      m -= take;
      left -= take;
      if (left <= 0.01) (day += 1, (left = perDay));
    }
    return { ...t, start: days[start] };
  });
  const flag = days[left === perDay ? day - 1 : day];
  // Weeks: Sunday-based; week 1 starts today.
  const sunday = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());
  const monthEnd = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + 30);
  // The month = today + 30 days: a partial first week, then whole weeks, up to the month's end.
  const weeks = [];
  for (let w = 0; ; w++) {
    const sun = new Date(sunday(TODAY).getTime() + w * 7 * 864e5);
    if (sun > monthEnd) break;
    const from = w === 0 ? TODAY : sun;
    const thu = new Date(sun.getTime() + 4 * 864e5);
    weeks.push({ from, to: thu > monthEnd ? monthEnd : thu, tasks: [] });
  }
  const after = { tasks: [] };
  placed.forEach((t) => {
    const w = Math.floor(Math.round((sunday(t.start) - sunday(TODAY)) / 864e5) / 7);
    (t.start <= monthEnd && w < weeks.length ? weeks[w] : after).tasks.push(t);
  });
  return { weeks, after, flag, inMonth: flag <= monthEnd };
}

export function Month({ s, hours, setHours, paid, onNext }) {
  const { weeks, after, flag, inMonth } = useMemo(() => packMonth(hours, bizOf(s).tasks), [hours]);
  const pct = ((hours - HOURS.min) / (HOURS.max - HOURS.min)) * 100;
  const flagW = inMonth ? weeks.findIndex((w, i) => flag >= w.from && (i === weeks.length - 1 || flag < weeks[i + 1].from)) : -1;
  let k = 0;
  return html`<div class="mx-auto max-w-[1180px] px-5 py-6 md:px-8">
    <div class="mb-4 flex flex-wrap items-end gap-x-8 gap-y-3">
      <div class="min-w-0">
        <p class="fb-eyebrow mb-1">צייר לי שבוע מושלם · גרסת החודש</p>
        <h1 class="fb-h1 text-[28px] md:text-[34px]">התוכנית לחודש <span class="fb-marker">הקרוב</span></h1>
      </div>
      <label class="min-w-[260px] flex-1">
        <span class="mb-1.5 flex items-center justify-between text-[16px] font-bold">כמה שעות בשבוע לבנות את העסק?<b class="font-display text-[22px] text-brand-600">${hours} שעות</b></span>
        <input type="range" class="fb-range w-full" min=${HOURS.min} max=${HOURS.max} step="1" value=${hours} style=${{ '--p': `${pct}%` }} onInput=${(e) => setHours(Number(e.target.value))} aria-label="שעות בשבוע" />
      </label>
      <div class=${cx('rounded-2xl px-4 py-2.5 ring-2', inMonth ? 'bg-white ring-money' : 'bg-warn-50 ring-warn')}>
        <span class="block text-[13px] font-bold text-muted">היעד: לקוח משלם ראשון</span>
        <b key=${dm(flag)} class=${cx('pop-in font-display text-[28px] font-black', inMonth ? 'text-money' : 'text-warn')}>עד ${dm(flag)}</b>
      </div>
    </div>
    <div key=${hours} class="grid gap-3" style=${{ gridTemplateColumns: innerWidth >= 768 ? `repeat(${weeks.length + (after.tasks.length ? 1 : 0)}, minmax(0, 1fr))` : '1fr' }}>
      ${weeks.map((w, i) => html`<section key=${i} class="rounded-2xl bg-white p-3 ring-1 ring-line">
        <p class="mb-2 flex items-baseline justify-between"><b class="font-display text-[16px]">שבוע ${i + 1}</b><span class="text-[12px] font-bold text-muted">${dm(w.from)}-${dm(w.to)}</span></p>
        <ul class="space-y-1.5">
          ${w.tasks.map((t) => html`<li key=${t.t} class=${cx('rise flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[14px] font-semibold', t.step ? 'bg-brand-50 ring-1 ring-brand-200' : 'bg-canvas')} style=${{ animationDelay: `${k++ * 35}ms` }}>
            ${t.step ? html`<span class="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-black text-white">${t.step}</span>` : html`<${Icon} name="circle-dot" size=${14} class="text-muted" />`}
            <span class="min-w-0 flex-1 leading-tight">${t.t}</span><span class="shrink-0 text-[11px] text-muted">${t.m >= 60 ? `${t.m / 60} ש׳` : `${t.m} ד׳`}</span>
          </li>`)}
          ${i === flagW && html`<li class="pop-in flex items-center gap-2 rounded-lg bg-money px-2.5 py-2 text-[14px] font-bold text-white"><${Icon} name="flag" size=${15} />הלקוח המשלם הראשון · ${dm(flag)}</li>`}
          ${!w.tasks.length && i !== flagW && html`<li class="text-[13px] text-faint">${i > flagW && flagW >= 0 ? 'ממשיכים ללקוח הבא' : ''}</li>`}
        </ul>
      </section>`)}
      ${after.tasks.length > 0 && html`<section class="rounded-2xl bg-warn-50/60 p-3 ring-1 ring-dashed ring-warn/40">
        <p class="mb-2 font-display text-[16px] font-bold text-warn">אחרי החודש</p>
        <ul class="space-y-1.5">${after.tasks.map((t) => html`<li key=${t.t} class="rounded-lg bg-white/70 px-2.5 py-1.5 text-[14px] font-semibold text-ink-2">${t.t}</li>`)}
          <li class="flex items-center gap-2 rounded-lg bg-warn px-2.5 py-2 text-[14px] font-bold text-white"><${Icon} name="flag" size=${15} />הלקוח הראשון · ${dm(flag)}</li></ul>
      </section>`}
    </div>
    <p class="mt-3 text-[13px] text-muted">השלבים (במספר) נפתחים לפי הסדר. כל יום ראשון "צייר לי שבוע מושלם" מפרק את השבוע מתוך התוכנית, ואפשר להכניס אותו ליומן Google. התאריך הוא יעד, לא הבטחה.</p>
    <div class="mt-5 flex flex-wrap items-end gap-4">
      <${Says} class="max-w-[46ch]">${inMonth ? `${hours} שעות בשבוע, ובתוך החודש יש לקוח משלם. זה מה שהייתי צריך לראות.` : `ב-${hours} שעות זה גולש מעבר לחודש. שעה או שתיים יותר בשבוע, וזה בתוך החודש.`}<//>
      <${Button} onClick=${onNext}>${paid ? 'ממשיכים לשלב 6: שם ולוגו' : 'ועוד דבר אחד'}<${Icon} name="arrow-left" size=${20} /><//>
    </div>
  </div>`;
}

// ---------- the deal ----------
export function Deal({ name, hours, price, onShake, onLater }) {
  const { flag } = useMemo(() => packMonth(hours), [hours]);
  const [shake, setShake] = useState(false);
  const close = () => {
    setShake(true);
    confetti('step');
    setTimeout(() => (setShake(false), onShake()), 1500);
  };
  return html`<div class="mx-auto grid min-h-full max-w-[1060px] items-center gap-8 px-5 py-6 md:grid-cols-[0.75fr_1.25fr] md:px-8">
    <div class="flex flex-col items-center gap-3 text-center">
      <${BigShark} mood="happy" size=${220} class="max-md:!h-[140px] max-md:!w-[140px]" />
      <h1 class="fb-h1 text-[34px] md:text-[42px]">הבסיס עומד. <span class="fb-marker">אני נכנס.</span></h1>
    </div>
    <div class="rise relative rounded-3xl bg-white p-5 shadow-[0_20px_44px_-24px_rgba(45,62,102,.55)] ring-1 ring-line md:p-6">
      <span class="absolute -top-5 end-6 grid h-[92px] w-[92px] rotate-[8deg] place-items-center rounded-full bg-brand-600 text-center text-white shadow-lg ring-4 ring-white"><span class="leading-none"><span class="block text-[12px] font-bold">חודש ראשון</span><b class="font-display text-[30px] font-black">1 ₪</b></span></span>
      <p class="fb-eyebrow mb-1">ההצעה שלי ל${name}</p>
      <p class="mb-3 pe-[96px] font-display text-[24px] font-black leading-tight md:text-[28px]">החודש הקרוב, עם כל התוכנית הזאת, ב-1 ₪.</p>
      <ul class="mb-4 space-y-1.5 text-[16px]">
        <li class="flex items-center gap-2"><${Icon} name="check" size=${18} class="text-brand-600" />כל 15 השלבים פתוחים: ההצעה, הדף, התוכן וניהול הלקוחות</li>
        <li class="flex items-center gap-2"><${Icon} name="check" size=${18} class="text-brand-600" />התוכנית לחודש, ויעד: לקוח משלם ראשון עד ${dm(flag)}</li>
        <li class="flex items-center gap-2"><${Icon} name="check" size=${18} class="text-brand-600" />מהחודש השני ${PRICE.month} ₪ לחודש. ביטול בקליק, בכל רגע</li>
      </ul>
      <p class="mb-4 rounded-xl bg-money-50 px-3 py-2 text-[15px] font-semibold text-money">עסקה אחת שלך (${money(price)}) מכסה ${Math.floor(price / PRICE.month)} חודשים של מנוי.</p>
      <ol class="mb-5 grid grid-cols-3 gap-2 text-center text-[13px]">
        <li class="rounded-xl bg-canvas px-2 py-2"><b class="block font-display text-[17px]">היום</b>1 ₪</li>
        <li class="rounded-xl bg-canvas px-2 py-2"><b class="block font-display text-[17px]">${REMINDER}</b>תזכורת + תוכנית לחודש הבא</li>
        <li class="rounded-xl bg-canvas px-2 py-2"><b class="block font-display text-[17px]">${FIRST_CHARGE}</b>${PRICE.month} ₪</li>
      </ol>
      <div class="flex flex-wrap items-center gap-3">
        <button type="button" onClick=${close} disabled=${shake} class="fb-btn fb-btn-primary fb-btn-pencil inline-flex items-center gap-2 cursor-pointer"><${Icon} name="handshake" size=${22} />סגרנו, לוחצים יד</button>
        <${Button} variant="text" onClick=${onLater}>לא עכשיו<//>
      </div>
      ${shake && html`<div class="pop-in absolute inset-0 grid place-items-center rounded-3xl bg-white/95"><span class="flex flex-col items-center gap-2"><${Icon} name="handshake" size=${64} class="text-brand-600" /><b class="font-display text-[32px] font-black">שותפים.</b></span></div>`}
    </div>
  </div>`;
}

// ---------- payment stand-in (on top of the offer) and welcome ----------
export function PayDialog({ onPaid, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return html`<div class="fixed inset-0 z-50 grid place-items-end md:place-items-center md:p-4">
    <div class="absolute inset-0 bg-ink/45" onClick=${onClose}></div>
    <div role="dialog" aria-modal="true" aria-label="התשלום" class="pop-in pb-safe relative max-h-[94dvh] w-full overflow-y-auto rounded-t-[26px] bg-canvas p-5 shadow-2xl md:w-[460px] md:rounded-[26px] md:p-6">
      <button type="button" aria-label="סגירה" onClick=${onClose} class="absolute end-3 top-3 rounded-lg p-2 text-muted hover:bg-white cursor-pointer"><${Icon} name="x" size=${20} /></button>
      <div class="mb-3 flex items-center gap-3 pe-9"><${SharkAvatar} size=${60} mood="happy" /><div><p class="fb-eyebrow">תשלום מאובטח</p><h2 class="fb-h1 text-[28px] leading-tight">היום רק <span class="fb-marker">1 ₪</span></h2></div></div>
      <p class="mb-4 text-[15px] leading-snug text-ink-2">מהחודש השני ${PRICE.month} ₪ לחודש (${FIRST_CHARGE}). תזכורת תגיע ב-${REMINDER}. ביטול בקליק, בכל רגע.</p>
      <div class="mb-4 grid h-40 place-items-center rounded-2xl border-2 border-dashed border-line bg-white text-[14px] font-semibold text-muted">במערכת: מסך התשלום של CHING</div>
      <button type="button" onClick=${onPaid} class="fb-btn fb-btn-primary fb-btn-pencil inline-flex w-full items-center justify-center gap-2 cursor-pointer">לשלם 1 ₪ (הדמיה)</button>
    </div>
  </div>`;
}

// Right after paying: the steps are already half full, so the next thing is the first open step. Whoever paid at
// the end of step 5 goes on to step 6, with the month he planned.
export function Welcome({ s, hours, done, onNext, onHome }) {
  const base = done.length < 4;
  const { weeks } = useMemo(() => packMonth(hours, bizOf(s).tasks), [hours]);
  useEffect(() => confetti('chapter'), []);
  return html`<div class="mx-auto flex min-h-full max-w-[720px] flex-col items-center justify-center gap-4 px-5 py-8 text-center">
    <div class="flex items-end gap-6"><span class="block w-[92px] opacity-70"><${EmptyChair} /></span><${Duo} on mood="happy" /></div>
    <h1 class="fb-h1 text-[34px] md:text-[42px]">שותפים, <span class="fb-marker">${bizOf(s).name}</span>.</h1>
    <p class="-mt-1 text-[19px] font-bold">הכיסא שלי אצל הכרישים נשאר ריק. אני כאן.</p>
    <p class="text-[18px] text-ink-2">${base ? 'השלבים הראשונים כבר מלאים בחצי, מהפיץ\' שלנו.' : `מתחילים בשבוע 1: ${weeks[0].tasks.map((t) => t.t).join(', ')}.`}</p>
    <div class="flex flex-wrap justify-center gap-3">
      <${Button} onClick=${onNext}>${base ? 'לשלב 2: אני והעסק' : 'לשלב 6: שם ולוגו'}<${Icon} name="arrow-left" size=${20} /><//>
      <${Button} variant="secondary" onClick=${onHome}>לדף הבית<//>
    </div>
    ${!base && html`<p class="text-[14px] text-muted">ביום ראשון "צייר לי שבוע מושלם" יפרק לך את השבוע מתוך התוכנית.</p>`}
  </div>`;
}
