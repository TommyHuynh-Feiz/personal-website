// CH 67 background: a dark void with drifting fog, floating daggers and eyes that blink in the dark.
const DAGGER = `<svg width="0" height="0" style="position:absolute"><defs>
  <linearGradient id="blade" x1="0" x2="1"><stop offset="0" stop-color="#2a2526"/><stop offset=".5" stop-color="#6b6163"/><stop offset="1" stop-color="#1c1819"/></linearGradient>
  <symbol id="dagger" viewBox="0 0 20 80">
    <path d="M10 79 L6.4 31 L13.6 31 Z" fill="url(#blade)" stroke="#ff4a1c" stroke-opacity=".55" stroke-width=".7"/>
    <rect x="1.5" y="27.5" width="17" height="4" rx="1.2" fill="#3a1416" stroke="#ff4a1c" stroke-opacity=".5" stroke-width=".6"/>
    <rect x="8.4" y="11" width="3.2" height="16.5" fill="#1d1213"/>
    <circle cx="10" cy="7.5" r="3.6" fill="#7a0a10" stroke="#ff6a2a" stroke-opacity=".6" stroke-width=".6"/>
  </symbol></defs></svg>`;
const DAGGERS = [
  { x: 64, y: 22, s: 0.9, r: 168, t: 9, d: 0 },
  { x: 86, y: 58, s: 1.15, r: 196, t: 11, d: -4 },
  { x: 71, y: 78, s: 0.7, r: 150, t: 8, d: -2 },
];
const EYES = [
  { x: 74, y: 40, s: 1.1, t: 11, d: 0 },
  { x: 90, y: 28, s: 0.7, t: 13, d: -5 },
  { x: 60, y: 63, s: 0.85, t: 9, d: -3 },
  { x: 88, y: 80, s: 0.6, t: 15, d: -9 },
];
export const VOID =
  DAGGER +
  '<div class="void"><div class="fog f1"></div><div class="fog f2"></div>' +
  DAGGERS.map(
    (k) => `<svg class="dagger" style="left:${k.x}%;top:${k.y}%;--s:${k.s};--r:${k.r}deg;--t:${k.t}s;--d:${k.d}s"><use href="#dagger"/></svg>`
  ).join('') +
  EYES.map((e) => `<div class="eyes" style="left:${e.x}%;top:${e.y}%;--s:${e.s};--t:${e.t}s;--d:${e.d}s"><i></i><i></i></div>`).join('') +
  '</div><div class="void-shade"></div>';
