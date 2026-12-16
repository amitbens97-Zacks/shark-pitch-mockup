// Small stage sounds, made in code (no files). Quiet, always optional: one mute button, remembered.
let ctx = null;
const KEY = 'fb-pitch-sound';
let on = true;
try {
  on = localStorage.getItem(KEY) !== 'off';
} catch {}

export const soundOn = () => on;
export function setSound(v) {
  on = v;
  try {
    localStorage.setItem(KEY, v ? 'on' : 'off');
  } catch {}
}

function tone(f, at, len, { type = 'sine', vol = 0.06, to } = {}) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + len + 0.05);
}

const PLAY = {
  door: () => (tone(70, 0, 0.9, { type: 'triangle', vol: 0.12, to: 110 }), tone(220, 0.75, 0.5, { vol: 0.04 }), tone(330, 0.85, 0.6, { vol: 0.04 })),
  nod: () => tone(520, 0, 0.12, { vol: 0.035 }),
  ask: () => (tone(196, 0, 0.22, { type: 'triangle', vol: 0.07 }), tone(147, 0.2, 0.4, { type: 'triangle', vol: 0.07 })),
  down: () => tone(240, 0, 0.4, { type: 'triangle', vol: 0.06, to: 120 }),
  up: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.22, { vol: 0.05 })),
  time: () => [880, 1175].forEach((f, i) => tone(f, 0.35 + i * 0.09, 0.2, { vol: 0.04 })),
  tick: () => tone(1200, 0, 0.04, { type: 'square', vol: 0.012 }),
  drum: () => Array.from({ length: 14 }, (_, i) => tone(90 + (i % 2) * 8, i * 0.085, 0.09, { type: 'triangle', vol: 0.03 + i * 0.006 })),
  yes: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.45, { type: 'triangle', vol: 0.055 })),
};

export function play(name) {
  if (!on) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    PLAY[name]?.();
  } catch {}
}
