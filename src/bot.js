// Act 3, before the deal: the WhatsApp bot of step 13 ("שירות לקוחות אוטומטי"), live, before the
// paywall (Amit 14.12). The user plays a parent writing to his business; the bot answers from what he
// built (pitch, basket, client, offer). Marked "הדמיה · שלב 13": it is built in the journey, not here.
// The last question turns into a new lead in client management (step 14).
import { html, useState, useEffect, useRef, Icon, cx, money } from './lib.js';
import { Button } from './components.js';
import { bizOf } from './known.js';
import { Says, Sim } from './pitch.js';

const clock = (i) => `21:${String(40 + i).padStart(2, '0')}`;

export function Bot({ s, onNext }) {
  const price = s.price;
  const biz = bizOf(s);
  const BOT = biz.bot;
  const fill = (t) => t.replace('{price}', money(price));
  const [msgs, setMsgs] = useState([{ id: 'd', day: 'היום' }]);
  const [typing, setTyping] = useState(false);
  const [asked, setAsked] = useState([]);
  const [lead, setLead] = useState(false);
  const box = useRef();
  const timers = useRef([]);
  const later = (ms, f) => timers.current.push(setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [msgs.length, typing]);

  const exchange = (me, bot, onAnswered) => {
    const n = msgs.length;
    setMsgs((m) => [...m, { id: `p${m.length}`, side: 'out', text: me, time: clock(n) }]);
    later(500, () => setTyping(true));
    later(1700, () => {
      setTyping(false);
      setMsgs((m) => [...m, { id: `b${m.length}`, side: 'in', text: bot, time: clock(n) }]);
      onAnswered?.();
    });
  };
  useEffect(() => later(400, () => exchange(BOT.first.me, BOT.first.bot)), []);

  const ask = (a) => {
    if (typing || asked.includes(a.q)) return;
    setAsked((x) => [...x, a.q]);
    exchange(a.q, fill(a.bot), a.lead ? () => later(500, () => setLead(true)) : null);
  };
  const busy = typing || msgs.length < 3;

  return html`<div class="mx-auto max-w-[1080px] px-5 py-6 md:px-8">
    <${Sim} step=${BOT.step} name="שירות לקוחות אוטומטי" class="mb-2" />
    <h1 class="fb-h1 mb-1 text-[28px] md:text-[36px]">הבוט שלך <span class="fb-marker">בווצאפ</span></h1>
    <p class="mb-5 text-[17px] text-ink-2">אתה ה${BOT.who} עכשיו. לשאול, ולראות איך הבוט עונה במקומך, מכל מה שבנינו.</p>
    <div class="grid items-start gap-6 md:grid-cols-[340px_1fr] md:gap-10">
      <div class="mx-auto flex h-[460px] w-full max-w-[340px] flex-col overflow-hidden rounded-[30px] border-[9px] border-ink bg-white shadow-[0_24px_50px_-26px_rgba(45,62,102,.55)]">
        <div class="wa-head flex h-14 shrink-0 items-center gap-2 px-2.5">
          <${Icon} name="arrow-right" size=${18} />
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white font-display text-[15px] font-black text-[#075e54]">${biz.name[0]}</span>
          <span class="min-w-0 flex-1 leading-tight"><b class="block truncate text-[15px]">${biz.title}</b><small class="block truncate text-[11.5px] opacity-80">${typing ? 'מקליד...' : 'עסק · עונה מיד'}</small></span>
        </div>
        <div ref=${box} class="wa-screen thin-scroll flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-2.5">
          ${msgs.map((m) =>
            m.day
              ? html`<span key=${m.id} class="wa-day">${m.day}</span>`
              : html`<div key=${m.id} class=${cx('wa-bubble rise', m.side === 'out' ? 'wa-out' : 'wa-in')}>
                  ${m.side === 'in' && html`<span class="mb-0.5 flex items-center gap-1 text-[11px] font-bold text-[#00a884]"><${Icon} name="bot" size=${12} />הבוט של ${biz.name}</span>`}
                  ${m.text}<span class="wa-time">${m.time}${m.side === 'out' ? ' ✓✓' : ''}</span>
                </div>`,
          )}
          ${typing && html`<div class="wa-bubble wa-in !px-3 !py-2.5" aria-label="מקליד"><i class="wa-dot"></i> <i class="wa-dot"></i> <i class="wa-dot"></i></div>`}
        </div>
      </div>
      <div class="min-w-0">
        <p class="mb-2 text-[16px] font-bold">לשאול כ${BOT.who}:</p>
        <div class="mb-5 flex flex-col items-start gap-2">
          ${BOT.asks.map((a) => {
            const was = asked.includes(a.q);
            return html`<button key=${a.q} type="button" disabled=${busy || was} onClick=${() => ask(a)} class=${cx('inline-flex items-center gap-2 rounded-2xl rounded-ss-sm px-4 py-2.5 text-start text-[16px] font-semibold ring-1', was ? 'bg-canvas text-faint ring-line' : 'bg-white ring-brand-300 hover:bg-brand-50 cursor-pointer disabled:cursor-wait disabled:opacity-60')}><${Icon} name=${was ? 'check' : 'message-circle'} size=${16} class=${was ? '' : 'text-brand-600'} />${a.q}</button>`;
          })}
        </div>
        ${lead
          ? html`<div class="rise mb-5 flex items-center gap-3 rounded-2xl bg-white p-4 ring-2 ring-money">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-money-50 text-money"><${Icon} name="user-plus" size=${22} /></span>
              <span class="min-w-0 flex-1"><b class="block text-[17px]">פנייה חדשה: ${BOT.parent}</b><span class="text-[14px] text-muted">רוצה ${biz.intro} · נכנסה לניהול לקוחות (שלב 14)</span></span>
            </div>`
          : html`<div class="mb-5 rounded-2xl bg-white/70 p-4 ring-1 ring-line">
              <p class="mb-2 text-[14px] font-bold text-muted">מה הבוט יודע, מהעבודה שלך:</p>
              <ul class="flex flex-wrap gap-1.5">${BOT.knows.map((k) => html`<li key=${k.k} class="rounded-full bg-white px-3 py-1 text-[14px] font-semibold ring-1 ring-line">${k.k} <span class="text-muted">· ${k.from}</span></li>`)}</ul>
            </div>`}
        <div class="flex flex-wrap items-end gap-4">
          <${Says} class="max-w-[40ch]">${lead ? `הבוט הציע ${biz.intro} ושני מועדים, בזמן שאתה ${BOT.away}. זה מה שמחכה לך בהמשך.` : `ככה זה נשמע כש${BOT.who} כותב ואתה ${BOT.busy}.`}<//>
          <${Button} onClick=${onNext}>מה הכריש אומר?<${Icon} name="arrow-left" size=${20} /><//>
        </div>
      </div>
    </div>
  </div>`;
}
