// "הסבר מהכריש": the round "?" in the top bar, on every screen. It opens the shark's note:
// what we do here, what you see, why it matters, then "לשאול את הכריש" with ready questions.
// Answers rest only on data.js. Gender-neutral: the visitor has not told us how to address them yet.
import { html, useState, useRef, useEffect, Icon, cx } from './lib.js';


export const EXPLAIN = {
  pitch: {
    title: 'הפיץ\' לכרישים',
    what: 'כאן מתכוננים להציג את העסק ל-3 כרישים.',
    see: 'כמה שאלות, חדר הכנה, ואז נכנסים אליהם. אני איתך כל הדרך.',
    why: 'יוצאים מכאן עם פיץ\' שאפשר להגיד לכל לקוח.',
    qa: [['אין לי עסק עדיין', 'אז מתחילים מהרעיון, בשלב 1. משם חוזרים לכאן.'], ['מי הכרישים?', 'דמויות של FlowBiz, לא משקיעים אמיתיים. הם כאן כדי לתרגל.'], ['אפשר להיכשל?', 'לא. כשהם לוחצים אני נכנס, ויש גם סיבוב נוסף.']],
  },
  q: {
    title: 'השאלות',
    what: 'כאן עונים על השאלות של אפיון העסק.',
    see: 'עונים במילים שלך, או בוחרים הצעה שלי. אם התשובה כללית, אני מציע איך לחדד.',
    why: 'התשובות האלה ממלאות גם את שלב 2.',
    qa: [['חייבים לדייק?', 'לא. אפשר להישאר עם מה שכתבת.'], ['למה לא "כולם"?', 'כי מי ששומע "כולם" לא מרגיש שזה עליו.'], ['אפשר לחזור לשאלה?', 'כן. נגיעה בפס למעלה.']],
  },
  write: { title: 'מסדרים', what: 'כאן אני הופך את התשובות לפיץ\'.', see: 'מה אני עושה עכשיו.', why: 'עוד רגע נכנסים לחדר ההכנה.', qa: [] },
  prep: {
    title: 'חדר ההכנה',
    what: 'כאן רואים את הפיץ\' לפני שמציגים.',
    see: '6 משפטים, ולצד כל אחד למה הוא שם.',
    why: 'זה הפיץ\' שלך. כל משפט אפשר לשנות.',
    qa: [['למה מתחילים בשלום קצר?', 'כדי שידעו מי מדבר. ומיד אחר כך הבעיה, כי לזה מקשיבים.'], ['מה הם ישאלו?', '3 שאלות שגם לקוחות שואלים. אני לידך בכל אחת.']],
  },
  stage: {
    title: 'מול הכרישים',
    what: 'כאן מציגים, ומשכנעים אותם.',
    see: 'מתחת לכל כריש יש מד עניין. כל משפט ותשובה מזיזים אותו.',
    why: 'פיץ\' לומדים רק כשאומרים אותו.',
    qa: [['מתי כריש בפנים?', 'כשהמד שלו מגיע ל-70 מתוך 100.'], ['ומה אם אין לי תשובה?', 'אפשר לשאול אותי מה הכי חזק. ואם הם לא השתכנעו, אני מחדד איתך.'], ['זה מוקלט?', 'לא.']],
  },
  result: {
    title: 'ההחלטה',
    what: 'כאן רואים מי בפנים, ומה הוא ביקש.',
    see: 'תנאי אחד מכל כריש, הפיץ\' המלא, ואפשרות לקחת אותי לווצאפ.',
    why: '3 התנאים הם שלבים 3, 4 ו-5. סוגרים אותם ביחד.',
    qa: [['מה עושים איתך בווצאפ?', 'שואלים אותי כל דבר על העסק. הפיץ\' והתשובות כבר אצלי. אני רק עונה, לא שולח הודעות מעצמי.'], ['מה יש בכרטיס?', 'השם הפרטי, כמה כרישים בפנים, ומשפט הסיום שלך. זה הכול.'], ['מה קורה בסיבוב נוסף?', 'אותו פיץ\', שאלות חדשות.']],
  },
  preview: {
    title: 'מה ייבנה מזה',
    what: 'כאן רואים מה נבנה מהפיץ\' בהמשך.',
    see: '12 הדמיות, אחת לכל שלב. נגיעה בשם פותחת אותו.',
    why: 'כל אחד מהם מפתחים ביחד עד שהוא מוכן ללקוחות.',
    qa: [['זה כבר מוכן?', 'לא. אלה הדמיות. בונים את הדברים האמיתיים בשלבים 3-14.'], ['ומה בשלב 15?', 'ליווי של אדם אמיתי, למי שרוצה.']],
  },
  pay: {
    title: 'התשלום',
    what: 'כאן מתחילים את החודש ב-1 ₪.',
    see: 'כמה משלמים היום, וכמה מהחודש השני.',
    why: 'משם ממשיכים לשם וללוגו, ומתחילים לעבוד לפי התוכנית.',
    qa: [['ואם זה לא בשבילי?', 'מבטלים בקליק. תגיע גם תזכורת לפני החיוב.']],
  },
  welcome: { title: 'מתחילים', what: 'כאן מתחיל החודש שלך.', see: 'מה עושים כבר בשבוע הראשון.', why: 'הצעד הבא הוא שלב 6, שם ולוגו.', qa: [] },
  nobiz: {
    title: 'עוד אין עסק',
    what: 'כאן מתחילים בלי עסק.',
    see: 'קודם מוצאים רעיון בשלב 1, ואז כותבים את הפיץ\'.',
    why: 'מהרגע שיש רעיון, הכול אותו דבר.',
    qa: [['כמה זמן זה לוקח?', 'בערך 10 דקות.']],
  },
  signup: {
    title: 'שומרים את הפיץ\'',
    what: 'כאן נרשמים כדי לשמור את הפיץ\'.',
    see: 'כניסה עם Google או אימייל, ואיך לפנות אליך.',
    why: 'הפיץ\' כבר ממלא את השלבים. בלי שמירה הוא הולך לאיבוד.',
    qa: [['זה עולה כסף?', 'לא. שני הפרקים הראשונים בחינם.']],
  },
  home: {
    title: 'הבסיס של העסק',
    what: 'כאן רואים מה נשאר לסגור.',
    see: 'בכל שלב כתוב מה כבר בפנים מהפיץ\', ומה נשאר. כשמסיימים אני מסמן סעיף בפתק.',
    why: 'בסוף יש לי הצעה. רוב האנשים מסיימים בישיבה אחת.',
    qa: [['כמה זמן זה?', 'בערך 25 דקות, כי הפיץ\' כבר מילא חלק.'], ['ומה עם שלב 1?', 'הוא סגור. הרעיון כבר אצלך, מהשאלה הראשונה.']],
  },
  s2: { title: 'אני והעסק', what: 'כאן מאשרים את מה שכתבנו בפיץ\'.', see: 'התשובות שלך, ושאלה אחת שחסרה.', why: 'כל שלב אחר נשען על זה.', qa: [['אפשר לתקן?', 'כן. נגיעה על שורה, ומתקנים במקום.']] },
  s3: { title: 'סל מוצרים', what: 'כאן קובעים מחיר ובונים סל.', see: 'המוצרים שסיפרת עליהם כבר כאן. נשאר המחיר, והצעות שלי סביבם.', why: 'סל עם כניסה, מתמשך וביניים מביא יותר כסף מאותם לקוחות.', qa: [['איך לבחור מחיר?', 'לפי הטווח בשוק. בשלב 5 נראה אם הוא מסתדר.']] },
  s4: { title: 'צייד הלקוחות', what: 'כאן מאשרים מי הלקוח ומה כואב לו.', see: 'הלקוח והכאב מהפיץ\', ומה שענית לכרישים. מה שחסר כתבתי כטיוטה.', why: 'מכאן נכתבים הדף, ההצעה וכל פוסט.', qa: [['איך ידעת מה ההתנגדות?', 'הכרישים שאלו אותה על הבמה, ואתה ענית.'], ['מאיפה הטיוטה?', 'מהפיץ\' ומהתחום. היא טיוטה, אתה מאשר.']] },
  s5: { title: 'העסק במספרים', what: 'כאן בודקים אם המספרים מסתדרים.', see: 'המחירים והשעות כבר כאן. נשאר: היעד, איפה העסק עומד, והכסף.', why: 'מכאן יוצאת התוכנית העסקית.', qa: [['למה ההוצאות?', 'כי היעד הוא מה שנשאר, לא מה שנכנס.']] },
  plan: { title: 'התוכנית העסקית', what: 'כאן רואים כמה העסק יכול להכניס.', see: 'משמאל רק המוצר המרכזי, מימין הסל שבנית.', why: 'ניחוש הפך לתוכנית.', qa: [['למה המוצר המרכזי לא מספיק?', 'כי אחרי ההוצאות הקבועות נשאר פחות מהיעד.']] },
  month: { title: 'התוכנית לחודש', what: 'כאן נבנה החודש הקרוב.', see: 'מה שנשאר במסע, בשבועות, לפי השעות שלך. הסליידר מזיז את התאריך.', why: 'החודש ב-1 ₪ הוא בדיוק החודש הזה.', qa: [['איך מחושב?', 'הזמן של כל שלב ומשימה, לפי השעות שבחרת, ראשון עד חמישי.'], ['ואם לא אעמוד בזה?', 'כל יום ראשון מעדכנים את השבוע. התאריך הוא יעד, לא הבטחה.']] },
  bot: { title: 'הבוט לווצאפ', what: 'כאן רואים את הבוט שעונה במקומך.', see: 'אתה הלקוח. לשאול, והבוט עונה מהנתונים שלך.', why: 'זו הדמיה של שלב 13. הבוט האמיתי נבנה במסע.', qa: [['מאיפה הוא יודע?', 'מהפיץ\', מהסל, מהלקוח ומההצעה. כל מה שבנינו.'], ['במה הוא שונה ממך?', 'הוא עונה ללקוחות שלך. אני עונה לך.'], ['זה כבר עובד?', 'לא. מחברים אותו בשלב 13.']] },
  deal: { title: 'ההצעה', what: 'כאן אני נכנס איתך.', see: 'חודש ב-1 ₪, ומה קורה אחריו, עם תאריכים.', why: 'עסקה אחת שלך מכסה הרבה חודשים של מנוי.', qa: [['מתי מחייבים?', 'היום 1 ₪. תזכורת לפני, ואז 87 ₪ לחודש. ביטול בקליק.']] },
};

export function ExplainButton({ class: cls = '' }) {
  return html`<span class=${cx('group relative inline-flex shrink-0', cls)}>
    <button type="button" onClick=${(e) => (e.currentTarget.blur(), window.dispatchEvent(new CustomEvent('fb:explain')))} aria-label="הסבר מהכריש על המסך הזה" class="no-print grid h-10 w-10 place-items-center rounded-full bg-brand-50 font-display text-[22px] font-black leading-none text-brand-600 ring-[1.5px] ring-brand-300 transition hover:bg-brand-600 hover:text-white hover:ring-brand-600 focus-visible:bg-brand-600 focus-visible:text-white cursor-pointer">?</button>
    <span role="tooltip" class="pointer-events-none absolute end-0 top-[calc(100%+8px)] z-30 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[13px] font-bold text-white shadow-lg group-hover:block group-focus-within:block">הסבר מהכריש על המסך הזה</span>
  </span>`;
}

export function SharkTalk({ screen }) {
  const ex = EXPLAIN[screen] || EXPLAIN.pitch;
  const [chat, setChat] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef(null);
  useEffect(() => list.current?.scrollTo(0, 1e6), [msgs.length, busy]);
  const asked = new Set(msgs.filter((x) => x.me).map((x) => x.text));
  const send = async (q) => {
    q = q.trim();
    if (!q || busy) return;
    setText('');
    setMsgs((x) => [...x, { me: true, text: q }]);
    setBusy(true);
    const ready = ex.qa.find(([k]) => k === q);
    await new Promise((r) => setTimeout(r, 450));
    const reply = ready ? ready[1] : 'במוקאפ אני עונה על השאלות המוכנות. במערכת אפשר לשאול אותי כל דבר.';
    setMsgs((x) => [...x, { me: false, text: reply }]);
    setBusy(false);
  };

  if (!chat)
    return html`<div class="text-[15px] leading-relaxed">
      <p class="mb-2 font-display text-[17px] font-bold text-brand-900">${ex.title}</p>
      <p>${ex.what}</p>
      <p class="mt-1.5 text-muted">${ex.see}</p>
      <p class="mt-2 rounded-xl bg-brand-50 px-3 py-2 font-semibold text-brand-900">${ex.why}</p>
      ${ex.qa.length > 0 && html`<button type="button" onClick=${() => setChat(true)} class="mt-3 inline-flex items-center gap-1.5 text-[15px] font-bold text-brand-600 hover:underline cursor-pointer"><${Icon} name="message-circle" size=${16} />לשאול את הכריש</button>`}
    </div>`;

  return html`<div class="text-[15px]">
    <button type="button" onClick=${() => setChat(false)} class="mb-2 inline-flex items-center gap-1 text-[13px] font-bold text-muted hover:text-ink cursor-pointer"><${Icon} name="arrow-right" size=${14} />חזרה להסבר</button>
    <div ref=${list} class="thin-scroll flex max-h-[240px] flex-col gap-2 overflow-y-auto">
      ${msgs.length === 0 && html`<p class="text-muted">מה חשוב לך לדעת?</p>`}
      ${msgs.map((x, i) => html`<p key=${i} class=${cx('max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 leading-snug', x.me ? 'self-start rounded-ss-md bg-brand-600 text-white' : 'self-end rounded-se-md bg-canvas ring-1 ring-line')}>${x.text}</p>`)}
      ${busy && html`<p class="self-end rounded-2xl bg-canvas px-3 py-2 text-muted ring-1 ring-line">הכריש כותב...</p>`}
    </div>
    ${ex.qa.some(([q]) => !asked.has(q)) && html`<div class="mt-2.5 flex flex-wrap gap-1.5">${ex.qa.filter(([q]) => !asked.has(q)).map(([q]) => html`<button key=${q} type="button" onClick=${() => send(q)} class="rounded-full bg-white px-2.5 py-1 text-start text-[13px] font-semibold text-brand-600 ring-1 ring-brand-200 hover:bg-brand-50 cursor-pointer">${q}</button>`)}</div>`}
    <form class="mt-2.5 flex gap-1.5" onSubmit=${(e) => (e.preventDefault(), send(text))}>
      <input value=${text} onInput=${(e) => setText(e.target.value)} onKeyDown=${(e) => e.stopPropagation()} placeholder="לשאול..." aria-label="שאלה לכריש" class="h-10 min-w-0 flex-1 rounded-xl bg-white px-3 text-[15px] ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-brand-300" />
      <button type="submit" disabled=${!text.trim() || busy} aria-label="לשלוח" class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white disabled:opacity-40 cursor-pointer"><${Icon} name="send" size=${17} /></button>
    </form>
  </div>`;
}
