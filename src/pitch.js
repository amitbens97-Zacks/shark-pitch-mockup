// Act 1: signup first (Amit 16.12), with the three sharks beside it → 5 questions (own words for the field; smart
// suggestions and sharpening for "למי" and "הבעיה", ideas.js), the partner writing the spoken script beside them
// → prep room → the stage and what the sharks say is needed (stage.js) → the offer (preview.js).
import { html, useState, useEffect, useRef, Icon, PencilCheck, cx } from './lib.js';
import { Button, SharkAvatar, Dots, InlineEdit } from './components.js';
import { PITCH_Q, DEMO_PITCH, BEATS, scriptOf, isDemoField, WRITING, CHECKS } from './data.js';
import { Teaser } from './arena.js';
import { ideasFor, sharpen } from './ideas.js';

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
  const pick = (h) => (setHow(h), setName(known || (h === 'google' ? DEMO_PITCH.name : '')), onSub());
  const way = 'flex h-[52px] items-center justify-center gap-2.5 rounded-xl bg-white text-[17px] font-bold ring-[1.5px] ring-line hover:ring-brand-600 cursor-pointer';
  return html`<div class="mx-auto grid min-h-full max-w-[1180px] items-center gap-6 px-4 py-5 md:grid-cols-[0.9fr_1.1fr] md:gap-10 md:px-8">
    <div>
      <p class="fb-eyebrow mb-2 max-md:hidden">FlowBiz · השותף העסקי שלך</p>
      <h1 class="fb-h1 mb-4 text-[31px] leading-[1.14] md:text-[46px]">3 כרישים מולך. <span class="fb-marker">ואחד בצד שלך.</span></h1>
      <div class="mb-5 flex items-center gap-3">
        <${SharkAvatar} size=${76} mood="happy" />
        <${Says} class="max-w-[34ch]">${how ? 'נעים להכיר! מה השם שלך?' : 'אני השותף שלך. נרשמים, מכינים פיץ\' ביחד, ואני לידך גם כשהם לוחצים.'}<//>
      </div>
      ${!how
        ? html`<div class="flex max-w-[400px] flex-col gap-2.5">
            <button type="button" class=${way} onClick=${() => pick('google')}><span class="font-display text-[20px] font-black text-[#4285f4]">G</span>להירשם עם Google</button>
            <button type="button" class=${way} onClick=${() => pick('mail')}><${Icon} name="mail" size=${19} class="text-brand-600" />להירשם עם אימייל</button>
            <span class="mt-1 inline-flex items-center gap-1.5 text-[15px] font-semibold text-muted"><${Icon} name="clock" size=${16} />ההרשמה והפיץ' בחינם, כ-5 דקות</span>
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

// ---------- the script, writing itself while answering ----------
function ScriptCard({ a, at }) {
  const s = scriptOf(a);
  return html`<div class="fb-note relative !p-5" style=${{ '--tilt': '-0.8deg' }}>
    <p class="mb-3 flex items-center gap-2 font-display text-[16px] font-bold text-brand-900"><${SharkAvatar} size=${28} mood="calm" />הכריש כותב את הפיץ' שלך</p>
    <ol class="space-y-2">
      ${BEATS.map((b) => {
        const ready = b.needs.every((k) => a[k]);
        const now = b.id !== 'close' && b.needs.includes(at);
        return html`<li key=${b.id} class="leading-snug">
          <span class="block text-[12px] font-bold text-muted">${b.label}</span>
          ${ready ? html`<span key=${s[b.id]} class="slide-in block text-[16.5px] font-semibold">${s[b.id]}</span>` : html`<span class=${cx('mt-0.5 block h-[1em] border-b-2 border-dashed', now ? 'border-brand-600' : 'border-ink/15')}></span>`}
        </li>`;
      })}
    </ol>
  </div>`;
}

// A suggestion from the partner: the answer, and why it works.
const Idea = ({ o, k, onPick }) => html`<button type="button" onClick=${() => onPick(o.t)} class="rise group flex w-full items-start gap-3 rounded-2xl border-[1.5px] border-line bg-white px-4 py-2.5 text-start cursor-pointer hover:border-brand-600 hover:bg-[#f6f9ff]" style=${{ animationDelay: `${120 + k * 90}ms` }}>
  <span class="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white"><${Icon} name="plus" size=${15} /></span>
  <span class="min-w-0"><b class="block text-[16.5px] leading-snug">${o.t}</b><span class="text-[14px] leading-snug text-muted">${o.why}</span></span>
</button>`;

// ---------- the questions ----------
const ASKS = PITCH_Q.filter((q) => q.id !== 'name'); // the name came from the signup
// i = the open question, kept by main.js (setI moves to another one), so "חזרה" goes back question by question.
export function Build({ a, setA, i, setI, onDone, onNoBiz }) {
  const first = ASKS.findIndex((q) => !a[q.id]);
  const loaded = useRef(-1);
  const [text, setText] = useState('');
  const [pick, setPick] = useState([]);
  const [sharper, setSharper] = useState(null); // the partner's sharpening of a general answer
  const [cheer, setCheer] = useState(first === 0 && a.name ? `נעים מאוד, ${a.name}!` : '');
  const q = ASKS[i];
  const demo = isDemoField(a);
  const optsOf = (x, A = a) => (isDemoField(A) ? x.options : x.general) || [];
  // Opening a question that was already answered starts from that answer.
  const open = (k, A = a) => {
    const x = ASKS[k];
    const had = (A[x.id] || '').split(', ').filter(Boolean);
    const known = x.multi ? had.filter((v) => optsOf(x, A).some((o) => o.t === v)) : [];
    setPick(known);
    setText(x.multi ? had.filter((v) => !known.includes(v)).join(', ') : A[x.id] || '');
    setSharper(null);
    loaded.current = k;
    if (k !== i) setI(k);
  };
  // Arrived here from outside ("חזרה", or fixing an answer): start from what was written.
  useEffect(() => {
    if (loaded.current !== i) (loaded.current >= 0 && setCheer(''), open(i));
  }, [i]);
  const accept = (v, good) => {
    const A = { ...a, [q.id]: v };
    setA(A);
    setCheer(good);
    if (i + 1 < ASKS.length) open(i + 1, A);
    else setTimeout(onDone, 900);
  };
  // "למי" and "הבעיה": a general answer opens the sharpening once; staying with it is always allowed.
  const submit = (v) => {
    const better = q.smart && !sharper && sharpen(q.id, v, a);
    if (better) return setSharper({ ...better, mine: v });
    accept(v, q.smart ? 'מדויק. רואים את זה.' : '');
  };
  const value = (q.multi ? [...pick, text.trim()] : [text.trim()]).filter(Boolean).join(', ');
  const ideas = q.smart && !sharper ? ideasFor(q.id, a) : [];
  const chips = optsOf(q);
  return html`<div class="mx-auto grid min-h-full max-w-[1140px] items-center gap-6 px-4 py-5 md:grid-cols-[1.08fr_0.92fr] md:gap-10 md:px-8">
    <div key=${q.id} class="rise min-w-0">
      <div class="mb-3 flex items-center gap-2">
        ${ASKS.map((x, k) => html`<button key=${x.id} type="button" disabled=${k !== i && !a[x.id]} onClick=${() => (setCheer(''), open(k))} aria-label=${x.label} class=${cx('h-2 rounded-full transition-all cursor-pointer disabled:cursor-default', k === i ? 'w-10 bg-brand-600' : a[x.id] ? 'w-6 bg-brand-600' : 'w-6 bg-line')}></button>`)}
        <span class="ms-2 text-[13px] font-bold text-muted">${i + 1} מתוך ${ASKS.length}</span>
      </div>
      <h1 class="fb-h1 mb-3 text-[30px] md:text-[38px]">${q.q}</h1>
      <${Whisper} mood=${sharper ? 'thinking' : cheer ? 'happy' : 'calm'} class="mb-4">${sharper ? sharper.title : `${cheer ? `${cheer} ` : ''}${q.tip}`}<//>
      ${!sharper && html`<form class="flex gap-2" onSubmit=${(e) => (e.preventDefault(), value && submit(value))}>
        <input autofocus value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${q.place || 'במילים שלך'} aria-label=${q.q} class="h-14 min-w-0 flex-1 rounded-2xl border-[1.5px] border-line bg-white px-4 text-[18px] focus:border-brand-600 focus:outline-none" />
        <${Button} type="submit" class="!h-14" disabled=${!value}>המשך<//>
      </form>`}
      ${ideas.length > 0 && html`<p class="mb-2 mt-4 text-[14px] font-bold text-muted">או הצעה של הכריש:</p>
        <div class="space-y-2">${ideas.map((o, k) => html`<${Idea} key=${o.t} o=${o} k=${k} onPick=${(v) => accept(v, 'בחירה חזקה.')} />`)}</div>`}
      ${sharper && html`<div>
        <p class="mb-2 text-[16px] font-bold">${sharper.ask}</p>
        <div class="space-y-2">${sharper.options.map((o, k) => html`<${Idea} key=${o.t} o=${o} k=${k} onPick=${(v) => accept(v, 'עכשיו זה חד.')} />`)}</div>
        <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] font-bold">
          <button type="button" onClick=${() => setSharper(null)} class="inline-flex items-center gap-1.5 text-brand-600 hover:underline cursor-pointer"><${Icon} name="pencil" size=${15} />לדייק במילים שלי</button>
          <button type="button" onClick=${() => accept(sharper.mine, '')} class="text-muted hover:text-ink cursor-pointer">להישאר עם "${sharper.mine}"</button>
        </div>
      </div>`}
      ${q.multi && chips.length > 0 && html`<p class="mb-2 mt-4 text-[14px] font-bold text-muted">או לבחור, אפשר כמה:</p>
        <div class="flex flex-wrap gap-2">${chips.map(({ t: o }, k) => {
          const on = pick.includes(o);
          return html`<button key=${o} type="button" onClick=${() => setPick((x) => (x.includes(o) ? x.filter((v) => v !== o) : [...x, o]))} class=${cx('rise inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-4 py-2.5 text-start text-[16px] font-bold cursor-pointer', on ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line bg-white hover:border-brand-300 hover:bg-[#f6f9ff]')} style=${{ animationDelay: `${100 + k * 60}ms` }}><${Icon} name=${on ? 'check' : 'plus'} size=${15} />${o}</button>`;
        })}</div>`}
      ${q.starters && !demo && html`<p class="mb-2 mt-4 text-[14px] font-bold text-muted">לא יודעים איך להתחיל?</p>
        <div class="flex flex-wrap gap-2">${q.starters.map((o) => html`<button key=${o} type="button" onClick=${() => (setText((x) => (x.trim() ? `${x.trim()}, ${o}` : o)), document.querySelector('main input')?.focus())} class="rounded-full border-[1.5px] border-line bg-white px-4 py-2.5 text-[16px] font-bold hover:border-brand-300 cursor-pointer">${o}...</button>`)}</div>`}
      ${i === 0 && html`<button type="button" onClick=${onNoBiz} class="mt-5 block text-[15px] font-bold text-brand-600 hover:underline cursor-pointer">עוד אין לי עסק</button>`}
      ${(i === 0 || demo) && !sharper && html`<button type="button" onClick=${() => accept(DEMO_PITCH[q.id], '')} class="mt-4 text-[13px] font-semibold text-faint hover:text-brand-600 cursor-pointer">במוקאפ: התשובה של יואב</button>`}
    </div>
    <${ScriptCard} a=${a} at=${q.id} />
  </div>`;
}

// ---------- the shark writes: show the work ----------
export function Think({ lines = WRITING, onDone, title = 'הכריש מסדר את הפיץ\'' }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => x + 1), 700);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (n === lines.length + 1) onDone();
  }, [n]);
  return html`<div class="mx-auto flex min-h-full max-w-[560px] flex-col items-center justify-center gap-5 px-5 py-8 text-center">
    <${BigShark} mood="thinking" size=${170} />
    <p class="flex items-center gap-2 font-display text-[22px] font-bold">${title}<${Dots} /></p>
    <ul class="w-full max-w-[340px] space-y-2 text-start">
      ${lines.map((l, i) => html`<li key=${l} class=${cx('flex items-center gap-2.5 text-[17px] font-semibold', i < n ? 'slide-in' : 'opacity-0')}>
        <span class="grid h-6 w-6 place-items-center rounded-full bg-white ring-1 ring-brand-200">${i < n - 1 ? html`<${PencilCheck} size=${15} color="#0038b8" />` : html`<span class="pulse-dot h-1.5 w-1.5 rounded-full bg-brand-600"></span>`}</span>
        <span class="hand !text-[24px] !text-ink-2">${l}</span>
      </li>`)}
    </ul>
  </div>`;
}

// ---------- the prep room: the 5 lines, each with the partner's reason ----------
export function Prep({ lines, setLines, onNext, onEdit }) {
  return html`<div class="mx-auto max-w-[1000px] px-5 py-6 md:px-8">
    <p class="fb-eyebrow mb-1">חדר ההכנה</p>
    <h1 class="fb-h1 mb-1 text-[28px] md:text-[36px]">זה <span class="fb-marker">הפיץ' שלך</span>. יש לך דקה.</h1>
    <p class="mb-4 text-[17px] text-ink-2">השעון ירוץ. כשמשהו ימצא חן בעיניהם, הם יוסיפו לך זמן. נגיעה במשפט משנה אותו.</p>
    <ol class="space-y-2">
      ${BEATS.map((b, i) => html`<li key=${b.id} class="rise grid items-center gap-x-5 gap-y-1.5 rounded-2xl bg-white px-4 py-2.5 ring-1 ring-line md:grid-cols-[1fr_270px]" style=${{ animationDelay: `${i * 90}ms` }}>
        <div class="flex min-w-0 gap-3">
          <span class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 font-display text-[14px] font-black text-white">${i + 1}</span>
          <span class="min-w-0 flex-1 text-[18px] font-semibold leading-snug"><${InlineEdit} value=${lines[b.id]} multiline onSave=${(v) => v.trim() && setLines({ ...lines, [b.id]: v.trim() })} /></span>
        </div>
        <p class="flex items-center gap-2 text-[14px] leading-snug text-ink-2 max-md:ps-10"><span class="max-md:hidden"><${SharkAvatar} size=${30} /></span><span><b class="text-brand-700">${b.label}.</b> ${b.note}</span></p>
      </li>`)}
    </ol>
    <div class="mt-4 flex flex-wrap items-center gap-4">
      <${Button} onClick=${onNext}>להיכנס לכרישים<${Icon} name="arrow-left" size=${20} /><//>
      <${Whisper}>הם יעצרו אותך עם 3 שאלות. לכל אחת יש לי תשובה.<//>
      <button type="button" onClick=${onEdit} class="ms-auto inline-flex items-center gap-1 text-[14px] font-bold text-muted hover:text-brand-600 cursor-pointer"><${Icon} name="pencil" size=${14} />לתקן תשובה</button>
    </div>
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
    <${Says} class="max-w-[48ch] text-start">רוב העסקים הטובים התחילו בלי עסק. נמצא את הרעיון ביחד, בכ-10 דקות, ואז נכתוב את הפיץ'.<//>
    <div class="flex flex-wrap justify-center gap-3">
      <${Button} onClick=${() => window.dispatchEvent(new CustomEvent('fb:toast', { detail: 'במערכת: נפתח שלב 1 "מציאת רעיון". בסופו הרעיון עונה על חלק מהשאלות, ומשם הכול אותו דבר.' }))}>למצוא רעיון (שלב 1)<${Icon} name="arrow-left" size=${20} /><//>
      <${Button} variant="secondary" onClick=${onBack}>חזרה<//>
    </div>
  </div>`;
}
