// After the stage: "מה צריך בשביל זה?" → every condition, and what we build to meet it → the third shark's condition
// (bring one customer) starts today, with one message to somebody who already knows him → the offer.
import { html, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { Button, SharkAvatar } from './components.js';
import { NEEDS, PANEL, BEATS, SEND_TO, CONSULT, sendList, messageOf, conditionOf, strongOffer } from './data.js';
import { SharkHead } from './arena.js';
import { Duo } from './pitch.js';
import { shareCard, shareText } from './sharecard.js';

const toast = (t) => window.dispatchEvent(new CustomEvent('fb:toast', { detail: t }));
const Quote = ({ children, class: cls = '' }) => html`<p class=${cx('rounded-2xl rounded-ss-sm bg-[#101b3d] px-4 py-2.5 font-display text-[18px] font-bold leading-snug text-white md:text-[20px]', cls)}>${children}</p>`;
const bare = (t) => t.replace(/, ואני בפנים\.$/, '.');

// Who is already in: one short line. Who is not: his condition, and the 4 things that meet it.
export function Result({ a, game, onNext }) {
  const { ins, says } = game;
  const why = (n) => (n.who === 2 && !strongOffer(a) ? 'כי הבעיה אמיתית.' : n.yes);
  const wait = NEEDS.filter((n) => !ins[n.who]);
  const inside = NEEDS.filter((n) => ins[n.who]);
  return html`<div class="mx-auto flex min-h-full max-w-[1000px] flex-col justify-center px-4 py-6 md:px-8">
    <h1 class="fb-h1 mb-3 text-[29px] leading-tight md:text-[42px]">מה צריך כדי <span class="fb-marker">שכולם יהיו בפנים?</span></h1>
    <div class="mb-5 flex flex-wrap gap-x-6 gap-y-2">${inside.map((n) => html`<p key=${n.who} class="flex items-center gap-2.5 text-[17px] font-semibold"><${SharkHead} id=${PANEL[n.who].id} mood="smile" size=${46} /><span><b>כבר בפנים</b>, ${why(n)}</span></p>`)}</div>
    <div class=${cx('grid gap-4 md:gap-5', wait.length > 1 && 'md:grid-cols-2')}>
      ${wait.map((n, k) => html`<section key=${n.who} class="rise rounded-3xl bg-white p-4 ring-1 ring-line md:p-5" style=${{ animationDelay: `${250 + k * 700}ms` }}>
        <div class="mb-4 flex items-center gap-3"><${SharkHead} id=${PANEL[n.who].id} mood="listen" size=${64} /><div><p class="mb-1 text-[14px] font-bold text-muted">התנאי ${n.who === 2 ? 'שלה' : 'שלו'}</p><${Quote}>${bare(says[n.who])}<//></div></div>
        <p class="mb-2.5 text-[16px] font-bold text-brand-700">בשביל זה נבנה ביחד:</p>
        <ul class=${cx('grid gap-2.5', wait.length === 1 && 'md:grid-cols-2')}>${n.items.map((x, i) => html`<li key=${x.step} class="rise flex items-center gap-3" style=${{ animationDelay: `${600 + k * 700 + i * 110}ms` }}>
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><${Icon} name=${x.icon} size=${20} /></span>
          <span class="leading-tight"><b class="block text-[17px]">${x.t}</b><span class="text-[15px] text-muted">${x.g}</span></span>
        </li>`)}</ul>
      </section>`)}
    </div>
    <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
      <${Duo} mood="happy" />
      <p class="min-w-0 flex-1 basis-[240px] text-[18px] font-semibold leading-snug md:text-[20px]">לקוח אחד לא צריך לחכות שהכול יהיה מוכן.<br />בזה מתחילים היום.</p>
      <${Button} data-go onClick=${onNext} class="max-md:w-full">איך מביאים אותו?<${Icon} name="arrow-left" size=${20} /><//>
    </div>
  </div>`;
}

// ---------- the message ----------
// to = the first name. kind = who he is (SEND_TO): it changes the words. Sent from the visitor's own WhatsApp.
export function Today({ s, to, setTo, sent, onSent, wa, onWa, onNext }) {
  const { a, said, lines, game } = s;
  const list = sendList(a);
  const [kind, setKind] = useState(list[0]);
  const [own, setOwn] = useState(null); // edited by hand, or taken from the consultation
  const [open, setOpen] = useState(null); // card | pitch
  const [ask, setAsk] = useState(false);
  const text = own ?? messageOf(a, to, kind);
  const ready = !/___/.test(text) && !!text.trim(); // ready also without a name
  const box = useRef();
  useEffect(() => {
    const el = box.current;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [text]);
  // The name also changes inside a message that was already edited.
  const rename = (v) => {
    if (own !== null) setOwn(own.replace(to.trim() ? `היי ${to.trim()}` : 'היי', v.trim() ? `היי ${v.trim()}` : 'היי'));
    setTo(v);
  };
  const send = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    onSent();
  };
  const copy = async (t, done) => {
    try {
      await navigator.clipboard.writeText(t);
      toast('הועתק.');
      done?.();
    } catch {
      toast('הדפדפן חסם את ההעתקה. אפשר לסמן את הטקסט ולהעתיק.');
    }
  };
  const more = 'inline-flex items-center gap-1.5 text-[15px] font-bold text-ink-2 hover:text-brand-600 cursor-pointer';
  return html`<div class="mx-auto flex min-h-full max-w-[1040px] flex-col justify-center px-4 py-5 md:px-8">
    <div class="grid items-start gap-6 md:grid-cols-[0.92fr_1.08fr] md:gap-10">
      <div>
        <div class="mb-4 flex items-center gap-3"><${SharkHead} id="growth" mood="listen" size=${56} /><${Quote}>${conditionOf(a)}<//></div>
        <h1 class="fb-h1 mb-2 text-[30px] leading-tight md:text-[40px]">מתחילים <span class="fb-marker">מאדם אחד.</span></h1>
        <p class="mb-5 text-[17px] font-semibold leading-snug text-ink-2 md:text-[18px]">הלקוח הבא מגיע הכי מהר דרך מי שכבר מכיר אותך. ההודעה מספרת שהעסק שלך קיים, ושואלת שאלה אחת.</p>
        <p class="mb-2 text-[16px] font-bold">למי שולחים?</p>
        <div role="radiogroup" class="flex flex-wrap gap-2">${list.map((id) => html`<button key=${id} type="button" role="radio" aria-checked=${kind === id} onClick=${() => (setKind(id), setOwn(null))} class=${cx('min-h-[44px] rounded-xl px-3.5 text-[16px] font-bold cursor-pointer', kind === id ? 'bg-brand-600 text-white' : 'bg-white ring-[1.5px] ring-line hover:ring-brand-600')}>${SEND_TO[id].t}</button>`)}</div>
        <p key=${kind} class="slide-in mt-2 text-[15px] font-semibold text-brand-700">${SEND_TO[kind].why}</p>
        <input value=${to} onInput=${(e) => rename(e.target.value)} placeholder="השם הפרטי שלו (לא חובה)" aria-label="השם הפרטי שלו" class="mt-3 h-[52px] w-full max-w-[340px] rounded-2xl border-2 border-line bg-white px-4 text-[18px] focus:border-brand-600 focus:outline-none" />
      </div>
      <div>
        <div class="wa-screen rounded-3xl p-4 ring-1 ring-line">
          <p class="mb-2 flex items-center gap-1.5 text-[14px] font-bold text-ink-2"><${Icon} name="pencil" size=${15} />ההודעה שלך. אפשר לשנות כל מילה.</p>
          <textarea ref=${box} aria-label="ההודעה" rows="4" value=${text} onInput=${(e) => setOwn(e.target.value)} class="wa-bubble wa-out block !max-w-full w-full resize-none overflow-hidden !px-3.5 !py-3 !text-[17px] !leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1fa855]"></textarea>
          <div class="mt-3 flex flex-wrap items-center gap-2.5">
            <button type="button" onClick=${send} disabled=${!ready} class="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1fa855] px-5 text-[17px] font-bold text-white hover:bg-[#178a45] disabled:opacity-50 cursor-pointer disabled:cursor-default"><${Icon} name="send" size=${18} />לשלוח בווצאפ</button>
            <button type="button" onClick=${() => copy(text, onSent)} disabled=${!ready} class="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-4 text-[16px] font-bold ring-1 ring-line disabled:opacity-50 cursor-pointer disabled:cursor-default"><${Icon} name="copy" size=${17} />להעתיק</button>
          </div>
        </div>
        ${sent && html`<p class="slide-in mt-3 rounded-xl bg-brand-50 px-3.5 py-2.5 text-[16px] font-bold text-brand-900">יופי. כשעונים לך, חוזרים אליי ומחליטים ביחד מה לכתוב.</p>`}
        ${ask
          ? html`<${Consult} a=${a} said=${said} kind=${kind} to=${to} wa=${wa} onWa=${onWa} onUse=${(t) => (setOwn(t), toast('ההודעה הוחלפה.'))} />`
          : html`<button type="button" onClick=${() => setAsk(true)} class="mt-3 flex w-full items-center gap-3 rounded-2xl bg-white px-3.5 py-2 text-start text-[17px] font-bold ring-[1.5px] ring-brand-300 hover:bg-brand-50 cursor-pointer"><${SharkAvatar} size=${42} mood="happy" />להתייעץ איתי על ההודעה<${Icon} name="arrow-left" size=${19} class="ms-auto text-brand-600" /></button>`}
      </div>
    </div>
    <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-dashed border-line pt-4">
      <${Button} data-go variant=${sent ? 'primary' : 'secondary'} onClick=${onNext} class="md:order-last md:ms-auto max-md:w-full">${sent ? 'עכשיו בונים את השאר' : 'אשלח אחר כך, ממשיכים'}<${Icon} name="arrow-left" size=${20} /><//>
      <button type="button" aria-expanded=${open === 'pitch'} onClick=${() => setOpen(open === 'pitch' ? null : 'pitch')} class=${more}><${Icon} name="file-text" size=${17} class="text-brand-600" />הפיץ' המלא שלנו</button>
      <button type="button" aria-expanded=${open === 'card'} onClick=${() => setOpen(open === 'card' ? null : 'card')} class=${more}><${Icon} name="share-2" size=${17} class="text-brand-600" />לאתגר חבר</button>
    </div>
    ${open === 'pitch' && html`<div class="rise mt-3 rounded-2xl bg-white p-4 text-[16px] leading-snug ring-1 ring-line"><div class="space-y-1.5">${BEATS.map((b) => html`<p key=${b.id}>${lines[b.id]}</p>`)}</div><button type="button" onClick=${() => copy(BEATS.map((b) => lines[b.id]).join('\n'))} class="mt-3 inline-flex items-center gap-1.5 text-[14px] font-bold text-brand-600 hover:underline cursor-pointer"><${Icon} name="copy" size=${15} />להעתיק</button></div>`}
    ${open === 'card' && html`<${Challenge} a=${a} lines=${lines} game=${game} />`}
  </div>`;
}

// The partner beside the message: another wording to take, or a straight answer. Free questions go to the model.
function Consult({ a, said, kind, to, wa, onWa, onUse }) {
  const [on, setOn] = useState(null); // { q, bot, msg }
  const [text, setText] = useState('');
  const pick = (c) => setOn({ q: c.q, bot: c.bot, msg: c.tone && messageOf(a, to, kind, c.tone) });
  const free = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setOn({ q: text.trim(), bot: 'במוקאפ אני עונה על השאלות המוכנות. במערכת אפשר לשאול אותי כל דבר, ואני משנה את ההודעה לפי זה.' });
    setText('');
  };
  return html`<section class="rise mt-3 rounded-2xl bg-white p-3.5 ring-[1.5px] ring-brand-300">
    <div class="flex items-start gap-3">
      <${SharkAvatar} size=${46} mood=${on ? 'happy' : 'calm'} />
      <div key=${on?.q} class="slide-in min-w-0 flex-1 pt-1" role="status">
        ${on && html`<p class="text-[14px] font-bold text-muted">${on.q}</p>`}
        <p class="text-[16.5px] font-semibold leading-snug">${on ? on.bot : 'מה לשנות? או מה מטריד אותך?'}</p>
        ${on?.msg && html`<div class="mt-2 whitespace-pre-line rounded-xl bg-[#d9fdd3] px-3 py-2 text-[15.5px] leading-snug">${on.msg}</div>
          <button type="button" onClick=${() => onUse(on.msg)} class="mt-2 inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-[15px] font-bold text-white hover:bg-brand-700 cursor-pointer">להשתמש בזה</button>`}
      </div>
    </div>
    <div class="mt-3 flex flex-wrap gap-2">${CONSULT(a, said).filter((c) => c.q !== on?.q).map((c) => html`<button key=${c.q} type="button" onClick=${() => pick(c)} class="rounded-full bg-brand-50 px-3.5 py-1.5 text-[15px] font-bold text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100 cursor-pointer">${c.q}</button>`)}</div>
    <form class="mt-2.5 flex gap-2" onSubmit=${free}>
      <input value=${text} onInput=${(e) => setText(e.target.value)} placeholder="לשאול אותי משהו אחר" aria-label="שאלה לכריש" class="h-11 min-w-0 flex-1 rounded-xl border-[1.5px] border-line bg-white px-3.5 text-[16px] focus:border-brand-600 focus:outline-none" />
      <button type="submit" aria-label="לשאול" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-600 text-white cursor-pointer"><${Icon} name="send" size=${17} /></button>
    </form>
    <button type="button" onClick=${onWa} class="mt-2.5 inline-flex items-center gap-1.5 text-[14.5px] font-bold text-ink-2 hover:text-brand-600 cursor-pointer"><${Icon} name="message-circle" size=${16} class="text-[#1fa855]" />${wa ? 'אני אצלך גם בווצאפ' : 'לקחת אותי גם לווצאפ'}</button>
  </section>`;
}

// The picture for a friend. On a phone: the share sheet with it. Elsewhere: WhatsApp with the text, and a download.
export function Challenge({ a, lines, game, class: cls = 'mt-3 ring-1 ring-line' }) {
  const [card, setCard] = useState(null);
  const scene = useRef();
  const count = game.ins.filter(Boolean).length;
  useEffect(() => {
    shareCard({ svgs: [...scene.current.querySelectorAll('[data-shark]')], ins: game.ins, name: a.name, line: lines.close }).then(setCard, (e) => console.warn('share card', e));
  }, []);
  const share = async () => {
    const text = shareText(count);
    const file = card && new File([card.blob], 'flowbiz-sharks.png', { type: 'image/png' });
    if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text });
      } catch {}
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  return html`<div class=${cx('rise relative flex items-center gap-4 rounded-2xl bg-white p-3.5', cls)}>
    <span ref=${scene} class="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden="true">${PANEL.map((p, i) => html`<${SharkHead} key=${p.id} id=${p.id} mood=${game.ins[i] ? 'smile' : 'listen'} />`)}</span>
    <div class="aspect-[4/5] w-[104px] shrink-0 overflow-hidden rounded-xl bg-brand-100">${card && html`<img src=${card.url} alt="הכרטיס לשיתוף" class="pop-in h-full w-full object-cover" />`}</div>
    <div class="flex flex-col items-start gap-2.5">
      <p class="text-[17px] font-bold leading-snug">כמה כרישים יהיו בפנים אצל חבר שלך?</p>
      <button type="button" onClick=${share} class="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1fa855] px-4 text-[16px] font-bold text-white hover:bg-[#178a45] cursor-pointer"><${Icon} name="send" size=${16} />לשתף חבר בווצאפ</button>
      ${card && html`<a href=${card.url} download="flowbiz-sharks.png" class="inline-flex items-center gap-1.5 text-[14px] font-bold text-brand-600 hover:underline"><${Icon} name="download" size=${15} />להוריד את התמונה</a>`}
    </div>
  </div>`;
}
