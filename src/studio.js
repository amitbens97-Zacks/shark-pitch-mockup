// The room behind the sharks: a wide aquarium window, light beams and a wooden floor.
// The fish are drawn with the NOSE TO THE RIGHT. Whoever swims left is mirrored (Amit 15.12: they swam
// backwards). Three depths: far and slow, middle, and one big shark close to the glass. The tail pushes,
// the body follows. The room reacts to the pitch: it warms up with the interest, and a big shark shoots
// past when an answer lands or a shark gets in (dash).
// Light on purpose: no filters; only transforms and opacity move.
import { html, cx } from './lib.js';

// One swimming shark, 0-210 wide, nose at the right end. tone = its place in the water.
const TONE = {
  far: { back: '#2a5cb8', belly: '#3f74cf', line: 'none', o: 0.7 },
  mid: { back: '#1c4391', belly: '#5f92de', line: '#12306f', o: 0.95 },
  near: { back: '#27406f', belly: '#b9d0f3', line: '#0e2250', o: 1 },
};
function Swimmer({ tone = 'mid', beat = 1.1 }) {
  const t = TONE[tone];
  const line = { stroke: t.line, 'stroke-width': 2.4, 'stroke-linejoin': 'round' };
  const detail = tone !== 'far';
  return html`<g opacity=${t.o}>
    <g class="fish-tail" style=${{ animationDuration: `${beat}s` }}>
      <path d="M40 45 C24 40 10 22 -10 2 C-10 24 -2 42 4 53 C-2 64 -4 76 -4 88 C10 78 24 66 40 59 Z" fill=${t.back} ...${line} />
    </g>
    <g class="fish-body" style=${{ animationDuration: `${beat}s` }}>
      <path d="M124 72 C112 88 98 100 80 108 C86 92 90 80 98 70 Z" fill=${t.back} ...${line} class="fish-fin" />
      <path d="M126 28 C118 12 106 0 90 -8 C94 8 92 20 86 32 Z" fill=${t.back} ...${line} />
      <path d="M58 40 L44 28 L47 44 Z M66 66 L52 80 L56 62 Z" fill=${t.back} ...${line} />
      <path d="M210 50 C194 34 158 24 118 25 C82 26 52 38 24 47 L24 58 C50 66 88 78 124 78 C164 78 194 68 210 50 Z" fill=${t.back} ...${line} />
      <path d="M206 53 C188 56 150 60 110 60 C76 60 50 58 26 56 C52 65 88 76 124 76 C162 76 190 67 206 53 Z" fill=${t.belly} />
      ${detail && html`<g fill="none" stroke=${t.line} stroke-linecap="round"><path d="M152 42 q-5 9 -1 19 M145 43 q-5 9 -1 18 M138 44 q-5 8 -1 17" stroke-width="2.2" /><path d="M203 57 C194 61 184 62 175 59" stroke-width="2.4" /></g>
        <circle cx="181" cy="45" r="4.4" fill="#0b1b46" /><circle cx="182.6" cy="43.6" r="1.5" fill="#fff" />
        <path d="M174 38 l12 2.6" stroke=${t.line} stroke-width="2.6" stroke-linecap="round" />`}
    </g>
  </g>`;
}

// to: 1 = swims right, -1 = swims left. The mirror sits inside, so the nose always leads.
function Lane({ to = 1, y, size, time, wait = 0, tone, beat, children }) {
  return html`<g class=${to > 0 ? 'lane-right' : 'lane-left'} style=${{ animationDuration: `${time}s`, animationDelay: `${-wait}s` }}>
    <g class="lane-bob" style=${{ animationDuration: `${4 + size * 2}s` }}>
      <g transform=${`translate(0 ${y}) scale(${size * to} ${size})`}>${children || html`<${Swimmer} tone=${tone} beat=${beat} />`}</g>
    </g>
  </g>`;
}

const SCHOOL = [[0, 0], [-20, 10], [-22, -10], [-42, 2], [-44, 18], [-46, -18], [-64, 10], [-66, -6], [-86, 2]];
const School = () => html`<g fill="#a9c8f8" opacity=".75">${SCHOOL.map(([x, y], i) => html`<g key=${i} transform=${`translate(${x} ${y})`}><g class="school-fish" style=${{ animationDelay: `${i * -130}ms` }}><path d="M0 0 C-4 -5 -11 -5 -15 -1 L-20 -5 L-19 0 L-20 5 L-15 1 C-11 5 -4 5 0 0 Z" /></g></g>`)}</g>`;

const Weed = ({ x, h, d = 0 }) => html`<g class="weed" style=${{ transformOrigin: `${x}px 226px`, animationDelay: `${d}s` }} fill="none" stroke="#1f6f8f" stroke-width="7" stroke-linecap="round" opacity=".75"><path d=${`M${x} 228 q-11 -${h / 3} 0 -${h / 2} q10 -${h / 4} 0 -${h / 2}`} /><path d=${`M${x + 14} 228 q10 -${h / 4} 0 -${h / 2.6} q-8 -${h / 5} 1 -${h / 3}`} stroke="#2c8aa6" stroke-width="5" /></g>`;

// heat 0-100 = how interested they are. dash = a new value sends the big shark past the glass once.
export function Studio({ heat = 0, dash = null }) {
  return html`<svg viewBox="0 0 900 400" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="st-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a9bf2" /><stop offset=".45" stop-color="#2d68cc" /><stop offset="1" stop-color="#123482" /></linearGradient>
      <linearGradient id="st-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
      <linearGradient id="st-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f2ff" stop-opacity=".55" /><stop offset="1" stop-color="#e6f2ff" stop-opacity="0" /></linearGradient>
      <radialGradient id="st-heat"><stop offset="0" stop-color="#f7c85a" stop-opacity=".8" /><stop offset="1" stop-color="#f7c85a" stop-opacity="0" /></radialGradient>
    </defs>
    <rect width="900" height="400" fill="#101b3d" />
    <svg x="70" y="20" width="760" height="232" viewBox="0 0 760 232">
      <rect width="760" height="232" rx="22" fill="url(#st-water)" />
      <ellipse cx="380" cy="190" rx="430" ry="170" fill="url(#st-heat)" style=${{ opacity: heat / 160, transition: 'opacity 1.2s ease' }} />
      <g>${[[60, 60, 0], [190, 90, -3], [350, 70, -6], [500, 110, -2], [660, 70, -5]].map(([x, w, d]) => html`<path key=${x} class="sun-ray" style=${{ animationDelay: `${d}s`, transformOrigin: `${x}px 0px` }} d=${`M${x} -6 L${x + w * 0.5} -6 L${x + w * 0.2} 236 L${x - w} 236 Z`} fill="url(#st-ray)" />`)}</g>
      <${Lane} to=${1} y=${46} size=${0.34} time=${46} wait=${12} tone="far" beat=${1.6} />
      <${Lane} to=${-1} y=${112} size=${0.28} time=${54} wait=${30} tone="far" beat=${1.8} />
      <${Lane} to=${-1} y=${150} size=${1} time=${27} wait=${7}><${School} /><//>
      <path d="M0 232 C60 206 120 214 190 224 C280 206 360 222 450 218 C560 210 640 222 760 204 V232 Z" fill="#0f2c6b" opacity=".75" />
      <${Weed} x=${36} h=${92} /><${Weed} x=${250} h=${58} d=${-1.6} /><${Weed} x=${520} h=${64} d=${-0.8} /><${Weed} x=${716} h=${104} d=${-2.4} />
      <${Lane} to=${-1} y=${26} size=${0.66} time=${25} wait=${9} tone="mid" beat=${1.15} />
      <${Lane} to=${1} y=${96} size=${0.8} time=${22} wait=${2} tone="mid" beat=${1.05} />
      ${[40, 168, 300, 432, 560, 700].map((x, i) => html`<g key=${x} class="bubble-up" style=${{ animationDelay: `${i * -1.4}s`, animationDuration: `${6.4 + (i % 3)}s` }} fill="none" stroke="#e6f2ff" stroke-width="1.6"><circle cx=${x} cy="236" r=${3 + (i % 3) * 1.6} /><circle cx=${x + 9} cy="248" r="2.2" /><circle cx=${x - 6} cy="262" r="3" /></g>`)}
      <${Lane} to=${-1} y=${30} size=${1.3} time=${31} wait=${21} tone="near" beat=${1.5} />
      ${dash != null && html`<g key=${dash} class="lane-dash"><g transform="translate(0 18) scale(1.6)"><${Swimmer} tone="near" beat=${0.36} /></g></g>`}
      <path class="surface" d="M-60 0 H820 V10 C760 20 700 6 640 12 S520 22 460 12 S340 4 280 13 S160 22 100 12 S0 6 -60 14 Z" fill="#cfe3ff" opacity=".7" />
      <path d="M110 0 L40 232 H84 L154 0 Z M176 0 L106 232 H118 L188 0 Z M640 0 L570 232 H630 L700 0 Z" fill="#fff" opacity=".07" />
    </svg>
    <g fill="none" stroke="#0a1230" stroke-width="11"><rect x="70" y="20" width="760" height="232" rx="22" /><path d="M323 20 V252 M577 20 V252" stroke-width="8" /></g>
    <path d="M78 246 H822" stroke="#2a3c74" stroke-width="3" stroke-linecap="round" />
    <rect y="262" width="900" height="138" fill="#5a3721" /><path d="M0 262 H900 M0 296 H900 M0 338 H900" stroke="#472a18" stroke-width="3" />
    <ellipse class="floor-glow" cx="450" cy="284" rx="390" ry="24" fill="#5a9bf2" />
    <ellipse cx="450" cy="338" rx="410" ry="54" fill="#22407f" /><ellipse cx="450" cy="338" rx="384" ry="45" fill="none" stroke="#e8b44a" stroke-width="3" opacity=".7" />
    <g class="studio-beams"><path d="M140 0 L60 330 H270 Z M450 0 L345 330 H555 Z M760 0 L630 330 H840 Z" fill="url(#st-beam)" /></g>
  </svg>`;
}
