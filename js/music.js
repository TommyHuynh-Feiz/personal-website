// Background music for the TV. The songs are in songs.js and the playlists in content.js (`music`).
// The main channels and the private room each have their own playlist.
// Music is off until the visitor presses play (the ♪ button or the player). The site remembers that choice.
import { music as playlists } from './content.js';
import { SONGS } from './songs.js';

const VOLUME = 0.045; // overall loudness, 0 to 1
const ON_KEY = 'tv-music-on'; // saved when the visitor turns music on

let ctx = null; // the Web Audio context, made on the first click
let master = null;
let analyser = null;
let noise = null; // one second of white noise, shared by the drums
let enabled = localStorage.getItem(ON_KEY) === '1';
let area = 'main';
const index = { main: 0, private: 0 };
let current = null; // the song playing now
const listeners = new Set();

const list = () => playlists[area] || [];
const trackNow = () => current?.track ?? list()[index[area] % Math.max(1, list().length)];

export function getState() {
  return {
    enabled,
    playing: Boolean(current),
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
  ensureContext();
  const track = tracks[index[area] % tracks.length];
  const out = ctx.createGain(); // fades the song in and out
  out.gain.setValueAtTime(0.0001, ctx.currentTime);
  out.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.5);
  out.connect(master);
  const player = track.src ? playFile(track, out) : playSong(SONGS[track.builtIn], out);
  current = { track, out, ...player };
  emit();
}

function stopTrack(fade = 0.6) {
  if (!current) return;
  const c = current;
  current = null;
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

export const toggle = () => (current ? stop() : play());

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

/** 'main' for the main channels, 'private' for the private room. Crossfades if music is on. */
export function setArea(a) {
  if (a === area) return;
  area = a;
  if (current) {
    stopTrack(1);
    startTrack();
  } else emit();
}

// If the visitor turned music on before, start again on their first click or key press.
// (Browsers block sound until then. The music buttons decide for themselves.)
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

/* ---------- the two kinds of tracks ---------- */

// an audio file (see the note above `music` in content.js)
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

// a built-in song from songs.js, played live and looped
function playSong(song, out) {
  const stepDur = 60 / song.bpm / 4; // one 16th note
  const total = song.bars * 16;
  const bus = ctx.createGain();
  bus.connect(out);

  const echo = ctx.createDelay(2);
  echo.delayTime.value = stepDur * song.echo.steps;
  const feedback = ctx.createGain();
  feedback.gain.value = song.echo.feedback;
  const wet = ctx.createGain();
  wet.gain.value = song.echo.wet;
  echo.connect(feedback);
  feedback.connect(echo);
  echo.connect(wet);
  wet.connect(bus);

  // schedule notes a little ahead of time so the beat never stutters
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

/** A music player card (side panel, Home's NOW PLAYING box, the private room's home). Returns a function that removes it. */
export function mountPlayer(el) {
  const q = (s) => el.querySelector(s);
  const title = q('[data-title]');
  const artist = q('[data-artist]');
  const bar = q('[data-progress]');
  const elapsed = q('[data-elapsed]');
  const length = q('[data-duration]');
  const playBtn = q('[data-act="toggle"]');
  const actions = { toggle, next, prev };
  const onClick = (e) => actions[e.target.closest('[data-act]')?.dataset.act]?.();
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
    const color = document.documentElement.dataset.theme === 'light' ? '238, 140, 50' : '229, 25, 28'; // orange or red
    grad.addColorStop(0, `rgba(${color}, 0.15)`);
    grad.addColorStop(1, `rgba(${color}, 0.6)`);

    for (let i = 0; i < bars; i++) {
      // spread bars from bass (left) to the melody range (right), lifting the quieter right side
      const level = (data[1 + Math.floor((i / (bars - 1)) ** 1.15 * 28)] / 255) ** 1.4 * (0.75 + (1.6 * i) / bars);
      const idle = 0.05 + 0.035 * (Math.sin(now / 700 + i * 0.45) + 1);
      const bh = Math.max(4, (live ? Math.min(1, level) : idle) * maxH);
      const x = i * (bw + gap);
      g.fillStyle = grad;
      g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = 'rgba(255, 212, 0, 0.75)';
      g.fillRect(x, h - bh - 7, bw, 3);
    }
  };
  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}
