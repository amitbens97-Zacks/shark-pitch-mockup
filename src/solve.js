// After round 2: "איך מביאים לקוחות?" → the three reasons, and under each one what the system builds against it →
// one ready message to a real person, today (the third shark is waiting for that customer) → the offer.
import { html, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { Button, SharkAvatar } from './components.js';
import { NEEDS, PANEL, BEATS, MESSAGE_TO, messageOf } from './data.js';
import { SharkHead } from './arena.js';
import { Duo } from './pitch.js';
import { shareCard, shareText } from './sharecard.js';

const toast = (t) => window.dispatchEvent(new CustomEvent('fb:toast', { detail: t }));

export function Result({ a, onNext }) {
  return html`<div class="mx-auto flex min-h-full max-w-[1080px] flex-col justify-center px-4 py-6 md:px-8">
    <h1 class="fb-h1 mb-6 text-center text-[29px] leading-tight md:text-[42px]">על כל "לא" כזה, <span class="fb-marker">יש לנו תשובה.</span></h1>
    <div class="grid gap-3.5 md:grid-cols-3 md:gap-5">
      ${NEEDS.map((n, k) => html`<section key=${n.who} class="land-in overflow-hidden rounded-3xl bg-white ring-1 ring-line" style=${{ animationDelay: `${200 + k * 450}ms` }}>
        <header class="flex items-center gap-3 bg-[#101b3d] px-4 py-2 text-white md:py-3"><${SharkHead} id=${PANEL[n.who].id} mood="listen" size=${58} /><h2 class="font-display text-[19px] font-black leading-tight md:text-[21px]">${n.t}</h2></header>
        <ul class="grid grid-cols-2 gap-x-3 gap-y-2.5 px-4 py-3 md:grid-cols-1 md:gap-y-3 md:px-5 md:py-4">${n.items.map((x, i) => html`<li key=${x.step} class="rise flex items-center gap-2.5 text-[15.5px] font-bold leading-tight md:text-[17px]" style=${{ animationDelay: `${650 + k * 450 + i * 90}ms` }}><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-white"><${Icon} name="check" size=${14} /></span>${x.t}</li>`)}</ul>
      </section>`)}
    </div>
    <div class="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
      <${Duo} on mood="happy" />
      <p class="min-w-0 text-[18px] font-semibold leading-snug max-md:flex-1 md:text-[20px]">את כולם בונים ביחד.<br />אבל לקוח ראשון לא צריך לחכות.</p>
      <${Button} data-go onClick=${onNext} class="max-md:w-full">מה עושים כבר היום?<${Icon} name="arrow-left" size=${20} /><//>
    </div>
  </div>`;
}

// The message: the pain and the promise of the pitch, to one person. Sent from the visitor's own WhatsApp.
export function Today({ s, to, setTo, sent, onSent, wa, onWa, onNext }) {
  const { a, lines, game } = s;
  const auto = messageOf(a, to);
  const [own, setOwn] = useState(null); // edited by hand
  const text = own ?? auto;
  const [open, setOpen] = useState(null); // card | pitch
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
  return html`<div class="mx-auto flex min-h-full max-w-[980px] flex-col justify-center px-4 py-6 md:px-8">
    <div class="grid items-center gap-6 md:grid-cols-[1fr_1fr] md:gap-10">
      <div>
        <h1 class="fb-h1 mb-3 text-[31px] leading-tight md:text-[42px]">ההודעה הראשונה, <span class="fb-marker">כבר היום.</span></h1>
        <p class="mb-5 flex items-center gap-2.5 text-[18px] font-semibold"><${SharkAvatar} size=${46} mood="happy" />${MESSAGE_TO[a.today] || MESSAGE_TO.few}</p>
        <label class="block max-w-[340px]"><span class="mb-2 block text-[16px] font-bold">למי שולחים?</span>
          <input value=${to} onInput=${(e) => setTo(e.target.value)} placeholder="שם פרטי" class="h-[54px] w-full rounded-2xl border-2 border-line bg-white px-4 text-[18px] focus:border-brand-600 focus:outline-none" /></label>
      </div>
      <div class="wa-screen rounded-3xl p-4 ring-1 ring-line md:p-5">
        <textarea aria-label="ההודעה" rows=${innerWidth < 768 ? 7 : 5} value=${text} onInput=${(e) => setOwn(e.target.value)} class="wa-bubble wa-out block !max-w-full w-full resize-none !px-3.5 !py-3 !text-[16.5px] !leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1fa855]"></textarea>
        <div class="mt-3 flex flex-wrap items-center gap-2.5">
          <button type="button" onClick=${send} disabled=${/___/.test(text)} class="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1fa855] px-5 text-[17px] font-bold text-white hover:bg-[#178a45] disabled:opacity-50 cursor-pointer disabled:cursor-default"><${Icon} name="send" size=${18} />לשלוח בווצאפ</button>
          <button type="button" onClick=${() => copy(text, onSent)} disabled=${/___/.test(text)} class="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-4 text-[16px] font-bold ring-1 ring-line disabled:opacity-50 cursor-pointer disabled:cursor-default"><${Icon} name="copy" size=${17} />להעתיק</button>
        </div>
        ${sent && html`<p class="slide-in mt-3 rounded-xl bg-white px-3.5 py-2 text-[16px] font-bold">יופי. הכריש השלישי מחכה לשמוע.</p>`}
      </div>
    </div>
    <div class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-dashed border-line pt-5">
      <${Button} data-go variant=${sent ? 'primary' : 'secondary'} onClick=${onNext} class="md:order-last md:ms-auto max-md:w-full">${sent ? 'עכשיו בונים את השאר' : 'אשלח אחר כך, ממשיכים'}<${Icon} name="arrow-left" size=${20} /><//>
      <button type="button" onClick=${onWa} class=${more}><${Icon} name="message-circle" size=${17} class="text-[#1fa855]" />${wa ? 'הכריש אצלך בווצאפ' : 'לקחת את הכריש לווצאפ'}</button>
      <button type="button" aria-expanded=${open === 'pitch'} onClick=${() => setOpen(open === 'pitch' ? null : 'pitch')} class=${more}><${Icon} name="file-text" size=${17} class="text-brand-600" />הפיץ' המלא</button>
      <button type="button" aria-expanded=${open === 'card'} onClick=${() => setOpen(open === 'card' ? null : 'card')} class=${more}><${Icon} name="share-2" size=${17} class="text-brand-600" />לאתגר חבר</button>
    </div>
    ${open === 'pitch' && html`<div class="rise mt-3 rounded-2xl bg-white p-4 text-[16px] leading-snug ring-1 ring-line"><div class="space-y-1.5">${BEATS.map((b) => html`<p key=${b.id}>${lines[b.id]}</p>`)}</div><button type="button" onClick=${() => copy(BEATS.map((b) => lines[b.id]).join('\n'))} class="mt-3 inline-flex items-center gap-1.5 text-[14px] font-bold text-brand-600 hover:underline cursor-pointer"><${Icon} name="copy" size=${15} />להעתיק</button></div>`}
    ${open === 'card' && html`<${Challenge} a=${a} lines=${lines} game=${game} />`}
  </div>`;
}

// The picture for a friend. On a phone: the share sheet with it. Elsewhere: WhatsApp with the text, and a download.
function Challenge({ a, lines, game }) {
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
  return html`<div class="rise mt-3 flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-line">
    <span ref=${scene} class="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden="true">${PANEL.map((p, i) => html`<${SharkHead} key=${p.id} id=${p.id} mood=${game.ins[i] ? 'smile' : 'listen'} />`)}</span>
    <div class="aspect-[4/5] w-[112px] shrink-0 overflow-hidden rounded-xl bg-brand-100">${card && html`<img src=${card.url} alt="הכרטיס לשיתוף" class="pop-in h-full w-full object-cover" />`}</div>
    <div class="flex flex-col items-start gap-2.5">
      <p class="text-[17px] font-bold leading-snug">כמה כרישים יהיו בפנים אצל חבר שלך?</p>
      <button type="button" onClick=${share} class="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1fa855] px-4 text-[16px] font-bold text-white hover:bg-[#178a45] cursor-pointer"><${Icon} name="send" size=${16} />לשלוח בווצאפ</button>
      ${card && html`<a href=${card.url} download="flowbiz-sharks.png" class="inline-flex items-center gap-1.5 text-[14px] font-bold text-brand-600 hover:underline"><${Icon} name="download" size=${15} />להוריד את התמונה</a>`}
    </div>
  </div>`;
}
