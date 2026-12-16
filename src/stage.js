// The stage (act 1): the visitor presents 6 lines to three hard sharks. Each line lights up at speaking
// pace (a teleprompter, nothing is recorded) and moves the interest meters. Three times a shark stops
// the pitch with a question. A general answer gets pushed back, and the partner steps in with the same
// direction, sharper: that is the comeback. At the end each shark decides, one by one.
// The partner is on screen in every single moment, with something useful to say.
import { html, useState, useEffect, useRef, Icon, cx, confetti } from './lib.js';
import { Button, SharkAvatar } from './components.js';
import { BEATS, SHOW, REACT, METER, CLOCK, PANEL, NEEDS, FILLS, asksOf } from './data.js';
import { Arena } from './arena.js';
import { Says } from './pitch.js';
import { shareCard, shareText } from './sharecard.js';
import { WaCard } from './wa.js';
import { play, soundOn, setSound } from './sound.js';

const WORD_MS = 330;
const ORDER = [2, 1, 0]; // who decides first; the suspicious one is last
const beatOf = (id) => BEATS.find((b) => b.id === id);
const clamp = (n) => Math.max(0, Math.min(100, n));
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const moodOf = (i, m) => (m >= METER.in ? 'smile' : m >= 52 ? 'listen' : ['doubt', 'stern', 'listen'][i]);

function SoundButton() {
  const [on, setOn] = useState(soundOn);
  return html`<button type="button" onClick=${() => (setSound(!on), setOn(!on))} aria-pressed=${on} aria-label=${on ? 'להשתיק' : 'להפעיל צליל'} title=${on ? 'להשתיק' : 'להפעיל צליל'} class="grid h-8 w-8 place-items-center rounded-full bg-white text-ink ring-1 ring-line hover:text-brand-600 cursor-pointer"><${Icon} name=${on ? 'volume-2' : 'volume-x'} size=${18} /></button>`;
}

// The clock on the edge of the panel: big, and it says when somebody added time.
function Clock({ left, plus, hurry, waits }) {
  return html`<div class="absolute inset-x-0 -top-[23px] z-20 mx-auto w-fit"><div role="timer" aria-label=${`נשארו ${left} שניות`} class=${cx('flex items-center gap-2 rounded-full bg-[#111a35] py-1 pe-4 ps-3 text-white ring-[3px]', hurry ? 'clock-hurry ring-error' : 'ring-gold')}>
    <${Icon} name="clock" size=${20} class=${hurry ? 'text-white' : 'text-gold'} />
    <b dir="ltr" class="min-w-[3ch] text-center font-display text-[25px] font-black leading-[1.25] tabular-nums">${mmss(left)}</b>
    ${waits && html`<span class="text-[13px] font-bold">השעון מחכה לך</span>`}
    ${plus && html`<span key=${plus.k} dir="ltr" class="time-up absolute -end-[58px] top-1.5 rounded-full bg-gold px-2.5 py-0.5 font-display text-[18px] font-black text-[#111a35]">+${plus.n}</span>`}
  </div></div>`;
}

// past = a finished round: coming back to this screen shows how it ended. hold = the "?" is open, the clock waits.
export function Stage({ a, lines, round = 0, past = null, hold = false, onAgain, onDone }) {
  const asks = useRef(asksOf(a, round)).current;
  const said = useRef({}); // the answers worth keeping: they fill the free chapters (known.js)
  const [doors, setDoors] = useState(!past);
  const [at, setAt] = useState(past ? SHOW.length : 0); // index in SHOW; SHOW.length = the decisions
  const [n, setN] = useState(0); // words already spoken
  const [run, setRun] = useState(false);
  const [meters, setMeters] = useState(past ? past.meters : [METER.start, METER.start, METER.start]);
  const [gain, setGain] = useState(null);
  const [speak, setSpeak] = useState(null);
  const [ph, setPh] = useState('line'); // line | choose | push | won | stay
  const [pick, setPick] = useState(null);
  const [tip, setTip] = useState(false); // the partner marked the strongest answer
  const [own, setOwn] = useState(null); // a text = answering in own words
  const [saves, setSaves] = useState(0);
  const [marks, setMarks] = useState(past ? past.ins.map((x) => (x ? 'in' : 'almost')) : []);
  const [spot, setSpot] = useState(null);
  const [decided, setDecided] = useState(!!past);
  const [wow, setWow] = useState(null);
  const [left, setLeft] = useState(CLOCK.start); // seconds on the clock
  const [extra, setExtra] = useState(past?.extra || 0); // seconds the sharks added
  const [plus, setPlus] = useState(null);
  const [started, setStarted] = useState(false);
  const [waits, setWaits] = useState(false); // low, already got more here: the clock waits
  const rescued = useRef(-1);

  const item = SHOW[at];
  const isLine = typeof item === 'string';
  const words = isLine ? lines[item].split(/\s+/) : [];
  const spoken = isLine && n >= words.length;
  const q = item && !isLine ? asks[item.ask] : null;
  const who = q ? item.ask : null;
  const end = at >= SHOW.length;
  const lineNo = SHOW.slice(0, at + 1).filter((x) => typeof x === 'string').length;

  const add = (arr, main) => {
    setMeters((m) => m.map((x, i) => clamp(x + arr[i])));
    setGain({ who: main, n: arr[main], k: Date.now() });
  };
  const addTo = (i, v) => add([0, 1, 2].map((k) => (k === i ? v : 0)), i);

  const give = (w, sec) => {
    setLeft((x) => x + sec);
    setExtra((x) => x + sec);
    setPlus({ who: w, n: sec, k: Date.now() });
    play('time');
  };
  const ticking = started && !end && !waits && !hold && !(item === 'close' && spoken);
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => document.hidden || setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [ticking]);
  useEffect(() => {
    if (!ticking || left > 10) return;
    if (left > CLOCK.low) return play('tick');
    if (rescued.current === at) return setWaits(true);
    rescued.current = at;
    // During a question the question itself stays in the bubble.
    const w = q ? who : 1;
    if (!q) setSpeak({ who: w, t: `לא עוצרים באמצע. קיבלת עוד ${CLOCK.rescue} שניות.` });
    give(w, CLOCK.rescue);
  }, [left, ticking]);

  useEffect(() => {
    if (past) return;
    play('door');
    const a1 = setTimeout(() => setSpeak({ who: 1, t: 'הדלת נפתחה. יש לך דקה.' }), 900);
    const a2 = setTimeout(() => setDoors(false), 1900);
    return () => (clearTimeout(a1), clearTimeout(a2));
  }, []);
  useEffect(() => {
    if (!run) return;
    if (spoken) return setRun(false);
    const id = setTimeout(() => setN((x) => x + 1), WORD_MS);
    return () => clearTimeout(id);
  }, [run, n]);
  // A line is done: the panel reacts. If a question comes next, the shark cuts in by himself.
  useEffect(() => {
    if (!spoken) return;
    const r = REACT[item];
    setSpeak({ who: r.who, t: r.time ? `${r.t} קיבלת עוד ${r.time} שניות.` : r.t });
    if (r.time) give(r.who, r.time);
    setWow(r.mood ? { who: r.who, mood: r.mood } : null);
    add(r.gain, r.who);
    play('nod');
    if (typeof SHOW[at + 1] !== 'object') return;
    const id = setTimeout(() => next(), 2300);
    return () => clearTimeout(id);
  }, [spoken]);

  const next = () => {
    const x = SHOW[at + 1];
    setWaits(false);
    if (q && pick && (pick.k === 'strong' || pick.own)) said.current[FILLS[round % 2][who]] = { t: pick.t };
    setAt(at + 1);
    setN(0);
    setWow(null);
    setPick(null);
    setTip(false);
    setOwn(null);
    if (x === undefined) return decide();
    if (typeof x === 'string') {
      setPh('line');
      setSpeak(null);
      setRun(true);
    } else {
      setPh('choose');
      setSpeak({ who: x.ask, t: asks[x.ask].q });
      play('ask');
    }
  };
  const answer = (o) => {
    setPick(o);
    const good = o.k === 'strong';
    setSpeak({ who, t: good ? `${o.re} קיבלת עוד ${CLOCK.strong} שניות.` : o.re });
    setWaits(false);
    if (good) give(who, CLOCK.strong);
    addTo(who, METER[o.k]);
    play(o.k === 'strong' ? 'up' : 'down');
    setPh(o.k === 'strong' ? 'won' : 'push');
  };
  const strong = q?.opts.find((o) => o.k === 'strong');
  const sendOwn = () => {
    const w = own.trim().split(/\s+/).length;
    const good = w >= 10 || (w >= 6 && /\d/.test(own));
    answer({ own: true, k: good ? 'strong' : 'ok', t: own.trim(), re: good ? strong.re : 'אפשר יותר מדויק?' });
  };
  const save = () => {
    setSaves(saves + 1);
    addTo(who, METER.saved[pick.k]);
    setSpeak({ who, t: `עכשיו הבנתי. קיבלת עוד ${CLOCK.saved} שניות.` });
    setWaits(false);
    give(who, CLOCK.saved);
    play('up');
    setPick({ ...strong, saved: true });
    setPh('won');
  };
  // The decisions, one at a time: the light stays on one shark, a drum roll, then the answer.
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const decide = () => {
    const wait = (ms, f) => timers.current.push(setTimeout(f, ms));
    const m = meters;
    ORDER.forEach((i, k) => {
      wait(k * 3300, () => (setSpot(i), setSpeak(null), play('drum')));
      wait(k * 3300 + 1500, () => {
        const ok = m[i] >= METER.in;
        setMarks((x) => Object.assign([...x], { [i]: ok ? 'in' : 'almost' }));
        setSpeak({ who: i, t: ok ? PANEL[i].yes : PANEL[i].no });
        play(ok ? 'yes' : 'down');
      });
    });
    wait(3 * 3300 + 400, () => {
      setSpot(null);
      setDecided(true);
      if (m.some((x) => x >= METER.in)) confetti('chapter');
    });
  };
  const ins = meters.map((m) => m >= METER.in);

  const press = () => {
    if (run) return setN(words.length);
    if (!spoken) return (setStarted(true), setRun(true));
    next();
  };
  // Enter or space = the main button, so it can be presented without the mouse.
  useEffect(() => {
    const k = (e) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || ['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      document.querySelector('[data-go]')?.click();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const moods = [0, 1, 2].map((i) => {
    if (end) return marks[i] === 'in' ? 'smile' : marks[i] ? 'listen' : spot === i ? 'stern' : 'listen';
    if (wow?.who === i) return wow.mood;
    if (who === i) return ph === 'won' ? 'smile' : ph === 'push' ? 'doubt' : 'stern';
    return moodOf(i, meters[i]);
  });
  const cutIn = spoken && typeof SHOW[at + 1] === 'object';
  const partner = end
    ? decided ? (ins.every(Boolean) ? 'שלושתם! עשינו את זה ביחד.' : 'הם ממש קרובים. סיבוב נוסף, ושלושתם בפנים.') : 'לנשום. עשינו את שלנו. אני כאן.'
    : q
      ? ph === 'choose' ? (tip ? 'התשובה המסומנת. היא נותנת להם משהו שאפשר לראות.' : `אני איתך. ${q.hint}`)
        : ph === 'push' ? `רגע, אני נכנס. ${q.boost}`
          : ph === 'stay' ? 'בסדר גמור. ממשיכים, ואני לידך.'
            : pick?.saved ? 'איזה קאמבק! ממשיכים.' : 'בול. הם איתנו. ממשיכים.'
      : run || !spoken ? beatOf(item).whisper : cutIn ? 'רגע, הם רוצים לשאול. אני איתך.' : `יופי. ${beatOf(SHOW[at + 1])?.whisper || 'זהו. עכשיו ההחלטה שלהם.'}`;
  const face = ph === 'push' && q ? 'alert' : ph === 'won' || decided || (spoken && !cutIn) ? 'happy' : 'calm';

  return html`<div class="mx-auto flex min-h-full max-w-[900px] flex-col justify-center px-3 py-3 md:px-8">
    <div class="relative mx-auto w-full max-w-[740px]">
      <${Arena} moods=${moods} meters=${meters} speak=${speak} lean=${q && ph !== 'won' && ph !== 'stay' ? who : null} spot=${end && !decided ? spot : null} marks=${marks} doors=${doors} gain=${gain} time=${plus} />
    </div>
    <section class=${cx('relative z-10 mx-auto w-full max-w-[820px] rounded-3xl bg-white p-3.5 shadow-[0_18px_40px_-22px_rgba(45,62,102,.6)] ring-2 ring-brand-600 md:p-4', end ? 'mt-2.5' : 'mt-4 !pt-7')}>
      ${!end && html`<${Clock} left=${left} plus=${plus} hurry=${started && left <= 10} waits=${waits} />`}
      <div class="mb-3 flex items-center gap-3">
        <span class="relative shrink-0"><span key=${face} class="pop-in block"><${SharkAvatar} size=${56} mood=${face} /></span><span class="absolute -bottom-1.5 start-1/2 translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold text-white">השותף שלך</span></span>
        <p key=${partner} role="status" class="slide-in min-w-0 rounded-2xl rounded-ss-sm bg-brand-50 px-3.5 py-2 text-[16px] font-semibold leading-snug text-brand-900 ring-1 ring-brand-200 md:text-[17px]">${partner}</p>
        ${!end && html`<span class="ms-auto flex shrink-0 items-center gap-1 max-md:hidden" aria-label=${`משפט ${lineNo} מתוך ${BEATS.length}`}>${SHOW.map((x, k) => html`<span key=${k} class=${cx('rounded-full', typeof x === 'string' ? 'h-2 w-5' : 'h-3 w-3', k < at || (k === at && (spoken || ph === 'won')) ? (typeof x === 'string' ? 'bg-brand-600' : 'bg-gold') : k === at ? 'bg-brand-300' : 'bg-line')}></span>`)}</span>`}
      </div>

      ${isLine && html`<div class="flex min-h-[104px] flex-wrap items-center justify-between gap-3">
        <p class="min-w-0 flex-1 basis-[300px] font-display text-[22px] font-bold leading-snug md:text-[26px]">${words.map((w, k) => html`<span key=${`${at}-${k}`} class=${cx('transition-colors duration-200', k < n ? 'text-ink' : 'text-[#8f96a3]')}>${w} </span>`)}</p>
        ${!cutIn && !doors && html`<${Button} data-go variant=${run ? 'secondary' : 'primary'} onClick=${press} class="max-md:w-full">${run ? 'סיימתי את המשפט' : !spoken ? 'להתחיל להציג' : at === SHOW.length - 1 ? 'מה הם החליטו?' : 'המשפט הבא'}<//>`}
      </div>`}

      ${q && ph === 'choose' && own === null && html`<div>
        <div class="grid gap-2 md:grid-cols-3">
          ${q.opts.map((_, k) => q.opts[(k + who + round) % 3]).map((o, k) => html`<button key=${o.t} type="button" onClick=${() => answer(o)} class=${cx('rise flex items-center rounded-2xl border-2 px-3.5 py-2.5 text-start text-[16px] font-bold leading-snug cursor-pointer', tip && o.k === 'strong' ? 'border-gold bg-[#fdf6e6]' : 'border-line bg-white hover:border-brand-600 hover:bg-[#f6f9ff]')} style=${{ animationDelay: `${150 + k * 90}ms` }}>${o.t}</button>`)}
        </div>
        <div class="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px] font-bold">
          <button type="button" onClick=${() => setTip(true)} class="inline-flex items-center gap-1.5 text-brand-600 hover:underline cursor-pointer"><${SharkAvatar} size=${24} mood="thinking" />כריש, מה הכי חזק?</button>
          <button type="button" onClick=${() => setOwn('')} class="inline-flex items-center gap-1.5 text-ink-2 hover:text-brand-600 cursor-pointer"><${Icon} name="pencil" size=${15} />לענות במילים שלי</button>
        </div>
      </div>`}

      ${q && ph === 'choose' && own !== null && html`<div class="flex flex-wrap items-end gap-2.5">
        <textarea autofocus rows="2" value=${own} onInput=${(e) => setOwn(e.target.value)} placeholder="במילים שלך" aria-label="התשובה שלך לכריש" class="min-h-[76px] min-w-0 flex-1 basis-[300px] resize-none rounded-2xl border-2 border-line bg-white px-4 py-2.5 text-[17px] leading-snug focus:border-brand-600 focus:outline-none"></textarea>
        <div class="flex items-center gap-2"><${Button} variant="text" onClick=${() => setOwn(null)}>לתשובות המוכנות<//><${Button} onClick=${sendOwn} disabled=${own.trim().split(/\s+/).filter(Boolean).length < 2}>לענות<//></div>
      </div>`}

      ${q && ph === 'push' && html`<div class="rise flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1 basis-[320px] rounded-2xl border-2 border-gold bg-[#fdf6e6] px-4 py-2.5">
          <p class="text-[14px] font-semibold text-muted">במקום: ${pick.t}</p>
          <p class="font-display text-[19px] font-bold leading-snug">${strong.t}</p>
        </div>
        <div class="flex items-center gap-2 max-md:w-full"><${Button} data-go onClick=${save} class="max-md:flex-1">להגיד את זה<//><${Button} variant="text" onClick=${() => setPh('stay')}>להישאר עם שלי<//></div>
      </div>`}

      ${q && (ph === 'won' || ph === 'stay') && html`<div class="flex min-h-[70px] flex-wrap items-center justify-between gap-3">
        <p class="min-w-0 flex-1 basis-[300px] font-display text-[20px] font-bold leading-snug">${pick.t}</p>
        <${Button} data-go onClick=${next} class="max-md:w-full">ממשיכים<${Icon} name="arrow-left" size=${20} /><//>
      </div>`}

      ${end && html`<div class="flex min-h-[70px] flex-wrap items-center justify-between gap-3">
        <p class="font-display text-[22px] font-black leading-snug md:text-[26px]">${!decided ? 'הם מחליטים...' : ins.some(Boolean) ? `${ins.filter(Boolean).length} מתוך 3 בפנים.` : 'עוד תשובה אחת, והם בפנים.'}</p>
        ${decided && extra > 0 && html`<span class="inline-flex items-center gap-1.5 rounded-full bg-[#fdf6e6] px-3 py-1.5 text-[15px] font-bold ring-1 ring-gold"><${Icon} name="clock" size=${17} />הם הוסיפו לך ${extra} שניות</span>`}
        ${past && html`<${Button} variant="text" onClick=${onAgain}>להציג שוב<//>`}
        ${decided && html`<${Button} data-go onClick=${() => onDone({ meters, ins, saves, round, extra }, said.current)} class="max-md:w-full">ומה עכשיו?<${Icon} name="arrow-left" size=${20} /><//>`}
      </div>`}
    </section>
    <div class="mt-2 flex h-8 items-center justify-center gap-2.5 text-[13.5px] font-semibold text-muted"><${SoundButton} />${isLine && html`<span>אומרים בקול, בקצב של המילים. לא מקליטים.</span>`}</div>
  </div>`;
}

// ---------- what it takes: each shark in turn says what a successful business needs (12 empty boxes = everything
// the system builds). Below: the shark on WhatsApp, a card to share, another round, the whole pitch ----------
const ALL_NEEDS = NEEDS.flatMap((n, k) => n.items.map((x, i) => ({ ...x, k, i })));
const Need = ({ x, on }) => html`<li class=${cx('flex min-h-[34px] items-center gap-2.5 text-[16px] font-bold leading-tight', on ? 'rise' : 'opacity-0')} style=${{ animationDelay: `${350 + x.i * 380}ms` }}><span class="h-5 w-5 shrink-0 rounded-[6px] border-2 border-dashed border-brand-600/70 bg-white"></span>${x.t}</li>`;
export function Result({ a, lines, game, wa, seen, onSeen, onWa, onNext, onAgain }) {
  const [copied, setCopied] = useState(false);
  const [card, setCard] = useState(null);
  const scene = useRef();
  const count = game.ins.filter(Boolean).length;
  const [at, setAt] = useState(seen ? NEEDS.length : -1); // who is talking (index in NEEDS); NEEDS.length = all 12 are out
  const all = at >= NEEDS.length;
  useEffect(() => {
    if (all) return onSeen();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setAt(NEEDS.length);
    const id = setTimeout(() => setAt(at + 1), at < 0 ? 900 : 3700);
    return () => clearTimeout(id);
  }, [at]);
  const now = NEEDS[at];
  useEffect(() => {
    const id = setTimeout(async () => {
      try {
        setCard(await shareCard({ svgs: [...scene.current.querySelectorAll('[data-shark]')], ins: game.ins, name: a.name, line: lines.close }));
      } catch (e) {
        console.warn('share card', e);
      }
    }, 500);
    return () => clearTimeout(id);
  }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BEATS.map((b) => lines[b.id]).join('\n'));
      setCopied(true);
    } catch {
      window.dispatchEvent(new CustomEvent('fb:toast', { detail: 'הדפדפן חסם את ההעתקה. אפשר לסמן את הטקסט ולהעתיק.' }));
    }
  };
  // On a phone: the share sheet with the picture. Elsewhere: WhatsApp with the text.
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
  return html`<div class="mx-auto max-w-[1120px] px-4 py-5 md:px-8">
    <h1 class="fb-h1 mb-3 text-center text-[27px] md:text-[36px]">${count === 3 ? 'שלושתם בפנים.' : !count ? 'כמעט בפנים.' : `${count} מתוך 3 בפנים.`} כדי להפוך ל<span class="fb-marker">עסק מצליח</span> צריך:</h1>
    <div class="mx-auto max-w-[760px]">
      <div ref=${scene}><${Arena} speak=${now ? { who: now.who, t: now.t } : all ? { who: 1, t: '12 דברים. בלי קיצורי דרך.' } : null} spot=${now ? now.who : null} moods=${game.ins.map((x) => (x ? 'smile' : 'listen'))} /></div>
      <div class="mt-3 grid grid-cols-3 gap-3 max-md:hidden">
        ${[0, 1, 2].map((w) => html`<ul key=${w} class="rounded-2xl bg-white px-3.5 py-2 ring-1 ring-line">${ALL_NEEDS.filter((x) => NEEDS[x.k].who === w).map((x) => html`<${Need} key=${x.step} x=${x} on=${at >= x.k} />`)}</ul>`)}
      </div>
      <ul class="mt-3 grid grid-cols-2 gap-x-3 rounded-2xl bg-white px-3 py-2 ring-1 ring-line md:hidden">${ALL_NEEDS.map((x) => html`<${Need} key=${x.step} x=${x} on=${at >= x.k} />`)}</ul>
      <div class="mt-4 flex min-h-[64px] flex-wrap items-center gap-x-4 gap-y-3">
        <div class="flex min-w-0 flex-1 basis-[300px] items-center gap-3"><${SharkAvatar} size=${60} mood=${all ? 'happy' : 'thinking'} /><${Says}>${all ? `נשמע הרבה${a.name ? `, ${a.name}` : ''}? את כל ה-12 אנחנו בונים ביחד.` : 'לא להיבהל. אני רושם הכול.'}<//></div>
        ${all
          ? html`<${Button} onClick=${onNext} class="pop-in max-md:w-full">איך עושים את זה?<${Icon} name="arrow-left" size=${20} /><//>`
          : html`<button type="button" onClick=${() => setAt(NEEDS.length)} class="text-[15px] font-bold text-muted hover:text-brand-600 cursor-pointer">להראות הכול</button>`}
      </div>
    </div>
    <div class="mt-8 grid items-start gap-4 border-t border-dashed border-line pt-5 md:grid-cols-3">
      <${WaCard} on=${wa} onOpen=${onWa} />
      <div class="flex gap-4 rounded-2xl bg-white p-3 ring-1 ring-line">
        <div class="aspect-[4/5] w-[104px] shrink-0 overflow-hidden rounded-xl bg-brand-100">${card && html`<img src=${card.url} alt="הכרטיס לשיתוף: ${count} מתוך 3 כרישים בפנים" class="pop-in h-full w-full object-cover" />`}</div>
        <div class="flex min-w-0 flex-col items-start justify-center gap-2">
          <p class="text-[16px] font-bold leading-snug">כמה כרישים יהיו בפנים אצל חבר שלך?</p>
          <button type="button" onClick=${share} class="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-[15px] font-bold text-[#157a3e] ring-2 ring-[#1fa855]/60 hover:bg-[#f0faf4] cursor-pointer"><${Icon} name="send" size=${16} />לאתגר חבר בווצאפ</button>
          ${card && html`<a href=${card.url} download="flowbiz-sharks.png" class="inline-flex items-center gap-1.5 text-[14px] font-bold text-brand-600 hover:underline"><${Icon} name="download" size=${15} />להוריד את התמונה</a>`}
        </div>
      </div>
      <div class="space-y-3">
        <details class="rounded-2xl bg-white px-4 py-3 ring-1 ring-line">
          <summary class="flex cursor-pointer items-center gap-2 text-[16px] font-bold"><${Icon} name="file-text" size=${18} class="text-brand-600" />הפיץ' המלא שלך<${Icon} name="chevron-down" size=${17} class="ms-auto text-muted" /></summary>
          <div class="mt-2.5 space-y-1.5 text-[16px] leading-snug">${BEATS.map((b) => html`<p key=${b.id}>${lines[b.id]}</p>`)}</div>
          <button type="button" onClick=${copy} class="mt-2.5 inline-flex items-center gap-1.5 text-[14px] font-bold text-brand-600 hover:underline cursor-pointer"><${Icon} name=${copied ? 'check' : 'copy'} size=${15} />${copied ? 'הועתק' : 'להעתיק'}</button>
        </details>
        <button type="button" onClick=${onAgain} class="flex w-full items-center gap-2 rounded-2xl bg-white px-4 py-3 text-[16px] font-bold ring-1 ring-line hover:ring-brand-300 cursor-pointer"><${Icon} name="rotate-ccw" size=${17} class="text-brand-600" />עוד סיבוב, שאלות חדשות</button>
      </div>
    </div>
  </div>`;
}
