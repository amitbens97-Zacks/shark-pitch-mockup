// Getting ready, only the two of them, away from the sharks (Amit 22.12). Three parts:
//   0 who    one question on the screen at a time: which of three people → what hurts THEM → his sentence (Amit 22.12: clean)
//   1 offer  what a customer asks before he says yes (what, how many meetings, how much, what if not), in his words
//   2 ready  before and after, every line open → back in, together
// The rule of this screen: the partner is a smart partner, not a ghostwriter. He explains, brings options and
// answers questions. The visitor picks, adds what only he knows, and approves. Nothing moves on without him.
// An answer that says nothing, or that is too general, is noticed: he steps in right there (Step, weakOffer).
import { html, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { Button, SharkAvatar, InlineEdit } from './components.js';
import { BEATS, OFFER_Q, PREP_ASK, PRICE_NOTE, byMeeting, countQ, eachOf, partsOf, offerOf, offerGap, offerIdeas, weakOffer, firstLines, scriptOf } from './data.js';
import { ideasFor, painsOf, sharpen, unclear } from './ideas.js';
import { Duo } from './pitch.js';

export const PREP_PARTS = ['למי זה', 'ההצעה', 'הפיץ\' שלנו'];
const FREE = 'במוקאפ אני עונה על השאלות המוכנות. במערכת אפשר לשאול אותי כל דבר, ואני עונה לפי העסק שלך.';
const Bot = ({ children }) => html`<div class="rise flex items-start gap-2.5"><${SharkAvatar} size=${40} mood="happy" /><div class="min-w-0 max-w-[620px] rounded-2xl rounded-ss-sm bg-white px-4 py-2.5 text-[17px] font-semibold leading-snug ring-1 ring-brand-200">${children}</div></div>`;
// A range like 9-13 stays on one line.
const nb = (t) => String(t).split(/(\d+-\d+)/).map((x, i) => (i % 2 ? html`<span class="whitespace-nowrap">${x}</span>` : x));
const Me = ({ children }) => html`<p class="rise ms-auto w-fit max-w-[85%] rounded-2xl rounded-se-sm bg-gold px-4 py-2.5 text-[17px] font-bold leading-snug text-[#111a35]">${children}</p>`;
const chip = 'rounded-full bg-white px-3.5 py-1.5 text-start text-[15px] font-bold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50 cursor-pointer';

// The conversation: what was said so far, and a line to write in. A question goes to the partner, anything else
// is an answer (go). ready = questions that wait under the line.
function useTalk(first) {
  const [log, setLog] = useState(first);
  const end = useRef();
  useEffect(() => {
    if (log.length > first.length) end.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [log.length]);
  return { log, add: (...m) => setLog((x) => [...x, ...m]), end };
}
const Log = ({ talk }) => html`${talk.log.map((m, i) => (m.me ? html`<${Me} key=${i}>${nb(m.me)}<//>` : html`<${Bot} key=${i}>${typeof m.bot === 'string' ? nb(m.bot) : m.bot}<//>`))}<span ref=${talk.end}></span>`;
function Line({ talk, ready = [], go, place }) {
  const [text, setText] = useState('');
  const asked = talk.log.map((m) => m.me);
  const send = (e) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    setText('');
    if (go && !/\?$/.test(v)) return go(v);
    talk.add({ me: v }, { bot: ready.find((r) => r.q === v)?.bot || FREE });
  };
  const left = ready.filter((r) => !asked.includes(r.q));
  return html`<div>
    <form class="flex gap-2" onSubmit=${send}>
      <input value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${place} aria-label=${place} class="h-[52px] min-w-0 flex-1 rounded-2xl border-2 border-line bg-white px-4 text-[17px] focus:border-brand-600 focus:outline-none" />
      <button type="submit" aria-label="לשלוח" disabled=${!text.trim()} class="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl bg-brand-600 text-white disabled:opacity-40 cursor-pointer"><${Icon} name="send" size=${19} /></button>
    </form>
    ${left.length > 0 && html`<div class="mt-2.5 flex flex-wrap items-center gap-2"><span class="text-[14px] font-bold text-muted">להתייעץ:</span>${left.map((r) => html`<button key=${r.q} type="button" onClick=${() => talk.add({ me: r.q }, { bot: r.bot })} class=${chip}>${r.q}</button>`)}</div>`}
  </div>`;
}

// He steps in: the answer was not good enough. Pops in, and never blocks (the visitor may insist).
const StepIn = ({ children, k }) => html`<div key=${k} role="status" class="step-in flex items-center gap-3 rounded-2xl bg-brand-600 px-3.5 py-3 text-white"><${SharkAvatar} size=${48} mood="alert" /><p class="min-w-0 flex-1 text-[17px] font-bold leading-snug">${children}</p></div>`;

// ---------- 0: who is it for ----------
// One question: a title, three rows, "משהו אחר" that opens a line to write in, and one quiet link to ask him.
const ROW = 'rise flex min-h-[64px] w-full items-center gap-3 rounded-2xl border-2 px-5 py-3 text-start text-[18.5px] font-bold leading-snug md:text-[20px] cursor-pointer';
function Question({ title, list, own, onPick, check, place, starts, ask }) {
  const [open, setOpen] = useState(own || !list.length);
  const [text, setText] = useState('');
  const [note, setNote] = useState(null); // { t, keep, list }: he noticed that the answer is not good enough
  const [help, setHelp] = useState(null); // null | 'ask' | the question that was asked
  const box = useRef();
  const rows = note?.list || list;
  const send = (e) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    const no = check(v, !!note);
    if (!no) return onPick(v);
    setHelp(null);
    setNote({ ...no, v, k: Date.now() });
  };
  const start = (t) => (setText(t), box.current?.focus());
  return html`<div>
    <h1 class="fb-h1 mb-5 text-[29px] leading-tight md:text-[38px]">${title}</h1>
    ${note && html`<div class="mb-4"><${StepIn} k=${note.k}>${nb(note.t)}<//></div>`}
    <div class="grid gap-2.5">
      ${rows.map((o, i) => html`<button key=${o.t} type="button" data-pick onClick=${() => onPick(o.t)} class=${cx(ROW, 'border-line bg-white hover:border-brand-600 hover:bg-[#f6f9ff]')} style=${{ animationDelay: `${i * 90}ms` }}><span class="min-w-0 flex-1">${nb(o.t)}</span><${Icon} name="arrow-left" size=${20} class="shrink-0 text-brand-600" /></button>`)}
      ${open
        ? html`<div><form class="flex gap-2" onSubmit=${send}>
              <input ref=${box} autofocus value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${place} aria-label=${place} class="h-[60px] min-w-0 flex-1 rounded-2xl border-2 border-brand-300 bg-white px-5 text-[18px] focus:border-brand-600 focus:outline-none" />
              <button type="submit" aria-label="לשלוח" disabled=${!text.trim()} class="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-2xl bg-brand-600 text-white disabled:opacity-40 cursor-pointer"><${Icon} name="arrow-left" size=${22} /></button>
            </form>
            ${!rows.length && starts && html`<div class="mt-3 flex flex-wrap gap-2">${starts.map((t) => html`<button key=${t} type="button" onClick=${() => start(t)} class=${chip}>${t}...</button>`)}</div>`}
            ${note?.keep && html`<button type="button" onClick=${() => onPick(note.v)} class="mt-3 text-[15.5px] font-bold text-muted hover:text-ink cursor-pointer">להישאר עם "${note.v}"</button>`}
          </div>`
        : html`<button type="button" onClick=${() => setOpen(true)} class=${cx(ROW, 'border-dashed border-line text-muted hover:border-brand-600 hover:text-brand-700')}><${Icon} name="pencil" size=${19} class="shrink-0" />משהו אחר</button>`}
    </div>
    ${help
      ? html`<div class="rise mt-5 rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-200">
          ${help !== 'ask' && html`<p key=${help} role="status" class="slide-in mb-3 flex items-start gap-3 text-[17px] font-semibold leading-snug"><${SharkAvatar} size=${40} mood="happy" /><span class="min-w-0 flex-1 pt-1.5">${nb(ask.find((x) => x.q === help).bot)}</span></p>`}
          <div class="flex flex-wrap gap-2">${ask.filter((x) => x.q !== help).map((x) => html`<button key=${x.q} type="button" onClick=${() => setHelp(x.q)} class=${chip}>${x.q}</button>`)}</div>
        </div>`
      : html`<button type="button" onClick=${() => setHelp('ask')} class="mt-5 inline-flex items-center gap-2 text-[16px] font-bold text-brand-600 hover:underline cursor-pointer"><${SharkAvatar} size=${34} mood="happy" />להתייעץ איתי</button>`}
  </div>`;
}
const STARTS = ['כבר ניסו', 'לא מצליחים', 'פוחדים'];
function Who({ raw, a, set, onNext }) {
  const wide = sharpen('who', raw.who, raw);
  const dirs = wide?.options || ideasFor('who', raw);
  const [who, setWho] = useState(a.pain || !wide ? a.who : '');
  const [pain, setPain] = useState(a.pain || '');
  const at = !who ? 'who' : !pain ? 'pain' : 'done';
  // Another audience = another problem: what we chose for the old one is gone.
  const setPeople = (t) => (painsOf({ ...a, who }).includes(pain) && setPain(''), setWho(t));
  const checkWho = (v, again) => {
    const no = sharpen('who', v, a);
    if (!no) return null;
    if (no.unclear) return { t: `לא הבנתי מי זה "${v}". זה אחד מאלה?`, list: no.options };
    return { t: again ? 'זה עדיין הרבה אנשים. את מי מהם הכי קל לך לפגוש מחר?' : `"${v}" זה כיוון טוב, אבל רחב. באיזה רגע הם הכי צריכים אותך?`, list: no.options, keep: true };
  };
  const checkPain = (v, again) => {
    if (unclear(v)) return { t: 'לא הבנתי מה קורה להם. מה המשפט הראשון שהם אומרים לך?' };
    return v.split(/\s+/).length < 4 && !again ? { t: `"${v}" זה נכון, אבל עוד לא רואים את זה. איך זה נראה ביום רגיל?`, keep: true } : null;
  };
  const chosen = html`<button type="button" onClick=${() => (setPain(''), setWho(''))} class="mb-4 inline-flex max-w-full items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-start text-[16px] font-bold leading-snug text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100 cursor-pointer"><${Icon} name="user-round" size=${17} class="shrink-0" /><span class="min-w-0">${nb(who)}</span><${Icon} name="pencil" size=${15} class="shrink-0" /></button>`;
  return html`<div class="mx-auto max-w-[680px] pt-2 md:pt-5">
    ${at === 'who'
      ? html`<${Question} key="who" title=${html`"${raw.who}" זה רחב. <span class="fb-marker">את מי מהם?</span>`} list=${dirs} onPick=${setPeople} check=${checkWho} place="מי הלקוח שלך?" ask=${PREP_ASK.who(dirs)} />`
      : at === 'pain'
        ? html`<div>${chosen}<${Question} key=${who} title="מה הכי קשה להם?" list=${ideasFor('pain', { ...a, who })} onPick=${(t) => setPain(t.replace(/^(הם|הן) /, ''))} check=${checkPain} place="משפט אחד, כמו שהם אומרים" starts=${STARTS} ask=${PREP_ASK.pain()} /></div>`
        : html`<div>
            <h1 class="fb-h1 mb-5 text-[29px] leading-tight md:text-[38px]">זה הלקוח שלך?</h1>
            <div class="rise rounded-3xl bg-white p-5 ring-2 ring-brand-600 md:p-7">
              <div class="font-display text-[23px] font-black leading-snug md:text-[28px]"><${InlineEdit} value=${who} onSave=${(v) => v.trim() && setPeople(v.trim())} /></div>
              <div class="mt-2 text-[18.5px] font-semibold leading-snug text-ink-2 md:text-[20px]"><${InlineEdit} value=${pain} onSave=${(v) => v.trim() && setPain(v.trim())} /></div>
              <p class="mt-5 w-fit rounded-2xl rounded-ss-sm bg-gold px-4 py-2 text-[16.5px] font-bold text-[#111a35]">"רגע, זה בדיוק אנחנו!"</p>
            </div>
            ${(sharpen('who', who, a) || unclear(pain)) && html`<div class="mt-4"><${StepIn} k="last">${unclear(pain) ? 'מה קורה להם עוד לא ברור. נגיעה בשורה, ומשנים.' : 'זה עדיין רחב. אפשר להמשיך, אבל הם עוד ישאלו על זה.'}<//></div>`}
            <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3"><${Button} data-go onClick=${() => (set({ who, pain }), onNext())} class="max-md:w-full">כן, זה הלקוח שלי<${Icon} name="arrow-left" size=${20} /><//><button type="button" onClick=${() => (setPain(''), setWho(''))} class="text-[16px] font-bold text-brand-600 hover:underline cursor-pointer">לבחור מישהו אחר</button></div>
          </div>`}
  </div>`;
}

// ---------- 1: the offer ----------
const MISS = { what: 'חסר מה מקבלים. בלי זה קשה להם להגיד כן.', count: 'אפשר להיכנס גם ככה, אבל זה עדיין כללי. מספר ברור קל יותר לקנות.', price: 'אפשר להיכנס גם ככה, אבל הם ישאלו על המחיר.', safe: 'אפשר להיכנס גם ככה. השורה האחרונה היא זו שמכניסה עוד כריש.' };
const short = (q) => q.id === 'price' || q.id === 'count';
function Offer({ raw, a, stuck, set, onNext }) {
  const [p, setP] = useState(() => partsOf(a.offer));
  const ideas = offerIdeas(a);
  const fields = OFFER_Q.filter((q) => q.id !== 'count' || byMeeting(a));
  const bad = (id) => weakOffer(id, p[id], a);
  const [warned, setWarned] = useState(false);
  const [seen, setSeen] = useState({}); // fields he already left: only then the partner says something
  // Not a number = it is not a price. The rest stays in his words, also when he insists.
  const text = offerOf({ ...p, count: bad('count') ? '' : p.count, price: bad('price') ? '' : p.price });
  const wrong = fields.find((q) => bad(q.id));
  const gap = !p.what.trim() ? 'what' : byMeeting(a) && !p.count.trim() ? 'count' : !p.price.trim() ? 'price' : !p.safe.trim() ? 'safe' : null;
  const strong0 = useRef(!offerGap(a.offer, a)).current;
  const talk = useTalk([
    { bot: strong0 ? 'ההצעה שלך כבר עונה על הכול. רק לוודא שזה נשמע כמוך.' : stuck === 'offer' ? `כאן נתקעת מולם. כתבת "${raw.offer}", ונשארו להם שאלות.` : `ישבתי איתם, ואני יודע מה הם שואלים אחרי זה: "ומה מקבלים?". כתבת "${raw.offer}".` },
    ...(strong0 ? [] : [{ bot: `לקוח רוצה לדעת ${fields.length} דברים לפני שהוא אומר כן. את התשובות יש רק לך:` }]),
  ]);
  return html`<div class="space-y-3">
    <${Log} talk=${talk} />
    <div class="rise space-y-3.5 rounded-3xl bg-white p-4 ring-2 ring-brand-300 md:p-5">
      ${fields.map((q) => {
        const no = seen[q.id] && bad(q.id);
        const ok = !!p[q.id].trim() && !bad(q.id);
        return html`<div key=${q.id} class="grid items-start gap-x-4 gap-y-1.5 md:grid-cols-[190px_1fr]">
          <label for=${`of-${q.id}`} class="flex items-center gap-2 text-[17px] font-bold md:pt-2.5"><span class=${cx('grid h-6 w-6 shrink-0 place-items-center rounded-full', ok ? 'bg-brand-600 text-white' : 'bg-canvas text-transparent ring-1 ring-line')}><${Icon} name="check" size=${15} /></span>${q.id === 'count' ? countQ(a) : q.q}</label>
          <div class="min-w-0"><input id=${`of-${q.id}`} inputmode=${short(q) ? 'numeric' : undefined} value=${p[q.id]} onInput=${(e) => (({ value }) => setP((x) => ({ ...x, [q.id]: value })))(e.target)} onFocus=${() => setSeen((x) => ({ ...x, [q.id]: false }))} onBlur=${() => setSeen((x) => ({ ...x, [q.id]: true }))} placeholder=${q.place} class=${cx('h-[48px] rounded-xl border-2 border-line bg-white px-3.5 text-[17px] focus:border-brand-600 focus:outline-none', short(q) ? 'w-[170px]' : 'w-full')} />
            ${no && html`<div class="mt-2"><${StepIn} k=${p[q.id]}>${no}<//></div>`}
            ${q.id === 'price' ? !no && html`<span class="mt-1 block text-[14.5px] text-muted">${eachOf(a, p) && html`<b class="text-brand-700">${eachOf(a, p)}</b>`}${PRICE_NOTE(a)}</span>` : !ok && html`<span class="mt-1.5 flex flex-wrap items-center gap-2"><span class="text-[14px] font-bold text-muted">${q.id === 'count' ? 'אם נפגשים פעם בשבוע:' : 'רעיון ממני:'}</span>${ideas[q.id].map((x) => [x].flat()).map(([t, label = t]) => html`<button key=${t} type="button" onClick=${() => setP((x) => ({ ...x, [q.id]: t }))} class=${chip}>${label}</button>`)}</span>`}
          </div>
        </div>`;
      })}
      ${text && html`<p class="border-t border-dashed border-line pt-3 font-display text-[19px] font-bold leading-snug md:text-[21px]">"${text}"</p>`}
    </div>
    <${Line} talk=${talk} place="לשאול אותי על ההצעה" ready=${PREP_ASK.offer()} />
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2"><${Button} data-go variant=${gap || wrong ? 'secondary' : 'primary'} disabled=${!text} onClick=${() => {
      // A weak answer: he stops us once. The second press goes on.
      if (wrong && !warned) return (setWarned(true), setSeen({ what: true, count: true, price: true, safe: true }));
      set({ offer: text });
      onNext();
    }} class="max-md:w-full">${gap || wrong ? 'להמשיך ככה' : 'זו ההצעה שלי'}<${Icon} name="arrow-left" size=${20} /><//>${gap && !wrong && html`<p key=${gap} class="slide-in min-w-0 flex-1 basis-[220px] text-[15.5px] font-semibold leading-snug text-brand-700">${MISS[gap]}</p>`}</div>
  </div>`;
}

// ---------- 2: the new pitch ----------
function Ready({ raw, a, lines, setLines, onNext }) {
  const old = firstLines(raw);
  const now = { ...scriptOf(a), ...lines };
  return html`<div>
    <h1 class="fb-h1 mb-4 text-[29px] leading-tight md:text-[38px]">אותו עסק. <span class="fb-marker">עכשיו מבינים למה לקנות.</span></h1>
    <div class="grid gap-4 md:grid-cols-[0.7fr_1.3fr]">
      <section class="rounded-3xl bg-white/60 p-5 ring-1 ring-line"><h2 class="mb-3 text-[15px] font-bold text-muted">מה אמרת לבד</h2><div class="space-y-2.5 text-[16px] leading-snug text-muted">${['who', 'offer', 'why'].map((id) => html`<p key=${id}>${old[id]}</p>`)}</div></section>
      <section class="rounded-3xl bg-white p-5 ring-2 ring-brand-600"><h2 class="mb-3 flex items-center gap-1.5 text-[15px] font-bold text-brand-600">מה אומרים עכשיו<span class="ms-auto inline-flex items-center gap-1 text-muted"><${Icon} name="pencil" size=${14} />נגיעה, ומשנים</span></h2>
        <div class="space-y-3 text-[18px] font-semibold leading-snug">${BEATS.filter((b) => b.id !== 'hi' && now[b.id]).map((b, k) => html`<div key=${b.id} class="rise" style=${{ animationDelay: `${150 + k * 130}ms` }}><${InlineEdit} value=${now[b.id]} multiline onSave=${(v) => v.trim() && setLines({ ...lines, [b.id]: v.trim() })} /></div>`)}</div>
      </section>
    </div>
    <div class="mt-5 flex flex-wrap items-center gap-4"><${Duo} mood="happy" /><p class="min-w-0 flex-1 basis-[220px] text-[18px] font-semibold leading-snug">המילים שלך. אני רק עזרתי לסדר.</p><${Button} data-go onClick=${onNext} class="max-md:w-full">להיכנס שוב, ביחד<${Icon} name="arrow-left" size=${20} /><//></div>
  </div>`;
}

export function Prep({ s, sub, onSub, set, onDone }) {
  const patch = (x) => set({ a: { ...s.a, ...x }, lines: null }); // a changed answer = a new pitch
  const props = { raw: s.raw, a: s.a, stuck: s.stuck, set: patch };
  return html`<div class="mx-auto max-w-[920px] px-4 py-5 md:px-8">
    <ol class="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[15px] font-bold">${PREP_PARTS.map((t, i) => html`<li key=${t} aria-current=${i === sub ? 'step' : undefined} class=${cx('flex items-center gap-1.5 rounded-full px-3 py-1', i === sub ? 'bg-brand-600 text-white' : i < sub ? 'bg-brand-50 text-brand-700' : 'text-muted')}>${i < sub && html`<${Icon} name="check" size=${15} />`}${t}</li>`)}</ol>
    ${sub === 0 ? html`<${Who} ...${props} onNext=${() => onSub(1)} />` : sub === 1 ? html`<${Offer} ...${props} onNext=${() => onSub(2)} />` : html`<${Ready} raw=${s.raw} a=${s.a} lines=${s.lines || {}} setLines=${(lines) => set({ lines })} onNext=${onDone} />`}
  </div>`;
}
