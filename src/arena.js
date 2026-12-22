// The studio and the sharks: our own characters, drawn in code. No names. Four sit at the table: three judge, and
// the fourth is the partner. He gets up, and his chair stays empty from then on.
// Light on purpose: no SVG filters; only transforms and opacity move. The room is in studio.js.
//   mood: listen | doubt | smile | wow | stern   talk: the mouth moves   look: where the eyes go (-1..1)
import { html, useState, useEffect, Icon, cx } from './lib.js';
import { PANEL } from './data.js';
import { Studio } from './studio.js';

const INK = '#1b2237';
const LOOK = {
  numbers: { skin: '#93aede', shade: '#7592c9', suit: '#24345c', suitHi: '#334878', shirt: '#fffefb', hair: '#70452b', trouser: '#1f2d50' },
  growth: { skin: '#a9c0ea', shade: '#89a5d8', suit: '#c3d0e8', suitHi: '#dfe8f7', shirt: '#14161c', hair: '#8c939f', trouser: '#2c3247' },
  partner: { skin: '#5b86dc', shade: '#2f5fc4', suit: '#0038b8', suitHi: '#2f5fc4', shirt: '#fffefb', hair: '#1b2237', trouser: '#2d3e66' },
  clients: { skin: '#b3c6ea', shade: '#94abd8', suit: '#fbf8f1', suitHi: '#ffffff', shirt: '#e9e3d6', hair: '#191b25', trouser: '#2c3247' },
};

// A sleeve or a leg: one thick line with an outline.
const Limb = ({ d, w = 26, c }) => html`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d=${d} stroke=${INK} stroke-width=${Number(w) + 6} /><path d=${d} stroke=${c} stroke-width=${w} /></g>`;

function Chair() {
  return html`<g stroke=${INK} stroke-width="3" stroke-linejoin="round">
    <path d="M40 120 C40 96 60 88 120 88 C180 88 200 96 200 120 L204 250 L36 250 Z" fill="#8a4f2b" />
    <path d="M52 124 C54 106 70 100 120 100 C170 100 186 106 188 124" fill="none" stroke="#a9683d" stroke-width="4" stroke-linecap="round" />
    <path d="M42 236 H198 V268 C198 276 192 280 184 280 H56 C48 280 42 276 42 268 Z" fill="#7a4324" />
    <path d="M62 280 l-4 12 M178 280 l4 12" stroke-width="6" stroke-linecap="round" />
  </g>`;
}
const Arm = ({ x }) => html`<g stroke=${INK} stroke-width="3"><rect x=${x} y="186" width="42" height="90" rx="19" fill="#96572f" /><ellipse cx=${x + 21} cy="202" rx="13" ry="11" fill="#a9683d" stroke="none" /></g>`;

function Mouth({ mood, talk, id }) {
  const lip = id === 'clients' ? '#c25a68' : INK;
  if (talk)
    return html`<g class="shark-talk"><path d="M88 128 C98 122 142 122 152 128 C150 148 138 156 120 156 C102 156 90 148 88 128 Z" fill="#7b2836" stroke=${lip} stroke-width="3" stroke-linejoin="round" /><path d="M91 129 l6 8 l7 -8 l7 8 l9 -9 l9 9 l7 -8 l7 8 l6 -8 C140 124 100 124 91 129 Z" fill="#fff" /><path d="M106 152 C112 146 128 146 134 152 C126 156 114 156 106 152 Z" fill="#d7707d" /></g>`;
  if (mood === 'smile')
    return html`<g><path d="M80 124 C100 133 140 133 160 124 C156 146 140 156 120 156 C100 156 84 146 80 124 Z" fill="#7b2836" stroke=${lip} stroke-width="3" stroke-linejoin="round" /><path d="M83 127 l8 9 l8 -7 l8 9 l13 -8 l13 8 l8 -9 l8 7 l8 -9 C140 134 100 134 83 127 Z" fill="#fff" stroke=${INK} stroke-width="1" /></g>`;
  if (mood === 'wow') return html`<ellipse cx="120" cy="138" rx="13" ry="15" fill="#7b2836" stroke=${lip} stroke-width="3" />`;
  if (mood === 'doubt') return html`<g fill="none" stroke=${lip} stroke-width="3.6" stroke-linecap="round"><path d="M92 142 C108 134 128 140 150 130" /><path d="M134 137 l3 7 l5 -9" fill="#fff" stroke-width="2" stroke-linejoin="round" /></g>`;
  if (mood === 'stern') return html`<g fill="none" stroke=${lip} stroke-width="3.8" stroke-linecap="round"><path d="M92 142 C106 136 134 136 148 142" /></g>`;
  return html`<g fill="none" stroke=${lip} stroke-width="3.6" stroke-linecap="round"><path d=${id === 'clients' ? 'M94 133 C108 144 132 144 146 133' : 'M90 134 C106 142 134 142 150 134'} />${id !== 'clients' && html`<path d="M100 139 l4 7 l5 -6 M131 140 l5 6 l4 -7" fill="#fff" stroke-width="2" stroke-linejoin="round" />`}</g>`;
}

const BROW = { listen: [0, 0, 0], doubt: [-9, 0, 10], smile: [-5, -5, 0], wow: [-10, -10, 0], stern: [5, 5, 16] }; // y left, y right, tilt

// His surfboard: the yellow pencil from the partner's icon, leaning on the chair.
const PencilBoard = () => html`<g transform="rotate(7 222 180)" stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M211 62 L222 34 L233 62 Z" fill="#f1d9b5" /><path d="M218 45 L222 34 L226 45 Z" fill=${INK} /><rect x="211" y="62" width="22" height="206" fill="#f4c542" /><path d="M218 64 V266 M226 64 V266" stroke="#d9a21f" stroke-width="2.4" /><rect x="211" y="262" width="22" height="13" fill="#c3cbdb" /><path d="M211 275 H233 V286 Q233 292 227 292 H217 Q211 292 211 286 Z" fill="#8fb3ef" /></g>`;

export const EmptyChair = () => html`<svg viewBox="0 0 240 306" class="block h-auto w-full overflow-visible" aria-hidden="true"><ellipse cx="120" cy="296" rx="96" ry="9" fill="#0a1024" opacity=".35" /><${Chair} /><${Arm} x=${16} /><${Arm} x=${182} /></svg>`;
// Only the head, for a quote beside it.
export const SharkHead = ({ id, mood, size = 72, talk }) => html`<span class="block shrink-0 overflow-hidden rounded-full bg-[#2d68cc] ring-2 ring-white" style=${{ width: `${size}px`, height: `${size}px` }}><${PanelShark} id=${id} mood=${mood} talk=${talk} box="38 -16 164 200" /></span>`;

export function PanelShark({ id, mood = 'listen', talk = false, look = [0, 0], delay = 0, box = '0 0 240 306' }) {
  const c = LOOK[id];
  const [by1, by2, tilt] = BROW[mood] || BROW.listen;
  const eye = (x, n) => html`<g class="shark-blink" style=${{ animationDelay: `${delay * 2}ms`, transformOrigin: `${x}px 92px` }}>
    <ellipse cx=${x} cy="92" rx="13" ry=${mood === 'wow' ? 15 : mood === 'stern' || (mood === 'doubt' && n) ? 9 : 13} fill="#fff" stroke=${INK} stroke-width="2.6" />
    <g class="shark-eye" style=${{ transform: `translate(${look[0] * 5}px, ${look[1] * 4}px)` }}><circle cx=${x} cy="93" r="6.2" fill=${INK} /><circle cx=${x + 2} cy="90.5" r="2" fill="#fff" /></g>
    ${id === 'clients' && html`<path d=${n ? 'M144 82 l8 -6 M148 88 l9 -3' : 'M96 82 l-8 -6 M92 88 l-9 -3'} stroke=${INK} stroke-width="2.6" stroke-linecap="round" />`}
  </g>`;
  const brow = (x, dy, t) => html`<path class="shark-brow" style=${{ transform: `translateY(${dy}px) rotate(${t}deg)`, transformOrigin: `${x}px 72px` }} d=${`M${x - 14} 73 Q${x} 64 ${x + 14} 73`} fill="none" stroke=${id === 'growth' ? '#3a3f4b' : id === 'clients' ? INK : c.hair} stroke-width=${id === 'clients' ? 4 : id === 'numbers' ? 7 : 6} stroke-linecap="round" />`;
  return html`<svg viewBox=${box} class="block h-auto w-full overflow-visible" data-shark=${id} aria-hidden="true">
    <ellipse cx="120" cy="296" rx="96" ry="9" fill="#0a1024" opacity=".35" />
    ${id === 'partner' && html`<${PencilBoard} />`}
    <${Chair} />
    <g class="shark-breathe" style=${{ animationDelay: `${delay}ms` }}>
      ${id === 'clients' && html`<path d="M120 22 C70 22 50 62 52 112 C54 160 44 184 50 214 C64 226 84 220 92 206 L148 206 C156 220 176 226 190 214 C196 184 186 160 188 112 C190 62 170 22 120 22 Z" fill=${c.hair} stroke=${INK} stroke-width="3" />`}
      <path d="M94 164 C70 168 54 180 50 206 L46 252 H194 L190 206 C186 180 170 168 146 164 Z" fill=${c.suit} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
      <path d="M96 163 L120 208 L144 163 Z" fill=${c.shirt} stroke=${INK} stroke-width="2.4" stroke-linejoin="round" />
      ${id === 'numbers' && html`<g><path d="M113 166 H127 L131 226 L120 238 L109 226 Z" fill="#d8503f" stroke=${INK} stroke-width="2" stroke-linejoin="round" /><path d="M112 184 l16 -8 M111 198 l19 -10 M110 212 l21 -10 M111 226 l20 -10" stroke="#f3b2a2" stroke-width="3" /><path d="M96 163 L88 184 L108 202 M144 163 L152 184 L132 202" fill="none" stroke=${c.suitHi} stroke-width="4" stroke-linecap="round" stroke-linejoin="round" /></g>`}
      ${id === 'clients' && html`<g><path d="M100 168 Q120 192 140 168" fill="none" stroke="#e8b44a" stroke-width="2.6" /><circle cx="120" cy="182" r="4.4" fill="#e8b44a" stroke=${INK} stroke-width="1.4" /></g>`}
      ${id === 'growth' && html`<g><path d="M107 161 L120 182 L133 161 Z" fill=${c.skin} /><path d="M98 160 L92 176 L112 190 L120 180 Z M142 160 L148 176 L128 190 L120 180 Z" fill="#23262f" stroke=${INK} stroke-width="2.2" stroke-linejoin="round" /><circle cx="120" cy="198" r="2.4" fill="#6b7282" /><path d="M92 166 L82 190 L112 226 M148 166 L158 190 L128 226" fill="none" stroke=${c.suitHi} stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /><path d="M152 212 h17 l-2 -7 l-5 3 l-4 -5 l-3 5 l-4 -2 Z" fill="#2d68cc" stroke=${INK} stroke-width="1.6" stroke-linejoin="round" /></g>`}
      ${id === 'partner' && html`<g fill="none" stroke-linecap="round"><path d="M96 164 C90 178 104 192 120 192 C136 192 150 178 144 164" fill=${c.suitHi} stroke=${INK} stroke-width="2.6" /><path d="M110 190 V214 M130 190 V210" stroke="#fffefb" stroke-width="4" /><path d="M82 232 H158" stroke=${c.suitHi} stroke-width="5" /></g>`}
      ${id !== 'numbers' && html`<${Limb} d="M92 250 L88 280" w="24" c=${c.trouser} />`}<${Limb} d="M148 250 L152 280" w="24" c=${c.trouser} />
      ${id === 'numbers'
        ? html`<g><path d="M139 276 h26 v12 h-26 Z" fill="#3fb3a2" stroke=${INK} stroke-width="3" /><path d="M140 281 h24" stroke="#f2c14e" stroke-width="4" /><path d="M136 296 C136 284 150 284 166 286 C178 288 180 294 178 299 H136 Z" fill="#4a2c1b" stroke=${INK} stroke-width="3" stroke-linejoin="round" /><${Limb} d="M150 248 L126 253" w="25" c=${c.trouser} /><g fill="none"><path d="M122 253.8 L86 261" stroke=${INK} stroke-width="28" />${['#f2c14e', '#e0567f', '#3fb3a2', '#f2c14e', '#e0567f', '#3fb3a2'].map((k, i) => html`<path key=${i} d=${`M${121 - i * 6} ${254 + i * 1.2} l-6 1.2`} stroke=${k} stroke-width="22" />`)}</g><path d="M86 249 C74 250 62 244 56 252 C52 264 66 274 88 273 Z" fill="#4a2c1b" stroke=${INK} stroke-width="3" stroke-linejoin="round" /></g>`
        : html`<g fill="#14161f" stroke=${INK} stroke-width="3"><path d="M74 296 C74 284 102 282 102 294 V298 H74 Z" /><path d="M138 294 C138 282 166 284 166 296 V298 H138 Z" /></g>`}
    </g>
    <${Arm} x=${16} /><${Arm} x=${182} />
    <g class="shark-breathe" style=${{ animationDelay: `${delay}ms` }}>
      <${Limb} d="M62 188 C46 196 40 204 40 214" w="25" c=${c.suit} />
      <path d="M28 212 C22 226 28 236 40 236 C54 236 58 224 52 212 Z" fill=${c.skin} stroke=${INK} stroke-width="3" />
      ${id === 'numbers'
        ? html`<g><g transform="rotate(-8 150 232)"><rect x="128" y="206" width="46" height="54" rx="4" fill="#fffefb" stroke=${INK} stroke-width="3" /><path d="M136 220 h30 M136 230 h24 M136 240 h28" stroke="#8fb3ef" stroke-width="3" stroke-linecap="round" /></g><${Limb} d="M178 188 C196 202 194 222 180 228" w="25" c=${c.suit} /><g class="shark-write"><path d="M168 224 C160 230 162 244 174 244 C186 244 190 232 184 224 Z" fill=${c.skin} stroke=${INK} stroke-width="3" /><path d="M164 244 L178 216" stroke="#e8b44a" stroke-width="5" stroke-linecap="round" /></g></g>`
        : id === 'clients'
          ? html`<g><${Limb} d="M178 190 C200 206 198 222 178 206 L164 182" w="23" c=${c.suit} /><path d="M152 178 C150 164 160 156 168 160 C178 164 178 178 170 186 Z" fill=${c.skin} stroke=${INK} stroke-width="3" /></g>`
          : html`<g><${Limb} d="M178 188 C194 196 200 204 200 214" w="25" c=${c.suit} /><path d="M188 212 C182 226 188 236 200 236 C214 236 218 224 212 212 Z" fill=${c.skin} stroke=${INK} stroke-width="3" /></g>`}
    </g>
    <g class=${cx('shark-head', talk && 'is-talking', mood === 'smile' && 'is-happy', mood === 'doubt' && 'is-doubt')}>
      <path transform=${id === 'numbers' ? 'translate(2 -20)' : undefined} d="M100 34 C104 10 124 -6 150 -10 C140 6 140 20 146 40 Z" fill=${c.shade} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
      <path d="M120 28 C80 28 60 58 60 98 C60 140 84 166 120 166 C156 166 180 140 180 98 C180 58 160 28 120 28 Z" fill=${c.skin} stroke=${INK} stroke-width="3.2" />
      <path d="M120 110 C92 110 72 120 68 134 C76 156 96 166 120 166 C144 166 164 156 172 134 C168 120 148 110 120 110 Z" fill="#fbfaf6" />
      <path d="M68 100 q6 8 3 18 M75 98 q5 7 3 14 M172 100 q-6 8 -3 18 M165 98 q-5 7 -3 14" fill="none" stroke=${c.shade} stroke-width="3" stroke-linecap="round" />
      ${id === 'numbers' && html`<path d="M78 140 C90 160 150 160 162 140 C156 158 140 166 120 166 C100 166 84 158 78 140 Z" fill=${c.hair} opacity=".45" />`}
      ${id === 'growth' && html`<g><path fill-rule="evenodd" d="M63 104 C60 138 74 172 98 180 C112 185 128 185 142 180 C166 172 180 138 177 104 C172 114 166 119 157 121 C146 115 134 115 120 118 C106 115 94 115 83 121 C74 119 68 114 63 104 Z M90 130 C104 125 136 125 150 130 C150 148 138 157 120 157 C102 157 90 148 90 130 Z" fill=${c.hair} stroke=${INK} stroke-width="3" stroke-linejoin="round" /><path d="M76 136 C80 152 88 164 99 170 M164 136 C160 152 152 164 141 170 M112 170 l2 8 M126 170 l-1 8 M96 120 l-6 5 M144 120 l6 5" fill="none" stroke="#eef1f6" stroke-width="2.8" stroke-linecap="round" opacity=".85" /></g>`}
      ${eye(102, 0)}${eye(138, 1)}
      <path d="M113 112 l-3 4 M127 112 l3 4" stroke=${INK} stroke-width="3" stroke-linecap="round" />
      <${Mouth} mood=${mood} talk=${talk} id=${id} />
      ${id === 'numbers' && html`<g stroke-linecap="round" stroke-linejoin="round"><path d="M65 102 C55 86 49 62 58 42 C63 28 74 18 86 16 C92 2 112 -8 130 -4 C142 -8 160 0 166 12 C182 18 192 38 189 56 C191 74 186 90 175 102 C171 92 171 80 167 69 C162 59 151 53 138 53 C126 55 112 51 100 47 C96 51 91 54 86 56 C77 63 73 76 72 88 C71 94 69 99 65 102 Z" fill=${c.hair} stroke=${INK} stroke-width="3" /><path d="M100 47 C92 38 88 28 89 18" fill="none" stroke="#4f301d" stroke-width="3.4" /><path d="M108 48 C102 30 112 12 132 6 M121 51 C117 34 128 18 149 14 M135 52 C134 38 146 27 167 28 M150 54 C154 44 166 40 181 46" fill="none" stroke="#a8754c" stroke-width="3.6" /><path d="M89 51 C76 48 66 56 61 70 M82 58 C72 62 66 74 64 88 M168 64 C176 66 181 72 183 80 M172 78 C176 81 178 86 177 92" fill="none" stroke="#a8754c" stroke-width="3" opacity=".8" /></g>`}
      ${id === 'clients' && html`<g fill=${c.hair} stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M124 24 C84 20 54 52 56 112 C58 136 54 152 58 168 C72 158 74 132 74 106 C88 92 108 70 124 24 Z" /><path d="M118 24 C158 18 186 52 184 112 C182 136 186 152 182 168 C168 158 166 132 166 106 C158 88 136 70 118 24 Z" /><path d="M136 34 C152 42 164 56 170 78" fill="none" stroke="#4b5068" stroke-width="3.4" stroke-linecap="round" /></g>`}
      ${id === 'growth' && html`<path d="M88 46 C98 38 112 36 122 38" fill="none" stroke="#e4edfb" stroke-width="6" stroke-linecap="round" opacity=".85" />`}
      ${brow(102, by1, tilt)}${brow(138, by2, -tilt)}
    </g>
  </svg>`;
}

// meters[i] 0-100, spot: only this shark is lit, lean: this shark moves in on you (a question),
// marks[i]: 'in' | 'wait' (the third one's condition) | 'no', doors: the entrance, time: {who, n, k} = this shark just added n seconds.
// seat = the partner's place (index 3, on the right): 'on' | 'up' (getting up) | 'empty' | null (three only).
export const PARTNER_SEAT = 3;
const MARK = { in: ['אני בפנים!', 'bg-gold text-[#111a35]'], wait: ['מחכה ללקוח', 'bg-white text-[#111a35]'], no: ['עוד לא', 'bg-white text-muted'] };
export function Arena({ moods = [], meters = null, speak = null, spot = null, marks = [], doors = false, gain = null, time = null, lean = null, seat = null, seatMood = 'listen', seatRef, class: cls = '' }) {
  const talking = speak?.who;
  // The mouth moves about as long as the line takes to say.
  const [mouth, setMouth] = useState(false);
  useEffect(() => {
    if (!speak) return setMouth(false);
    setMouth(true);
    const id = setTimeout(() => setMouth(false), Math.min(2600, 500 + speak.t.length * 45));
    return () => clearTimeout(id);
  }, [speak?.t]);
  // The room: warmer as they get interested; a big shark shoots past when an answer lands or one gets in.
  const ins = marks.filter((x) => x === 'in').length;
  const heat = marks.length ? ins * 40 : meters ? meters.reduce((s, x) => s + x, 0) / 3 - 20 : 0;
  const dash = ins ? `in${ins}` : gain && gain.n >= 14 ? gain.k : null;
  // Columns, right to left: the partner's chair, then the three. His empty chair is narrower.
  const small = seat === 'empty' ? 0.62 : 1;
  const total = 3 + (seat ? small : 0);
  const center = (w) => (100 * (w === PARTNER_SEAT ? small / 2 : (seat ? small : 0) + w + 0.5)) / total;
  const at = speak ? center(speak.who) : 0;
  const side = at < 49 ? 'start' : at > 51 ? 'end' : 'mid';
  return html`<div class=${cx('relative isolate w-full overflow-hidden rounded-[26px] bg-[#101b3d] ring-[3px] ring-ink', cls)}>
    <${Studio} heat=${Math.max(0, heat)} dash=${dash} />
    <div class=${cx('relative mx-auto flex flex-col justify-end px-2 pb-3.5 pt-[78px] md:px-5 md:pt-[70px]', seat ? 'max-w-[700px]' : 'max-w-[620px]')}>
      ${speak && html`<div class="absolute inset-x-2 top-2 z-10 h-[64px] md:inset-x-5 md:top-2.5 md:h-[58px]">
        <div key=${speak.t} class=${cx('pop-in flex h-full items-end', side === 'mid' ? 'justify-center' : side === 'end' && 'justify-end')} style=${side === 'start' ? { paddingInlineStart: `calc(${at}% - 38px)` } : side === 'end' ? { paddingInlineEnd: `calc(${100 - at}% - 38px)` } : {}}>
          <p role="status" class="min-w-[76px] rounded-2xl bg-white px-4 py-2 text-center font-display text-[15.5px] font-bold leading-snug text-ink shadow-lg md:text-[18px]">${speak.t}</p>
          <span class="absolute -bottom-1.5 h-4 w-4 rotate-45 bg-white" style=${{ insetInlineStart: `calc(${at}% - 8px)` }}></span>
        </div>
      </div>`}
      <div class="grid items-end gap-1 md:gap-3" style=${{ gridTemplateColumns: seat ? `${small}fr 1fr 1fr 1fr` : '1fr 1fr 1fr' }}>
        ${seat && html`<div ref=${seatRef} class=${cx('relative transition-opacity duration-500', seat === 'empty' && 'opacity-80', spot !== null && spot !== PARTNER_SEAT && 'opacity-60')}>
          ${seat === 'empty' ? html`<${EmptyChair} />` : html`<div class=${cx('transition-transform duration-500', seat === 'up' && '-translate-y-3 scale-[1.06]')} style=${{ transformOrigin: '50% 100%' }}><${PanelShark} id="partner" mood=${seat === 'up' ? 'smile' : seatMood} talk=${mouth && talking === PARTNER_SEAT} look=${talking != null && talking !== PARTNER_SEAT ? [-1, 0] : [0, 0.6]} delay=${300} /></div>`}
          ${meters && html`<span class="mt-2.5 block h-3"></span>`}
        </div>`}
        ${PANEL.map((p, i) => {
          const dim = spot !== null && spot !== i && !marks[i];
          const look = talking != null && talking !== i ? [talking === PARTNER_SEAT || talking < i ? 1 : -1, 0] : [0, 0.6];
          const m = meters?.[i];
          return html`<div key=${p.id} class=${cx('relative transition-[opacity,transform] duration-500', dim && 'opacity-35', spot === i ? 'scale-[1.06]' : lean === i ? 'z-[1] scale-[1.07]' : lean !== null && 'scale-[.97]')} style=${{ transformOrigin: '50% 100%' }}>
            ${marks[i] && html`<span class=${cx('shelf-pop absolute inset-x-0 top-[54%] z-10 mx-auto w-fit whitespace-nowrap rounded-xl px-2 py-1 font-display text-[13px] font-black ring-[3px] ring-[#111a35] md:px-3 md:text-[18px]', MARK[marks[i]][1])} style=${{ rotate: `${[-5, 2, 5][i]}deg` }}>${MARK[marks[i]][0]}</span>`}
            ${time && time.who === i && html`<span key=${`t${time.k}`} class="time-up absolute inset-x-0 top-[38%] z-10 mx-auto flex w-fit items-center gap-1 whitespace-nowrap rounded-full bg-gold px-2.5 py-1 font-display text-[14px] font-black text-[#111a35] ring-2 ring-[#111a35] md:text-[17px]"><${Icon} name="clock" size=${16} /><span dir="ltr">+${time.n}</span> שניות</span>`}
            <${PanelShark} id=${p.id} mood=${moods[i] || 'listen'} talk=${mouth && talking === i} look=${look} delay=${i * 700} />
            ${m != null && html`<span class="mx-auto mt-2.5 block h-3 w-[90%] max-w-[150px] overflow-hidden rounded-full bg-[#0a1230] ring-2 ring-white/60" role="meter" aria-valuenow=${m} aria-valuemin="0" aria-valuemax="100" aria-label=${`מד העניין של כריש ${i + 1} מתוך 3`}><span class="block h-full w-full rounded-full bg-gold transition-transform duration-700 ease-out" style=${{ transform: `scaleX(${m / 100})`, transformOrigin: 'right' }}></span></span>`}
          </div>`;
        })}
      </div>
    </div>
    ${doors && html`<div class="absolute inset-0 z-20" aria-hidden="true">
      <span class="door-r absolute inset-y-0 right-0 w-1/2 border-l-[3px] border-[#0a1230] bg-[#6b3f23]"><span class="absolute inset-4 rounded-xl border-[3px] border-[#84502f]"></span><span class="absolute left-4 top-1/2 h-12 w-2.5 -translate-y-1/2 rounded-full bg-gold"></span></span>
      <span class="door-l absolute inset-y-0 left-0 w-1/2 border-r-[3px] border-[#0a1230] bg-[#6b3f23]"><span class="absolute inset-4 rounded-xl border-[3px] border-[#84502f]"></span><span class="absolute right-4 top-1/2 h-12 w-2.5 -translate-y-1/2 rounded-full bg-gold"></span></span>
    </div>`}
  </div>`;
}

// The start screen: the four of them at the table, one line at a time. The fourth one only listens.
const TEASE = [
  { who: 1, t: 'דקה אחת. אני מקשיב.' },
  { who: 2, t: 'אני אגיד בדיוק מה הלקוח חשב.' },
  { who: 0, t: 'ובלי הנחות.' },
];
export function Teaser() {
  const [k, setK] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setK((x) => x + 1), 3400);
    return () => clearInterval(id);
  }, []);
  return html`<${Arena} speak=${TEASE[k % TEASE.length]} moods=${['stern', 'listen', 'doubt']} seat="on" />`;
}
