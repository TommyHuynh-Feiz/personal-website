// Signal Chase: the game on hidden channel 88.
// Pixel the cat catches falling signal and dodges static. Catching the ball calls Static the dog, who clears the screen.
// Everything is drawn on a small 240x160 canvas that the page scales up.

import { SPRITES } from './pets.js';

const W = 240;
const H = 160;
const GROUND = 146;
const CAT = 24; // size on screen, in canvas pixels
const BEST_KEY = 'tv-signal-best';
const C = { sky: '#0c0d16', star: '#2b2e44', ground: '#2a1416', edge: '#d8161c', signal: '#ffd200', static: ['#ff3b3b', '#8d1013', '#f6f4f0'], ball: '#5fd0ff' };

const SIGNAL = ['..yyy..', '.y...y.', 'y..y..y', '..y.y..', '.......', '...y...'];
const BALL = ['.bbb.', 'bwbbb', 'bbbbb', 'bbbbb', '.bbb.'];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);

const load = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0; // storage is blocked: the best score just isn't kept
  }
};
const save = (n) => {
  try {
    localStorage.setItem(BEST_KEY, n);
  } catch {}
};

// draws a sprite's rows of letters once onto its own small canvas
function paint(rows, colors) {
  const c = document.createElement('canvas');
  c.width = Math.max(...rows.map((r) => r.length));
  c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) =>
    [...row].forEach((k, x) => {
      if (!colors[k]) return;
      g.fillStyle = colors[k];
      g.fillRect(x, y, 1, 1);
    })
  );
  return c;
}

/** Starts the game inside `box`. Returns a function that removes it. */
export function mountGame(box) {
  const canvas = box.querySelector('canvas');
  const hud = box.querySelector('.game-hud');
  const cover = box.querySelector('.game-cover');
  const msg = box.querySelector('.game-msg');
  const playBtn = box.querySelector('[data-play]');
  const g = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;
  g.imageSmoothingEnabled = false;

  const art = {
    cat: paint(SPRITES.cat.body, SPRITES.cat.colors),
    dog: paint(SPRITES.dog.body, SPRITES.dog.colors),
    signal: paint(SIGNAL, { y: C.signal }),
    ball: paint(BALL, { b: C.ball, w: '#ffffff' }),
  };
  const stars = Array.from({ length: 26 }, () => [Math.floor(rand(0, W)), Math.floor(rand(16, GROUND - 20))]);

  const keys = new Set();
  let best = load();
  let running = false;
  let raf = 0;
  let last = 0;
  let s; // the current round

  function reset() {
    s = { x: W / 2, target: null, left: false, score: 0, lives: 3, time: 0, next: 0.4, caught: 0, safe: 0, dog: null, items: [] };
  }

  function drop() {
    const wantBall = s.caught >= 8 && !s.dog;
    const kind = wantBall ? 'ball' : Math.random() < Math.min(0.62, 0.36 + s.time / 160) ? 'static' : 'signal';
    if (wantBall) s.caught = 0;
    s.items.push({ kind, x: rand(10, W - 10), y: -8, v: rand(38, 52) + Math.min(70, s.time * 1.1) });
    s.next = Math.max(0.26, 0.85 - s.time / 90);
  }

  function step(dt) {
    s.time += dt;
    s.safe = Math.max(0, s.safe - dt);

    const dir = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
    const before = s.x;
    if (dir) s.x += dir * 150 * dt;
    else if (s.target !== null) s.x += Math.max(-220 * dt, Math.min(220 * dt, s.target - s.x));
    s.x = Math.max(CAT / 2, Math.min(W - CAT / 2, s.x));
    if (Math.abs(s.x - before) > 0.2) s.left = s.x < before;

    s.next -= dt;
    if (s.next <= 0) drop();

    if (s.dog) {
      s.dog.x += 210 * dt;
      s.items = s.items.filter((it) => it.kind !== 'static' || it.x > s.dog.x);
      if (s.dog.x > W + 30) s.dog = null;
    }

    s.items = s.items.filter((it) => {
      it.y += it.v * dt;
      const hit = Math.abs(it.x - s.x) < CAT / 2 + 1 && it.y > GROUND - CAT + 4 && it.y < GROUND;
      if (!hit) return it.y < GROUND + 2;
      if (it.kind === 'static') {
        if (s.safe) return true;
        s.lives--;
        s.safe = 1.2;
      } else {
        s.score++;
        if (it.kind === 'ball') s.dog = { x: -24 };
        else s.caught++;
      }
      return false;
    });

    if (s.lives <= 0) over();
  }

  function draw() {
    g.fillStyle = C.sky;
    g.fillRect(0, 0, W, H);
    g.fillStyle = C.star;
    stars.forEach(([x, y]) => g.fillRect(x, y, 1, 1));
    g.fillStyle = C.ground;
    g.fillRect(0, GROUND, W, H - GROUND);
    g.fillStyle = C.edge;
    g.fillRect(0, GROUND, W, 1);

    for (const it of s.items) {
      if (it.kind === 'static') {
        // a clump of noise, about 8x8
        for (let i = 0; i < 16; i++) {
          const n = reduceMotion ? i : Math.floor(Math.random() * 16);
          g.fillStyle = C.static[i % 3];
          g.fillRect(Math.round(it.x) - 4 + (n % 4) * 2, Math.round(it.y) - 4 + Math.floor(i / 4) * 2, 2, 2);
        }
      } else {
        const a = art[it.kind];
        g.drawImage(a, Math.round(it.x - a.width / 2), Math.round(it.y - a.height / 2));
      }
    }

    if (s.dog) g.drawImage(art.dog, Math.round(s.dog.x - 12), GROUND - CAT + 1, CAT, CAT);
    // after a hit the cat turns see-through for a moment instead of flashing
    g.globalAlpha = s.safe ? 0.45 : 1;
    g.save();
    g.translate(Math.round(s.x), GROUND - CAT + 1);
    if (s.left) g.scale(-1, 1);
    g.drawImage(art.cat, -CAT / 2, 0, CAT, CAT);
    g.restore();
    g.globalAlpha = 1;

    // lives, drawn as signal bars. The score is normal page text, so it stays sharp.
    const text = `SIGNAL ${s.score}   BEST ${Math.max(best, s.score)}`;
    if (hud.textContent !== text) hud.textContent = text;
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i < s.lives ? C.signal : C.star;
      g.fillRect(W - 24 + i * 6, 11 - i * 3, 4, 4 + i * 3);
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
  }

  function start() {
    reset();
    running = true;
    cover.hidden = true;
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function stop(text, label) {
    running = false;
    cancelAnimationFrame(raf);
    raf = 0;
    msg.textContent = text;
    playBtn.textContent = label;
    cover.hidden = false;
  }

  function over() {
    const record = s.score > best;
    if (record) save((best = s.score));
    stop(`Signal lost.\n${record ? `New best: ${s.score}` : `You caught ${s.score}. Best: ${best}`}`, '▶ Play again');
    cancelAnimationFrame(raf);
    playBtn.focus({ preventScroll: true });
  }

  /* controls */
  const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
  const onKey = (e) => {
    const k = KEYS[e.key];
    if (!k || !running || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    if (e.type === 'keydown') {
      keys.add(k);
      s.target = null;
    } else keys.delete(k);
  };
  const toX = (e) => {
    const r = canvas.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * W;
  };
  const onPointer = (e) => {
    if (!running) return;
    if (e.type === 'pointerdown') canvas.setPointerCapture(e.pointerId);
    s.target = toX(e);
  };
  const swallow = (e) => e.stopPropagation(); // the page must not scroll while a finger plays
  const onHide = () => {
    keys.clear();
    if (document.hidden && running) {
      const round = s;
      stop('Paused', '▶ Continue');
      resume = round;
    }
  };
  let resume = null;
  const onPlay = () => {
    start();
    if (resume) s = resume;
    resume = null;
  };

  addEventListener('keydown', onKey);
  addEventListener('keyup', onKey);
  addEventListener('blur', onHide);
  document.addEventListener('visibilitychange', onHide);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('touchstart', swallow, { passive: true });
  canvas.addEventListener('touchmove', swallow, { passive: true });
  playBtn.addEventListener('click', onPlay);

  reset();
  draw();
  msg.textContent = best ? `Best: ${best}` : 'Ready?';

  return () => {
    cancelAnimationFrame(raf);
    running = false;
    removeEventListener('keydown', onKey);
    removeEventListener('keyup', onKey);
    removeEventListener('blur', onHide);
    document.removeEventListener('visibilitychange', onHide);
  };
}
