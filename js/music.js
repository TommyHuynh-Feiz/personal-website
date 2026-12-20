// Background music for the TV.
// The main channels and the Dark Hour each have their own playlist (`music` in content.js).
// Music is off until the visitor presses play (the ♪ button or the player). The site remembers that choice.
import { music as playlists } from './content.js';
import { playSpotify } from './spotify.js';

const ON_KEY = 'tv-music-on'; // set when the visitor turns music on
const VOLUME = 0.09; // overall loudness, 0 to 1

let ctx = null;
let master = null;
let analyser = null;
let noise = null;
let enabled = localStorage.getItem(ON_KEY) === '1';
let area = 'main';
const index = { main: 0, darkHour: 0 };
let current = null; // the track playing now
const listeners = new Set();

const list = () => playlists[area] || [];
const trackNow = () => current?.track ?? list()[index[area] % Math.max(1, list().length)];

export function getState() {
  return {
    enabled,
    playing: Boolean(current) && !current.paused?.(),
    track: trackNow(),
    position: current ? current.position() : 0,
    duration: current ? current.duration() : 0,
  };
}

function emit() {
  const s = getState();
  listeners.forEach((fn) => fn(s));
}

function subscribe(fn) {
  listeners.add(fn);
  fn(getState());
  return () => listeners.delete(fn);
}

function ensureContext() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = VOLUME;
    const limiter = ctx.createDynamicsCompressor();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.82;
    master.connect(limiter);
    limiter.connect(analyser);
    analyser.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/* ---------- playing and stopping ---------- */

function startTrack() {
  const tracks = list();
  if (!tracks.length) return;
  const track = tracks[index[area] % tracks.length];
  if (track.spotify) {
    const player = playSpotify(track, { onEnd: () => current?.track === track && next(), onChange: emit });
    current = { track, ...player };
    return emit();
  }
  ensureContext();
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, ctx.currentTime);
  out.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.5);
  out.connect(master);
  const player = track.src ? playFile(track, out) : playTune(SONGS[track.builtIn] || SONGS.main, out);
  current = { track, out, ...player };
  emit();
}

function stopTrack(fade = 0.6) {
  if (!current) return;
  const c = current;
  current = null;
  if (!c.out) {
    // Spotify: just pause it
    c.stop();
    return emit();
  }
  const t = ctx.currentTime;
  c.out.gain.cancelScheduledValues(t);
  c.out.gain.setValueAtTime(c.out.gain.value, t);
  c.out.gain.linearRampToValueAtTime(0, t + fade);
  setTimeout(() => {
    c.stop();
    c.out.disconnect();
  }, fade * 1000 + 150);
  emit();
}

export function play() {
  enabled = true;
  localStorage.setItem(ON_KEY, '1');
  if (!current) startTrack();
  else emit();
}

export function stop() {
  enabled = false;
  localStorage.removeItem(ON_KEY);
  stopTrack();
  emit();
}

export const toggle = () => {
  if (current?.paused?.()) return current.resume(); // a Spotify song that was paused in its own player
  return current ? stop() : play();
};

function skip(dir) {
  const n = list().length;
  if (!n) return;
  index[area] = (index[area] + dir + n) % n;
  if (current) {
    stopTrack(0.3);
    startTrack();
  } else emit();
}
export const next = () => skip(1);
export const prev = () => skip(-1);

/** 'main' for the main channels, 'darkHour' for the Dark Hour. Crossfades if music is on. */
export function setArea(a) {
  if (a === area) return;
  area = a;
  if (current) {
    stopTrack(1);
    startTrack();
  } else emit();
}

// if the visitor turned music on before, start again on their first click or key press
// (browsers block sound until then; the music buttons decide for themselves)
function firstGesture(e) {
  if (e.target instanceof Element && e.target.closest('[data-music-toggle]')) return disarm();
  ensureContext();
  if (enabled && !current) startTrack();
  if (ctx.state === 'running') disarm();
}
function disarm() {
  removeEventListener('click', firstGesture, true);
  removeEventListener('keydown', firstGesture, true);
}
addEventListener('click', firstGesture, true);
addEventListener('keydown', firstGesture, true);

/* ---------- audio files ---------- */

function playFile(track, out) {
  const el = new Audio(track.src);
  const node = ctx.createMediaElementSource(el);
  node.connect(out);
  el.addEventListener('ended', () => current?.el === el && next());
  el.play().catch(() => {});
  return {
    el,
    stop: () => {
      el.pause();
      node.disconnect();
      el.removeAttribute('src');
      el.load();
    },
    position: () => el.currentTime || 0,
    duration: () => (Number.isFinite(el.duration) ? el.duration : 0),
  };
}

/* ---------- built-in tunes, played live ---------- */

function playTune(song, out) {
  const stepDur = 60 / song.bpm / 4; // one 16th note
  const total = song.bars * 16;
  const bus = ctx.createGain();
  bus.connect(out);
  const e = song.echo;
  const echo = ctx.createDelay(2);
  echo.delayTime.value = stepDur * e.steps;
  const feedback = ctx.createGain();
  feedback.gain.value = e.feedback;
  const wet = ctx.createGain();
  wet.gain.value = e.wet;
  echo.connect(feedback);
  feedback.connect(echo);
  echo.connect(wet);
  wet.connect(bus);

  const a = { ctx, bus, echo, noise };
  const start = ctx.currentTime + 0.08;
  let step = 0;
  const tick = () => {
    while (start + step * stepDur < ctx.currentTime + 0.2) {
      song.step(a, step % total, start + step * stepDur, stepDur);
      step++;
    }
  };
  tick();
  const timer = setInterval(tick, 25);
  return {
    stop: () => {
      clearInterval(timer);
      bus.disconnect();
      echo.disconnect();
      feedback.disconnect();
    },
    position: () => Math.max(0, ctx.currentTime - start) % (total * stepDur),
    duration: () => total * stepDur,
  };
}

const hz = (m) => 440 * 2 ** ((m - 69) / 12);

function note(a, dests, m, t, dur, { type = 'triangle', vol = 0.1, attack = 0.01, release = 0.25, cutoff = 0, detune = 0 } = {}) {
  const o = a.ctx.createOscillator();
  o.type = type;
  o.frequency.value = hz(m);
  o.detune.value = detune;
  const g = a.ctx.createGain();
  const hold = t + Math.max(attack, dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, hold);
  g.gain.exponentialRampToValueAtTime(0.0001, hold + release);
  let src = o;
  if (cutoff) {
    const f = a.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    o.connect(f);
    src = f;
  }
  src.connect(g);
  [].concat(dests).forEach((d) => g.connect(d));
  o.start(t);
  o.stop(hold + release + 0.05);
}

function kick(a, t, vol = 0.8) {
  const o = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g);
  g.connect(a.bus);
  o.start(t);
  o.stop(t + 0.35);
}

function hiss(a, t, { vol, decay, type, freq, q = 1 }) {
  const s = a.ctx.createBufferSource();
  s.buffer = a.noise;
  const f = a.ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  s.connect(f);
  f.connect(g);
  g.connect(a.bus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + decay + 0.02);
}

// electric piano (FM bell tone, like a Rhodes)
function keys(a, dests, m, t, dur, vol = 0.05) {
  const f = hz(m);
  const car = a.ctx.createOscillator();
  car.frequency.value = f;
  const mod = a.ctx.createOscillator();
  mod.frequency.value = f;
  const depth = a.ctx.createGain();
  depth.gain.setValueAtTime(f * 1.1, t);
  depth.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.7);
  mod.connect(depth);
  depth.connect(car.frequency);
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.setTargetAtTime(vol * 0.3, t + 0.006, 0.35);
  g.gain.setTargetAtTime(0, t + dur, 0.12);
  car.connect(g);
  [].concat(dests).forEach((d) => g.connect(d));
  const end = t + dur + 0.8;
  car.start(t);
  mod.start(t);
  car.stop(end);
  mod.stop(end);
}

// vibraphone: soft mallet tone with a gentle wobble
function vibes(a, dests, m, t, dur, vol = 0.06) {
  const f = hz(m);
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.004);
  g.gain.setTargetAtTime(0, t + 0.004, 0.9);
  g.gain.setTargetAtTime(0, t + dur, 0.15);
  const wobble = a.ctx.createGain();
  wobble.gain.value = 1;
  const lfo = a.ctx.createOscillator();
  lfo.frequency.value = 5.2;
  const lfoDepth = a.ctx.createGain();
  lfoDepth.gain.value = 0.25;
  lfo.connect(lfoDepth);
  lfoDepth.connect(wobble.gain);
  const o1 = a.ctx.createOscillator();
  o1.frequency.value = f;
  const o2 = a.ctx.createOscillator();
  o2.frequency.value = f * 4;
  const g2 = a.ctx.createGain();
  g2.gain.setValueAtTime(0.25, t);
  g2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  o1.connect(g);
  o2.connect(g2);
  g2.connect(g);
  g.connect(wobble);
  [].concat(dests).forEach((d) => wobble.connect(d));
  const end = t + dur + 1;
  [o1, o2, lfo].forEach((o) => {
    o.start(t);
    o.stop(end);
  });
}

// upright bass: round pluck that fades quickly
function bass(a, m, t, dur, vol = 0.3) {
  const o = a.ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.value = hz(m);
  const f = a.ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(1400, t);
  f.frequency.exponentialRampToValueAtTime(380, t + 0.18);
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.setTargetAtTime(vol * 0.35, t + 0.01, 0.18);
  g.gain.setTargetAtTime(0, t + dur, 0.06);
  o.connect(f);
  f.connect(g);
  g.connect(a.bus);
  o.start(t);
  o.stop(t + dur + 0.4);
}

const ride = (a, t, vol = 0.035) => hiss(a, t, { vol, decay: 0.5, type: 'bandpass', freq: 8500, q: 0.6 });
const chick = (a, t, vol = 0.04) => hiss(a, t, { vol, decay: 0.04, type: 'highpass', freq: 6000 });

// brushes: a soft swish on the snare
function brush(a, t, vol = 0.04) {
  const s = a.ctx.createBufferSource();
  s.buffer = a.noise;
  const f = a.ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 2600;
  f.Q.value = 0.5;
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  s.connect(f);
  f.connect(g);
  g.connect(a.bus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + 0.25);
}

// swing: the off-beat eighth notes (steps 2, 6, 10, 14) land late, on the triplet
const swing = (pos, t, d) => t + (pos % 4 === 2 ? d * 0.66 : 0);

// "Channel One": relaxed lounge jazz for the main channels (F major, ii-V-I)
const MAIN = {
  bpm: 92,
  bars: 16,
  echo: { steps: 3, feedback: 0.22, wet: 0.16 },
  chords: [
    { keys: [58, 62, 65, 69], walk: [43, 46, 50, 49] }, // Gm9
    { keys: [58, 62, 64, 69], walk: [48, 46, 45, 42] }, // C13
    { keys: [57, 60, 64, 67], walk: [41, 45, 40, 39] }, // Fmaj9
    { keys: [54, 60, 63, 69], walk: [38, 42, 45, 44] }, // D7(b9)
  ],
  melody: [
    [[0, 74, 2], [2, 72, 2], [4, 70, 2], [6, 69, 2], [8, 70, 4], [12, 74, 4]],
    [[0, 72, 2], [2, 69, 2], [4, 67, 2], [6, 64, 2], [8, 67, 4], [12, 70, 4]],
    [[0, 69, 6], [6, 67, 2], [8, 64, 2], [10, 65, 2], [12, 67, 4]],
    [[0, 66, 4], [4, 69, 2], [6, 72, 2], [8, 75, 4], [12, 74, 4]],
    [[0, 77, 4], [4, 74, 2], [6, 77, 2], [8, 81, 4], [12, 79, 4]],
    [[0, 76, 2], [2, 74, 2], [4, 72, 2], [6, 70, 2], [8, 69, 4], [12, 67, 4]],
    [[0, 65, 4], [4, 69, 4], [8, 72, 4], [12, 76, 4]],
    [[0, 78, 4], [4, 75, 4], [8, 74, 8]],
    [], [], [], [[12, 69, 2], [14, 72, 2]], // keys and bass take a breath
    [[0, 77, 4], [4, 74, 2], [6, 77, 2], [8, 81, 4], [12, 79, 4]],
    [[0, 76, 2], [2, 74, 2], [4, 72, 2], [6, 70, 2], [8, 69, 4], [12, 67, 4]],
    [[0, 65, 4], [4, 69, 4], [8, 72, 4], [12, 76, 4]],
    [[0, 78, 4], [4, 75, 4], [8, 74, 8]],
  ],
  step(a, s, t, d) {
    const bar = Math.floor(s / 16);
    const pos = s % 16;
    const ch = this.chords[bar % 4];
    const tt = swing(pos, t, d);
    if (pos % 4 === 0) bass(a, ch.walk[pos / 4], t, d * 3.6); // walking bass, one note per beat
    if (pos === 0) ch.keys.forEach((m) => keys(a, a.bus, m, t, d * 5, 0.045)); // comping on 1 ...
    if (pos === 6) ch.keys.forEach((m) => keys(a, a.bus, m, tt, d * 7, 0.035)); // ... and the "and" of 2
    if (pos % 4 === 0 || pos === 6 || pos === 14) ride(a, tt, pos % 4 === 0 ? 0.035 : 0.022); // ding, ding-a-ding
    if (pos === 4 || pos === 12) {
      chick(a, t);
      brush(a, t, 0.035);
    }
    if (pos === 0 || pos === 8) kick(a, t, 0.18);
    for (const [p, m, len] of this.melody[bar]) {
      if (p === pos) vibes(a, [a.bus, a.echo], m, tt, d * len * 0.95, 0.06);
    }
  },
};

// "Dark Hour": slow noir jazz in D minor, with a ticking clock
const DARK = {
  bpm: 66,
  bars: 16,
  echo: { steps: 6, feedback: 0.38, wet: 0.26 },
  chords: [
    { keys: [53, 57, 62, 64], bass: [38, 45] }, // Dm(add9)
    { keys: [53, 57, 61, 64], bass: [38, 45] }, // Dm(maj7)
    { keys: [53, 57, 60, 64], bass: [38, 45] }, // Dm7
    { keys: [53, 57, 59, 64], bass: [38, 45] }, // Dm6
    { keys: [58, 62, 65, 69], bass: [46, 41] }, // Bbmaj7
    { keys: [55, 58, 62, 64], bass: [40, 46] }, // Em7(b5)
    { keys: [55, 61, 64, 70], bass: [45, 40] }, // A7(b9)
    { keys: [55, 61, 64, 70], bass: [45, 39] }, // A7(b9), leading back to D
  ],
  melody: [
    [[0, 74, 6], [6, 72, 2], [8, 69, 8]],
    [[0, 73, 8], [8, 76, 8]],
    [[0, 72, 6], [6, 69, 2], [8, 65, 8]],
    [[0, 71, 8], [8, 74, 4], [12, 77, 4]],
    [[0, 81, 8], [8, 77, 4], [12, 74, 4]],
    [[0, 79, 6], [6, 76, 2], [8, 70, 8]],
    [[0, 73, 4], [4, 76, 4], [8, 79, 4], [12, 82, 4]],
    [[0, 81, 12]],
    [], [], [], [[8, 69, 4], [12, 72, 4]],
    [[0, 81, 8], [8, 77, 4], [12, 74, 4]],
    [[0, 79, 6], [6, 76, 2], [8, 70, 8]],
    [[0, 73, 4], [4, 76, 4], [8, 79, 4], [12, 82, 4]],
    [[0, 81, 12]],
  ],
  step(a, s, t, d) {
    const bar = Math.floor(s / 16);
    const pos = s % 16;
    const ch = this.chords[bar % 8];
    const tt = swing(pos, t, d);
    if (pos === 0) bass(a, ch.bass[0], t, d * 7, 0.3);
    if (pos === 8) bass(a, ch.bass[1], t, d * 7, 0.26);
    if (pos === 0) ch.keys.forEach((m) => keys(a, a.bus, m, t, d * 13, 0.04));
    if (pos === 10) ch.keys.forEach((m) => keys(a, a.bus, m, tt, d * 4, 0.022));
    if (pos % 4 === 0) ride(a, t, 0.022);
    if (pos === 14) ride(a, tt, 0.014);
    if (pos === 4 || pos === 12) brush(a, t, 0.035);
    if (pos % 8 === 0) note(a, a.bus, pos ? 91 : 96, t, 0.004, { type: 'sine', vol: 0.03, release: 0.03 }); // tick-tock
    for (const [p, m, len] of this.melody[bar]) {
      if (p === pos) vibes(a, [a.bus, a.echo], m, tt, d * len * 0.95, 0.055);
    }
  },
};

const SONGS = { main: MAIN, darkHour: DARK };

/* ---------- on-screen controls ---------- */

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** The ♪ button on the TV panel. */
export function mountButton(btn) {
  btn.addEventListener('click', toggle);
  subscribe((s) => {
    btn.classList.toggle('playing', s.playing);
    btn.classList.toggle('muted', !s.enabled);
    btn.setAttribute('aria-pressed', String(s.playing));
    btn.title = s.playing ? `Now playing: ${s.track.title} (click to stop)` : 'Music is off (click to play)';
  });
}

/** The "now playing" card on the Dark Hour home page. Returns a function that unmounts it. */
export function mountPlayer(el) {
  const q = (s) => el.querySelector(s);
  const title = q('[data-title]');
  const artist = q('[data-artist]');
  const bar = q('[data-progress]');
  const elapsed = q('[data-elapsed]');
  const length = q('[data-duration]');
  const playBtn = q('[data-act="toggle"]');
  const onClick = (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'toggle') toggle();
    else if (act === 'next') next();
    else if (act === 'prev') prev();
  };
  el.addEventListener('click', onClick);
  const unsubscribe = subscribe((s) => {
    title.textContent = s.track?.title ?? 'No music yet';
    artist.textContent = s.track?.artist ?? '';
    el.classList.toggle('playing', s.playing);
    playBtn.setAttribute('aria-label', s.playing ? 'Pause' : 'Play');
  });
  let raf = 0;
  let shown = '';
  const tick = () => {
    raf = requestAnimationFrame(tick);
    const s = getState();
    bar.style.width = s.duration ? `${(s.position / s.duration) * 100}%` : '0%';
    const text = fmt(s.position) + fmt(s.duration);
    if (text !== shown) {
      shown = text;
      elapsed.textContent = fmt(s.position);
      length.textContent = fmt(s.duration);
    }
  };
  tick();
  return () => {
    cancelAnimationFrame(raf);
    unsubscribe();
    el.removeEventListener('click', onClick);
  };
}

/** Equalizer bars that move with the music. Returns a function that stops it. */
export function mountVisualizer(canvas) {
  const g = canvas.getContext('2d');
  const data = new Uint8Array(512);
  let raf = 0;
  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    const live = current && analyser && ctx.state === 'running';
    if (live) analyser.getByteFrequencyData(data);
    const bars = Math.max(16, Math.min(56, Math.floor(w / 20)));
    const gap = 5;
    const bw = (w - gap * (bars - 1)) / bars;
    const maxH = h * 0.5;
    const grad = g.createLinearGradient(0, h, 0, h - maxH);
    grad.addColorStop(0, 'rgba(168, 0, 15, 0.18)');
    grad.addColorStop(1, 'rgba(255, 58, 26, 0.6)');

    for (let i = 0; i < bars; i++) {
      // spread bars from bass (left) to the melody range (right), lifting the quieter right side
      const v = live
        ? Math.min(1, (data[1 + Math.floor((i / (bars - 1)) ** 1.15 * 28)] / 255) ** 1.4 * (0.75 + (1.6 * i) / bars))
        : 0.05 + 0.035 * (Math.sin(now / 700 + i * 0.45) + 1);
      const bh = Math.max(4, v * maxH);
      const x = i * (bw + gap);
      g.fillStyle = grad;
      g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = 'rgba(255, 150, 70, 0.8)';
      g.fillRect(x, h - bh - 7, bw, 3);
    }
  };
  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}
