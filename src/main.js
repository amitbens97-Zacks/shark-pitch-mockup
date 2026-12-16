// "הפיץ' לכריש" mockup: signup → the pitch to the sharks with one shark on your side → what a successful business
// needs → the partner's offer (all of it for 1 ₪, payment on the same screen) → the steps, already filled.
// Link params: ?screen=<id> (see JUMPS in devnotes.js), ?embed = phone layout.
// Shift+D opens the developer notes and the jumps. "?" in the top bar = the shark's explanation.
import { html, render, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { Logo, Toast, PartnerBubble } from './components.js';
import { EXPLAIN, ExplainButton, SharkTalk } from './explain.js';
import { Start, Build, Think, Prep, NoBiz } from './pitch.js';
import { BigOffer } from './preview.js';
import { Stage, Result } from './stage.js';
import { Home, Step2, Step3, Step4, Step5, Finish, fireStep } from './check.js';
import { Plan, Month, Deal, PayDialog, Welcome } from './deal.js';
import { Bot } from './bot.js';
import { DevPanel } from './devnotes.js';
import { WaDialog } from './wa.js';
import { bizOf } from './known.js';
import { CHECKS, STEP5, HOURS, DEMO_PITCH, DEMO_SAID, scriptOf } from './data.js';
import { EMBED, IS_PHONE, readView, saveView, writeHandoff, takeHandoff, applyPhoneViewport, ViewToggle, PhonePreview } from './viewswitch.js';

const params = new URLSearchParams(location.search);
const ACT = {
  pitch: 1, nobiz: 1, q: 1, write: 1, prep: 1, stage: 1, result: 1,
  offer: 2, welcome: 2,
  home: 3, s2: 3, s3: 3, s4: 3, s5: 3, plan: 3, month: 3, bot: 3, deal: 3,
};
const ACT_NAME = { 1: 'הפיץ\' שלך לכרישים', 2: 'ההצעה של הכריש', 3: 'בונים את העסק' };
// Windows that open on top of a screen, and names from older links.
const ALIAS = { wa: 'result', pay: 'offer', later: 'home', preview: 'offer', signup: 'pitch' };
const STEP_SCREEN = { 2: 's2', 3: 's3', 4: 's4', 5: 's5' };

// The demo's answers (yoav), used when jumping into the middle.
const DEMO_DATA = {
  a: DEMO_PITCH,
  lines: scriptOf(DEMO_PITCH),
  game: { meters: [91, 89, 94], ins: [true, true, true], saves: 1, round: 0 },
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
// said = the answers given to the sharks; edits = what was corrected inside a step; wa = the shark is on WhatsApp.
const EMPTY = { a: {}, lines: null, game: null, said: {}, edits: {}, wa: false, basketReady: false, round: 0, price: null, goal: null, stage: null, hours: null, basket: [], drafts: [], cash: null, offFixed: [] };

function App({ view: shellView, onViewChange }) {
  const handoff = useRef(takeHandoff()).current;
  const start = handoff?.screen || (ACT[params.get('screen')] || ALIAS[params.get('screen')] ? params.get('screen') : 'pitch');
  const [screen, setScreen] = useState('pitch');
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
    setWa(id === 'wa');
    setPay(id === 'pay');
    setWaMsgs([]);
    const later = id === 'later';
    id = ALIAS[id] || id;
    const pitched = { ...EMPTY, a: DEMO_PITCH, lines: DEMO_DATA.lines, game: DEMO_DATA.game, said: DEMO_SAID };
    if (['pitch', 'nobiz', 'q'].includes(id)) setS(id === 'pitch' ? EMPTY : { ...EMPTY, a: { name: DEMO_PITCH.name } });
    else if (ACT[id] < 3 || id === 'home') setS(pitched);
    else setS(DEMO_DATA);
    setDone(['plan', 'month', 'bot', 'deal'].includes(id) ? CHECKS.map((c) => c.id) : []);
    if (id === 's2') set({ hours: null });
    if (id === 's3') (setDone(['biz']), set({ price: null, basket: [], basketReady: false }));
    if (id === 's4') (setDone(['biz', 'price']), set({ drafts: [] }));
    if (id === 's5') (setDone(['biz', 'price', 'client']), set({ stage: null, goal: null, cash: null }));
    // Inside the steps the demo has already paid; the bot and the second offer are for "לא עכשיו".
    setDeal(later || ['bot', 'deal'].includes(id) ? 'later' : ACT[id] === 3 || id === 'welcome' ? 'paid' : 'none');
    setScreen(id);
  };
  useEffect(() => jump(start), []);

  useEffect(() => {
    window.__flowbizSnapshot = () => ({ screen });
    const q = new URLSearchParams();
    q.set('screen', screen === 'home' && deal !== 'paid' ? 'later' : screen);
    if (EMBED) q.set('embed', '1');
    history.replaceState(null, '', `${location.pathname}?${q}`);
    document.querySelector('main')?.scrollTo(0, 0);
  }, [screen]);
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

  const go = (id) => setScreen(id);
  const finishStep = (n) => {
    const c = CHECKS.find((x) => x.step === n);
    setDone((d) => (d.includes(c.id) ? d : [...d, c.id]));
    setFinish(n);
    fireStep();
  };
  const afterFinish = () => {
    const n = finish;
    setFinish(null);
    setScreen(n === 5 ? 'plan' : STEP_SCREEN[n + 1]);
  };
  const stepProps = (n) => ({ s, set, onHome: () => go('home'), onFinish: () => finishStep(n) });

  const paid = deal === 'paid';
  const step6 = () => notify('במערכת: נפתח שלב 6 "שם ולוגו", עם כל מה שכבר בנינו.');
  const later = () => (setDeal('later'), go('home'), notify('ההצעה נשארת בדף הבית. בלי לחץ.'));
  const body = {
    pitch: html`<${Start} onDone=${(name) => (set({ a: { ...s.a, name } }), go('q'))} />`,
    q: html`<${Build} a=${s.a} setA=${(a) => set({ a })} onDone=${() => go('write')} onNoBiz=${() => go('nobiz')} />`,
    nobiz: html`<${NoBiz} onBack=${() => go('q')} />`,
    write: html`<${Think} onDone=${() => (set({ lines: scriptOf(s.a) }), go('prep'))} />`,
    prep: html`<${Prep} lines=${s.lines} setLines=${(lines) => set({ lines })} onEdit=${() => go('q')} onNext=${() => go('stage')} />`,
    stage: html`<${Stage} key=${s.round} a=${s.a} lines=${s.lines} round=${s.round || 0} onDone=${(game, said) => (set({ game, said: { ...s.said, ...said } }), go('result'))} />`,
    result: html`<${Result} a=${s.a} lines=${s.lines} game=${s.game} wa=${s.wa} onWa=${() => setWa(true)} onAgain=${() => (set({ round: (s.round || 0) + 1 }), go('stage'))} onNext=${() => go('offer')} />`,
    offer: html`<${BigOffer} a=${s.a} onPay=${() => setPay(true)} onLater=${later} />`,
    welcome: html`<${Welcome} s=${s} hours=${hours} done=${done} onNext=${() => (done.length < CHECKS.length ? go('s2') : step6())} onHome=${() => go('home')} />`,
    home: html`<${Home} s=${s} onWa=${() => setWa(true)} done=${done} deal=${deal} onOpen=${(n) => go(STEP_SCREEN[n])} onStep6=${step6} onDeal=${() => go(done.length === CHECKS.length ? 'deal' : 'offer')} />`,
    s2: html`<${Step2} ...${stepProps(2)} />`,
    s3: html`<${Step3} ...${stepProps(3)} />`,
    s4: html`<${Step4} ...${stepProps(4)} />`,
    s5: html`<${Step5} ...${stepProps(5)} />`,
    plan: html`<${Plan} s=${s} onNext=${() => go('month')} />`,
    month: html`<${Month} s=${s} hours=${hours} setHours=${setHours} paid=${paid} onNext=${() => (paid ? (go('home'), step6()) : go('bot'))} />`,
    bot: html`<${Bot} s=${s} onNext=${() => go('deal')} />`,
    deal: html`<${Deal} name=${bizOf(s).name} hours=${hours} price=${s.price} onShake=${() => setPay(true)} onLater=${later} />`,
  }[screen];

  const act = ACT[screen];
  const devBtn = html`<button type="button" onClick=${() => setDev((d) => !d)} title="הערות למפתחים (Shift+D)" aria-label="הערות למפתחים" class="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:bg-brand-50 hover:text-brand-600 cursor-pointer max-md:hidden"><${Icon} name="code-xml" size=${18} /></button>`;
  const top = html`<header class="no-print z-20 shrink-0 border-b border-line bg-surface">
    <div class="flex h-16 items-center gap-3 px-3 md:px-7">
      <${Logo} size="sm" />
      <span class="ms-2 flex min-w-0 items-center gap-2 text-[15px] font-bold">
        ${[1, 2, 3].map((n) => html`<span key=${n} class=${cx('grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-[13px] font-black ring-1', n === act ? 'bg-brand-600 text-white ring-brand-600' : n < act ? 'bg-brand-50 text-brand-600 ring-brand-200' : 'bg-white text-faint ring-line')}>${n}</span>`)}
        <span class="truncate max-sm:hidden">${ACT_NAME[act]}</span>
      </span>
      <div class="ms-auto flex items-center gap-2">
        ${!EMBED && html`<${ViewToggle} view=${shellView} onChange=${onViewChange} class="max-md:hidden" />`}${devBtn}<${ExplainButton} />
      </div>
    </div>
  </header>`;

  const explainHere = explain.screen === screen && !!EXPLAIN[screen];
  return html`<div class="fb-notebook flex h-dvh flex-col text-ink" dir="rtl">
    ${top}
    <div class="relative min-h-0 flex-1">
      <main class="thin-scroll relative h-full overflow-y-auto">${body}</main>
      ${explainHere && html`<${PartnerBubble}
        key=${screen}
        message=${EXPLAIN[screen].what}
        unread=${false}
        onRead=${() => {}}
        openKey=${explain.n}
        body=${html`<${SharkTalk} key=${explain.n} screen=${screen} />`}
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
