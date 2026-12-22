// Act 2: the free chapters (steps 1-5) = "הבסיס של העסק", closed together with the shark.
// Everything the visitor already said, in the pitch and to the three sharks, is in its place when a step
// opens (Amit 15.12, known.js), with a tag that says where it came from. The steps ask only what is still
// missing, and every step's finish closes one item on the note. Step 1 "מציאת רעיון" is closed by the
// field. Steps are shown as short "approve what's in + ask what's missing" screens (their full mockups
// exist on their own).
import { html, useState, useEffect, Icon, cx, money, confetti } from './lib.js';
import { Button, SharkAvatar, InlineEdit } from './components.js';
import { CHECKS, CHAPTERS, STEP_MINS, STEP2, PRICE_ASK, STEP5, PITCH_ROWS, HOW, PANEL, isDemoField, picks } from './data.js';
import { bizOf, knownIn, FROM_PITCH } from './known.js';
import { WaCard } from './wa.js';
import { CheckNote } from './pitch.js';

const STEP_OF = Object.fromEntries(CHAPTERS.flatMap((c) => c.steps.map((s) => [s.n, { ...s, chapter: c }])));
const checkOf = (n) => CHECKS.find((c) => c.step === n);
const Q = Object.fromEntries(PITCH_ROWS.map((q) => [q.id, q]));

// "מהפיץ' שלך": where a prefilled answer came from (never ask twice, say where it came from).
const From = ({ children }) => html`<span class="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[12px] font-bold text-brand-600 ring-1 ring-brand-200"><${Icon} name="corner-down-left" size=${12} />${children}</span>`;

function Row({ k, v, from, onSave }) {
  return html`<li class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-dashed border-line py-2.5 last:border-0">
    <span class="shrink-0 md:w-[130px] text-[14px] font-bold text-muted">${k}</span>
    <span class="order-last min-w-0 basis-full text-[17px] font-semibold md:order-none md:flex-1 md:basis-0"><${InlineEdit} value=${v} onSave=${(x) => onSave?.(x)} /></span>
    ${from && html`<${From}>${from}<//>`}
  </li>`;
}
const PitchRow = ({ id, s, set, k }) => html`<${Row} k=${k || Q[id].label} v=${s.a[id]} from=${FROM_PITCH} onSave=${(x) => set({ a: { ...s.a, [id]: x } })} />`;

// A question with chips (one answer), for what the pitch did not ask.
function Ask({ q, options, value, on, onPick, fmt = (x) => x, children }) {
  return html`<div class="rounded-2xl bg-white p-4 ring-1 ring-brand-300">
    <p class="mb-2 text-[18px] font-bold">${q}</p>
    <div class="flex flex-wrap gap-2">${options.map((o) => html`<button key=${o} type="button" onClick=${() => onPick(o)} class=${cx('h-11 rounded-full px-4 text-[16px] font-bold ring-1 cursor-pointer', (on ? on.includes(o) : value === o) ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-line hover:ring-brand-300')}>${fmt(o)}</button>`)}</div>
    ${children}
  </div>`;
}

function StepFrame({ n, s: state, sub, children, canFinish = true, reason, onFinish, onHome }) {
  const s = STEP_OF[n];
  const asks = PANEL.find((p) => p.step === n);
  const known = knownIn(n, state);
  return html`<div class="mx-auto max-w-[980px] px-5 py-6 md:px-8">
    <div class="mb-4 flex flex-wrap items-center gap-2">
      <button type="button" onClick=${onHome} class="inline-flex items-center gap-1 text-[14px] font-bold text-muted hover:text-brand-600 cursor-pointer"><${Icon} name="arrow-right" size=${15} />לדף הבית</button>
      <span class="ms-auto inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[13px] font-bold text-brand-700 ring-1 ring-brand-200"><${Icon} name="check" size=${14} />${known.in.length} מתוך ${known.in.length + known.left.length} כבר מלאים</span>
      <span class="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[13px] font-bold ring-1 ring-line"><${Icon} name="clock" size=${14} class="text-brand-600" />כ-${STEP_MINS[n]} דקות</span>
    </div>
    <p class="fb-eyebrow mb-1">פרק ${s.chapter.n} · ${s.chapter.name} · שלב ${n}</p>
    <h1 class="fb-h1 mb-1.5 text-[30px] md:text-[36px]">${s.name}</h1>
    <p class="mb-5 flex items-center gap-2 text-[17px] text-ink-2"><${SharkAvatar} size=${30} />${sub}</p>
    ${asks && html`<p class="-mt-2 mb-4 flex w-fit flex-wrap items-center gap-x-2 rounded-xl border-s-4 border-gold bg-white px-3 py-1.5 text-[15px] ring-1 ring-line"><span class="font-bold text-muted">הכרישים רוצים לדעת:</span><b>${asks.asks}</b></p>`}
    ${children}
    <div class="mt-6 flex flex-wrap items-center gap-3">
      <${Button} onClick=${onFinish} disabled=${!canFinish}>סיום השלב<${Icon} name="check" size=${20} /><//>
      ${!canFinish && reason && html`<span class="text-[14px] font-semibold text-muted">${reason}</span>`}
    </div>
  </div>`;
}

// ---------- step 2: the pitch answers + what's left ----------
export function Step2({ onFinish, onHome, s, set }) {
  const b = bizOf(s);
  const guess = 'הכריש הבין מהפיץ\'';
  // The first time "איך זה עובד" is asked here, it stays open as a question; later it is a row like the rest.
  const [askHow] = useState(!s.a.how);
  const how = s.a.how ? picks('how', s.a.how) : [];
  const flip = (o) => set({ a: { ...s.a, how: (how.includes(o) ? how.filter((x) => x !== o) : [...how, o]).join(', ') } });
  const left = [!s.a.how, !s.hours].filter(Boolean).length;
  return html`<${StepFrame} n=${2} s=${s} sub="מה שאמרת בפיץ' כבר כאן. נשאר להשלים שני דברים." canFinish=${!left} reason=${left === 1 ? 'נשארה שאלה אחת' : 'נשארו 2 שאלות'} onFinish=${onFinish} onHome=${onHome}>
    <ul class="rounded-2xl bg-white px-4 py-1 ring-1 ring-line">
      ${PITCH_ROWS.filter((q) => q.id !== 'how' || !askHow).map((q) => html`<${Row} key=${q.id} k=${q.label} v=${s.a[q.id]} onSave=${(x) => set({ a: { ...s.a, [q.id]: x } })} />`)}
      <${Row} k="מי משלם" v=${s.edits.payer || b.payer} from=${guess} onSave=${(x) => set({ edits: { ...s.edits, payer: x } })} />
      ${b.years > 0 && html`<${Row} k="הניסיון" v=${s.edits.years || `${b.years} שנים ומעלה בתחום`} from=${guess} onSave=${(x) => set({ edits: { ...s.edits, years: x } })} />`}
    </ul>
    <div class="mt-4 space-y-3">
      ${askHow && html`<${Ask} q=${HOW.q} options=${isDemoField(s.a) ? HOW.options : HOW.general} on=${how} onPick=${flip} />`}
      <${Ask} q=${STEP2.ask.q} options=${STEP2.ask.options.map(Number)} value=${s.hours} onPick=${(v) => set({ hours: v })} fmt=${(o) => `${o} ${STEP2.ask.unit}`} />
    </div>
  <//>`;
}

// ---------- step 3: the price, and the basket around the core product ----------
export function Step3({ onFinish, onHome, s, set }) {
  const b = bizOf(s);
  const added = s.basket;
  // The first time: what was already said is in. Products from the pitch are picked, and a price too.
  useEffect(() => {
    if (s.basketReady) return;
    set({ basketReady: true, basket: [...new Set([...added, ...b.ladder.filter((p) => p.from).map((p) => p.id)])], price: s.price || b.toldPrice });
  }, []);
  const toggle = (id) => set({ basket: added.includes(id) ? added.filter((x) => x !== id) : [...added, id] });
  const ok = s.price && added.length > 0;
  return html`<${StepFrame} n=${3} s=${s} sub="המוצר המרכזי כבר כאן. נשאר לקבוע מחיר, ולהחליט מה עוד נכנס." canFinish=${ok} reason=${!s.price ? 'לקבוע מחיר' : 'להוסיף לפחות מוצר אחד לסולם'} onFinish=${onFinish} onHome=${onHome}>
    <div class="grid gap-4 md:grid-cols-[1fr_1fr]">
      <div class="rounded-2xl bg-white p-4 ring-2 ring-brand-600">
        <div class="mb-1 flex flex-wrap items-center gap-2"><span class="rounded-full bg-brand-600 px-2.5 py-0.5 text-[12px] font-bold text-white">${b.core.kind}</span>${b.core.said && html`<${From}>משלב 2: "${b.core.said}"<//>`}</div>
        <p class="font-display text-[20px] font-black leading-tight"><${InlineEdit} key=${b.core.name} value=${b.core.name} onSave=${(x) => x.trim() && set({ edits: { ...s.edits, core: x.trim() } })} /></p>
        ${b.proof && html`<div class="mt-2.5 rounded-xl bg-canvas px-3 py-2"><p class="mb-0.5 flex flex-wrap items-center gap-2 text-[13px] font-bold text-muted">איך רואים שזה עובד<${From}>${b.proof.from}<//></p><p class="text-[16px] font-semibold leading-snug">${b.proof.t}</p></div>`}
        <p class="mb-2 mt-3 flex flex-wrap items-center gap-2 text-[16px] font-bold">${PRICE_ASK.q}${b.toldPrice && html`<${From}>${FROM_PITCH}<//>`}</p>
        <div class="flex flex-wrap items-center gap-2">${[...new Set([b.toldPrice, ...PRICE_ASK.options].filter(Boolean))].map((o) => html`<button key=${o} type="button" onClick=${() => set({ price: o })} class=${cx('h-11 rounded-full px-4 font-display text-[17px] font-black ring-1 cursor-pointer', s.price === o ? 'bg-money text-white ring-money' : 'bg-white text-money ring-line hover:ring-brand-300')}>${money(o)}</button>`)}
          <label class="flex h-11 items-center gap-1.5 rounded-full bg-white ps-4 pe-3 text-[15px] font-bold ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-600">אחר<input type="number" inputmode="numeric" min="1" aria-label="מחיר אחר" value=${s.price && ![b.toldPrice, ...PRICE_ASK.options].includes(s.price) ? s.price : ''} onInput=${(e) => set({ price: Number(e.target.value) || null })} class="w-[70px] bg-transparent text-center text-[16px] font-bold focus:outline-none" />₪</label></div>
        <p class="mt-2 text-[13px] text-muted">${b.priceHint}. ${b.core.note}.</p>
      </div>
      <div>
        <p class="mb-2 flex items-center gap-2 text-[15px] font-bold text-brand-900"><${SharkAvatar} size=${26} />מה עוד בסל:</p>
        <ul class="space-y-2">
          ${b.ladder.map((p) => {
            const on = added.includes(p.id);
            return html`<li key=${p.id}><button type="button" onClick=${() => toggle(p.id)} class=${cx('flex w-full items-center gap-3 rounded-xl border-[1.5px] bg-white px-3 py-2.5 text-start cursor-pointer', on ? 'border-brand-600 bg-brand-50' : 'border-line hover:border-brand-300')}>
              <span class=${cx('grid h-7 w-7 shrink-0 place-items-center rounded-full', on ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-600')}><${Icon} name=${on ? 'check' : 'plus'} size=${16} /></span>
              <span class="min-w-0 flex-1"><b class="block text-[16px] leading-tight">${p.name}</b><span class="text-[13px] text-muted">${p.kind} · ${p.why}</span>${p.from && html`<span class="mt-1 block"><${From}>${p.from}<//></span>`}</span>
              <b class="shrink-0 font-display text-[17px] text-money">${money(p.price)}${p.unit}</b>
            </button></li>`;
          })}
        </ul>
      </div>
    </div>
  <//>`;
}

// ---------- step 4: who + pain from the pitch, the rest from the stage; only the partner's drafts wait ----------
export function Step4({ onFinish, onHome, s, set }) {
  const { client } = bizOf(s);
  const ok = s.drafts;
  const drafts = client.filter((d) => !d.from);
  const open = drafts.filter((d) => !ok.includes(d.id)).length;
  return html`<${StepFrame} n=${4} s=${s} sub=${open ? `מה שתיקנו ביחד כבר כאן. ${drafts.length === 1 ? 'שורה אחת כתבתי כטיוטה, לאשר או לתקן.' : `${drafts.length} שורות כתבתי כטיוטה, לאשר או לתקן.`}` : 'הכול מהתשובות שלך. אפשר לתקן במקום.'} canFinish=${!open} reason=${open === 1 ? 'נשארה טיוטה אחת לאשר' : `נשארו ${open} טיוטות לאשר`} onFinish=${onFinish} onHome=${onHome}>
    <ul class="rounded-2xl bg-white px-4 py-1 ring-1 ring-line">
      <${PitchRow} id="who" k="הלקוח" s=${s} set=${set} />
      <${PitchRow} id="pain" k="הכאב" s=${s} set=${set} />
    </ul>
    <ul class="mt-3 space-y-2">
      ${client.map((d) => {
        const on = !!d.from || ok.includes(d.id);
        return html`<li key=${d.id} class=${cx('rounded-2xl bg-white px-4 py-3 ring-1', on ? 'ring-line' : 'ring-2 ring-gold')}>
          <p class="mb-1 flex flex-wrap items-center gap-2 text-[14px] font-bold text-muted">${d.k}${d.from ? html`<${From}>${d.from}<//>` : html`<span class="rounded-full bg-warn-50 px-2 py-0.5 text-[12px] text-warn ring-1 ring-warn/30">טיוטה של הכריש</span>`}</p>
          <div class="flex flex-wrap items-center gap-3">
            <span class="min-w-0 flex-1 text-[17px] font-semibold leading-snug"><${InlineEdit} key=${d.v} value=${d.v} onSave=${(x) => x.trim() && set({ edits: { ...s.edits, [d.id]: x.trim() } })} multiline /></span>
            ${!d.from && html`<${Button} variant=${on ? 'text' : 'mini'} onClick=${() => set({ drafts: on ? ok.filter((x) => x !== d.id) : [...ok, d.id] })}>${on ? html`<${Icon} name="check" size=${16} />אושר` : 'לאשר'}<//>`}
          </div>
        </li>`;
      })}
    </ul>
  <//>`;
}

// ---------- step 5: where it stands, the goal, today's money ----------
export function Step5({ onFinish, onHome, s, set }) {
  const b = bizOf(s);
  const prices = [`${b.core.short} ${money(s.price)}`, ...b.inBasket.map((p) => `${p.name.split(':')[0]} ${money(p.price)}${p.unit}`)];
  const fixed = b.fixedSum;
  const missing = [!s.stage && 'איפה העסק עומד', !s.goal && 'היעד', s.cash == null && 'הכסף של היום'].filter(Boolean);
  return html`<${StepFrame} n=${5} s=${s} sub="המחירים והשעות כבר כאן. נשאר: איפה העסק עומד, היעד, והכסף של היום." canFinish=${!missing.length} reason=${`חסר: ${missing.join(', ')}`} onFinish=${onFinish} onHome=${onHome}>
    <ul class="rounded-2xl bg-white px-4 py-1 ring-1 ring-line">
      <${Row} k="המחירים" v=${prices.join(' · ')} from="מסל המוצרים" />
      <${Row} k="שעות בשבוע" v=${`${s.hours || 30} שעות`} from="מ'אני והעסק'" />
    </ul>
    <div class="mt-4 grid gap-3 md:grid-cols-2">
      <${Ask} q=${STEP5.stage.q} options=${STEP5.stage.options} value=${s.stage} onPick=${(v) => set({ stage: v })} />
      <${Ask} q=${STEP5.goal.q} options=${STEP5.goal.options} value=${s.goal} onPick=${(v) => set({ goal: v })} fmt=${money} />
      <div class="rounded-2xl bg-white p-4 ring-1 ring-brand-300">
        <p class="mb-2 text-[18px] font-bold">${STEP5.cash.q}</p>
        <div class="flex items-center gap-2">
          <input type="number" inputmode="numeric" value=${s.cash ?? ''} onInput=${(e) => set({ cash: e.target.value === '' ? null : Number(e.target.value) })} placeholder="למשל 10,000" aria-label=${STEP5.cash.q} class="h-12 w-40 rounded-xl border-[1.5px] border-line bg-white px-3 text-[18px] focus:border-brand-600 focus:outline-none" /><b>₪</b>
          <button type="button" onClick=${() => set({ cash: STEP5.cash.demo })} class="text-[13px] font-semibold text-faint hover:text-brand-600 cursor-pointer">במוקאפ: ${money(STEP5.cash.demo)}</button>
        </div>
      </div>
      <div class="rounded-2xl bg-white p-4 ring-1 ring-line">
        <p class="mb-2 flex items-center justify-between text-[18px] font-bold">הוצאות קבועות בחודש<b class="font-display text-money">${money(fixed)}</b></p>
        <div class="flex flex-wrap gap-1.5">${b.fixed.map((f) => {
          const on = !s.offFixed.includes(f.k);
          return html`<button key=${f.k} type="button" onClick=${() => set({ offFixed: on ? [...s.offFixed, f.k] : s.offFixed.filter((x) => x !== f.k) })} class=${cx('rounded-full px-3 py-1.5 text-[14px] font-bold ring-1 cursor-pointer', on ? 'bg-brand-50 text-brand-700 ring-brand-300' : 'bg-white text-faint ring-line line-through')}>${f.k} ${money(f.v)}</button>`;
        })}</div>
        <p class="mt-2 text-[12px] text-muted">הכריש הציע לפי "איך זה עובד". נגיעה מורידה.</p>
      </div>
    </div>
  <//>`;
}

// ---------- the finish of a step: one item closed on the note ----------
export function Finish({ n, done, onNext, onHome }) {
  const c = checkOf(n);
  const left = CHECKS.length - done.length;
  const nextStep = STEP_OF[n + 1];
  const all = left === 0;
  return html`<div class="fixed inset-0 z-50 grid place-items-center bg-ink/35 p-4" role="dialog" aria-modal="true">
    <div class="pop-in w-full max-w-[460px] rounded-3xl bg-canvas p-6 shadow-2xl">
      <p class="fb-eyebrow mb-1">שלב ${n} · ${STEP_OF[n].name}</p>
      <h2 class="mb-4 font-display text-[28px] font-black">${all ? 'הבסיס סגור' : `סגרנו: ${c.label}`}</h2>
      <${CheckNote} done=${done} fresh=${c.id} foot=${all ? 'כל הבסיס סגור. יש לי מה להראות לך.' : `${left === 1 ? 'נשאר דבר אחד' : `נשארו ${left} דברים`}, ויש לך תוכנית עסקית.`} />
      <div class="mt-5 flex flex-wrap items-center gap-3">
        <${Button} onClick=${onNext}>${all ? 'לתוכנית העסקית' : `לשלב הבא: ${nextStep.name}`}<${Icon} name="arrow-left" size=${20} /><//>
        ${!all && html`<${Button} variant="text" onClick=${onHome}>לדף הבית<//>`}
      </div>
    </div>
  </div>`;
}
export const fireStep = () => confetti('step');

// ---------- home: paid (everything open) or "לא עכשיו" (two free chapters, and the offer waits) ----------
export function Home({ s, done, deal, onOpen, onDeal, onStep6, onWa }) {
  const paid = deal === 'paid';
  const nextN = [2, 3, 4, 5].find((n) => !done.includes(checkOf(n).id));
  const closed = (n) => n === 1 || done.includes(checkOf(n).id);
  const mins = [2, 3, 4, 5].filter((n) => !done.includes(checkOf(n).id)).reduce((t, n) => t + STEP_MINS[n], 0);
  return html`<div class="mx-auto grid max-w-[1120px] gap-6 px-5 py-6 md:grid-cols-[1fr_340px] md:px-8">
    <div class="min-w-0">
      <p class="fb-eyebrow mb-1">שלום ${bizOf(s).name}</p>
      <h1 class="fb-h1 mb-1 text-[30px] md:text-[36px]">${paid && !nextN ? html`שותפים. <span class="fb-marker">ממשיכים</span>` : nextN ? html`הבסיס של <span class="fb-marker">העסק</span>` : 'הבסיס סגור'}</h1>
      <p class="mb-5 text-[17px] text-ink-2">${!nextN ? (paid ? 'הבסיס סגור. הבא בתור: שלב 6, שם ולוגו.' : 'ההצעה של הכריש מחכה לך.') : `${paid ? 'הכול פתוח.' : 'שני הפרקים הראשונים, בחינם.'} כל מה שסיפרת כבר בפנים, נשארו בערך ${mins} דקות.`}</p>
      ${deal === 'later' && html`<div class="rise mb-5 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 ring-2 ring-brand-600">
        <img src="assets/shark/shark-happy.svg" alt="" class="h-12 w-12 rounded-full ring-2 ring-brand-300" />
        <span class="min-w-0 flex-1 basis-[200px]"><b class="block text-[17px]">ההצעה של הכריש עדיין פתוחה</b><span class="text-[14px] text-muted">כל מה שחסר כדי שיקנו, ב-1 ₪.</span></span>
        <${Button} onClick=${onDeal}>לחזור להצעה<//>
      </div>`}
      <ol class="space-y-3">
        ${CHAPTERS.map((c) => html`<li key=${c.n} class=${cx('rounded-2xl p-4 ring-1', c.free ? 'bg-white ring-line' : 'bg-white/50 ring-line/70')}>
          <p class="mb-2 flex items-center gap-2 text-[15px] font-bold"><span class="grid h-6 w-6 place-items-center rounded-full bg-brand-100 text-[12px] font-black text-brand-600">${c.n}</span>${c.name}
            <span class="ms-auto text-[12px] font-bold text-muted">${paid ? 'פתוח' : c.free ? 'חינם' : html`<span class="inline-flex items-center gap-1"><${Icon} name="lock" size=${12} />נפתח עם ההצעה של הכריש</span>`}</span></p>
          ${c.free
            ? html`<div class="space-y-2">${c.steps.map((st) => {
                const ok = closed(st.n);
                const isNext = st.n === nextN;
                const k = knownIn(st.n, s);
                return html`<button key=${st.n} type="button" disabled=${st.n === 1} onClick=${() => onOpen(st.n)} class=${cx('flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-start ring-1 cursor-pointer disabled:cursor-default', isNext ? 'bg-brand-50 ring-2 ring-brand-600' : 'bg-white ring-line enabled:hover:ring-brand-300')}>
                  <span class=${cx('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-[14px] font-black', ok ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 ring-1 ring-brand-300')}>${ok ? html`<${Icon} name="check" size=${16} />` : st.n}</span>
                  <span class="min-w-0 flex-1 leading-snug"><b class="block text-[16px]">${st.n}. ${st.name}</b>
                    ${k.in.length > 0 && html`<span class="block text-[14px] text-ink-2"><b class="text-brand-600">כבר בפנים:</b> ${k.in.join(', ')}</span>`}
                    ${!ok && k.left.length > 0 && html`<span class="block text-[14px] text-muted"><b>נשאר:</b> ${k.left.join(', ')}</span>`}</span>
                </button>`;
              })}</div>`
            : html`<p class="text-[14px] text-faint">${c.steps.map((st) => `${st.n}. ${st.name}`).join(' · ')}</p>`}
        </li>`)}
      </ol>
    </div>
    <div class="flex flex-col gap-4 md:pt-10">
      <${CheckNote} done=${done} foot=${nextN ? 'בסוף יש לך תוכנית עסקית.' : 'הבסיס סגור.'} />
      <${WaCard} on=${s.wa} onOpen=${onWa} class="md:order-last" />
      ${nextN ? html`<${Button} onClick=${() => onOpen(nextN)}>להמשיך: ${STEP_OF[nextN].name}<${Icon} name="arrow-left" size=${20} /><//>` : paid && html`<${Button} onClick=${onStep6}>לשלב 6: שם ולוגו<${Icon} name="arrow-left" size=${20} /><//>`}
    </div>
  </div>`;
}
