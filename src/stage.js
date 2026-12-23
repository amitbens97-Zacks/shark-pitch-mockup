// In front of the sharks, twice (Amit 22.12).
//   Alone: 4 lines in his own words, against the clock, and then their questions. Two tries for each. After the second
//     miss the partner gets up from their table and swims to the place that waits beside the visitor. For good.
//     (Whoever answers everything alone gets him too: he chooses to come.) Then they go out to get ready: prep.js.
//   Together: the same business after the prep. One question on the way: the visitor answers, and the partner
//     beside him gives advice when he is asked. A weak answer (weakAnswer): the shark is not convinced, and the partner
//     steps in by himself, says what is missing and helps to answer again. Then the decisions.
// Every reaction is about the sentence that was just said (react.js; with a key, Claude: ai.js).
// Lines light up at speaking pace (nothing is recorded). Enter or space = the main button.
import { html, useState, useEffect, useRef, Icon, cx, confetti } from './lib.js';
import { Button, SharkAvatar } from './components.js';
import { SHOW, ASK, CLOCK, ADVICE, BEATS, bestAdvice, weakAnswer, questionsOf, nextQuestion, firstLines, scriptOf } from './data.js';
import { judge, short, okSay, reactOf, verdictOf, heardOf } from './react.js';
import { hasAI, reactAI, judgeAI } from './ai.js';
import { Talk, TalkButton } from './talk.js';
import { Arena, PARTNER_SEAT } from './arena.js';
import { Duo } from './pitch.js';
import { Challenge } from './solve.js';
import { WaCard } from './wa.js';
import { play, soundOn, setSound } from './sound.js';

const WORD_MS = 330;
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

const Words = ({ words, n }) => html`<p class="min-w-0 flex-1 basis-[260px] font-display text-[21px] font-bold leading-snug md:text-[25px]">${words.map((w, k) => html`<span key=${k} class=${cx('transition-colors duration-200', /\d-\d/.test(w) && 'whitespace-nowrap', k < n ? 'text-ink' : 'text-[#8f96a3]')}>${w} </span>`)}</p>`;
const FIELD = 'h-[54px] min-w-0 flex-1 basis-[220px] rounded-2xl border-2 border-line bg-white px-4 text-[18px] focus:border-brand-600 focus:outline-none';
const Answer = ({ text, setText, go, label = 'לענות' }) => html`<form class="flex flex-wrap gap-2.5" onSubmit=${(e) => (e.preventDefault(), text.trim() && go(text.trim()))}>
  <input autofocus value=${text} onInput=${(e) => setText(e.target.value)} class=${FIELD} placeholder="במילים שלך" aria-label="התשובה שלך" />
  <${Button} type="submit" disabled=${!text.trim()} class="!h-[54px] max-md:w-full">${label}<//>
</form>`;
const DOTS = html`<p class="font-display text-[34px] font-black leading-none tracking-[.2em] text-faint" aria-label="שקט">...</p>`;

// The room, the same for both times.
// stack = on a phone the answer gets the whole width, under the two of them.
function Room({ arena, clock, on, spotRef, met, hint, stack, duo = 'happy', below, children }) {
  return html`<div class="mx-auto flex min-h-full max-w-[900px] flex-col justify-center px-3 py-3 md:px-8">
    <div class="mx-auto w-full max-w-[740px]"><${Arena} ...${arena} /></div>
    <section class=${cx('relative z-10 mx-auto w-full max-w-[820px] rounded-3xl bg-white p-3.5 shadow-[0_18px_40px_-22px_rgba(45,62,102,.6)] ring-2 transition-shadow duration-700 md:p-4', met ? 'ring-brand-600' : 'ring-line', clock ? 'mt-4 !pt-7' : 'mt-2.5')}>
      ${clock}
      <div class=${cx('flex min-h-[112px] gap-3.5 md:gap-5 md:items-center', stack ? 'max-md:flex-col max-md:items-stretch' : 'items-center')}><${Duo} on=${on} spotRef=${spotRef} label mood=${duo} /><div class="min-w-0 flex-1">${children}</div></div>
    </section>
    ${below}
    <div class="mt-2 flex h-8 items-center justify-center gap-2.5 text-[13.5px] font-semibold text-muted"><${SoundButton} />${hint && html`<span>אומרים בקול, בקצב של המילים. לא מקליטים.</span>`}</div>
  </div>`;
}

const useLater = () => {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (ms, f) => timers.current.push(setTimeout(f, ms));
};
const useEnter = () =>
  useEffect(() => {
    const key = (e) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || ['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      document.querySelector('[data-go]')?.click();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
// One line at a time, word by word.
function useWords(show, lines) {
  const [at, setAt] = useState(0);
  const [n, setN] = useState(0);
  const [run, setRun] = useState(false);
  const words = show[at] === ASK ? [] : String(lines[show[at]] || '').split(/\s+/);
  const spoken = show[at] !== ASK && n >= words.length;
  useEffect(() => {
    if (!run) return;
    if (spoken) return setRun(false);
    const id = setTimeout(() => setN((x) => x + 1), WORD_MS);
    return () => clearTimeout(id);
  }, [run, n]);
  return { at, id: show[at], n, run, words, spoken, to: (i, go) => (setAt(i), setN(0), setRun(go)), start: () => setRun(true), end: () => setN(words.length) };
}
// With a key: the reactions of this round come from the model, all at once, while he starts to speak. Whatever is not
// here in time is said from react.js.
const VOICE = { alone: { hi: 2, who: 0, offer: 2, why: 1 }, together: { open: 2, what: 0, offer: 2, close: 1 } };
function useVoice(round, a, said, lines) {
  const got = useRef({});
  const alive = useRef(true);
  useEffect(() => {
    if (hasAI()) reactAI(round, a, said, Object.entries(VOICE[round]).filter(([id]) => lines[id]).map(([id, who]) => ({ id, who, line: lines[id] }))).then((r) => (got.current = r), (e) => console.warn('react', e));
    return () => (alive.current = false);
  }, []);
  // The model says it; the rules of the game stay (who is in, what is missing). null = it did not answer.
  const asked = (x) => (hasAI() && x.v ? judgeAI(x).catch((e) => (console.warn('judge', e), null)) : null);
  return { react: (id) => ((r) => (got.current[id] ? { ...r, t: got.current[id] } : r))(reactOf(round, id, a, lines)), asked, alive };
}
// The clock. onZero returns true when it dealt with it (a try); otherwise a shark adds time once, and then it waits.
function useClock({ start, ticking, spotKey, onZero, onRescue }) {
  const [left, setLeft] = useState(start);
  const [plus, setPlus] = useState(null);
  const [waits, setWaits] = useState(false);
  const rescued = useRef(null);
  const give = (who, n) => (setLeft((x) => x + n), setPlus({ who, n, k: Date.now() }), play('time'));
  const on = ticking && !waits;
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => document.hidden || setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [on]);
  useEffect(() => {
    if (!on || left > 10) return;
    if (onZero) return left ? play('tick') : onZero();
    if (left > CLOCK.low) return play('tick');
    if (rescued.current === spotKey) return setWaits(true);
    rescued.current = spotKey;
    onRescue?.();
    give(1, CLOCK.rescue);
  }, [left, on]);
  return { left, plus, waits, give, set: (n) => (setWaits(false), setLeft(n)), go: () => setWaits(false) };
}

// ---------- the swim: from his chair, a wide turn in front of the others, into the place beside the visitor ----------
const SWIM_MS = 2700;
function swimPath(from, to) {
  const P0 = [from.left + from.width / 2, from.top + from.height * 0.42];
  const P3 = [to.left + to.width / 2, to.top + to.height / 2];
  const wide = Math.min(innerWidth * 0.62, 520);
  const P1 = [P0[0] - wide * 0.8, P0[1] + from.height * 0.5];
  const P2 = [P3[0] - wide * 1.1, P3[1] + 6];
  const big = Math.max(1.7, (from.width * 1.25) / to.width);
  const at = (u) => [0, 1].map((k) => (1 - u) ** 3 * P0[k] + 3 * (1 - u) ** 2 * u * P1[k] + 3 * (1 - u) * u * u * P2[k] + u ** 3 * P3[k]);
  const N = 40;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const u = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; // slow out of the chair, slow into the place
    const [x, y] = at(u);
    const [x2, y2] = at(Math.min(1, u + 0.01));
    return { x, y, dx: x2 - x, dy: y2 - y, u };
  });
  const turn = pts.findIndex((p) => p.dx > 0);
  return pts.map((p, i) => {
    const face = Math.max(-1, Math.min(1, (turn - i) / 3)); // the nose turns over a few frames
    const wave = Math.sin(p.u * Math.PI * 7) * (1 - p.u);
    const lean = Math.max(-14, Math.min(14, Math.abs(p.dx) > 0.5 ? (p.dy / Math.abs(p.dx)) * 14 : 0)) * (face >= 0 ? -1 : 1) * Math.abs(face);
    const k = big + (1.02 - big) * p.u ** 2.2; // big all the way, and small only when he goes in
    return { x: p.x, y: p.y + wave * 9, r: lean + wave * 6, sx: k * (face || 0.12), sy: k };
  });
}
function Swim({ from, to, onEnd }) {
  const el = useRef();
  const [a] = useState(() => [from.current.getBoundingClientRect(), to.current.getBoundingClientRect()]);
  const [pts] = useState(() => swimPath(...a));
  useEffect(() => {
    const [cx0, cy0] = [a[1].left + a[1].width / 2, a[1].top + a[1].height / 2];
    const anim = el.current.animate(
      pts.map((p, i) => ({ transform: `translate(${p.x - cx0}px, ${p.y - cy0}px) rotate(${p.r}deg) scale(${p.sx}, ${p.sy})`, opacity: i ? 1 : 0.4 })),
      { duration: SWIM_MS, fill: 'both' },
    );
    anim.onfinish = onEnd;
    return () => (anim.onfinish = null);
  }, []);
  const bubbles = pts.filter((_, i) => i > 3 && i < 37 && i % 3 === 0);
  return html`<div class="pointer-events-none" aria-hidden="true">
    ${bubbles.map((p, i) => html`<span key=${i} class="swim-bubble fixed z-30 rounded-full border-2 border-brand-300 bg-white/70" style=${{ left: `${p.x + (i % 2 ? 12 : -10)}px`, top: `${p.y + 14 - (i % 3) * 12}px`, width: `${7 + (i % 3) * 4}px`, height: `${7 + (i % 3) * 4}px`, animationDelay: `${((i * 3 + 5) / 40) * SWIM_MS}ms` }}></span>`)}
    <span ref=${el} class="swim-light fixed z-40" style=${{ left: `${a[1].left}px`, top: `${a[1].top}px`, width: `${a[1].width}px`, height: `${a[1].height}px`, willChange: 'transform' }}><img src="assets/shark/shark-swim.svg" alt="" class="h-full w-full" /></span>
  </div>`;
}

// ---------- alone ----------
// over = coming back after he crossed. from: 'try' = straight to the first question, 'swim' = to the crossing.
export function Alone({ raw, over = false, from = null, hold = false, onMet, onAgain, onDone }) {
  const [a, setA] = useState(raw);
  const [said, setSaid] = useState({});
  const voice = useVoice('alone', raw, {}, useRef(firstLines(raw)).current);
  const [qs] = useState(() => questionsOf(raw));
  const [q, setQ] = useState(0);
  const [tries, setTries] = useState(0);
  const [text, setText] = useState('');
  const [ph, setPh] = useState(over ? 'here' : 'line'); // line | try | wait | up | swim | here
  const w = useWords(SHOW.alone, useRef(firstLines(raw)).current);
  const later = useLater();
  useEnter();
  const [doors, setDoors] = useState(!over && !from);
  const [speak, setSpeak] = useState(null);
  const [mood, setMood] = useState(null);
  const [spot, setSpot] = useState(null);
  const [seat, setSeat] = useState(over ? null : 'on');
  const [started, setStarted] = useState(!!from);
  const [met, setMet] = useState(over);
  const chair = useRef();
  const place = useRef();
  const seatWon = useRef(false); // he answered everything alone
  const lastLine = w.at === SHOW.alone.length - 1;
  const ticking = !hold && started && (ph === 'try' ? !text.trim() : ph === 'line' && !(w.spoken && lastLine));
  const clock = useClock({ start: CLOCK.start, ticking, spotKey: w.at, onZero: ph === 'try' ? () => answer('') : null, onRescue: () => setSpeak({ who: 1, t: 'לא עוצרים באמצע. עוד קצת זמן.' }) });
  const cur = qs[q];

  useEffect(() => {
    if (over) return;
    if (from === 'try') return ask(0);
    if (from === 'swim') return up(false);
    play('door');
    later(900, () => setSpeak({ who: 1, t: 'יש לך דקה. מתחילים.' }));
    later(1900, () => setDoors(false));
  }, []);
  useEffect(() => {
    if (ph !== 'line' || !w.spoken) return;
    const r = voice.react(w.id);
    setSpeak(r);
    setMood(r.mood ? r : null);
    play('nod');
    if (lastLine) later(2700, () => ask(0));
  }, [w.spoken]);
  const press = () => {
    if (w.run) return w.end();
    setSpeak(null);
    setMood(null);
    clock.go();
    if (!w.spoken) return (setStarted(true), w.start());
    w.to(w.at + 1, true);
  };
  const ask = (i) => {
    setPh('try');
    setQ(i);
    setTries(0);
    setText('');
    setMood(null);
    setSpeak({ who: qs[i].who, t: qs[i].ask });
    clock.set(CLOCK.alone);
    play('ask');
  };
  const answer = async (v) => {
    let r = judge(cur.kind, v, a, tries > 0);
    setText('');
    if (v && hasAI()) {
      setPh('wait');
      setSpeak(null);
      const free = cur.kind === 'where' || cur.kind === 'think';
      const x = await voice.asked({ kind: cur.kind, who: cur.who, question: cur.ask, v, a: r.v && cur.kind === 'offer' ? { ...a, offer: r.v } : a, second: tries > 0, fixed: free ? undefined : !!r.ok });
      if (!voice.alive.current) return;
      if (x) r = free ? { ok: x.ok, v, say: x.say } : { ...r, say: x.say };
      setPh('try');
    }
    setSpeak({ who: cur.who, t: r.say });
    if (cur.kind === 'offer' && r.v) setA((x) => ({ ...x, offer: r.v }));
    if (r.ok) {
      if (cur.kind === 'who') setA((x) => ({ ...x, who: r.v }));
      else if (cur.kind !== 'offer') setSaid({ [cur.kind]: { t: r.v } });
      setPh('wait');
      setMood({ who: cur.who, mood: 'smile' });
      play('up');
      return later(2300, () => (q + 1 < qs.length ? ask(q + 1) : up(true)));
    }
    if (!tries) {
      setTries(1);
      clock.set(CLOCK.alone);
      return play('ask');
    }
    setPh('wait');
    setSpot(cur.who);
    play('down');
    later(2600, () => up(false));
  };
  // won = he answered everything alone, so the partner comes because he wants to.
  const up = (won) => {
    seatWon.current = won;
    setPh('up');
    setMood(null);
    setSpot(PARTNER_SEAT);
    setSeat('up');
    setSpeak({ who: PARTNER_SEAT, t: won ? 'עם מי שעונה ככה אני רוצה לעבוד.' : 'רגע. אני עובר לצד שלך.' });
    play('nod');
    later(2400, () => {
      setSpeak(null);
      setSpot(null);
      if (calm()) return land();
      setPh('swim');
      setSeat('left');
      play('up');
    });
  };
  const land = () => {
    setPh('here');
    setMet(true);
    onMet();
    play('yes');
    setSeat('gone');
    later(800, () => setSeat(null));
    later(1100, () => setSpeak({ who: 1, t: 'צאו להתכונן. אנחנו נחכה כאן.' }));
  };

  const moods = [0, 1, 2].map((i) => (ph === 'swim' || (ph === 'here' && !over) ? 'wow' : mood?.who === i ? mood.mood : ph === 'try' && cur.who === i ? 'stern' : spot === i ? 'stern' : ['doubt', 'stern', 'listen'][i]));
  const timed = ph === 'line' || ph === 'try';
  return html`<${Room} met=${met} on=${met} spotRef=${place} hint=${ph === 'line'}
    clock=${timed && html`<${Clock} left=${clock.left} hurry=${started && clock.left <= 10} waits=${clock.waits} />`}
    arena=${{ moods, speak, spot, doors, seat, seatRef: chair, seatMood: ph === 'line' ? 'listen' : 'doubt', lean: ph === 'try' ? cur.who : null, time: timed ? clock.plus : null }}>
    ${ph === 'line'
      ? html`<div class="flex flex-wrap items-center gap-3"><${Words} words=${w.words} n=${w.n} />${!doors && !(w.spoken && lastLine) && html`<${Button} data-go variant=${w.run ? 'secondary' : 'primary'} onClick=${press} class="max-md:w-full">${w.run ? 'סיימתי את המשפט' : w.spoken ? 'המשפט הבא' : 'להתחיל להציג'}<//>`}</div>`
      : ph === 'try'
        ? html`<div key=${`${q}${tries}`} class="rise">
            <p class="mb-2.5 flex items-baseline gap-2.5 font-display text-[21px] font-black md:text-[24px]">${tries ? 'עוד ניסיון אחד' : cur.who === 2 ? 'מה עונים לה?' : 'מה עונים לו?'}</p>
            <${Answer} text=${text} setText=${setText} go=${answer} />
            <button type="button" onClick=${() => answer('')} class="mt-3 text-[15px] font-bold text-muted hover:text-ink cursor-pointer">אין לי תשובה</button>
          </div>`
        : ph === 'here'
          ? html`<div class="pop-in flex flex-wrap items-center gap-3">
              <p role="status" class="min-w-0 flex-1 basis-[260px] text-[17px] font-semibold leading-snug md:text-[19px]"><b class="block font-display text-[23px] font-black md:text-[27px]">מעכשיו זה שנינו.</b>יוצאים רגע להתכונן, וחוזרים אליהם ביחד.</p>
              ${over && html`<${Button} variant="text" onClick=${onAgain}>להציג שוב<//>`}
              <${Button} data-go onClick=${() => onDone(over ? null : { a, said, stuck: seatWon.current ? null : cur.kind })} class="max-md:w-full">להתכונן ביחד<${Icon} name="arrow-left" size=${20} /><//>
            </div>`
          : ph === 'swim' ? null : DOTS}
    ${ph === 'swim' && html`<${Swim} from=${chair} to=${place} onEnd=${land} />`}
    ${ph === 'here' && !over && html`<${Splash} at=${place} />`}
  <//>`;
}
function Splash({ at }) {
  const [r, setR] = useState(null);
  useEffect(() => setR(at.current.getBoundingClientRect()), []);
  return r && html`<span aria-hidden="true" class="splash pointer-events-none fixed z-30 rounded-full border-[5px] border-brand-300" style=${{ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` }}></span>`;
}

// ---------- together ----------
// past = the finished round: coming back shows how it ended. from: 'decide' = straight to the decisions.
export function Together({ a: given, said: before, lines: own, past = null, from = null, hold = false, wa = false, onWa, onAgain, onDone }) {
  const [said, setSaid] = useState(before);
  const [a] = useState(() => heardOf(given, own)); // a line he changed in the prep counts
  const [ask] = useState(() => nextQuestion(a));
  const known = !!before[ask.kind]?.t; // already answered alone
  const [show] = useState(() => SHOW.together.filter((x) => x !== ASK || !known));
  const [lines] = useState(() => ({ ...scriptOf(a), ...own }));
  const w = useWords(show, lines);
  const voice = useVoice('together', a, before, lines);
  const later = useLater();
  useEnter();
  const [ph, setPh] = useState(past ? 'end' : 'line'); // line | ask | wait | hmm | help | give | said | decide | end
  const [weak, setWeak] = useState(null); // { v, tip }: the answer that did not land, and what the partner says about it
  const [kept, setKept] = useState(null); // he stayed with it: shown here, and not carried on as an answer
  const [doors, setDoors] = useState(!past && !from);
  const [speak, setSpeak] = useState(null);
  const [mood, setMood] = useState(null);
  const [spot, setSpot] = useState(null);
  const [marks, setMarks] = useState(past ? past.marks : []);
  const [text, setText] = useState('');
  const [tip, setTip] = useState(false);
  const [started, setStarted] = useState(false);
  const last = w.at === show.length - 1;
  const clock = useClock({ start: CLOCK.start, ticking: !hold && started && ph === 'line' && !(w.spoken && last), spotKey: w.at, onRescue: () => setSpeak({ who: 1, t: 'לא עוצרים באמצע. עוד קצת זמן.' }) });

  useEffect(() => {
    if (past) return;
    if (from) return decide();
    play('door');
    later(900, () => setSpeak({ who: 0, t: 'חזרת. והפעם לא לבד.' }));
    later(1900, () => setDoors(false));
  }, []);
  useEffect(() => {
    if (ph !== 'line' || !w.spoken) return;
    const r = voice.react(w.id);
    setSpeak(r);
    setMood(r.mood ? r : null);
    if (r.time) clock.give(r.who, r.time);
    else play('nod');
  }, [w.spoken]);
  const forward = () => {
    setSpeak(null);
    setMood(null);
    clock.go();
    if (last) return decide();
    w.to(w.at + 1, show[w.at + 1] !== ASK);
    if (show[w.at + 1] !== ASK) return setPh('line');
    setPh('ask');
    setSpeak({ who: ask.who, t: ask.ask });
    play('ask');
  };
  const press = () => {
    if (w.run) return w.end();
    if (w.spoken) return forward();
    setStarted(true);
    setSpeak(null);
    w.start();
  };
  const good = (v, say) => {
    setSaid((x) => ({ ...x, [ask.kind]: { t: v } }));
    setTip(false);
    setPh('said');
    setMood({ who: ask.who, mood: 'smile' });
    setSpeak({ who: ask.who, t: say || okSay(ask.kind, v) });
    clock.give(ask.who, 15);
  };
  // First weak answer: he steps in, and they answer again. Second: he says what he would say, and the visitor decides.
  const answer = async (v) => {
    const again = ph === 'help';
    let no = weakAnswer(ask.kind, v, a);
    if (hasAI()) {
      setPh('wait');
      setSpeak(null);
      const x = await voice.asked({ kind: ask.kind, who: ask.who, question: ask.ask, v, a, second: again });
      if (!voice.alive.current) return;
      if (x?.ok) return good(v, x.say);
      if (x) no = { id: 'model', say: x.say, tip: x.tip || ADVICE[ask.kind].tip };
    }
    if (!no) return good(v);
    setTip(false);
    setWeak({ ...no, v });
    setText(v);
    setPh('hmm');
    setMood({ who: ask.who, mood: 'doubt' });
    setSpeak({ who: ask.who, t: no.say });
    play('down');
    later(1900, () => {
      setPh(again ? 'give' : 'help');
      setMood(null);
      setSpeak({ who: 1, t: 'קדימה, מחכים.' });
      play('nod');
    });
  };
  const keep = () => {
    setKept(weak.v);
    setPh('said');
    setMood({ who: ask.who, mood: 'doubt' });
    setSpeak({ who: ask.who, t: ask.kind === 'where' ? `"${short(weak.v)}"? שם עוד לא הייתי מוצא אתכם.` : `"${short(weak.v)}"? אני עוד מתלבט.` });
  };
  // One at a time: those with a condition first, and the good news last.
  const v = verdictOf(a, said);
  const decide = () => {
    setPh('decide');
    v.order.forEach((i, k) => {
      later(k * 3300, () => (setSpot(i), setSpeak(null), play('drum')));
      later(k * 3300 + 1500, () => {
        setMarks((x) => Object.assign([...x], { [i]: v.marks[i] }));
        setSpeak({ who: i, t: v.says[i] });
        play(v.ins[i] ? 'yes' : 'ask');
      });
    });
    later(3 * 3300 + 900, () => (setSpot(null), setPh('end'), confetti('chapter')));
  };
  const two = v.ins.filter(Boolean).length === 2;
  const round = { a, said, lines, game: { ins: v.ins, marks: v.marks, says: v.says } };
  const advice = ADVICE[ask.kind];
  const moods = [0, 1, 2].map((i) => (ph === 'decide' || ph === 'end' ? (marks[i] === 'in' ? 'smile' : spot === i ? 'stern' : 'listen') : mood?.who === i ? mood.mood : ['ask', 'help', 'give'].includes(ph) && ask.who === i ? 'stern' : 'listen'));
  const ideas = weak ? bestAdvice(ask.kind, a, weak.v) : [];
  const helping = ph === 'help' || ph === 'give';
  return html`<${Room} met on duo=${helping ? 'alert' : 'happy'}
    below=${ph === 'end' && html`<div class="mx-auto mt-3 grid w-full max-w-[820px] gap-3 md:grid-cols-2">
      <${Challenge} a=${a} lines=${lines} game=${round.game} class="ring-2 ring-[#1fa855]/50" />
      <${WaCard} on=${wa} onOpen=${() => onWa(round)} class="rise" />
    </div>`} hint=${ph === 'line'} stack=${ph === 'ask' || helping}
    clock=${ph === 'line' && html`<${Clock} left=${clock.left} hurry=${started && clock.left <= 10} waits=${clock.waits} />`}
    arena=${{ moods, speak, spot, marks, doors, lean: ph === 'ask' ? ask.who : null, time: ph === 'line' || ph === 'said' ? clock.plus : null }}>
    ${ph === 'line'
      ? html`<p key=${w.id} class="slide-in mb-1 text-[16px] font-bold leading-snug text-brand-700 md:text-[17px]">${BEATS.find((b) => b.id === w.id)?.whisper}</p>
          <div class="flex flex-wrap items-center gap-3"><${Words} words=${w.words} n=${w.n} />${!doors && html`<${Button} data-go variant=${w.run ? 'secondary' : 'primary'} onClick=${press} class="max-md:w-full">${w.run ? 'סיימתי את המשפט' : !w.spoken ? 'להתחיל להציג' : last ? 'מה הם החליטו?' : 'המשפט הבא'}<//>`}</div>`
      : ph === 'ask'
        ? html`<div class="rise">
            <${Answer} text=${text} setText=${setText} go=${answer} />
            ${tip
              ? html`<div class="rise mt-3"><p class="mb-2 text-[16px] font-semibold leading-snug text-brand-900">${advice.tip} ככה הייתי עונה:</p>
                  <div class="flex flex-wrap gap-2">${advice.options(a).map((o) => html`<button key=${o.t} type="button" onClick=${() => setText(o.t)} title=${o.why} class="rounded-xl bg-brand-50 px-3 py-2 text-start text-[15.5px] font-bold leading-snug text-brand-900 ring-1 ring-brand-200 hover:bg-brand-100 cursor-pointer">${o.t}</button>`)}</div>
                  <${Talk} class="mt-3" ctx=${{ at: ask.kind, a, said, lines }} place="להתייעץ איתי בלחש" onUse=${(u) => setText(u.v)} /></div>`
              : html`<button type="button" onClick=${() => setTip(true)} class="mt-2.5 inline-flex items-center gap-2 text-[16px] font-bold text-brand-600 hover:underline cursor-pointer"><${SharkAvatar} size=${30} mood="happy" />מה היית עונה?</button>`}
          </div>`
        : ph === 'hmm'
          ? html`<p class="font-display text-[21px] font-bold leading-snug text-muted md:text-[25px]">${weak.v}</p>`
          : helping
            ? html`<div key=${ph}>
                <div role="status" class="step-in mb-3 flex items-center gap-3 rounded-2xl bg-brand-600 px-4 py-3 text-white"><p class="min-w-0 flex-1 text-[16.5px] font-semibold leading-snug md:text-[18px]"><b class="block font-display text-[20px] font-black md:text-[22px]">${ph === 'help' ? 'רגע, תנו לנו שנייה.' : 'ככה הייתי אומר:'}</b>${ph === 'help' ? weak.tip : `"${ideas[0].t}"`}</p></div>
                ${ph === 'help'
                  ? html`<${Answer} text=${text} setText=${setText} go=${answer} label="לענות שוב" />
                      <div class="mt-3 flex flex-wrap gap-2">${ideas.map((o) => html`<button key=${o.t} type="button" data-idea onClick=${() => setText(o.t)} class="rounded-xl bg-brand-50 px-3 py-2 text-start text-[15.5px] font-bold leading-snug text-brand-900 ring-1 ring-brand-200 hover:bg-brand-100 cursor-pointer">${o.t}</button>`)}</div>
                      ${tip
                        ? html`<${Talk} class="mt-3" ctx=${{ at: ask.kind, a, said, lines }} place="להתייעץ איתי בלחש" onUse=${(u) => setText(u.v)} />`
                        : html`<${TalkButton} class="mt-2.5" onClick=${() => setTip(true)} />`}`
                  : html`<div class="flex flex-wrap items-center gap-3"><${Button} data-go onClick=${() => good(ideas[0].t)} class="max-md:w-full">כן, זאת התשובה שלנו<//><${Button} variant="text" onClick=${keep}>להישאר עם שלי<//></div>`}
              </div>`
        : ph === 'said'
          ? html`<div class="flex flex-wrap items-center gap-3"><p class="rise min-w-0 flex-1 basis-[260px] font-display text-[21px] font-bold leading-snug md:text-[25px]">${kept || said[ask.kind]?.t}</p><${Button} data-go onClick=${forward} class="max-md:w-full">המשפט האחרון<${Icon} name="arrow-left" size=${20} /><//></div>`
          : ph === 'wait' ? DOTS : ph === 'end'
            ? html`<div class="flex flex-wrap items-center gap-3">
                <p class="min-w-0 flex-1 basis-[260px] text-[17px] font-semibold leading-snug md:text-[19px]"><b class="block font-display text-[24px] font-black md:text-[29px]">${two ? 'שניים בפנים!' : 'אחד בפנים!'}</b>${two ? 'לשלישי יש תנאי אחד. נעמוד גם בו.' : 'לשניים האחרים יש תנאי. נעמוד גם בהם.'}</p>
                ${past && html`<${Button} variant="text" onClick=${onAgain}>להציג שוב<//>`}
                <${Button} data-go onClick=${() => onDone(round)} class="max-md:w-full">מה צריך בשביל זה?<${Icon} name="arrow-left" size=${20} /><//>
              </div>`
            : html`<p class="font-display text-[23px] font-black md:text-[27px]">הם מחליטים...</p>`}
  <//>`;
}
