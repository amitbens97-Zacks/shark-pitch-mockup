// "הפיץ' לכריש" mockup: signup → 5 questions → the stage, alone (stuck twice, and a shark swims over to your side) → the
// prep, only the two of you → the stage again, together (who is in) → what each condition needs → one message for today → the offer (all of it for 1 ₪, payment on
// the same screen) → the steps, already filled.
// Link params: ?screen=<id> (see JUMPS in devnotes.js), ?embed = phone layout.
// Shift+D opens the developer notes and the jumps. "?" in the top bar = the shark's explanation.
import { html, render, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { Logo, Toast, PartnerBubble } from './components.js';
import { EXPLAIN, ExplainButton, SharkTalk } from './explain.js';
import { Start, Build, Duo, NoBiz } from './pitch.js';
import { BigOffer } from './preview.js';
import { Alone, Together } from './stage.js';
import { Prep } from './prep.js';
import { Result, Today } from './solve.js';
import { Home, Step2, Step3, Step4, Step5, Finish, fireStep } from './check.js';
import { Plan, Month, Deal, PayDialog, Welcome } from './deal.js';
import { Bot } from './bot.js';
import { DevPanel } from './devnotes.js';
import { WaDialog } from './wa.js';
import { bizOf } from './known.js';
import { CHECKS, STEP5, HOURS, DEMO_RAW, DEMO_PITCH, DEMO_HOW, DEMO_SAID, PITCH_Q, scriptOf, partsOf, offerOf } from './data.js';
import { verdictOf } from './react.js';
import { EMBED, IS_PHONE, readView, saveView, writeHandoff, takeHandoff, applyPhoneViewport, ViewToggle, PhonePreview } from './viewswitch.js';

const params = new URLSearchParams(location.search);
const ACT = {
  pitch: 1, nobiz: 1, q: 1, alone: 1, prep: 1, together: 1, result: 1, today: 1,
  offer: 2, welcome: 2,
  home: 3, s2: 3, s3: 3, s4: 3, s5: 3, plan: 3, month: 3, bot: 3, deal: 3,
};
const ACT_NAME = { 1: 'הפיץ\' שלך לכרישים', 2: 'ההצעה של הכריש', 3: 'בונים את העסק' };
// Windows that open on top of a screen, and names from older links.
const ALIAS = { wa: 'today', pay: 'offer', later: 'home', preview: 'offer', all: 'offer', signup: 'pitch', stage: 'alone', stuck: 'alone', swim: 'alone', fix: 'prep', write: 'prep', prepoffer: 'prep', pitch2: 'prep', decide: 'together', ended: 'together' };
// Where "חזרה" goes when the screen was opened from a link, with nothing behind it: [screen, sub].
const STAGE_FROM = { stuck: 'try', swim: 'swim', decide: 'decide' }; // jumps into the middle of it
const SUB = { prepoffer: 1, pitch2: 2, ended: 1 };
const PREV = {
  q: ['pitch', 1], nobiz: ['q', 0], alone: ['q', PITCH_Q.length - 1], prep: ['alone', 1], together: ['prep', 2], result: ['together', 1], today: ['result'], offer: ['today'],
  s2: ['home'], s3: ['s2'], s4: ['s3'], s5: ['s4'], plan: ['s5'], month: ['plan'], bot: ['month'], deal: ['bot'],
};
const TWO_ENDS = ['alone', 'together']; // sub 1 = how it ended
const STEP_SCREEN = { 2: 's2', 3: 's3', 4: 's4', 5: 's5' };

// The demo's answers (yoav), used when jumping into the middle.
const DEMO_DATA = {
  raw: DEMO_RAW,
  met: true,
  a: { ...DEMO_PITCH, how: DEMO_HOW },
  lines: scriptOf(DEMO_PITCH),
  game: verdictOf(DEMO_PITCH, DEMO_SAID),
  said: DEMO_SAID,
  price: 2700,
  goal: 12000,
  stage: STEP5.stage.options[1],
  hours: 30,
  basket: ['intro', 'group', 'camp'],
  basketReady: true,
  drafts: ['where'],
  edits: {},
  wa: false,
  cash: STEP5.cash.demo,
  offFixed: [],
};
// raw = the answers of round 1, untouched; stuck = the question he missed twice; a = after the prep; said = the answers that are not a line in the pitch;
// met = the partner crossed to this side; edits = what was corrected inside a step; wa = the shark is on WhatsApp.
const EMPTY = { raw: null, stuck: null, met: false, to: '', sent: false, a: {}, lines: null, game: null, said: {}, edits: {}, wa: false, basketReady: false, price: null, goal: null, stage: null, hours: null, basket: [], drafts: [], cash: null, offFixed: [], allSeen: false };

function App({ view: shellView, onViewChange }) {
  const handoff = useRef(takeHandoff()).current;
  const start = handoff?.screen || (ACT[params.get('screen')] || ALIAS[params.get('screen')] ? params.get('screen') : 'pitch');
  // Where we are. sub = the step inside a screen (signup, the questions, a finished stage); depth = how many screens
  // are behind us. Every move is a browser-history entry, so "חזרה" and the browser's (or phone's) back do the same.
  const [nav, setNav] = useState({ screen: 'pitch', sub: 0, depth: 0 });
  const navRef = useRef(nav);
  const sid = useRef('');
  const { screen, sub } = nav;
  const go = (id, sub = 0, { replace = false } = {}) => {
    if (navRef.current.screen === id && navRef.current.sub === sub) replace = true; // a double click is one move
    const to = { sid: sid.current, screen: id, sub, depth: navRef.current.depth + (replace ? 0 : 1) };
    history[replace ? 'replaceState' : 'pushState'](to, '');
    navRef.current = to;
    setNav(to);
  };
  const [s, setS] = useState(EMPTY);
  const set = (patch) => setS((x) => ({ ...x, ...patch }));
  const [done, setDone] = useState([]);
  const [finish, setFinish] = useState(null); // step number whose finish is open
  const [deal, setDeal] = useState('none'); // none | later | paid
  const [hours, setHours] = useState(HOURS.demo);
  const [toast, setToast] = useState(null);
  const [dev, setDev] = useState(false);
  const [wa, setWa] = useState(false); // the WhatsApp window
  const [pay, setPay] = useState(false); // the payment, on top of the offer
  const [waMsgs, setWaMsgs] = useState([]);
  const [from, setFrom] = useState(null); // a jump into the middle of the stage
  const [explain, setExplain] = useState({ screen: null, n: 0 });
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const timers = useRef({});

  const notify = (text, icon = 'info') => {
    setToast({ id: Date.now(), text, icon });
    clearTimeout(timers.current.toast);
    timers.current.toast = setTimeout(() => setToast(null), 3600);
  };

  // A jump from the dev panel or a link: set the state that screen needs, then open it.
  const jump = (id) => {
    setDev(false);
    setFinish(null);
    sid.current = Math.random().toString(36).slice(2); // a fresh start: nothing of the old trail is behind it
    navRef.current = { ...navRef.current, depth: 0 };
    const whole = id === 'all';
    setWa(id === 'wa');
    setPay(id === 'pay');
    setWaMsgs([]);
    const later = id === 'later';
    const deep = SUB[id] || 0;
    const asked = id;
    setFrom(STAGE_FROM[id] || null);
    id = ALIAS[id] || id;
    const pitched = { ...EMPTY, raw: DEMO_RAW, met: true, a: DEMO_PITCH, lines: DEMO_DATA.lines, game: DEMO_DATA.game, said: DEMO_SAID };
    if (id === 'alone') setS({ ...EMPTY, raw: DEMO_RAW, a: DEMO_RAW });
    else if (id === 'prep') setS({ ...EMPTY, raw: DEMO_RAW, met: true, a: deep === 2 ? DEMO_PITCH : deep ? { ...DEMO_PITCH, offer: DEMO_RAW.offer } : DEMO_RAW });
    else if (id === 'together') setS({ ...pitched, lines: null, said: asked === 'together' ? {} : DEMO_SAID });
    else if (['pitch', 'nobiz', 'q'].includes(id)) setS(id === 'pitch' ? EMPTY : { ...EMPTY, a: { name: DEMO_PITCH.name } });
    else if (ACT[id] < 3 || id === 'home') setS(pitched);
    else setS(DEMO_DATA);
    setDone(['plan', 'month', 'bot', 'deal'].includes(id) ? CHECKS.map((c) => c.id) : []);
    if (whole) set({ allSeen: true });
    if (id === 's2') set({ hours: null });
    if (id === 's3') (setDone(['biz']), set({ price: null, basket: [], basketReady: false }));
    if (id === 's4') (setDone(['biz', 'price']), set({ drafts: [] }));
    if (id === 's5') (setDone(['biz', 'price', 'client']), set({ stage: null, goal: null, cash: null }));
    // Inside the steps the demo has already paid; the bot and the second offer are for "לא עכשיו".
    setDeal(later || ['bot', 'deal'].includes(id) ? 'later' : ACT[id] === 3 || id === 'welcome' ? 'paid' : 'none');
    go(id, deep, { replace: true });
  };
  useEffect(() => jump(start), []);

  // ---------- back ----------
  const paid = deal === 'paid';
  const behind = sub > 0 && !TWO_ENDS.includes(screen) ? [screen, sub - 1] : screen === 'home' ? (paid ? null : ['offer']) : PREV[screen];
  const canBack = screen !== 'welcome' && (nav.depth > 0 || !!behind);
  const back = () => (nav.depth > 0 ? history.back() : behind && go(behind[0], behind[1] || 0, { replace: true }));
  const live = useRef({});
  live.current = { paid, jump, open: wa || pay || !!finish, shut: () => (setWa(false), setPay(false), setFinish(null)) };
  useEffect(() => {
    const onPop = (e) => {
      const to = e.state;
      const now = live.current;
      if (!to?.screen) return;
      // An open window closes first, and we stay on the same screen.
      if (now.open) {
        now.shut();
        const d = navRef.current.depth - to.depth;
        if (to.sid === sid.current && d) history.go(d);
        return;
      }
      if (to.sid !== sid.current) return now.jump(to.screen);
      navRef.current = to;
      if (now.paid && ['offer', 'bot', 'deal'].includes(to.screen)) return go('home', 0, { replace: true }); // already paid
      setNav(to);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    window.__flowbizSnapshot = () => ({ screen });
    const q = new URLSearchParams();
    q.set('screen', screen === 'home' && deal !== 'paid' ? 'later' : screen);
    if (EMBED) q.set('embed', '1');
    history.replaceState(history.state, '', `${location.pathname}?${q}`);
    document.querySelector('main')?.scrollTo(0, 0);
  }, [screen, sub]);
  useEffect(() => {
    const k = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (e.key === 'D' && e.shiftKey && !typing) setDev((d) => !d);
    };
    const open = () => setExplain((x) => ({ screen: screenRef.current, n: x.n + 1 }));
    const t = (e) => notify(e.detail);
    window.addEventListener('keydown', k);
    window.addEventListener('fb:explain', open);
    window.addEventListener('fb:toast', t);
    return () => (window.removeEventListener('keydown', k), window.removeEventListener('fb:explain', open), window.removeEventListener('fb:toast', t));
  }, []);

  const finishStep = (n) => {
    const c = CHECKS.find((x) => x.step === n);
    setDone((d) => (d.includes(c.id) ? d : [...d, c.id]));
    setFinish(n);
    fireStep();
  };
  const afterFinish = () => {
    const n = finish;
    setFinish(null);
    go(n === 5 ? 'plan' : STEP_SCREEN[n + 1]);
  };
  const stepProps = (n) => ({ s, set, onHome: () => go('home'), onFinish: () => finishStep(n) });

  // Coming back to the stage shows how it ended.
  const mark = () => history.replaceState({ ...navRef.current, sub: 1 }, '');
  const step6 = () => notify('במערכת: נפתח שלב 6 "שם ולוגו", עם כל מה שכבר בנינו.');
  const later = () => (setDeal('later'), go('home'), notify('ההצעה נשארת בדף הבית. בלי לחץ.'));
  // Built only when it is open, so a screen that fails can never freeze another one.
  const body = {
    pitch: () => html`<${Start} sub=${sub} known=${s.a.name} onSub=${() => go('pitch', 1)} onDone=${(name) => (set({ a: { ...s.a, name } }), go('q'))} />`,
    q: () => html`<${Build} a=${s.a} setA=${(a) => set({ a })} i=${sub} setI=${(k) => go('q', k)} onDone=${(a) => {
      const raw = { ...a, pain: undefined, how: undefined };
      set({ raw, a: raw, said: {}, lines: null, game: null, met: false });
      setFrom(null);
      go('alone');
    }} onNoBiz=${() => go('nobiz')} />`,
    nobiz: () => html`<${NoBiz} onBack=${back} />`,
    alone: () => html`<${Alone} key=${`${nav.sid}${sub}${from}`} raw=${s.raw} over=${!!sub} from=${sub ? null : from} hold=${explain.screen === 'alone'} onMet=${() => set({ met: true })} onAgain=${() => (setFrom(null), set({ met: false, a: s.raw, said: {}, lines: null, game: null }), go('alone', 0, { replace: true }))} onDone=${(r) => (r && set({ ...r, lines: null, game: null }), mark(), go('prep'))} />`,
    prep: () => html`<${Prep} key=${`${nav.sid}${sub}`} s=${s} sub=${sub} onSub=${(k) => go('prep', k)} set=${set} onDone=${() => (setFrom(null), set({ game: null, a: { ...s.a, how: s.a.how || offerOf({ ...partsOf(s.a.offer), price: '', safe: '' }) || undefined } }), go('together'))} />`,
    together: () => html`<${Together} key=${`${nav.sid}${sub}${from}`} a=${s.a} said=${s.said} lines=${s.lines || {}} past=${sub ? s.game : null} from=${sub ? null : from} hold=${explain.screen === 'together'} wa=${s.wa} onWa=${(r) => (set(r), setWa(true))} onAgain=${() => (setFrom(null), set({ game: null }), go('together', 0, { replace: true }))} onDone=${(r) => (set(r), mark(), go('result'))} />`,
    result: () => html`<${Result} a=${s.a} game=${s.game} onNext=${() => go('today')} />`,
    today: () => html`<${Today} s=${s} to=${s.to} setTo=${(to) => set({ to })} sent=${s.sent} onSent=${() => set({ sent: true })} wa=${s.wa} onWa=${() => setWa(true)} onNext=${() => go('offer')} />`,
    offer: () => html`<${BigOffer} key=${nav.sid} a=${s.a} said=${s.said} seen=${s.allSeen} onSeen=${() => s.allSeen || set({ allSeen: true })} onPay=${() => setPay(true)} onLater=${later} />`,
    welcome: () => html`<${Welcome} s=${s} hours=${hours} done=${done} onNext=${() => (done.length < CHECKS.length ? go('s2') : step6())} onHome=${() => go('home')} />`,
    home: () => html`<${Home} s=${s} onWa=${() => setWa(true)} done=${done} deal=${deal} onOpen=${(n) => go(STEP_SCREEN[n])} onStep6=${step6} onDeal=${() => go(done.length === CHECKS.length ? 'deal' : 'offer')} />`,
    s2: () => html`<${Step2} ...${stepProps(2)} />`,
    s3: () => html`<${Step3} ...${stepProps(3)} />`,
    s4: () => html`<${Step4} ...${stepProps(4)} />`,
    s5: () => html`<${Step5} ...${stepProps(5)} />`,
    plan: () => html`<${Plan} s=${s} onNext=${() => go('month')} />`,
    month: () => html`<${Month} s=${s} hours=${hours} setHours=${setHours} paid=${paid} onNext=${() => (paid ? (go('home'), step6()) : go('bot'))} />`,
    bot: () => html`<${Bot} s=${s} onNext=${() => go('deal')} />`,
    deal: () => html`<${Deal} name=${bizOf(s).name} hours=${hours} price=${s.price} onShake=${() => setPay(true)} onLater=${later} />`,
  }[screen]();

  const act = ACT[screen];
  const devBtn = html`<button type="button" onClick=${() => setDev((d) => !d)} title="הערות למפתחים (Shift+D)" aria-label="הערות למפתחים" class="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:bg-brand-50 hover:text-brand-600 cursor-pointer max-md:hidden"><${Icon} name="code-xml" size=${18} /></button>`;
  const top = html`<header class="no-print z-20 shrink-0 border-b border-line bg-surface">
    <div class="flex h-16 items-center gap-3 px-3 md:px-7">
      ${canBack && html`<button type="button" onClick=${back} aria-label="חזרה למסך הקודם" class="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-white px-2.5 text-[15px] font-bold text-ink-2 ring-[1.5px] ring-line hover:text-brand-600 hover:ring-brand-600 cursor-pointer md:px-3"><${Icon} name="arrow-right" size=${18} /><span class="max-md:hidden">חזרה</span></button>`}
      <${Logo} size="sm" />
      <span class="ms-2 flex min-w-0 items-center gap-2 text-[15px] font-bold">
        ${[1, 2, 3].map((n) => html`<span key=${n} class=${cx('grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-[13px] font-black ring-1', n === act ? 'bg-brand-600 text-white ring-brand-600' : n < act ? 'bg-brand-50 text-brand-600 ring-brand-200' : 'bg-white text-faint ring-line')}>${n}</span>`)}
        <span class="truncate max-sm:hidden">${ACT_NAME[act]}</span>
      </span>
      <div class="ms-auto flex items-center gap-2">
        ${s.met && !['alone', 'prep', 'together'].includes(screen) && html`<span title="השותף שלך, בצד שלך" class="pop-in me-1"><${Duo} small mood="happy" /></span>`}
        ${!EMBED && html`<${ViewToggle} view=${shellView} onChange=${onViewChange} class="max-md:hidden" />`}${devBtn}<${ExplainButton} />
      </div>
    </div>
  </header>`;

  const explainHere = explain.screen === screen && !!EXPLAIN[screen];
  return html`<div class="fb-notebook flex h-dvh flex-col text-ink" dir="rtl">
    ${top}
    <div class="relative min-h-0 flex-1">
      <main class="thin-scroll relative isolate h-full overflow-y-auto">${body}</main>
      ${explainHere && html`<${PartnerBubble}
        key=${screen}
        message=${EXPLAIN[screen].what}
        unread=${false}
        onRead=${() => {}}
        openKey=${explain.n}
        body=${html`<${SharkTalk} key=${explain.n} screen=${screen} s=${s} />`}
        onClose=${() => setExplain((x) => ({ ...x, screen: null }))}
      />`}
    </div>
    ${finish && html`<${Finish} n=${finish} done=${done} onNext=${afterFinish} onHome=${() => (setFinish(null), go('home'))} />`}
    ${wa && s.lines && html`<${WaDialog} s=${s} on=${s.wa} msgs=${waMsgs} setMsgs=${setWaMsgs} onAdd=${() => set({ wa: true })} onClose=${() => setWa(false)} />`}
    ${pay && html`<${PayDialog} onPaid=${() => (setPay(false), setDeal('paid'), go('welcome'))} onClose=${() => setPay(false)} />`}
    <${Toast} toast=${toast} />
    <${DevPanel} open=${dev} onClose=${() => setDev(false)} onJump=${jump} />
  </div>`;
}

function Root() {
  const [view, setView] = useState(readView);
  useEffect(() => applyPhoneViewport(view), [view]);
  const change = (v) => {
    if (v === 'mobile') {
      try {
        writeHandoff(window.__flowbizSnapshot?.());
      } catch {}
    }
    saveView(v);
    setView(v);
  };
  if (!EMBED && !IS_PHONE && view === 'mobile') return html`<${PhonePreview} onSwitch=${change} title="הפיץ' לכריש" />`;
  return html`<${App} view=${view} onViewChange=${change} />`;
}

applyPhoneViewport(readView());
render(html`<${Root} />`, document.getElementById('app'));
