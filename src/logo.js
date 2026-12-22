// The logo drafts of the simulations (sims.js): one drawn mark for each field, in the colors of its kit (kits.js).
// In the system step 6 really makes the logo. c = [dark, accent, third].
import { html } from './lib.js';

const leaf = (r, f) => html`<ellipse cx="50" cy="29" rx="13" ry="22" fill=${f} transform=${`rotate(${r} 50 50)`} />`;
const MARKS = {
  football: ([a, b, d]) => html`<circle cx="50" cy="58" r="30" fill="#fff" stroke=${a} stroke-width="6" /><path d="M50 44 L63 53 L58 68 L42 68 L37 53 Z" fill=${a} /><path d="M50 44 V30 M63 53 L78 48 M58 68 L67 81 M42 68 L33 81 M37 53 L22 48" stroke=${a} stroke-width="5" /><path d="M14 30 C34 8 62 6 82 18" fill="none" stroke=${b} stroke-width="8" stroke-linecap="round" /><path d="M72 6 L90 22 L68 28 Z" fill=${b} />`,
  couples: ([a, b]) => html`<circle cx="36" cy="50" r="27" fill=${a} /><circle cx="64" cy="50" r="27" fill=${b} /><path d="M50 27 A27 27 0 0 1 50 73 A27 27 0 0 1 50 27 Z" fill="#fff" /><path d="M50 60 C41 53 43 45 50 49 C57 45 59 53 50 60 Z" fill=${b} />`,
  parents: ([a, b, d]) => html`<path d="M12 50 L50 16 L88 50 L80 50 L80 86 L20 86 L20 50 Z" fill=${a} stroke=${a} stroke-width="5" stroke-linejoin="round" /><path d="M62 72 A19 19 0 1 1 56 42 A15 15 0 1 0 62 72 Z" fill=${d} /><circle cx="66" cy="50" r="4" fill=${b} />`,
  food: ([a, b, d]) => html`<path d="M50 88 C10 72 14 24 50 12 Z" fill=${a} /><path d="M50 88 C90 72 86 24 50 12 Z" fill=${d} /><path d="M50 90 V34 M50 62 L34 48 M50 56 L66 43" stroke="#fff" stroke-width="5" stroke-linecap="round" />`,
  money: ([a, b, d]) => html`<rect x="14" y="58" width="18" height="28" rx="5" fill=${d} /><rect x="41" y="42" width="18" height="44" rx="5" fill=${a} opacity=".8" /><rect x="68" y="26" width="18" height="60" rx="5" fill=${a} /><circle cx="30" cy="28" r="16" fill=${b} /><path d="M30 20 V36 M22 28 H38" stroke="#fff" stroke-width="5" stroke-linecap="round" />`,
  career: ([a, b, d]) => html`<path d="M12 86 V68 H34 V50 H56 V32 H88 V86 Z" fill=${a} stroke=${a} stroke-width="4" stroke-linejoin="round" /><circle cx="70" cy="16" r="11" fill=${b} /><path d="M24 58 L46 38" stroke=${d} stroke-width="7" stroke-linecap="round" />`,
  fitness: ([a, b, d]) => html`<circle cx="62" cy="20" r="12" fill=${b} /><path d="M20 40 C40 32 52 40 56 54 C60 68 74 70 86 62" fill="none" stroke=${a} stroke-width="12" stroke-linecap="round" /><path d="M56 54 C48 70 36 80 18 84" fill="none" stroke=${d} stroke-width="12" stroke-linecap="round" />`,
  therapy: ([a, b, d]) => html`<path d="M22 52 A28 28 0 0 1 78 52 Z" fill=${b} /><path d="M10 62 C24 52 36 72 50 62 C64 52 76 72 90 62" fill="none" stroke=${a} stroke-width="8" stroke-linecap="round" /><path d="M20 80 C32 70 40 88 52 80 C64 72 70 88 80 80" fill="none" stroke=${d} stroke-width="8" stroke-linecap="round" />`,
  business: ([a, b, d]) => html`<path d="M8 84 L38 34 L56 62 L66 48 L92 84 Z" fill=${a} stroke=${a} stroke-width="4" stroke-linejoin="round" /><path d="M38 34 L49 51 L41 56 L34 50 L27 53 Z" fill=${d} /><path d="M38 34 V10" stroke=${a} stroke-width="5" stroke-linecap="round" /><path d="M39 9 L62 17 L39 25 Z" fill=${b} />`,
  beauty: ([a, b, d]) => html`${[0, 72, 144, 216, 288].map((r, i) => leaf(r, i % 2 ? d : a))}<circle cx="50" cy="50" r="11" fill=${b} />`,
  photo: ([a, b, d]) => html`<circle cx="50" cy="50" r="40" fill=${a} />${[0, 60, 120, 180, 240, 300].map((r, i) => html`<path d="M50 50 L50 14 A36 36 0 0 1 81 32 Z" fill=${i % 2 ? d : b} transform=${`rotate(${r} 50 50)`} />`)}<circle cx="50" cy="50" r="13" fill="#fff" />`,
  bake: ([a, b, d]) => html`<path d="M24 54 L32 88 H68 L76 54 Z" fill=${a} /><path d="M36 58 L40 86 M50 58 V86 M64 58 L60 86" stroke="#fff" stroke-width="3" opacity=".6" /><path d="M16 54 C12 40 26 36 30 36 C32 20 68 20 70 36 C76 36 88 42 84 54 Z" fill=${d} /><circle cx="50" cy="17" r="9" fill=${b} />`,
  craft: ([a, b, d]) => html`<path d="M36 14 H64 C62 26 58 28 62 36 C80 48 78 78 62 88 H38 C22 78 20 48 38 36 C42 28 38 26 36 14 Z" fill=${a} /><path d="M25 56 C38 50 62 62 75 54 M27 68 C40 62 60 74 73 66" fill="none" stroke=${b} stroke-width="6" stroke-linecap="round" /><rect x="33" y="10" width="34" height="8" rx="4" fill=${d} />`,
  music: ([a, b, d]) => html`<path d="M36 74 V22 L80 12 V64" fill="none" stroke=${a} stroke-width="9" stroke-linejoin="round" /><path d="M36 36 L80 26" stroke=${a} stroke-width="8" /><ellipse cx="26" cy="75" rx="15" ry="12" fill=${b} /><ellipse cx="70" cy="66" rx="15" ry="12" fill=${d} />`,
  teach: ([a, b, d]) => html`<path d="M50 42 C38 32 22 32 10 36 V82 C22 78 38 78 50 88 Z" fill=${a} /><path d="M50 42 C62 32 78 32 90 36 V82 C78 78 62 78 50 88 Z" fill=${d} /><path d="M50 6 L54.500 17 L66 18 L57 25 L60 36 L50 30 L40 36 L43 25 L34 18 L45.500 17 Z" fill=${b} />`,
  design: ([a, b, d]) => html`<rect x="12" y="36" width="50" height="50" rx="8" fill=${a} /><circle cx="64" cy="38" r="25" fill=${b} opacity=".92" /><path d="M62 88 L90 88 L76 62 Z" fill=${d} />`,
  dogs: ([a, b, d]) => html`<path d="M50 48 C66 48 78 66 74 78 C70 90 58 82 50 82 C42 82 30 90 26 78 C22 66 34 48 50 48 Z" fill=${a} /><ellipse cx="20" cy="46" rx="9" ry="12" fill=${b} /><ellipse cx="38" cy="26" rx="10" ry="14" fill=${a} /><ellipse cx="62" cy="26" rx="10" ry="14" fill=${b} /><ellipse cx="80" cy="46" rx="9" ry="12" fill=${a} />`,
  general: ([a, b, d], letter) => html`<rect x="10" y="10" width="80" height="80" rx="24" fill=${a} /><circle cx="78" cy="22" r="13" fill=${b} stroke="#fff" stroke-width="4" /><text x="48" y="70" text-anchor="middle" font-family="Rubik, sans-serif" font-weight="900" font-size="54" fill="#fff">${letter}</text>`,
};
export const Mark = ({ id, c, letter = 'ש', src, alt = '', class: cls = '', x, y, width, height }) =>
  src
    ? x !== undefined
      ? html`<image href=${src} x=${x} y=${y} width=${width} height=${height} />`
      : html`<img src=${src} alt=${alt} class=${cls} />`
    : html`<svg viewBox="0 0 100 100" class=${cls} x=${x} y=${y} width=${width} height=${height} role=${alt ? 'img' : undefined} aria-label=${alt || undefined} aria-hidden=${alt ? undefined : 'true'}>${(MARKS[id] || MARKS.general)(c, letter)}</svg>`;
