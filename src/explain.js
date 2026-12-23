// "הסבר מהכריש": the round "?" in the top bar, on every screen. It opens the shark's note:
// what we do here, what you see, why it matters, then "לשאול את הכריש" with ready questions.
// Free questions go to the same partner as everywhere (brain.js).
import { html, useState, useRef, useEffect, Icon, cx } from './lib.js';
import { PRICE, REMINDER, FIRST_CHARGE } from './data.js';
import { ask } from './brain.js';

export const EXPLAIN = {
  pitch: {
    title: 'ההרשמה',
    what: 'כאן נרשמים, ונכנסים להציג את העסק לכרישים.',
    see: 'כניסה עם Google או אימייל, השם שלך ואיך לפנות אליך.',
    why: 'לקוח שלא קנה לא מסביר למה. הכרישים כן.',
    qa: [['זה עולה כסף?', 'ההרשמה והפיץ\' בחינם.'], ['מי הכרישים?', 'דמויות של FlowBiz, לא משקיעים אמיתיים. הם כאן כדי לתרגל.'], ['אין לי עסק עדיין', 'אפשר להירשם. בשאלה הראשונה יש "עוד אין לי עסק", ומתחילים מהרעיון.']],
  },
  q: {
    title: 'השאלות',
    what: 'כאן מספרים על העסק, ב-5 שאלות.',
    see: 'שאלה אחת במסך. עונים במילים שלך.',
    why: 'הכרישים מגיבים למה שאמרת באמת, ולכן אני לא עוזר בשלב הזה.',
    qa: [['ואם התשובה לא מדויקת?', 'מצוין. בדיוק בשביל זה נכנסים. אחר כך מתקנים.'], ['אפשר לחזור לשאלה?', 'כן. "חזרה" למעלה מחזיר שאלה אחת אחורה.']],
  },
  alone: {
    title: 'מול הכרישים, לבד',
    what: 'כאן מציגים את העסק, ועונים על השאלות שלהם.',
    see: '4 משפטים שלך, מול השעון. אחרי כל משפט הם מגיבים למה שאמרת. ואז הם שואלים. לכל שאלה יש שני ניסיונות.',
    why: 'אלה השאלות שלקוחות חושבים, ולא אומרים בקול.',
    qa: [['מקליטים אותי?', 'לא. אומרים בקול, או רק קוראים.'], ['ואם אין לי תשובה?', 'זה בסדר. אחרי שני ניסיונות אני קם מהשולחן שלהם, ועובר לצד שלך.'], ['מה קורה כשהזמן נגמר?', 'באמצע משפט הם מוסיפים זמן. בשאלה זה נחשב ניסיון.']],
  },
  prep: {
    title: 'מתכוננים ביחד',
    what: 'כאן אנחנו לבד, בלי הכרישים, ומתקנים את מה שלא עבד.',
    see: 'קודם למי זה, אחר כך ההצעה, ובסוף הפיץ\' החדש. שאלה אחת בכל פעם.',
    why: 'אני מסביר ומביא רעיונות. אתה בוחר, כי רק אתה מכיר את הלקוחות שלך.',
    qa: [['לדייק למי זה, זה לא לוותר על לקוחות?', 'לא. גם אחרים יכולים לקנות. פשוט יש מישהו אחד שמזהה את עצמו.'], ['אפשר לכתוב תשובה משלי?', 'כן, תמיד. הרעיונות שלי הם רק התחלה.'], ['אפשר לשאול אותך משהו?', 'כן, כל דבר. לוחצים על "להתייעץ איתי" וכותבים.'], ['אפשר לשנות אחר כך?', 'כן. גם כאן, וגם בשלבים 2, 4 ו-8.']],
  },
  together: {
    title: 'מול הכרישים, ביחד',
    what: 'כאן מציגים שוב, ואני לידך.',
    see: 'הפיץ\' החדש, שאלה אחת, ואז הם מחליטים. תשובה שלא עוברת? אני נכנס ועוזר.',
    why: 'אותו עסק, מסר אחר.',
    qa: [['איך משכנעים שניים?', 'צריך גם לקוח מדויק, וגם הצעה עם מחיר ומה קורה אם זה לא עובד.'], ['למה השלישי לא נכנס?', 'כי הוא מחכה לדבר אחד אמיתי: לקוח.'], ['מה קורה כשהזמן נגמר?', 'לא עוצרים באמצע. הם מוסיפים זמן, ואחר כך השעון מחכה.']],
  },
  result: {
    title: 'התנאים שלהם',
    what: 'כאן רואים מה כל כריש צריך כדי להיכנס.',
    see: 'התנאי של מי שעוד לא בפנים, ומתחתיו 4 הדברים שנבנה ביחד כדי לעמוד בו.',
    why: 'מה שחסר להם, חסר גם ללקוחות שלך.',
    qa: [['צריך לעשות הכול?', 'לא בבת אחת. הולכים לפי הסדר, שלב אחרי שלב.'], ['למה מתחילים מלקוח אחד?', 'כי בשביל זה לא צריך לוגו או דף. מספיקה הודעה אחת.']],
  },
  today: {
    title: 'ההודעה הראשונה',
    what: 'כאן שולחים הודעה אחת, כדי להביא לקוח אחד.',
    see: 'בוחרים למי, וההודעה מוכנה, עם הקהל והבעיה שבחרת בהכנה. אפשר לשנות כל מילה, או להתייעץ איתי.',
    why: 'זה התנאי של הכריש השלישי, והדרך הקצרה ללקוח היא מי שכבר מכיר אותך.',
    qa: [['מי שולח?', 'ההודעה יוצאת מהווצאפ שלך. אני לא שולח שום דבר במקומך.'], ['למה לא כתוב בה מחיר?', 'כי היא רק פותחת שיחה. מחיר אומרים כשכבר יש עניין.'], ['ואם לא יענו?', 'שולחים לעוד אחד. כמה הודעות אישיות עדיפות על הודעה אחת לכולם.']],
  },
  offer: {
    title: 'ההצעה שלי',
    what: 'כאן רואים את כל מה שנבנה ביחד, ב-1 ₪.',
    see: '12 הדמיות מהעסק שלך, אחת אחרי השנייה. בסוף כולן על מסך אחד, לפי התנאים של הכרישים, עם המחיר והתאריכים.',
    why: 'כל תנאי של כריש מקבל כאן תשובה.',
    qa: [['זה כבר מוכן?', 'לא. אלה הדמיות, וגם השם והלוגו הם רק הצעה ראשונה. את האמיתיים בונים ביחד, בשלבים.'], ['מתי מחייבים?', `היום 1 ₪. תזכורת ב-${REMINDER}, ומ-${FIRST_CHARGE} ${PRICE.month} ₪ לחודש. ביטול בקליק.`], ['יש תוספות בתשלום?', `כן, רק למי שרוצה. למשל חיבור הבוט לווצאפ של הלקוחות, ${PRICE.bot} ₪ לחודש. בלי תוספות המחיר לא משתנה.`], ['ואם לא עכשיו?', 'שני הפרקים הראשונים נשארים פתוחים בחינם, וההצעה מחכה בדף הבית.']],
  },
  welcome: { title: 'מתחילים', what: 'כאן מתחיל החודש שלך.', see: 'שנינו ביחד, והכפתור לשלב הבא.', why: 'הפיץ\' כבר מילא חלק מהשלבים הראשונים.', qa: [] },
  nobiz: {
    title: 'עוד אין עסק',
    what: 'כאן מתחילים בלי עסק.',
    see: 'קודם מוצאים רעיון בשלב 1, ואז כותבים את הפיץ\'.',
    why: 'מהרגע שיש רעיון, הכול אותו דבר.',
    qa: [['כמה זמן זה לוקח?', 'בערך 10 דקות.']],
  },
  home: {
    title: 'הבסיס של העסק',
    what: 'כאן רואים מה נשאר לסגור.',
    see: 'בכל שלב כתוב מה כבר בפנים מהפיץ\', ומה נשאר. כשמסיימים אני מסמן סעיף בפתק.',
    why: 'בסוף יש לך תוכנית עסקית.',
    qa: [['כמה זמן זה?', 'בערך 25 דקות, כי הפיץ\' כבר מילא חלק.'], ['ומה עם שלב 1?', 'הוא סגור. הרעיון כבר אצלך.']],
  },
  s2: { title: 'אני והעסק', what: 'כאן מאשרים את מה שכתבנו בפיץ\'.', see: 'התשובות שלך, ושתי שאלות שחסרות.', why: 'כל שלב אחר נשען על זה.', qa: [['אפשר לתקן?', 'כן. נגיעה על שורה, ומתקנים במקום.']] },
  s3: { title: 'סל מוצרים', what: 'כאן קובעים מחיר ובונים סל.', see: 'המוצר המרכזי כבר כאן. נשאר המחיר, והצעות שלי סביבם.', why: 'סל עם כניסה, מתמשך וביניים מביא יותר כסף מאותם לקוחות.', qa: [['איך לבחור מחיר?', 'לפי הטווח בשוק. בשלב 5 נראה אם הוא מסתדר.']] },
  s4: { title: 'צייד הלקוחות', what: 'כאן מאשרים מי הלקוח ומה כואב לו.', see: 'הלקוח והכאב מהפיץ\', ומה שתיקנו ביחד. מה שחסר כתבתי כטיוטה.', why: 'מכאן נכתבים הדף, ההצעה וכל פוסט.', qa: [['איך ידעת מה ההתנגדות?', 'מהתחום ומהפיץ\' שלך. אפשר לתקן אותה במקום.'], ['מאיפה הטיוטה?', 'מהפיץ\' ומהתחום. היא טיוטה, אתה מאשר.']] },
  s5: { title: 'העסק במספרים', what: 'כאן בודקים אם המספרים מסתדרים.', see: 'המחירים והשעות כבר כאן. נשאר: היעד, איפה העסק עומד, והכסף.', why: 'מכאן יוצאת התוכנית העסקית.', qa: [['למה ההוצאות?', 'כי היעד הוא מה שנשאר, לא מה שנכנס.']] },
  plan: { title: 'התוכנית העסקית', what: 'כאן רואים כמה העסק יכול להכניס.', see: 'משמאל רק המוצר המרכזי, מימין הסל שבנית.', why: 'ניחוש הפך לתוכנית.', qa: [['למה המוצר המרכזי לא מספיק?', 'כי אחרי ההוצאות הקבועות נשאר פחות מהיעד.']] },
  month: { title: 'התוכנית לחודש', what: 'כאן נבנה החודש הקרוב.', see: 'מה שנשאר במסע, בשבועות, לפי השעות שלך. הסליידר מזיז את התאריך.', why: 'ככה יודעים מה עושים בכל שבוע.', qa: [['איך מחושב?', 'הזמן של כל שלב ומשימה, לפי השעות שבחרת, ראשון עד חמישי.'], ['ואם לא אעמוד בזה?', 'כל יום ראשון מעדכנים את השבוע. התאריך הוא יעד, לא הבטחה.']] },
  bot: { title: 'הבוט לווצאפ', what: 'כאן רואים את הבוט שעונה במקומך.', see: 'אתה הלקוח. לשאול, והבוט עונה מהנתונים שלך.', why: 'זו הדמיה של שלב 13. הבוט האמיתי נבנה במסע.', qa: [['מאיפה הוא יודע?', 'מהפיץ\', מהסל, מהלקוח ומההצעה. כל מה שבנינו.'], ['במה הוא שונה ממך?', 'הוא עונה ללקוחות שלך. אני עונה לך.'], ['זה כבר עובד?', 'לא. מחברים אותו בשלב 13.']] },
  deal: { title: 'ההצעה', what: 'כאן אני נכנס איתך.', see: 'חודש ב-1 ₪, ומה קורה אחריו, עם תאריכים.', why: 'עסקה אחת שלך מכסה הרבה חודשים של מנוי.', qa: [['מתי מחייבים?', 'היום 1 ₪. תזכורת לפני, ואז 87 ₪ לחודש. ביטול בקליק.']] },
};

export function ExplainButton({ class: cls = '' }) {
  return html`<span class=${cx('group relative inline-flex shrink-0', cls)}>
    <button type="button" onClick=${(e) => (e.currentTarget.blur(), window.dispatchEvent(new CustomEvent('fb:explain')))} aria-label="הסבר מהכריש על המסך הזה" class="no-print grid h-10 w-10 place-items-center rounded-full bg-brand-50 font-display text-[22px] font-black leading-none text-brand-600 ring-[1.5px] ring-brand-300 transition hover:bg-brand-600 hover:text-white hover:ring-brand-600 focus-visible:bg-brand-600 focus-visible:text-white cursor-pointer">?</button>
    <span role="tooltip" class="pointer-events-none absolute end-0 top-[calc(100%+8px)] z-30 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[13px] font-bold text-white shadow-lg group-hover:block group-focus-within:block">הסבר מהכריש על המסך הזה</span>
  </span>`;
}

export function SharkTalk({ screen, s = {} }) {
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
    const ctx = { at: 'help', a: s.a || {}, said: s.said || {}, lines: s.lines, screen: `${ex.title}. ${ex.what} ${ex.see}` };
    const [r] = await Promise.all([ask(q, ctx, msgs.map((m) => (m.me ? { me: m.text } : { bot: m.text })), ex.qa.map(([k, v]) => ({ q: k, bot: v }))), new Promise((ok) => setTimeout(ok, 450))]);
    const reply = r.bot;
    setMsgs((x) => [...x, { me: false, text: reply }]);
    setBusy(false);
  };

  if (!chat)
    return html`<div class="text-[15px] leading-relaxed">
      <p class="mb-2 font-display text-[17px] font-bold text-brand-900">${ex.title}</p>
      <p>${ex.what}</p>
      <p class="mt-1.5 text-muted">${ex.see}</p>
      <p class="mt-2 rounded-xl bg-brand-50 px-3 py-2 font-semibold text-brand-900">${ex.why}</p>
      <button type="button" onClick=${() => setChat(true)} class="mt-3 inline-flex items-center gap-1.5 text-[15px] font-bold text-brand-600 hover:underline cursor-pointer"><${Icon} name="message-circle" size=${16} />לשאול את הכריש</button>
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
