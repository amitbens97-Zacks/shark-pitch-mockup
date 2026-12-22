// The two rounds in front of the sharks (Amit 22.12).
//   Alone: 3 lines in the visitor's own words. Nobody is in; each shark says why a customer would not buy. Then the
//     fourth one gets up from their table, surfs over to the visitor's side, and stays there for good.
//   Together: the fixed pitch, a minute that grows, one question about the next customer, and the decisions.
// Lines light up at speaking pace (a teleprompter, nothing is recorded). Enter or space = the main button.
import { html, useState, useEffect, useRef, Icon, cx, confetti } from './lib.js';
import { Button } from './components.js';
import { BEATS, SHOW, METER, CLOCK, YES, NOT_YET, reactOf, reasonsOf, firstLines, askOf, conditionOf } from './data.js';
import { Arena, PARTNER_SEAT } from './arena.js';
import { Duo } from './pitch.js';
import { play, soundOn, setSound } from './sound.js';

const WORD_MS = 330;
const ORDER = [2, 0, 1]; // who decides first; the one who waits for a real customer is last
const clamp = (n) => Math.max(0, Math.min(100, n));
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function SoundButton() {
  const [on, setOn] = useState(soundOn);
  return html`<button type="button" onClick=${() => (setSound(!on), setOn(!on))} aria-pressed=${on} aria-label=${on ? 'להשתיק' : 'להפעיל צליל'} title=${on ? 'להשתיק' : 'להפעיל צליל'} class="grid h-8 w-8 place-items-center rounded-full bg-white text-ink ring-1 ring-line hover:text-brand-600 cursor-pointer"><${Icon} name=${on ? 'volume-2' : 'volume-x'} size=${18} /></button>`;
}

// The clock on the edge of the panel. Added time is shown on the shark who gave it.
function Clock({ left, hurry, waits }) {
  return html`<div class="absolute inset-x-0 -top-[23px] z-20 mx-auto w-fit"><div role="timer" aria-label=${`נשארו ${left} שניות`} class=${cx('flex items-center gap-2 rounded-full bg-[#111a35] py-1 pe-4 ps-3 text-white ring-[3px]', hurry ? 'clock-hurry ring-error' : 'ring-gold')}>
    <${Icon} name="clock" size=${20} class=${hurry ? 'text-white' : 'text-gold'} />
    <b dir="ltr" class="min-w-[3ch] text-center font-display text-[25px] font-black leading-[1.25] tabular-nums">${mmss(left)}</b>
    ${waits && html`<span class="text-[13px] font-bold">השעון מחכה לך</span>`}
  </div></div>`;
}

const Words = ({ words, n }) => html`<p class="min-w-0 flex-1 basis-[260px] font-display text-[21px] font-bold leading-snug md:text-[25px]">${words.map((w, k) => html`<span key=${k} class=${cx('transition-colors duration-200', k < n ? 'text-ink' : 'text-[#8f96a3]')}>${w} </span>`)}</p>`;
const Foot = ({ hint }) => html`<div class="mt-2 flex h-8 items-center justify-center gap-2.5 text-[13.5px] font-semibold text-muted"><${SoundButton} />${hint && html`<span>אומרים בקול, בקצב של המילים. לא מקליטים.</span>`}</div>`;
const PANEL_BOX = 'relative z-10 mx-auto w-full max-w-[820px] rounded-3xl bg-white p-3.5 shadow-[0_18px_40px_-22px_rgba(45,62,102,.6)] ring-2 ring-brand-600 md:p-4';

// What both rounds share: the lines, the words, timers that die with the screen, and the keyboard.
function useShow(show, lines, over) {
  const [at, setAt] = useState(over ? show.length : 0); // index in show; show.length = after the last one
  const [n, setN] = useState(0); // words already spoken
  const [run, setRun] = useState(false);
  const item = show[at];
  const isLine = typeof item === 'string';
  const words = isLine ? lines[item].split(/\s+/) : [];
  const spoken = isLine && n >= words.length;
  useEffect(() => {
    if (!run) return;
    if (spoken) return setRun(false);
    const id = setTimeout(() => setN((x) => x + 1), WORD_MS);
    return () => clearTimeout(id);
  }, [run, n]);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms, f) => timers.current.push(setTimeout(f, ms));
  useEffect(() => {
    const k = (e) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || ['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      document.querySelector('[data-go]')?.click();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  const move = (k) => (setAt(k), setN(0), setRun(typeof show[k] === 'string'));
  return { at, item, isLine, words, n, run, spoken, later, move, start: () => setRun(true), finish: () => setN(words.length) };
}

// ---------- round 1: alone ----------
// over = coming back to a finished round: the partner is already here. onMet = he crossed.
export function Alone({ raw, over = false, hold = false, onMet, onAgain, onDone }) {
  const lines = useRef(firstLines(raw)).current;
  const reasons = useRef(reasonsOf(raw)).current;
  const show = SHOW[1];
  const s = useShow(show, lines, over);
  const [doors, setDoors] = useState(!over);
  const [speak, setSpeak] = useState(null);
  const [mood, setMood] = useState(null);
  const [ph, setPh] = useState(over ? 'here' : 'line'); // line | why | up | cross | here
  const [spot, setSpot] = useState(null);
  const [told, setTold] = useState(over ? 3 : 0); // reasons already said
  const [left, setLeft] = useState(CLOCK.start);
  const [started, setStarted] = useState(false);
  const seat = useRef();
  const place = useRef();
  const fly = useRef();

  useEffect(() => {
    if (over) return;
    play('door');
    s.later(900, () => setSpeak({ who: 1, t: 'יש לך דקה. מתחילים.' }));
    s.later(1900, () => setDoors(false));
  }, []);
  const ticking = started && ph === 'line' && !hold && left > 0;
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => document.hidden || setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [ticking]);
  // A line is done: one of them reacts. After the last one they say what a customer would think.
  useEffect(() => {
    if (!s.spoken) return;
    const r = reactOf(1, s.item, raw);
    setSpeak({ who: r.who, t: r.t });
    setMood(r.mood ? { who: r.who, mood: r.mood } : null);
    play('nod');
    if (s.at === show.length - 1) s.later(1900, why);
  }, [s.spoken]);

  const why = () => {
    setPh('why');
    s.move(show.length);
    reasons.forEach((r, k) => {
      s.later(k * 3700, () => (setSpot(r.who), setSpeak(null)));
      s.later(k * 3700 + 500, () => (setSpeak({ who: r.who, t: r.say }), setTold(k + 1), play('down')));
    });
    s.later(3 * 3700 + 200, up);
  };
  const up = () => {
    setPh('up');
    setSpot(PARTNER_SEAT);
    setSpeak({ who: PARTNER_SEAT, t: 'רגע. אני איתו.' });
    play('ask');
    s.later(2100, () => (calm() ? here() : (setPh('cross'), setSpot(null), setSpeak(null))));
  };
  const here = () => {
    setPh('here');
    setSpot(null);
    setSpeak(null);
    onMet();
    play('yes');
  };
  // From his chair to the visitor's side: he gets on the pencil and surfs over.
  useEffect(() => {
    if (ph !== 'cross') return;
    const a = seat.current.getBoundingClientRect();
    const b = place.current.getBoundingClientRect();
    const el = fly.current;
    const big = Math.max(1.4, (a.width * 0.95) / b.width);
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height * 0.42 - (b.top + b.height / 2);
    Object.assign(el.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    play('up');
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${big * 0.8})`, opacity: 0 },
        { transform: `translate(${dx}px, ${dy - 14}px) scale(${big})`, opacity: 1, offset: 0.22 },
        { transform: `translate(${dx * 0.55 - 40}px, ${dy * 0.62}px) scale(${big * 0.86}) rotate(-9deg)`, opacity: 1, offset: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 1700, easing: 'cubic-bezier(.45, .05, .35, 1)', fill: 'both' },
    );
    s.later(1720, here);
  }, [ph]);

  const crossed = ph === 'cross' || ph === 'here';
  const moods = [0, 1, 2].map((i) => (crossed ? 'wow' : mood?.who === i ? mood.mood : spot === i ? 'stern' : ph === 'why' ? 'doubt' : ['doubt', 'stern', 'listen'][i]));
  const press = () => {
    if (s.run) return s.finish();
    if (!s.spoken) return (setStarted(true), setSpeak(null), s.start());
    setSpeak(null);
    s.move(s.at + 1);
  };
  const last = s.at === show.length - 1;
  return html`<div class="mx-auto flex min-h-full max-w-[900px] flex-col justify-center px-3 py-3 md:px-8">
    <div class="mx-auto w-full max-w-[740px]">
      <${Arena} moods=${moods} speak=${speak} spot=${spot} marks=${ph === 'line' ? [] : [0, 1, 2].map((i) => (reasons.slice(0, told).some((r) => r.who === i) ? 'no' : null))} doors=${doors} seat=${crossed ? 'empty' : ph === 'up' ? 'up' : 'on'} seatMood=${ph === 'why' ? 'doubt' : 'listen'} seatRef=${seat} />
    </div>
    <section class=${cx(PANEL_BOX, ph === 'line' ? 'mt-4 !pt-7' : 'mt-2.5')}>
      ${ph === 'line' && html`<${Clock} left=${left} hurry=${started && left <= 10} waits=${!left} />`}
      <div class="flex min-h-[104px] items-center gap-3.5 md:gap-5">
        <${Duo} on=${ph === 'here'} spotRef=${place} label mood="happy" />
        ${ph === 'line'
          ? html`<div class="flex min-w-0 flex-1 flex-wrap items-center gap-3"><${Words} words=${s.words} n=${s.n} />${!doors && !(s.spoken && last) && html`<${Button} data-go variant=${s.run ? 'secondary' : 'primary'} onClick=${press} class="max-md:w-full">${s.run ? 'סיימתי את המשפט' : !s.spoken ? 'להתחיל להציג' : 'המשפט הבא'}<//>`}</div>`
          : ph === 'here'
            ? html`<div class="pop-in flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <p role="status" class="min-w-0 flex-1 basis-[260px] text-[17px] font-semibold leading-snug md:text-[19px]"><b class="block font-display text-[21px] font-black md:text-[24px]">מעכשיו אני בצד שלך.</b>מה שהם אמרו עכשיו, הלקוחות שלך חושבים ולא אומרים. בוא נתקן.</p>
                ${over && html`<${Button} variant="text" onClick=${onAgain}>להציג שוב<//>`}
                <${Button} data-go onClick=${onDone} class="max-md:w-full">מתקנים ביחד<${Icon} name="arrow-left" size=${20} /><//>
              </div>`
            : html`<p class="min-w-0 flex-1 font-display text-[21px] font-black leading-snug md:text-[25px]">${ph === 'why' ? 'ככה חושב לקוח שלא קנה:' : ''}</p>`}
      </div>
    </section>
    <${Foot} hint=${ph === 'line'} />
    ${ph === 'cross' && html`<img ref=${fly} src="assets/shark/shark-happy.svg" alt="" class="pointer-events-none fixed z-40 rounded-full opacity-0 shadow-2xl" />`}
  </div>`;
}

// ---------- round 2: together ----------
// past = the finished round: coming back shows how it ended. hold = the "?" is open, the clock waits.
export function Together({ a, raw, said, lines, past = null, hold = false, onAgain, onDone }) {
  const show = SHOW[2];
  const broad = useRef(reasonsOf(raw).some((r) => r.kind === 'who') && a.who === raw.who).current; // stayed with "ילדים"
  const reply = said.think ? said.think.t : `${String(said.where?.t || '').replace(/[.\s]+$/, '')}. שם הם כבר נמצאים.`;
  const s = useShow(show, lines, !!past);
  const [meters, setMeters] = useState(past ? past.meters : [METER.start, METER.start, METER.start]);
  const [gain, setGain] = useState(null);
  const [speak, setSpeak] = useState(past ? null : { who: 0, t: 'חזרת. והפעם לא לבד.' });
  const [answered, setAnswered] = useState(false);
  const [marks, setMarks] = useState(past ? past.marks : []);
  const [spot, setSpot] = useState(null);
  const [decided, setDecided] = useState(!!past);
  const [wow, setWow] = useState(null);
  const [left, setLeft] = useState(CLOCK.start);
  const [plus, setPlus] = useState(null);
  const [started, setStarted] = useState(false);
  const [waits, setWaits] = useState(false); // low, already got more here: the clock waits
  const rescued = useRef(-1);
  const ask = s.item && !s.isLine;
  const end = s.at >= show.length;
  const add = (arr, main) => {
    setMeters((m) => m.map((x, i) => clamp(x + arr[i])));
    setGain({ who: main, n: arr[main], k: Date.now() });
  };
  const give = (w, sec) => {
    setLeft((x) => x + sec);
    setPlus({ who: w, n: sec, k: Date.now() });
    play('time');
  };
  const ticking = started && !end && !waits && !hold && !(s.item === 'close' && s.spoken);
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => document.hidden || setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [ticking]);
  useEffect(() => {
    if (!ticking || left > 10) return;
    if (left > CLOCK.low) return play('tick');
    if (rescued.current === s.at) return setWaits(true);
    rescued.current = s.at;
    if (!ask) setSpeak({ who: 1, t: 'לא עוצרים באמצע. עוד קצת זמן.' });
    give(1, CLOCK.rescue);
  }, [left, ticking]);
  // A line is done: the panel reacts. The question cuts in by itself.
  useEffect(() => {
    if (!s.spoken) return;
    const r = s.item === 'what' && broad ? { who: 2, t: 'עדיין רחב לי. למי בדיוק?', gain: [6, 6, METER.out], mood: 'doubt' } : reactOf(2, s.item, raw);
    setSpeak({ who: r.who, t: r.t });
    if (r.time) give(r.who, r.time);
    setWow(r.mood ? { who: r.who, mood: r.mood } : null);
    add(r.gain, r.who);
    play('nod');
    if (typeof show[s.at + 1] === 'object') s.later(2300, next);
  }, [s.spoken]);
  const next = () => {
    const x = show[s.at + 1];
    setWaits(false);
    setWow(null);
    s.move(s.at + 1);
    if (x === undefined) return decide();
    if (typeof x === 'string') return setSpeak(null);
    setSpeak({ who: x.ask, t: askOf(a) });
    play('ask');
  };
  const answer = () => {
    setAnswered(true);
    setWaits(false);
    setSpeak({ who: 1, t: said.think ? 'זה כבר לא היה נותן לי להיעלם.' : 'סוף סוף מקום אחד, וברור.' });
    give(1, CLOCK.strong);
    add([0, METER.answer, 0], 1);
    play('up');
  };
  // The decisions, one at a time: the light stays on one shark, a drum roll, then the answer.
  const decide = () => {
    ORDER.forEach((i, k) => {
      s.later(k * 3300, () => (setSpot(i), setSpeak(null), play('drum')));
      s.later(k * 3300 + 1500, () => {
        const m = i === 1 ? 'wait' : i === 2 && broad ? 'no' : 'in';
        setMarks((x) => Object.assign([...x], { [i]: m }));
        setSpeak({ who: i, t: m === 'in' ? (i === 2 && said.moment ? 'עכשיו ברור לי גם למה היום. אני בפנים.' : YES[i]) : m === 'no' ? NOT_YET : conditionOf(a) });
        play(m === 'in' ? 'yes' : 'ask');
      });
    });
    s.later(3 * 3300 + 700, () => {
      setSpot(null);
      setDecided(true);
      confetti('chapter');
    });
  };
  const ins = [0, 1, 2].map((i) => marks[i] === 'in');
  const count = ins.filter(Boolean).length;
  const press = () => {
    if (s.run) return s.finish();
    if (!s.spoken) return (setStarted(true), setSpeak(null), s.start());
    next();
  };
  const moods = [0, 1, 2].map((i) => {
    if (end) return marks[i] === 'in' ? 'smile' : marks[i] ? 'listen' : spot === i ? 'stern' : 'listen';
    if (wow?.who === i) return wow.mood;
    if (ask && i === 1) return answered ? 'smile' : 'stern';
    return meters[i] >= METER.in ? 'smile' : meters[i] >= 50 ? 'listen' : ['doubt', 'stern', 'listen'][i];
  });
  const cutIn = s.spoken && typeof show[s.at + 1] === 'object';
  const beat = (id) => BEATS.find((b) => b.id === id)?.whisper;
  const whisper = end
    ? decided ? '' : 'עשינו את שלנו. עכשיו הם.'
    : ask ? (answered ? 'בדיוק ככה. ועכשיו המשפט שהם יזכרו.' : 'לזה התכוננו.')
      : s.spoken ? (cutIn ? 'רגע, הוא רוצה לשאול.' : beat(show[s.at + 1]) || 'זהו. עכשיו הם מחליטים.') : beat(s.item);

  return html`<div class="mx-auto flex min-h-full max-w-[900px] flex-col justify-center px-3 py-3 md:px-8">
    <div class="mx-auto w-full max-w-[740px]">
      <${Arena} moods=${moods} meters=${end ? null : meters} speak=${speak} lean=${ask && !answered ? 1 : null} spot=${end && !decided ? spot : null} marks=${marks} gain=${gain} time=${end ? null : plus} seat="empty" />
    </div>
    <section class=${cx(PANEL_BOX, end ? 'mt-2.5' : 'mt-4 !pt-7')}>
      ${!end && html`<${Clock} left=${left} hurry=${started && left <= 10} waits=${waits} />`}
      <div class="flex min-h-[112px] items-center gap-3.5 md:gap-5">
        <${Duo} on label mood=${decided || answered ? 'happy' : 'calm'} />
        <div class="min-w-0 flex-1">
          ${whisper && html`<p key=${whisper} role="status" class="slide-in mb-2 text-[15px] font-bold leading-snug text-brand-600 md:text-[16px]">${whisper}</p>`}
          ${s.isLine && html`<div class="flex flex-wrap items-center gap-3"><${Words} words=${s.words} n=${s.n} />${!cutIn && html`<${Button} data-go variant=${s.run ? 'secondary' : 'primary'} onClick=${press} class="max-md:w-full">${s.run ? 'סיימתי את המשפט' : !s.spoken ? 'להתחיל להציג' : s.at === show.length - 1 ? 'מה הם החליטו?' : 'המשפט הבא'}<//>`}</div>`}
          ${ask && html`<div class="flex flex-wrap items-center gap-3">
            <p class="min-w-0 flex-1 basis-[260px] font-display text-[20px] font-bold leading-snug md:text-[23px]">${reply}</p>
            <${Button} data-go onClick=${answered ? next : answer} class="max-md:w-full">${answered ? 'המשפט האחרון' : 'להגיד את זה'}<//>
          </div>`}
          ${end && html`<div class="flex flex-wrap items-center gap-3">
            <p class="min-w-0 flex-1 basis-[260px] text-[17px] font-semibold leading-snug md:text-[19px]"><b class="block font-display text-[23px] font-black md:text-[28px]">${!decided ? 'הם מחליטים...' : count === 2 ? 'שניים בפנים!' : 'אחד בפנים!'}</b>${decided && (count === 2 ? 'השלישי מחכה ללקוח. בוא נביא אותו.' : 'השניים האחרים יחכו. בוא נביא לקוח.')}</p>
            ${past && html`<${Button} variant="text" onClick=${onAgain}>להציג שוב<//>`}
            ${decided && html`<${Button} data-go onClick=${() => onDone({ meters, ins, marks })} class="max-md:w-full">איך מביאים לקוחות?<${Icon} name="arrow-left" size=${20} /><//>`}
          </div>`}
        </div>
      </div>
    </section>
    <${Foot} hint=${s.isLine} />
  </div>`;
}
