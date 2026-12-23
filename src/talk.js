// The chat with the partner, the same one everywhere we consult: write anything, or press a ready question.
// An idea of his comes with a button that puts it in its place (onUse). He suggests, the visitor presses.
import { html, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { SharkAvatar } from './components.js';
import { ask } from './brain.js';

const chip = 'rounded-full bg-brand-50 px-3.5 py-1.5 text-start text-[15px] font-bold leading-snug text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100 cursor-pointer disabled:cursor-wait disabled:opacity-60';
const nb = (t) => String(t).split(/(\d+-\d+)/).map((x, i) => (i % 2 ? html`<span class="whitespace-nowrap">${x}</span>` : x));

export function Talk({ ctx, ready = [], first, place = 'לכתוב לי כל דבר', onUse, class: cls = '', foot }) {
  const [log, setLog] = useState(first ? [{ bot: first }] : []);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const box = useRef();
  const alive = useRef(true);
  useEffect(() => () => (alive.current = false), []);
  // The newest answer is read from its top.
  useEffect(() => {
    const el = box.current;
    const last = el?.lastElementChild;
    if (!last || log.length + busy < 2) return;
    el.scrollTo({ top: last.offsetTop - 60, behavior: 'smooth' });
    el.parentElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [log.length, busy]);
  const send = async (v) => {
    v = v.trim();
    if (!v || busy) return;
    setText('');
    const before = log;
    setLog((x) => [...x, { me: v }]);
    setBusy(true);
    const [r] = await Promise.all([ask(v, ctx, before, ready), new Promise((ok) => setTimeout(ok, 650))]);
    if (!alive.current) return;
    setLog((x) => [...x, r]);
    setBusy(false);
  };
  const asked = new Set(log.map((m) => m.me));
  const left = ready.filter((r) => !asked.has(r.q));
  return html`<section data-talk class=${cx('rise rounded-2xl bg-white p-3.5 ring-[1.5px] ring-brand-300', cls)}>
    ${(log.length > 0 || busy) && html`<div ref=${box} class="thin-scroll relative mb-3 flex max-h-[300px] flex-col gap-2.5 overflow-y-auto" role="log" aria-live="polite">
      ${log.map((m, i) => (m.me
        ? html`<p key=${i} class="rise ms-auto w-fit max-w-[85%] shrink-0 rounded-2xl rounded-se-sm bg-gold px-3.5 py-2 text-[16px] font-bold leading-snug text-[#111a35]">${m.me}</p>`
        : html`<div key=${i} class="rise flex shrink-0 items-start gap-2.5"><${SharkAvatar} size=${38} mood="happy" /><div class="min-w-0 max-w-[600px] rounded-2xl rounded-ss-sm bg-brand-50 px-3.5 py-2 text-[16px] font-semibold leading-snug text-ink">${nb(m.bot)}
            ${m.msg && html`<div class="mt-2 whitespace-pre-line rounded-xl bg-[#d9fdd3] px-3 py-2 text-[15.5px] font-normal">${m.msg}</div>`}
            ${(m.msg || m.use) && onUse && html`<button type="button" data-use onClick=${() => onUse(m.msg ? { on: 'msg', v: m.msg } : m.use)} class="mt-2 flex w-fit min-h-[38px] items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-[15px] font-bold text-white hover:bg-brand-700 cursor-pointer">${m.msg ? 'להשתמש בזה' : m.use.label}</button>`}
          </div></div>`))}
      ${busy && html`<div class="flex shrink-0 items-center gap-2.5" aria-label="הכריש כותב"><${SharkAvatar} size=${38} mood="thinking" /><span class="rounded-2xl rounded-ss-sm bg-brand-50 px-3.5 py-3"><i class="wa-dot"></i> <i class="wa-dot"></i> <i class="wa-dot"></i></span></div>`}
    </div>`}
    <form class="flex gap-2" onSubmit=${(e) => (e.preventDefault(), e.stopPropagation(), send(text))}>
      <input value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${place} aria-label=${place} class="h-12 min-w-0 flex-1 rounded-xl border-[1.5px] border-line bg-white px-3.5 text-[16.5px] focus:border-brand-600 focus:outline-none" />
      <button type="submit" aria-label="לשלוח לכריש" disabled=${!text.trim() || busy} class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-600 text-white disabled:opacity-40 cursor-pointer"><${Icon} name="send" size=${18} /></button>
    </form>
    ${left.length > 0 && html`<div class="mt-2.5 flex flex-wrap gap-2">${left.map((r) => html`<button key=${r.q} type="button" disabled=${busy} onClick=${() => send(r.q)} class=${chip}>${r.q}</button>`)}</div>`}
    ${foot}
  </section>`;
}
export const TalkButton = ({ onClick, children = 'להתייעץ איתי', class: cls = '' }) => html`<button type="button" data-ask onClick=${onClick} class=${cx('inline-flex items-center gap-2 text-[16px] font-bold text-brand-600 hover:underline cursor-pointer', cls)}><${SharkAvatar} size=${34} mood="happy" />${children}</button>`;
