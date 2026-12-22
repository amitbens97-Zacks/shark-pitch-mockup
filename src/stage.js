// The stage (Amit 22.12): one meeting with the sharks, in one room.
//   line    3 lines in his own words, alone, against the clock.
//   try     the first shark asks what he cannot answer (mostly: who is it for, exactly?). He tries by himself.
//   stuck   silence. Only the shark who asked is lit.
//   rescue  the partner speaks from their table, the lights go out, and when they are back his chair is gone.
//   here    he stands beside the user, for good.
//   help    from now on every question gets the partner's line and ready answers; said = the answer, out loud.
//   offer   "ומה ההצעה שלך?": his own words. This is what lets a second shark in.
//   final   the same business in the new words, said together. Then decide → end.
// Lines light up at speaking pace (nothing is recorded). Enter or space = the main button.
import { html, useState, useEffect, useRef, Icon, cx, confetti } from './lib.js';
import { Button } from './components.js';
import { SHOW, TOGETHER_AT, REACT, CLOCK, HELP, BEATS, WHY_NOW, DEMO_PITCH, DEMO_SAID, DEMO_OFFER, isDemoField, challengesOf, helpOptions, inPitch, sayOf, reactTo, verdictOf, strongOffer, firstLines, scriptOf } from './data.js';
import { sharpen } from './ideas.js';
import { Arena, SharkHead, PARTNER_SEAT } from './arena.js';
import { play, soundOn, setSound } from './sound.js';

const WORD_MS = 330;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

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

// This side of the room: the user alone, and then the partner beside him, the same one who sat at the table.
function Side({ on, small }) {
  const box = small ? 'h-[52px] w-[52px]' : 'h-[64px] w-[64px] md:h-[84px] md:w-[84px]';
  return html`<span class="flex shrink-0 items-center">
    <span class=${cx('relative z-[1] grid place-items-center rounded-full bg-gold text-[#111a35] ring-[3px] ring-white', box)} aria-hidden="true"><${Icon} name="user-round" size=${small ? 27 : 40} /></span>
    ${on && html`<span class="beside-in -ms-3 block" role="img" aria-label="הכריש השותף, לצידך"><${SharkHead} id="partner" mood="listen" size=${small ? 58 : 92} /></span>`}
  </span>`;
}

const Words = ({ words, n }) => html`<p class="min-w-0 flex-1 basis-[260px] font-display text-[21px] font-bold leading-snug md:text-[25px]">${words.map((w, k) => html`<span key=${k} class=${cx('transition-colors duration-200', /\d-\d/.test(w) && 'whitespace-nowrap', k < n ? 'text-ink' : 'text-[#8f96a3]')}>${w} </span>`)}</p>`;
// A range like 9-13 stays on one line.
const nb = (t) => t.split(/(\d+-\d+)/).map((x, i) => (i % 2 ? html`<span class="whitespace-nowrap">${x}</span>` : x));
const Tip = ({ children }) => html`<p key=${children} role="status" class="slide-in text-[17px] font-bold leading-snug text-brand-700 md:text-[19px]">${children}</p>`;
const Demo = ({ onClick, children }) => html`<button type="button" onClick=${onClick} class="text-[13px] font-semibold text-faint hover:text-brand-600 cursor-pointer">במוקאפ: ${children}</button>`;
const FIELD = 'min-h-[54px] min-w-0 flex-1 basis-[240px] rounded-2xl border-2 border-line bg-white px-4 text-[18px] focus:border-brand-600 focus:outline-none';

// past = the finished stage (coming back shows how it ended). from = a jump: 'try' | 'help' | 'decide'.
// hold = the "?" is open, the clock waits. onMet = the partner crossed. onDone gets everything that was said.
export function Stage({ raw, past = null, from = null, hold = false, onMet, onAgain, onDone }) {
  const [a, setA] = useState(past ? past.a : from === 'decide' ? DEMO_PITCH : raw);
  const [said, setSaid] = useState(past ? past.said : from === 'decide' ? DEMO_SAID : {});
  const steps = useRef(challengesOf(raw)).current;
  const [ph, setPh] = useState(past ? 'end' : 'line');
  const [k, setK] = useState(0); // which challenge
  const [ch, setCh] = useState(steps[0]);
  const lines = useRef(null);
  lines.current = { ...firstLines(raw), ...(({ open, what, close }) => ({ open, what, close }))(scriptOf(a, said)) };

  // ---------- the words ----------
  const [at, setAt] = useState(0);
  const [n, setN] = useState(0);
  const [run, setRun] = useState(false);
  const words = String(lines.current[SHOW[at]] || '').split(/\s+/);
  const spoken = n >= words.length;
  const onStage = ph === 'line' || ph === 'final';
  useEffect(() => {
    if (!run) return;
    if (spoken) return setRun(false);
    const id = setTimeout(() => setN((x) => x + 1), WORD_MS);
    return () => clearTimeout(id);
  }, [run, n]);
  const toLine = (i, go) => (setAt(i), setN(0), setRun(go));

  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms, f) => timers.current.push(setTimeout(f, ms));
  useEffect(() => {
    const key = (e) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || ['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      document.querySelector('[data-go]')?.click();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  // ---------- the room ----------
  const [doors, setDoors] = useState(!past && !from);
  const [speak, setSpeak] = useState(null);
  const [mood, setMood] = useState(null);
  const [spot, setSpot] = useState(null);
  const [dark, setDark] = useState(false);
  const [seat, setSeat] = useState(past || from === 'help' || from === 'decide' ? null : 'on');
  const [marks, setMarks] = useState(past ? past.game.marks : []);
  const met = seat === null;
  useEffect(() => {
    if (past) return;
    if (from === 'try') return challenge();
    if (from === 'help') return toHelp(0);
    if (from === 'decide') return decide();
    play('door');
    later(900, () => setSpeak({ who: 1, t: 'יש לך דקה. מתחילים.' }));
    later(1900, () => setDoors(false));
  }, []);

  // ---------- the clock ----------
  const [left, setLeft] = useState(CLOCK.start);
  const [plus, setPlus] = useState(null);
  const [started, setStarted] = useState(!!from);
  const [waits, setWaits] = useState(false);
  const rescued = useRef(-1);
  const [text, setText] = useState('');
  const give = (who, sec) => {
    setLeft((x) => x + sec);
    setPlus({ who, n: sec, k: Date.now() });
    play('time');
  };
  const timed = onStage || ph === 'try';
  const lastSaid = onStage && spoken && (at === TOGETHER_AT - 1 || at === SHOW.length - 1);
  const ticking = timed && started && !hold && !waits && !lastSaid && !(ph === 'try' && text.trim());
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => document.hidden || setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [ticking]);
  useEffect(() => {
    if (!ticking || left > 10) return;
    if (ph === 'try') return left ? play('tick') : answerAlone('');
    if (left > CLOCK.low) return play('tick');
    if (rescued.current === at) return setWaits(true); // already got more here: the clock waits
    rescued.current = at;
    setSpeak({ who: 1, t: 'לא עוצרים באמצע. עוד קצת זמן.' });
    give(1, CLOCK.rescue);
  }, [left, ticking]);

  // ---------- alone ----------
  useEffect(() => {
    if (!onStage || !spoken) return;
    const r = REACT[SHOW[at]];
    setSpeak({ who: r.who, t: r.t });
    setMood(r.mood ? { who: r.who, mood: r.mood } : null);
    if (r.time) give(r.who, r.time);
    else play('nod');
    if (at === TOGETHER_AT - 1) later(1500, challenge);
  }, [spoken]);
  const press = () => {
    if (run) return setN(words.length);
    setSpeak(null);
    setMood(null);
    setWaits(false);
    if (!spoken) return (setStarted(true), setRun(true));
    if (at === SHOW.length - 1) return decide();
    toLine(at + 1, true);
  };
  const challenge = () => {
    setPh('try');
    setMood(null);
    setSpeak({ who: 0, t: steps[0].ask });
    setLeft(CLOCK.alone);
    play('ask');
  };
  // Whatever he says, the first question ends stuck. A precise answer about "who" is kept, and gets a harder one.
  const answerAlone = (v) => {
    v = v.trim();
    if (ch.kind === 'who' && v && !sharpen('who', v, raw)) {
      setA((x) => ({ ...x, who: v }));
      const next = { who: 0, kind: 'moment', ask: `יותר טוב. ו${WHY_NOW}`, again: `אז ${WHY_NOW}` };
      setCh(next);
      setSpeak({ who: 0, t: next.ask });
      setText('');
      setLeft(CLOCK.alone);
      return play('ask');
    }
    setPh('stuck');
    setSpot(0);
    setSpeak({ who: 0, t: !v ? 'אני מחכה.' : ch.kind === 'who' ? 'עדיין לא הבנתי מי זה.' : 'לא השתכנעתי.' });
    play('down');
    later(2700, rescue);
  };
  const rescue = () => {
    setPh('rescue');
    setSpot(PARTNER_SEAT);
    setSeat('up');
    setSpeak({ who: PARTNER_SEAT, t: 'רגע. על השאלה הזאת לא עונים לבד.' });
    play('nod');
    later(3000, () => (setDark(true), setSpeak(null)));
    later(3600, () => {
      setPh('here');
      setSpot(null);
      setSeat(null);
      onMet();
      play('yes');
    });
    later(4900, () => (setDark(false), setSpeak({ who: 2, t: 'עכשיו זה מתחיל לעניין אותי.' })));
  };

  // ---------- together ----------
  const toHelp = (i) => {
    const c = i ? steps[i] : ch;
    setK(i);
    setCh(c);
    setPh('help');
    setText('');
    setSpeak({ who: c.who, t: i ? c.ask : c.again });
    play('ask');
  };
  const [told, setTold] = useState(''); // the answer that was just given
  const say = (kind, v) => {
    const next = inPitch(kind) ? { ...a, [kind]: v } : a;
    setA(next);
    if (!inPitch(kind) && v) setSaid((x) => ({ ...x, [kind]: { t: v } }));
    setCh({ who: ch.who, kind });
    setTold(v);
    setPh('said');
    setText('');
    setSpeak({ who: ch.who, t: reactTo(kind, v, next) });
    play(v ? 'up' : 'nod');
  };
  const onward = () => {
    if (ch.kind === 'pain') {
      setCh({ who: 2, kind: 'offer' });
      setPh('offer');
      setSpeak({ who: 2, t: 'אז מה ההצעה שלך?' });
      return play('ask');
    }
    if (k < 2) return toHelp(k + 1);
    setPh('final');
    setLeft(CLOCK.start);
    setSpeak({ who: 1, t: 'בוא נשמע את זה שוב. יש לכם דקה.' });
    toLine(TOGETHER_AT, false);
  };

  // ---------- the decisions, one at a time: those with a condition first, and the good news last ----------
  const v = verdictOf(a, said);
  const decide = () => {
    setPh('decide');
    v.order.forEach((i, q) => {
      later(q * 3300, () => (setSpot(i), setSpeak(null), play('drum')));
      later(q * 3300 + 1500, () => {
        setMarks((x) => Object.assign([...x], { [i]: v.marks[i] }));
        setSpeak({ who: i, t: v.says[i] });
        play(v.ins[i] ? 'yes' : 'ask');
      });
    });
    later(3 * 3300 + 900, () => {
      setSpot(null);
      setPh('end');
      confetti('chapter');
    });
  };
  const count = v.ins.filter(Boolean).length;
  const done = () => onDone({ a, said, lines: scriptOf(a, said), game: { ins: v.ins, marks: v.marks, says: v.says } });

  // ---------- the picture ----------
  const asking = ph === 'try' || ph === 'help' || ph === 'offer' ? ch.who : null;
  const moods = [0, 1, 2].map((i) => {
    if (ph === 'decide' || ph === 'end') return marks[i] === 'in' ? 'smile' : spot === i ? 'stern' : 'listen';
    if (mood?.who === i) return mood.mood;
    if (asking === i) return 'stern';
    if (ph === 'stuck') return i ? 'listen' : 'stern';
    if (ph === 'said') return i === ch.who && told ? 'smile' : 'listen';
    return met ? 'listen' : ['doubt', 'stern', 'listen'][i];
  });
  const opts = ph === 'help' ? helpOptions(ch.kind, ch.kind === 'pain' ? a : raw) : [];
  const old = firstLines(raw);
  const whisper = BEATS.find((b) => b.id === SHOW[at])?.whisper;
  const lineBtn = html`<${Button} data-go variant=${run ? 'secondary' : 'primary'} onClick=${press} class="max-md:w-full">${run ? 'סיימתי את המשפט' : !spoken ? 'להתחיל להציג' : at === SHOW.length - 1 ? 'מה הם החליטו?' : 'המשפט הבא'}<//>`;
  const ownForm = (go, label, props = {}) => html`<form class="flex flex-wrap gap-2.5" onSubmit=${(e) => (e.preventDefault(), text.trim() && go(text.trim()))}>
    <input value=${text} onInput=${(e) => setText(e.target.value)} class=${FIELD} ...${props} />
    ${(props.always || text.trim()) && html`<${Button} type="submit" disabled=${!text.trim()} class="!h-[54px] max-md:w-full">${label}<//>`}
  </form>`;

  const body = {
    line: () => html`<div class="flex flex-wrap items-center gap-3"><${Words} words=${words} n=${n} />${!doors && !lastSaid && lineBtn}</div>`,
    try: () => html`<div key=${ch.kind} class="rise">
      <p class="mb-2.5 font-display text-[21px] font-black md:text-[24px]">מה עונים לו?</p>
      ${ownForm(answerAlone, 'לענות', { always: true, autofocus: true, placeholder: 'במילים שלך', 'aria-label': 'התשובה שלך' })}
      <button type="button" onClick=${() => answerAlone('')} class="mt-3 text-[15px] font-bold text-muted hover:text-ink cursor-pointer">אין לי תשובה</button>
    </div>`,
    stuck: () => html`<p class="font-display text-[34px] font-black leading-none tracking-[.2em] text-faint" aria-label="שקט">...</p>`,
    rescue: () => html`<p class="font-display text-[34px] font-black leading-none tracking-[.2em] text-faint" aria-label="שקט">...</p>`,
    here: () => html`<div class="flex flex-wrap items-center gap-3">
      <p role="status" class="rise min-w-0 flex-1 basis-[260px] text-[17px] font-semibold leading-snug md:text-[19px]"><b class="block font-display text-[23px] font-black md:text-[27px]">אני בצד שלך. מעכשיו, ועד הסוף.</b>קודם כול, נענה לו.</p>
      ${!dark && html`<${Button} data-go onClick=${() => toHelp(0)} class="pop-in max-md:w-full">לענות ביחד<${Icon} name="arrow-left" size=${20} /><//>`}
    </div>`,
    said: () => html`<div class="flex flex-wrap items-center gap-3">
      <div class="min-w-0 flex-1 basis-[260px]">
        <p class="rise font-display text-[21px] font-bold leading-snug md:text-[25px]">${nb(sayOf(ch.kind, told, a))}</p>
        <p class="rise mt-1.5 text-[15.5px] font-semibold leading-snug text-brand-700 md:text-[17px]" style=${{ animationDelay: '.7s' }}>${!told ? HELP[ch.kind].none : ch.kind === 'who' && sharpen('who', told, raw) ? 'זה בסדר. נדייק את זה ביחד, בשלב 4.' : ch.kind === 'offer' && !strongOffer(told) ? 'נחזק אותה ביחד, בשלב 8.' : HELP[ch.kind].gem}</p>
      </div>
      <${Button} data-go onClick=${onward} class="max-md:w-full">${ch.kind === 'pain' || k < 2 ? 'לשאלה הבאה' : 'להציג שוב, ביחד'}<${Icon} name="arrow-left" size=${20} /><//>
    </div>`,
    final: () => html`<div>
      <${Tip}>${whisper}<//>
      ${at === 4 && old.who !== lines.current.what && html`<p class="mt-1 text-[15px] text-muted line-through">${old.who}</p>`}
      <div class="mt-1.5 flex flex-wrap items-center gap-3"><${Words} words=${words} n=${n} />${lineBtn}</div>
    </div>`,
    decide: () => html`<p class="font-display text-[23px] font-black md:text-[27px]">הם מחליטים...</p>`,
    end: () => html`<div class="flex flex-wrap items-center gap-3">
      <p class="min-w-0 flex-1 basis-[260px] text-[17px] font-semibold leading-snug md:text-[19px]"><b class="block font-display text-[24px] font-black md:text-[29px]">${count === 2 ? 'שניים בפנים!' : 'אחד בפנים!'}</b>${count === 2 ? 'לשלישי יש תנאי אחד, ואני יודע איך עומדים בו.' : 'לשניים האחרים יש תנאי, ואני יודע איך עומדים בו.'}</p>
      ${past && html`<${Button} variant="text" onClick=${onAgain}>להציג שוב<//>`}
      <${Button} data-go onClick=${done} class="max-md:w-full">מה צריך בשביל זה?<${Icon} name="arrow-left" size=${20} /><//>
    </div>`,
  };
  const wide = ph === 'help' || ph === 'offer'; // the answers get the whole width
  return html`<div class="mx-auto flex min-h-full max-w-[900px] flex-col justify-center px-3 py-3 md:px-8">
    <div class="mx-auto w-full max-w-[740px]">
      <${Arena} moods=${moods} speak=${speak} lean=${asking} spot=${spot} marks=${marks} doors=${doors} dark=${dark} time=${onStage ? plus : null} seat=${seat} seatMood=${ph === 'try' || ph === 'stuck' ? 'doubt' : 'listen'} />
    </div>
    <section class=${cx('relative z-10 mx-auto w-full max-w-[820px] rounded-3xl bg-white p-3.5 shadow-[0_18px_40px_-22px_rgba(45,62,102,.6)] ring-2 transition-shadow duration-700 md:p-4', met ? 'ring-brand-600' : 'ring-line', timed ? 'mt-4 !pt-7' : 'mt-2.5')}>
      ${timed && html`<${Clock} left=${left} hurry=${started && left <= 10} waits=${waits} />`}
      ${wide
        ? html`<div>
            <div class="mb-3 flex items-center gap-3"><${Side} on small /><${Tip}>${HELP[ch.kind].tip}<//></div>
            ${ph === 'help'
              ? html`<div class="grid gap-2 md:grid-cols-3 md:gap-2.5">${opts.map((o, i) => html`<button key=${o.t} type="button" onClick=${() => say(ch.kind, o.t)} class="rise rounded-2xl border-2 border-line bg-white px-4 py-2.5 text-start cursor-pointer hover:border-brand-600 hover:bg-[#f6f9ff] md:py-3" style=${{ animationDelay: `${450 + i * 160}ms` }}><b class="block text-[17px] font-bold leading-snug">${nb(o.t)}</b><span class="mt-0.5 block text-[14.5px] leading-snug text-muted">${o.why}</span></button>`)}</div>
                  <div class="rise mt-2.5" style=${{ animationDelay: '.95s' }}>${ownForm((x) => say(ch.kind, x), 'להגיד את זה', { placeholder: 'או במילים שלך', 'aria-label': 'במילים שלך' })}
                    ${ch.kind === 'who' && html`<button type="button" onClick=${() => say('who', raw.who)} class="mt-2.5 text-[15px] font-bold text-muted hover:text-ink cursor-pointer">להישאר עם "${raw.who}"</button>`}</div>`
              : html`<div>${ownForm((x) => say('offer', x), 'להגיד את זה', { always: true, placeholder: 'למשל: 10 פגישות ב-2,400 ₪. לא עובד? מחזירים את הכסף', 'aria-label': 'ההצעה שלך' })}
                  <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5"><button type="button" data-go onClick=${() => say('offer', '')} class="text-[16px] font-bold text-brand-600 hover:underline cursor-pointer">עוד אין לי הצעה כזאת</button>${isDemoField(raw) && html`<${Demo} onClick=${() => say('offer', DEMO_OFFER)}>הצעה חזקה<//>`}</div></div>`}
          </div>`
        : html`<div class="flex min-h-[104px] items-center gap-3.5 md:gap-5"><${Side} on=${met} small=${met && innerWidth < 768} /><div class="min-w-0 flex-1">${body[ph]()}</div></div>`}
    </section>
    <div class="mt-2 flex h-8 items-center justify-center gap-2.5 text-[13.5px] font-semibold text-muted"><${SoundButton} />${onStage && html`<span>אומרים בקול, בקצב של המילים. לא מקליטים.</span>`}</div>
  </div>`;
}
