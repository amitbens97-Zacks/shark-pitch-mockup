// The partner shark on WhatsApp, right after the pitch (Amit 15.12): added like a contact, and from then on
// the pitch, the answers and the next step are in the visitor's pocket. He only answers, he never writes
// first (task 4 decision). Two parts: the card (result + home) and the window (add → a live sample chat).
// All the answers come from what the visitor said.
import { html, useState, useEffect, useRef, Icon, cx, confetti } from './lib.js';
import { Button, SharkAvatar } from './components.js';
import { BEATS } from './data.js';
import { bizOf } from './known.js';
import { ask } from './brain.js';

const GREEN = 'bg-[#1fa855] text-white hover:bg-[#178a45]';
const CODE = 'FB-7K2Q';
const IS_SMALL = () => innerWidth < 768;

export function WaCard({ on, onOpen, class: cls = '' }) {
  return html`<div class=${cx('flex items-center gap-3 rounded-2xl bg-white p-3 ring-2 ring-[#1fa855]/50', cls)}>
    <span class="relative shrink-0"><${SharkAvatar} size=${58} mood="happy" /><span class="absolute -bottom-1 -end-1 grid h-7 w-7 place-items-center rounded-full bg-[#1fa855] text-white ring-2 ring-white"><${Icon} name="message-circle" size=${15} /></span></span>
    <div class="min-w-0 flex-1">
      <p class="text-[16px] font-bold leading-snug">${on ? 'אני אצלך בווצאפ' : 'לקחת אותי לווצאפ?'}</p>
      <p class="mb-1.5 text-[14px] leading-snug text-muted">${on ? 'הפיץ\' והתשובות שמורים שם. אפשר לכתוב בכל שעה.' : 'הפיץ\' יהיה אצלך בטלפון, ואני עונה על כל שאלה בעסק.'}</p>
      <button type="button" onClick=${onOpen} class=${cx('inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-[15px] font-bold cursor-pointer', GREEN)}><${Icon} name=${on ? 'message-circle' : 'plus'} size=${16} />${on ? 'לפתוח את השיחה' : 'להוסיף את הכריש לווצאפ'}</button>
    </div>
  </div>`;
}

// What to ask him, and the answer from the visitor's own pitch.
function asksFor(s) {
  const b = bizOf(s);
  const l = s.lines;
  const reply = b.client.find((r) => r.id === 'reply').v;
  return [
    { q: 'יש לי פגישה עוד 10 דקות. מה להגיד?', bot: `שלושה דברים, ונכנסים:\n1. לפתוח בבעיה: "${l.open}"\n2. להקשיב.\n3. לסיים ככה: "${l.close}"\nבהצלחה. לספר לי אחר כך איך היה.` },
    { q: 'שאלו אותי: למה דווקא אצלך?', bot: `להגיד ככה:\n"${reply}"\nואז לשאול: מה הכי חשוב לך לדעת לפני שמחליטים?` },
    { q: 'שלח לי את הפיץ\' שלי', bot: BEATS.map((x) => l[x.id]).join('\n') },
    { q: 'מה הצעד הבא שלי?', bot: s.price ? 'להמשיך מאיפה שעצרנו ב-FlowBiz. כל מה שכתבנו כבר שם.' : `לקבוע מחיר. זה בשלב 3, "סל מוצרים", כ-7 דקות.` },
  ];
}

const clock = (i) => `21:${String(8 + i).padStart(2, '0')}`;
function Chat({ s, msgs, setMsgs }) {
  const b = bizOf(s);
  const asks = asksFor(s);
  const [typing, setTyping] = useState(false);
  const box = useRef();
  const timers = useRef([]);
  const later = (ms, f) => timers.current.push(setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  // A long answer is read from its top, so the newest message starts in view.
  useEffect(() => {
    const el = box.current;
    const last = el?.lastElementChild;
    if (last) el.scrollTop = Math.min(last.offsetTop - 70, el.scrollHeight);
  }, [msgs.length, typing]);
  const [text, setText] = useState('');
  const answer = (t) => {
    later(450, () => setTyping(true));
    later(1500, () => (setTyping(false), setMsgs((m) => [...m, { side: 'in', text: t }])));
  };
  // Anything he writes here gets an answer too, from the same partner.
  const live = useRef(true);
  useEffect(() => () => (live.current = false), []);
  const free = async (e) => {
    e.preventDefault();
    const v = text.trim();
    if (!v || busy) return;
    setText('');
    setMsgs((m) => [...m, { side: 'out', text: v }]);
    const r = await ask(v, { at: 'wa', a: s.a, said: s.said, lines: s.lines, kind: 'friend', to: '' }, msgs.map((m) => (m.side === 'out' ? { me: m.text } : { bot: m.text })), asks);
    live.current && answer([r.bot, r.msg].filter(Boolean).join('\n\n'));
  };
  useEffect(() => {
    if (msgs.length) return;
    setMsgs([{ side: 'out', text: `היי כריש, זה ${b.name}. הפיץ' שלי: ${CODE}` }]);
    answer(`היי ${b.name}! הפיץ' שלך אצלי, עם כל מה שתיקנו. אני כאן בכל שעה. עם מה מתחילים?`);
  }, []);
  const left = asks.filter((x) => !msgs.some((m) => m.text === x.q));
  const busy = typing || msgs.at(-1)?.side !== 'in';
  return html`<div class="grid items-center gap-5 md:grid-cols-[300px_1fr] md:gap-7">
    <div class="mx-auto flex h-[430px] w-full max-w-[300px] flex-col overflow-hidden rounded-[28px] border-[8px] border-ink bg-white max-md:h-[340px]">
      <div class="wa-head flex h-14 shrink-0 items-center gap-2 px-2.5"><${Icon} name="arrow-right" size=${18} /><${SharkAvatar} size=${36} /><span class="min-w-0 flex-1 leading-tight"><b class="block truncate text-[15px]">הכריש · FlowBiz</b><small class="block text-[11.5px] opacity-80">${typing ? 'מקליד...' : 'מחובר'}</small></span></div>
      <div ref=${box} class="wa-screen thin-scroll relative flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-2.5">
        <span class="wa-day">היום</span>
        ${msgs.map((m, i) => html`<div key=${i} class=${cx('wa-bubble rise', m.side === 'out' ? 'wa-out' : 'wa-in')}>${m.text}<span class="wa-time">${clock(i)}${m.side === 'out' ? ' ✓✓' : ''}</span></div>`)}
        ${typing && html`<div class="wa-bubble wa-in !px-3 !py-2.5" aria-label="מקליד"><i class="wa-dot"></i> <i class="wa-dot"></i> <i class="wa-dot"></i></div>`}
      </div>
      <form class="flex shrink-0 items-center gap-1.5 bg-[#f0f2f5] p-2" onSubmit=${free}>
        <input value=${text} onInput=${(e) => setText(e.target.value)} placeholder="לכתוב לכריש" aria-label="לכתוב לכריש" class="h-10 min-w-0 flex-1 rounded-full bg-white px-3.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#1fa855]" />
        <button type="submit" aria-label="לשלוח" disabled=${!text.trim() || busy} class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#1fa855] text-white disabled:opacity-50 cursor-pointer"><${Icon} name="send" size=${16} /></button>
      </form>
    </div>
    <div class="min-w-0">
      <p class="mb-2 text-[16px] font-bold">${left.length ? 'לנסות לשאול אותי, או לכתוב כל דבר:' : 'ככה זה, בכל שעה.'}</p>
      <div class="flex flex-col items-start gap-2">${left.map((x) => html`<button key=${x.q} type="button" disabled=${busy} onClick=${() => (setMsgs((m) => [...m, { side: 'out', text: x.q }]), answer(x.bot))} class="rounded-2xl rounded-ss-sm bg-white px-4 py-2.5 text-start text-[16px] font-semibold ring-1 ring-brand-300 hover:bg-brand-50 cursor-pointer disabled:cursor-wait disabled:opacity-60">${x.q}</button>`)}</div>
    </div>
  </div>`;
}

export function WaDialog({ s, on, onAdd, onClose, msgs, setMsgs }) {
  const [step, setStep] = useState(on ? 'chat' : 'add');
  const small = IS_SMALL();
  const name = bizOf(s).name;
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  const add = () => (onAdd(), setStep('chat'), confetti('step'));
  return html`<div class="fixed inset-0 z-50 grid place-items-end md:place-items-center md:p-4">
    <div class="absolute inset-0 bg-ink/45" onClick=${onClose}></div>
    <div role="dialog" aria-modal="true" aria-label="הכריש בווצאפ" class="pop-in pb-safe thin-scroll relative max-h-[94dvh] w-full overflow-y-auto rounded-t-[26px] bg-canvas p-5 shadow-2xl md:w-[720px] md:rounded-[26px] md:p-6">
      <button type="button" aria-label="סגירה" onClick=${onClose} class="absolute end-3 top-3 z-10 rounded-lg p-2 text-muted hover:bg-white cursor-pointer"><${Icon} name="x" size=${20} /></button>
      <div class="mb-4 flex items-center gap-3 pe-9">
        <${SharkAvatar} size=${small ? 56 : 68} mood="happy" />
        <h2 class="fb-h1 text-[25px] leading-tight md:text-[31px]">${step === 'add' ? html`הכריש בא איתך <span class="fb-marker">לווצאפ</span>` : html`מעכשיו אני <span class="fb-marker">בכיס שלך</span>`}</h2>
      </div>
      ${step === 'add'
        ? html`<div class="rise grid items-center gap-5 md:grid-cols-[190px_1fr]">
            ${!small && html`<span class="relative mx-auto grid h-[184px] w-[184px] place-items-center rounded-2xl bg-white p-3 ring-1 ring-line" role="img" aria-label="קוד QR לדוגמה"><span class="wa-qr block h-full w-full"></span><span class="absolute grid h-14 w-14 place-items-center rounded-full bg-white"><${SharkAvatar} size=${46} /></span></span>`}
            <div>
              <ol class="mb-4 space-y-2.5 text-[17px] font-semibold">${[small ? 'לפתוח את ווצאפ בכפתור' : 'לסרוק את הקוד בטלפון', 'לשלוח את ההודעה המוכנה', 'זהו. אני עונה, והפיץ\' כבר אצלי'].map((t, i) => html`<li key=${t} class="flex items-center gap-2.5"><span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 font-display text-[14px] font-black text-white">${i + 1}</span>${t}</li>`)}</ol>
              <p class="wa-bubble wa-out mb-4 !max-w-full w-fit !text-[15px]">היי כריש, זה ${name}. הפיץ' שלי: ${CODE}</p>
              <div class="flex flex-wrap items-center gap-3">
                <button type="button" onClick=${add} class=${cx('inline-flex h-12 items-center gap-2 rounded-xl px-5 text-[17px] font-bold cursor-pointer max-md:w-full max-md:justify-center', GREEN)}><${Icon} name="send" size=${18} />${small ? 'לפתוח את ווצאפ' : 'שלחתי'}</button>
                <${Button} variant="text" onClick=${onClose}>אחר כך<//>
              </div>
              <p class="mt-3 text-[13px] text-muted">אני רק עונה. אף פעם לא אשלח הודעה ביוזמתי.</p>
            </div>
          </div>`
        : html`<${Chat} s=${s} msgs=${msgs} setMsgs=${setMsgs} />`}
    </div>
  </div>`;
}
