// Act 1, the screens with no stage: signup, with the four sharks beside it → 4 short questions, no help on purpose →
// (round 1, stage.js) → the fix: the three reasons, one by one, together → (round 2) → solve.js.
import { html, useState, useEffect, useRef, Icon, PencilCheck, cx } from './lib.js';
import { Button, SharkAvatar, InlineEdit } from './components.js';
import { PITCH_Q, DEMO_RAW, isDemoField, CHECKS, FIX, reasonsOf, fixOptions, inPitch, firstLines, BEATS } from './data.js';
import { Teaser, SharkHead } from './arena.js';

// "הצד שלך": the visitor, and the place beside them. Empty until the partner crosses; then he stays on every screen.
export function Duo({ on = false, mood = 'calm', label = false, small = false, spotRef }) {
  const box = small ? 'h-9 w-9' : 'h-[58px] w-[58px] md:h-[74px] md:w-[74px]';
  return html`<span class="flex shrink-0 flex-col items-center gap-1.5">
    <span class="flex items-center">
      <span class=${cx('relative z-[1] grid place-items-center rounded-full bg-gold text-[#111a35] ring-[3px] ring-white', box)} aria-hidden="true"><${Icon} name="user-round" size=${small ? 20 : 38} /></span>
      <span ref=${spotRef} class=${cx('-ms-2.5 block rounded-full', box, !on && 'border-2 border-dashed border-brand-300 bg-brand-50/60')}>${on && html`<img src=${`assets/shark/shark-${mood}.svg`} alt="הכריש השותף" draggable="false" class="h-full w-full rounded-full bg-white ring-[3px] ring-brand-300" />`}</span>
    </span>
    ${label && html`<span class=${cx('rounded-full px-2.5 py-0.5 text-[12.5px] font-bold', on ? 'bg-brand-600 text-white' : 'bg-canvas text-muted ring-1 ring-line')}>${on ? 'ביחד' : 'לבד'}</span>`}
  </span>`;
}

// The big shark of the entry: the approved surfer, in a soft round frame.
export function BigShark({ mood = 'calm', size = 230, class: cls = '' }) {
  return html`<div class=${cx('relative grid shrink-0 place-items-center', cls)} style=${{ width: `${size}px`, height: `${size}px` }}>
    <span class="absolute inset-0 rounded-full bg-brand-100/70 ring-[10px] ring-white"></span>
    <img key=${mood} src=${`assets/shark/shark-${mood}.svg`} alt="הכריש" draggable="false" class="pop-in relative h-[92%] w-[92%] select-none rounded-full" />
  </div>`;
}

// A speech line from the shark (pencil bubble).
export function Says({ children, class: cls = '' }) {
  return html`<p class=${cx('relative rounded-2xl rounded-ss-sm bg-white px-4 py-3 text-[18px] font-semibold leading-snug text-ink shadow-[0_6px_18px_-12px_rgba(45,62,102,.5)] ring-1 ring-brand-200', cls)}>${children}</p>`;
}

// "הדמיה · שלב N": on every product shown before it is really built.
export const Sim = ({ step, name, class: cls = '' }) => html`<span class=${cx('inline-flex items-center gap-1 rounded-full bg-warn-50 px-2.5 py-0.5 text-[12px] font-bold text-warn ring-1 ring-warn/30', cls)}><${Icon} name="eye" size=${13} />הדמיה · ${step ? `שלב ${step}, ` : ''}${name}</span>`;

// The partner whispering: a note beside his face.
export const Whisper = ({ children, mood = 'calm', class: cls = '' }) => html`<p class=${cx('flex items-center gap-2.5', cls)}>
  <${SharkAvatar} size=${44} mood=${mood} />
  <span key=${children} class="slide-in rounded-2xl rounded-ss-sm bg-brand-50 px-3.5 py-2 text-[17px] font-semibold leading-snug text-brand-900 ring-1 ring-brand-200">${children}</span>
</p>`;

// ---------- the start = the signup ----------
const FIELD = 'h-12 w-full rounded-xl border-[1.5px] border-line bg-white px-4 text-[17px] focus:border-brand-600 focus:outline-none';
// sub 0 = how to sign up, sub 1 = the name (kept by main.js, so "חזרה" works between them).
export function Start({ sub, known, onSub, onDone }) {
  const [way1, setHow] = useState(known ? 'google' : null); // google | mail
  const [name, setName] = useState(known || '');
  const how = sub ? way1 || 'google' : null;
  const pick = (h) => (setHow(h), setName(known || (h === 'google' ? DEMO_RAW.name : '')), onSub());
  const way = 'flex h-[52px] items-center justify-center gap-2.5 rounded-xl bg-white text-[17px] font-bold ring-[1.5px] ring-line hover:ring-brand-600 cursor-pointer';
  return html`<div class="mx-auto grid min-h-full max-w-[1180px] items-center gap-6 px-4 py-5 md:grid-cols-[0.9fr_1.1fr] md:gap-10 md:px-8">
    <div>
      <p class="fb-eyebrow mb-2 max-md:hidden">FlowBiz · השותף העסקי שלך</p>
      <h1 class="fb-h1 mb-3 text-[31px] leading-[1.14] md:text-[46px]">${how ? 'נעים להכיר.' : html`הלקוחות לא אומרים למה הם לא קנו. <span class="fb-marker">הכרישים יגידו.</span>`}</h1>
      <p class="mb-5 text-[19px] text-ink-2">${how ? 'איך להציג אותך לכרישים?' : 'דקה אחת מולם, במילים שלך.'}</p>
      ${!how
        ? html`<div class="flex max-w-[400px] flex-col gap-2.5">
            <button type="button" class=${way} onClick=${() => pick('google')}><span class="font-display text-[20px] font-black text-[#4285f4]">G</span>להירשם עם Google</button>
            <button type="button" class=${way} onClick=${() => pick('mail')}><${Icon} name="mail" size=${19} class="text-brand-600" />להירשם עם אימייל</button>
            <span class="mt-1 inline-flex items-center gap-1.5 text-[15px] font-semibold text-muted"><${Icon} name="clock" size=${16} />בחינם, כ-5 דקות</span>
          </div>`
        : html`<div class="rise max-w-[400px] space-y-3">
            ${how === 'mail' && html`<input type="email" dir="ltr" class=${FIELD} placeholder="name@mail.com" aria-label="אימייל" />`}
            <label class="block"><span class="mb-2 block text-[16px] font-bold">מה השם שלך?</span><input value=${name} onInput=${(e) => setName(e.target.value)} class=${FIELD} placeholder="השם הפרטי" /></label>
            <div>
              <p class="mb-2 text-[16px] font-bold">איך לפנות אליך?</p>
              <div class="flex gap-2">${['אתה', 'את', 'אתם'].map((x) => html`<button key=${x} type="button" disabled=${!name.trim()} onClick=${() => onDone(name.trim())} class="h-12 flex-1 rounded-xl bg-white text-[17px] font-bold ring-[1.5px] ring-line hover:bg-brand-50 hover:ring-brand-600 cursor-pointer disabled:cursor-default disabled:opacity-45">${x}</button>`)}</div>
              <p class="mt-2 text-[13px] text-muted">במוקאפ כל בחירה ממשיכה בלשון "אתה".</p>
            </div>
          </div>`}
    </div>
    <div class="max-md:order-first"><${Teaser} /></div>
  </div>`;
}

// ---------- the 4 questions: one per screen, no suggestions (the sharks react to what was really said) ----------
// i = the open question, kept by main.js (setI moves to another one), so "חזרה" goes back question by question.
export function Build({ a, setA, i, setI, onDone, onNoBiz }) {
  const q = PITCH_Q[i];
  const [text, setText] = useState(a[q.id] || '');
  const at = useRef(i);
  useEffect(() => {
    if (at.current !== i) setText(a[q.id] || '');
    at.current = i;
  }, [i]);
  const accept = (v) => {
    setA({ ...a, [q.id]: v });
    if (i + 1 < PITCH_Q.length) setI(i + 1);
    else onDone({ ...a, [q.id]: v });
  };
  const last = i === PITCH_Q.length - 1;
  return html`<div class="mx-auto flex min-h-full max-w-[640px] flex-col justify-center px-5 py-8">
    <div key=${q.id} class="rise">
      <div class="mb-5 flex gap-2" role="img" aria-label=${`שאלה ${i + 1} מתוך ${PITCH_Q.length}`}>${PITCH_Q.map((x, k) => html`<span key=${x.id} class=${cx('h-2 flex-1 rounded-full', k <= i ? 'bg-brand-600' : 'bg-line')}></span>`)}</div>
      <h1 class="fb-h1 mb-5 text-[32px] md:text-[42px]">${q.q}</h1>
      ${q.pick
        ? html`<div class="space-y-2.5">${q.pick.map((o) => html`<button key=${o.id} type="button" onClick=${() => accept(o.id)} class=${cx('flex min-h-[60px] w-full items-center gap-3 rounded-2xl border-2 bg-white px-5 text-start text-[19px] font-bold cursor-pointer hover:border-brand-600 hover:bg-[#f6f9ff]', a[q.id] === o.id ? 'border-brand-600' : 'border-line')}>${o.t}<${Icon} name="arrow-left" size=${20} class="ms-auto shrink-0 text-brand-600" /></button>`)}</div>
            <button type="button" onClick=${onNoBiz} class="mt-5 text-[15px] font-bold text-brand-600 hover:underline cursor-pointer">עוד אין לי עסק</button>`
        : html`<form class="flex flex-wrap gap-2.5" onSubmit=${(e) => (e.preventDefault(), text.trim() && accept(text.trim()))}>
            <input autofocus value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${q.place} aria-label=${q.q} class="h-[60px] min-w-0 flex-1 basis-[260px] rounded-2xl border-2 border-line bg-white px-5 text-[20px] focus:border-brand-600 focus:outline-none" />
            <${Button} type="submit" class="!h-[60px] max-md:w-full" disabled=${!text.trim()}>${last ? 'להיכנס לכרישים' : 'המשך'}<${Icon} name="arrow-left" size=${20} /><//>
          </form>`}
      ${!q.pick && (q.id === 'field' || isDemoField(a)) && html`<button type="button" onClick=${() => accept(DEMO_RAW[q.id])} class="mt-4 text-[13px] font-semibold text-faint hover:text-brand-600 cursor-pointer">במוקאפ: התשובה של יואב</button>`}
    </div>
  </div>`;
}

// ---------- the fix: every reason gets one answer, and the pitch changes in front of the eyes ----------
const LABEL = { who: 'למי', moment: 'מתי', pain: 'הבעיה', where: 'הלקוח הבא', think: 'מה עונים' };
// i = 0..2 the reasons, 3 = the new pitch. save(kind, text) keeps the answer.
export function Fix({ raw, a, said, lines, setLines, i, save, onNext }) {
  const reasons = reasonsOf(raw);
  const val = (kind) => (kind === 'who' && a.who === raw.who ? '' : inPitch(kind) ? a[kind] : said[kind]?.t) || '';
  const [text, setText] = useState('');
  useEffect(() => setText(''), [i]);
  if (i >= reasons.length) return html`<${NewPitch} raw=${raw} lines=${lines} setLines=${setLines} onNext=${onNext} />`;
  const r = reasons[i];
  const f = FIX[r.kind];
  const had = val(r.kind);
  const pick = (v) => save(r.kind, v);
  const opts = fixOptions(r.kind, r.kind === 'pain' ? a : raw);
  return html`<div class="mx-auto grid min-h-full max-w-[1080px] items-center gap-6 px-4 py-5 md:grid-cols-[1.2fr_0.8fr] md:gap-10 md:px-8">
    <div key=${i} class="rise min-w-0">
      <div class="mb-5 flex items-center gap-3">
        <${SharkHead} id=${['numbers', 'growth', 'clients'][r.who]} mood="doubt" size=${64} />
        <p class="rounded-2xl rounded-ss-sm bg-[#101b3d] px-4 py-2.5 font-display text-[17px] font-bold leading-snug text-white md:text-[19px]">${r.say}</p>
      </div>
      <h1 class="fb-h1 mb-3 text-[30px] md:text-[38px]">${f.q}</h1>
      <p class="mb-4 flex items-center gap-2.5 text-[17px] font-semibold text-brand-900"><${SharkAvatar} size=${44} mood="happy" />${f.tip}</p>
      <div class="space-y-2">${opts.map((o) => html`<button key=${o} type="button" onClick=${() => pick(o)} class=${cx('flex min-h-[54px] w-full items-center rounded-2xl border-2 bg-white px-4 py-2.5 text-start text-[17px] font-bold leading-snug cursor-pointer hover:border-brand-600 hover:bg-[#f6f9ff]', had === o ? 'border-brand-600' : 'border-line')}>${o}</button>`)}</div>
      <form class="mt-2.5 flex gap-2" onSubmit=${(e) => (e.preventDefault(), text.trim() && pick(text.trim()))}>
        <input value=${text} onInput=${(e) => setText(e.target.value)} placeholder="או במילים שלך" aria-label=${`${f.q} במילים שלך`} class="h-[54px] min-w-0 flex-1 rounded-2xl border-2 border-line bg-white px-4 text-[17px] focus:border-brand-600 focus:outline-none" />
        ${text.trim() && html`<${Button} type="submit" class="!h-[54px]">המשך<//>`}
      </form>
      ${r.kind === 'who' && html`<button type="button" onClick=${() => pick(raw.who)} class="mt-3 text-[15px] font-bold text-muted hover:text-ink cursor-pointer">להישאר עם "${raw.who}"</button>`}
    </div>
    <div class="fb-note relative !p-5 max-md:hidden" style=${{ '--tilt': '-0.8deg' }}>
      <p class="mb-4 flex items-center gap-3 font-display text-[18px] font-bold text-brand-900"><${Duo} on small />הפיץ' שלנו</p>
      <dl class="space-y-4">${reasons.map((x, k) => {
        const v = k < i || val(x.kind) ? val(x.kind) || (x.kind === 'who' ? raw.who : '') : '';
        return html`<div key=${x.kind}><dt class="text-[13px] font-bold text-muted">${LABEL[x.kind]}</dt>
          <dd class="text-[17px] font-semibold leading-snug">${x.kind === 'who' && (!v || v !== raw.who) && html`<span class=${cx('block', v && 'text-[15px] text-muted line-through')}>${raw.who}</span>`}${v ? html`<span key=${v} class="slide-in block">${v}</span>` : x.kind !== 'who' && html`<span class=${cx('mt-1 block h-[1em] border-b-2 border-dashed', k === i ? 'border-brand-600' : 'border-ink/15')}></span>`}</dd></div>`;
      })}</dl>
    </div>
  </div>`;
}

// Before and after, side by side. Every line of the new one can still be changed.
function NewPitch({ raw, lines, setLines, onNext }) {
  const old = firstLines(raw);
  return html`<div class="mx-auto flex min-h-full max-w-[980px] flex-col justify-center px-4 py-6 md:px-8">
    <div class="mb-5 flex items-center gap-4"><${Duo} on mood="happy" /><h1 class="fb-h1 text-[29px] leading-tight md:text-[40px]">אותו עסק. <span class="fb-marker">עכשיו מבינים למה לקנות.</span></h1></div>
    <div class="grid gap-4 md:grid-cols-[0.72fr_1.28fr]">
      <section class="rounded-3xl bg-white/60 p-5 ring-1 ring-line"><h2 class="mb-3 text-[15px] font-bold text-muted">לפני</h2><div class="space-y-2.5 text-[16px] leading-snug text-muted"><p>${old.who}</p><p>${old.why}</p></div></section>
      <section class="rounded-3xl bg-white p-5 ring-2 ring-brand-600"><h2 class="mb-3 text-[15px] font-bold text-brand-600">אחרי</h2>
        <div class="space-y-3 text-[18px] font-semibold leading-snug">${BEATS.filter((b) => b.id !== 'hi').map((b, k) => html`<div key=${b.id} class="rise" style=${{ animationDelay: `${200 + k * 160}ms` }}><${InlineEdit} value=${lines[b.id]} multiline onSave=${(v) => v.trim() && setLines({ ...lines, [b.id]: v.trim() })} /></div>`)}</div>
      </section>
    </div>
    <div class="mt-6 flex flex-wrap items-center gap-4"><${Button} data-go onClick=${onNext} class="max-md:w-full">להיכנס שוב, הפעם ביחד<${Icon} name="arrow-left" size=${20} /><//></div>
  </div>`;
}

// The shark's 4 items to close together. Used on the welcome, home and in every step's finish.
export function CheckNote({ done = [], fresh, title = 'מה נשאר לנו לסגור', tilt = -1.2, class: cls = '', foot }) {
  return html`<div class=${cx('fb-note relative !p-4', cls)} style=${{ '--tilt': `${tilt}deg` }}>
    <p class="mb-2 flex items-center gap-2 font-display text-[16px] font-bold text-brand-900"><${SharkAvatar} size=${28} mood=${done.length === CHECKS.length ? 'happy' : 'calm'} />${title}</p>
    <ul class="space-y-1.5">
      ${CHECKS.map((c) => {
        const ok = done.includes(c.id);
        return html`<li key=${c.id} class="flex items-center gap-2.5 text-[16px]">
          <span class="grid h-6 w-6 shrink-0 place-items-center rounded-md border-[1.5px] border-ink/40 bg-white">${ok && html`<${PencilCheck} key=${fresh === c.id ? 'f' : 's'} size=${17} color="#0038b8" weight=${3.2} delay=${fresh === c.id ? 250 : 0} />`}</span>
          <span class=${cx('font-semibold', ok ? 'text-ink' : 'text-ink-2')}>${c.label}</span>
          <span class="ms-auto text-[12px] font-bold text-muted">שלב ${c.step}</span>
        </li>`;
      })}
    </ul>
    ${foot && html`<p class="mt-2.5 border-t border-dashed border-ink/20 pt-2 text-[14px] font-semibold text-ink-2">${foot}</p>`}
  </div>`;
}

// ---------- no business yet → step 1 "מציאת רעיון" first ----------
export function NoBiz({ onBack }) {
  return html`<div class="mx-auto flex min-h-full max-w-[720px] flex-col items-center justify-center gap-5 px-5 py-8 text-center">
    <${BigShark} mood="happy" size=${170} />
    <h1 class="fb-h1 text-[30px] md:text-[36px]">אז מתחילים מ<span class="fb-marker">הרעיון</span>.</h1>
    <${Says} class="max-w-[48ch] text-start">רוב העסקים הטובים התחילו בלי עסק. נמצא את הרעיון ביחד, בכ-10 דקות, ואז ניכנס לכרישים.<//>
    <div class="flex flex-wrap justify-center gap-3">
      <${Button} onClick=${() => window.dispatchEvent(new CustomEvent('fb:toast', { detail: 'במערכת: נפתח שלב 1 "מציאת רעיון". בסופו הרעיון עונה על חלק מהשאלות, ומשם הכול אותו דבר.' }))}>למצוא רעיון (שלב 1)<${Icon} name="arrow-left" size=${20} /><//>
      <${Button} variant="secondary" onClick=${onBack}>חזרה<//>
    </div>
  </div>`;
}
