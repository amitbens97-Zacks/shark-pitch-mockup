// Getting ready, only the two of them, away from the sharks (Amit 22.12). Three parts:
//   0 who    why a precise audience matters → a direction HE picks (or writes) → what hurts there → his sentence
//   1 offer  what a customer asks before he says yes (what, how many meetings, how much, what if not), in his words
//   2 ready  before and after, every line open → back in, together
// The rule of this screen: the partner is a smart partner, not a ghostwriter. He explains, brings options and
// answers questions. The visitor picks, adds what only he knows, and approves. Nothing moves on without him.
import { html, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { Button, SharkAvatar, InlineEdit } from './components.js';
import { BEATS, OFFER_Q, PREP_ASK, PRICE_NOTE, byMeeting, countQ, eachOf, partsOf, offerOf, offerGap, offerIdeas, firstLines, scriptOf } from './data.js';
import { ideasFor, sharpen } from './ideas.js';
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
const Options = ({ list, onPick }) => html`<div class="grid gap-2 md:grid-cols-3">${list.map((o, i) => html`<button key=${o.t} type="button" onClick=${() => onPick(o)} class="rise rounded-2xl border-2 border-line bg-white px-4 py-3 text-start cursor-pointer hover:border-brand-600 hover:bg-[#f6f9ff]" style=${{ animationDelay: `${150 + i * 120}ms` }}><b class="block text-[17px] font-bold leading-snug">${nb(o.t)}</b>${o.why && html`<span class="mt-0.5 block text-[14.5px] leading-snug text-muted">${o.why}</span>`}</button>`)}</div>`;

// ---------- 0: who is it for ----------
const post = (a, who) => `${a.field} ל${String(who).replace(/^ל(?=כל |כולם)/, '')}`;
function Why({ a, sharp }) {
  const row = (t, stop) => html`<div class=${cx('flex items-center gap-3 rounded-xl px-3.5 py-2.5', stop ? 'bg-brand-50 ring-2 ring-brand-600' : 'bg-canvas ring-1 ring-line')}><span class="min-w-0 flex-1"><b class=${cx('block text-[17px] leading-snug', !stop && 'text-ink-2')}>${nb(t)}</b><span class=${cx('text-[15px] font-bold', stop ? 'text-brand-700' : 'text-muted')}>${stop ? '"רגע, זה בדיוק אנחנו!"' : 'ממשיכים לגלול.'}</span></span><${Icon} name=${stop ? 'hand' : 'arrow-down'} size=${22} class=${stop ? 'text-brand-600' : 'text-faint'} /></div>`;
  return html`<div class="mt-2.5 space-y-2">${row(post(a, a.who))}${row(post(a, sharp), true)}</div>`;
}
function Who({ raw, a, set, onNext }) {
  const broad = !!sharpen('who', a.who, a);
  const [dirs] = useState(() => sharpen('who', raw.who, raw)?.options || ideasFor('who', raw));
  const [opts, setOpts] = useState(dirs);
  const [who, setWho] = useState(a.who);
  const [pain, setPain] = useState(a.pain || '');
  const [st, setSt] = useState(a.pain ? 'draft' : broad ? 'why' : 'grow'); // why | pick | grow | draft
  const [near, setNear] = useState(null);
  const talk = useTalk(
    a.pain
      ? [{ bot: 'זה מה שכתבנו. אפשר לשנות כל מילה.' }]
      : broad
        ? [{ bot: html`שאלו אותך למי זה, וענית "${raw.who}". אותו פוסט, בשתי גרסאות:<${Why} a=${raw} sharp=${dirs[0].t} />` }, { bot: 'לדייק זה לא לוותר על השאר. זה לבחור למי המשפט הראשון מדבר.' }]
        : [{ bot: `למי זה כבר ברור: ${a.who}. את זה עשית לבד.` }, { bot: 'עכשיו החלק שרק אתה יודע. מה הם אומרים לך בשיחה הראשונה?' }],
  );
  const choose = (o) => {
    // A direction in his own words that is still wide: the same people, at one exact moment.
    const more = o.why ? null : sharpen('who', o.t, a);
    if (more && st === 'pick' && opts === dirs) {
      setOpts(more.options);
      return talk.add({ me: o.t }, { bot: 'כיוון טוב. מתי הם הכי צריכים אותך? זה מה שיעזור להם לזהות את עצמם.' });
    }
    setWho(o.t);
    setSt('grow');
    talk.add({ me: o.t }, { bot: `${o.why ? `${o.why} ` : more ? 'בסדר, נישאר עם זה. הכריש הראשון עוד ישאל. ' : 'מעולה, אתה מכיר אותם. '}עכשיו החלק שרק אתה יודע: מה הם אומרים לך בשיחה הראשונה?` });
  };
  const hurt = (o) => {
    const more = o.why || near ? null : sharpen('pain', o.t, a);
    if (more) {
      setNear([...more.options, { t: o.t, why: 'להשאיר ככה.' }]);
      return talk.add({ me: o.t }, { bot: 'נכון, אבל עוד לא רואים את זה בעיניים. איך זה נראה ביום רגיל?' });
    }
    setPain(o.t);
    setSt('draft');
    talk.add({ me: o.t }, { bot: 'יש לנו משפט. אם מילה אחת לא נשמעת כמוך, מחליפים אותה.' });
  };
  const area = 'w-full resize-none rounded-xl border-2 border-line bg-white px-3.5 py-2.5 text-[18px] font-bold leading-snug focus:border-brand-600 focus:outline-none';
  return html`<div class="space-y-3">
    <${Log} talk=${talk} />
    ${st === 'why' && html`<${Button} data-go onClick=${() => (setSt('pick'), talk.add({ bot: 'הנה 3 כיוונים מהתחום שלך. את מי מהם כבר יצא לך לפגוש?' }))} class="max-md:w-full">בוא נבחר למי<${Icon} name="arrow-left" size=${20} /><//>`}
    ${st === 'pick' && html`<div class="space-y-3"><${Options} list=${opts} onPick=${choose} /><${Line} talk=${talk} go=${(t) => choose({ t })} place="כיוון אחר, או שאלה אליי" ready=${PREP_ASK.pick(opts)} /><button type="button" onClick=${() => choose({ t: raw.who, why: 'בסדר, נישאר עם זה. הכריש הראשון עוד ישאל.' })} class="text-[15px] font-bold text-muted hover:text-ink cursor-pointer">להישאר עם "${raw.who}"</button></div>`}
    ${st === 'grow' && html`<div class="space-y-3"><${Options} list=${near || ideasFor('pain', { ...a, who })} onPick=${hurt} /><${Line} talk=${talk} go=${(t) => hurt({ t })} place="במילים שלהם, או שאלה אליי" ready=${PREP_ASK.grow()} /></div>`}
    ${st === 'draft' && html`<div class="rise space-y-3">
      <div class="grid gap-3 rounded-3xl bg-white p-4 ring-2 ring-brand-600 md:grid-cols-2">
        <label class="block"><span class="mb-1 block text-[14px] font-bold text-muted">למי זה</span><textarea rows="2" value=${who} onInput=${(e) => setWho(e.target.value)} class=${area}></textarea></label>
        <label class="block"><span class="mb-1 block text-[14px] font-bold text-muted">מה קורה להם</span><textarea rows="2" value=${pain} onInput=${(e) => setPain(e.target.value)} class=${area}></textarea></label>
      </div>
      <div class="flex flex-wrap items-center gap-3"><${Button} data-go disabled=${!who.trim() || !pain.trim()} onClick=${() => (set({ who: who.trim(), pain: pain.trim() }), onNext())} class="max-md:w-full">זה הלקוח שלי<${Icon} name="arrow-left" size=${20} /><//><button type="button" onClick=${() => (setOpts(dirs), setNear(null), setSt('pick'), talk.add({ bot: 'בטח. איזה כיוון נשמע לך יותר נכון?' }))} class="text-[16px] font-bold text-brand-600 hover:underline cursor-pointer">לבדוק כיוון אחר</button></div>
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
  const text = offerOf(p);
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
        const ok = !!p[q.id].trim();
        return html`<div key=${q.id} class="grid items-start gap-x-4 gap-y-1.5 md:grid-cols-[190px_1fr]">
          <label for=${`of-${q.id}`} class="flex items-center gap-2 text-[17px] font-bold md:pt-2.5"><span class=${cx('grid h-6 w-6 shrink-0 place-items-center rounded-full', ok ? 'bg-brand-600 text-white' : 'bg-canvas text-transparent ring-1 ring-line')}><${Icon} name="check" size=${15} /></span>${q.id === 'count' ? countQ(a) : q.q}</label>
          <div class="min-w-0"><input id=${`of-${q.id}`} inputmode=${short(q) ? 'numeric' : undefined} value=${p[q.id]} onInput=${(e) => (({ value }) => setP((x) => ({ ...x, [q.id]: value })))(e.target)} placeholder=${q.place} class=${cx('h-[48px] rounded-xl border-2 border-line bg-white px-3.5 text-[17px] focus:border-brand-600 focus:outline-none', short(q) ? 'w-[170px]' : 'w-full')} />
            ${q.id === 'price' ? html`<span class="mt-1 block text-[14.5px] text-muted">${eachOf(a, p) && html`<b class="text-brand-700">${eachOf(a, p)}</b>`}${PRICE_NOTE(a)}</span>` : !ok && html`<span class="mt-1.5 flex flex-wrap items-center gap-2"><span class="text-[14px] font-bold text-muted">${q.id === 'count' ? 'אם נפגשים פעם בשבוע:' : 'רעיון ממני:'}</span>${ideas[q.id].map((x) => [x].flat()).map(([t, label = t]) => html`<button key=${t} type="button" onClick=${() => setP((x) => ({ ...x, [q.id]: t }))} class=${chip}>${label}</button>`)}</span>`}
          </div>
        </div>`;
      })}
      ${text && html`<p class="border-t border-dashed border-line pt-3 font-display text-[19px] font-bold leading-snug md:text-[21px]">"${text}"</p>`}
    </div>
    <${Line} talk=${talk} place="לשאול אותי על ההצעה" ready=${PREP_ASK.offer()} />
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2"><${Button} data-go variant=${gap ? 'secondary' : 'primary'} disabled=${!text} onClick=${() => (set({ offer: text }), onNext())} class="max-md:w-full">${gap ? 'להמשיך ככה' : 'זו ההצעה שלי'}<${Icon} name="arrow-left" size=${20} /><//>${gap && html`<p key=${gap} class="slide-in min-w-0 flex-1 basis-[220px] text-[15.5px] font-semibold leading-snug text-brand-700">${MISS[gap]}</p>`}</div>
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
