import { profile, channels, privateRoom } from './content.js';
import { renderChannel, renderGate, pad } from './render.js';
import * as music from './music.js';
import { mountEmbers } from './embers.js';
import { mountPets } from './pets.js';
import { slowScroll } from './slowscroll.js';

const $ = (s) => document.querySelector(s);
const tv = $('#tv');
const screen = $('#screen');
const content = $('#content');
const backdrop = $('#backdrop');
const embers = $('#embers');
const osd = $('#osd');
const osdTop = $('#osd-ch');
const osdBottom = $('#osd-name');
const nav = $('#channels');
const chNum = $('#ch-num');
const chDisplay = $('#ch-display');
const keypad = $('#keypad');
const powerBtn = $('#power');

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

const gate = privateRoom.gate;
const SECRET_NUM = gate.num; // typing this number also opens the private room
const lists = { public: channels, private: privateRoom.channels };

// A "view" is what is on screen: { room: 'public' | 'gate' | 'private', ch, num }.
// The gate uses the public buttons; the private room has its own.
const buttonRoom = (room) => (room === 'private' ? 'private' : 'public');
const chText = (v) => `CH ${pad(v.room === 'gate' ? gate.num : v.num)}`;
const nameText = (v) => (v.room === 'gate' ? gate.label.toUpperCase() : v.ch ? v.ch.label.toUpperCase() : '');
const isPublic = (v) => v.room === 'public';
const musicArea = (v) => (isPublic(v) ? 'main' : 'darkHour');
const sameView = (a, b) => a && b && a.room === b.room && a.num === b.num && (a.post ?? null) === (b.post ?? null);

let unlocked = false; // the birthday question is asked again every time someone comes back from the main channels
let view = null;
let booted = false;
let busy = false; // true while the screen does its off/on animation
let pendingPop = false;
let buttonsFor = null;
let token = 0; // newest channel change wins
let stopEmbers = null;
let osdTimer = 0;
let entry = ''; // digits typed so far
let entryTimer = 0;
let cleanup = null; // stops timers of the current page

document.title = `${profile.name} · ${profile.role}`;
$('#brand-name').textContent = profile.brand;
music.mountButton($('#music-btn'));
mountPets($('.panel'));

/* ---------- phones: buttons slide away while scrolling down ---------- */

const panel = $('.panel');
const phone = matchMedia('(max-width: 760px)');
let lastY = 0;
let travel = 0; // how far the page has moved in the current direction

function showPanel(show = true) {
  if (!show) tv.style.setProperty('--panel-h', `${panel.offsetHeight}px`);
  tv.classList.toggle('panel-hidden', !show);
}

content.addEventListener(
  'scroll',
  () => {
    const y = content.scrollTop;
    const dy = y - lastY;
    lastY = y;
    if (!phone.matches) return;
    if (y < 24) {
      travel = 0;
      return showPanel();
    }
    // hiding the panel makes the screen taller, which nudges the page up at the very bottom: ignore that
    const atBottom = y >= content.scrollHeight - content.clientHeight - 2;
    if (dy < 0 && atBottom) return;
    travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
    if (travel > 16) showPanel(false);
    else if (travel < -10) showPanel();
  },
  { passive: true }
);
phone.addEventListener('change', () => showPanel());
slowScroll(content, phone);

keypad.innerHTML =
  '<div class="keypad-title">CHANNEL</div>' +
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK']
    .map((k) => `<button type="button" class="key${k.length > 1 ? ' small' : ''}${k === 'OK' ? ' ok' : ''}" data-key="${k}">${k}</button>`)
    .join('');

/* ---------- buttons, display, OSD ---------- */

function buildButtons(room) {
  const r = buttonRoom(room);
  if (buttonsFor === r) return;
  buttonsFor = r;
  tv.classList.toggle('private', r === 'private');
  nav.innerHTML = '';
  lists[r].forEach((ch, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ch-btn';
    b.dataset.num = ch.num;
    b.style.setProperty('--i', i);
    b.innerHTML = `<span class="led"></span><span class="num">${pad(ch.num)}</span><span class="lbl">${ch.label}</span>`;
    b.addEventListener('click', () => tune(ch.num));
    nav.append(b);
  });
}

function setActive(v) {
  nav.querySelectorAll('.ch-btn').forEach((b) =>
    b.setAttribute('aria-current', String(v.room !== 'gate' && Number(b.dataset.num) === v.num))
  );
  chNum.textContent = pad(v.room === 'gate' ? gate.num : v.num);
}

function flashButton(num) {
  const b = nav.querySelector(`[data-num="${num}"]`);
  if (!b) return;
  b.classList.add('pressed');
  setTimeout(() => b.classList.remove('pressed'), 160);
}

function showOSD(top, bottom = '', ms = 2600, msg = false) {
  osdTop.textContent = top;
  osdBottom.textContent = bottom;
  osd.classList.toggle('msg', msg);
  osd.classList.add('show');
  clearTimeout(osdTimer);
  if (ms) osdTimer = setTimeout(() => osd.classList.remove('show'), ms);
}

/* ---------- address bar (#home, #music, ...) ---------- */

function updateHash(v) {
  const id = v.room === 'gate' ? 'private' : v.ch && (v.post ? `${v.ch.id}/${v.post}` : v.ch.id);
  if (id && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
}

const privateView = (ch = privateRoom.channels[0]) =>
  unlocked ? { room: 'private', ch, num: ch.num } : { room: 'gate', next: ch };

function viewFromHash() {
  const [id, post] = decodeURIComponent(location.hash.slice(1)).split('/');
  const pub = channels.find((c) => c.id === id);
  if (pub) return { room: 'public', ch: pub, num: pub.num, post: post && pub.posts ? post : undefined };
  const priv = privateRoom.channels.find((c) => c.id === id);
  if (priv) return privateView(priv);
  return { room: 'public', ch: channels[0], num: channels[0].num };
}

/* ---------- drawing a page ---------- */

// animate: true only right after the picture switches on (boot, or going to/from CH 67)
function render(v, { animate = false } = {}) {
  cleanup?.();
  view = v;
  setDark(v.room !== 'public');
  const out = v.room === 'gate' ? renderGate(gate) : renderChannel(v.ch, v.num, profile, v.post);
  content.innerHTML = out.html;
  backdrop.innerHTML = out.backdrop;
  content.scrollTop = 0;
  showPanel();
  content.setAttribute('aria-label', v.room === 'gate' ? gate.title : v.ch ? v.ch.label : 'No signal');
  screen.classList.toggle('vhs', Boolean(out.vhs));

  // after power-on, blocks fade in one after another; plain channel changes are instant
  if (animate) {
    content
      .querySelectorAll('.page > :not(.grid):not(.posts):not(.guide), .grid > *, .posts > *, .guide > *')
      .forEach((el, i) => {
        el.style.setProperty('--i', Math.min(i, 16));
        el.classList.add('rise');
      });
  }
  cleanup = startPageTimers();
}

// The secret channel (CH 67 and the private room) gets the dark theme and the embers.
function setDark(on) {
  tv.classList.toggle('dark', on);
  if (on && !stopEmbers) stopEmbers = mountEmbers(embers);
  if (!on && stopEmbers) {
    stopEmbers();
    stopEmbers = null;
  }
}

function startPageTimers() {
  const timers = [];
  const stops = [];
  const viz = backdrop.querySelector('.viz');
  if (viz) stops.push(music.mountVisualizer(viz));
  const player = content.querySelector('[data-player]');
  if (player) stops.push(music.mountPlayer(player));
  const tc = content.querySelector('[data-timecode]');
  if (tc) {
    const start = Date.now();
    timers.push(
      setInterval(() => {
        const s = Math.floor((Date.now() - start) / 1000);
        tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
      }, 1000)
    );
  }
  return () => {
    timers.forEach(clearInterval);
    stops.forEach((stop) => stop());
  };
}

/* ---------- switching ---------- */

// Plays the CRT "picture on" animation. The page must already be drawn.
async function pictureOn() {
  screen.classList.remove('is-off');
  void screen.offsetWidth;
  screen.classList.add('on-anim');
  await wait(950);
  screen.classList.remove('on-anim');
}

async function switchTo(v, { push = true } = {}) {
  if (busy) {
    if (!push) pendingPop = true;
    return;
  }
  if (push) updateHash(v);

  // first picture after the page loads
  if (!booted) {
    booted = busy = true;
    tv.classList.add('powered');
    music.setArea(musicArea(v));
    buildButtons(v.room);
    setActive(v);
    render(v, { animate: true });
    await pictureOn();
    return afterPower(v);
  }

  if (sameView(v, view)) {
    setActive(v);
    showOSD(chText(v), nameText(v));
    return;
  }
  ++token;

  // going between the public TV and the private room: the picture switches off and back on
  if (isPublic(v) !== isPublic(view)) {
    busy = true;
    if (isPublic(v)) unlocked = false; // leaving the private room locks it again
    closeKeypad();
    clearTimeout(osdTimer);
    osd.classList.remove('show');
    screen.classList.remove('switching', 'on-anim');
    void screen.offsetWidth;
    screen.classList.add('off-anim');
    music.setArea(musicArea(v)); // crossfade to the other playlist
    await wait(600);
    screen.classList.add('is-off');
    screen.classList.remove('off-anim');
    buildButtons(v.room);
    setActive(v);
    render(v, { animate: true });
    await wait(120);
    await pictureOn();
    return afterPower(v);
  }

  // normal channel change: the new page shows at once
  buildButtons(v.room);
  setActive(v);
  showOSD(chText(v), nameText(v));
  render(v);
}

function afterPower(v) {
  busy = false;
  showOSD(chText(v), nameText(v));
  if (pendingPop) {
    pendingPop = false;
    switchTo(viewFromHash(), { push: false });
  }
}

function tune(num) {
  const room = buttonRoom(view?.room ?? 'public');
  if (room === 'public' && num === SECRET_NUM) return switchTo(privateView());
  const ch = lists[room].find((c) => c.num === num) ?? null;
  switchTo({ room, ch, num });
}

// Power button: public TV -> private room, private room (or its gate) -> back to Home.
powerBtn.addEventListener('click', () => {
  if (!view) return;
  switchTo(isPublic(view) ? privateView() : { room: 'public', ch: channels[0], num: channels[0].num });
});

/* ---------- birthday question ---------- */

content.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-gate]');
  if (!form) return;
  e.preventDefault();
  const month = Number(form.elements.month.value);
  const day = Number(form.elements.day.value);
  const msg = form.querySelector('.gate-msg');
  const row = form.querySelector('.gate-row');

  if (!month || !day) {
    msg.textContent = 'Pick a month and a day first.';
    msg.className = 'gate-msg bad';
    return;
  }
  if (month === privateRoom.birthday.month && day === privateRoom.birthday.day) {
    unlocked = true;
    msg.textContent = 'Welcome in!';
    msg.className = 'gate-msg ok';
    form.querySelectorAll('select, button').forEach((el) => (el.disabled = true));
    showOSD('ACCESS', 'GRANTED', 1200, true);
    const next = view.next ?? privateRoom.channels[0];
    setTimeout(() => view.room === 'gate' && switchTo({ room: 'private', ch: next, num: next.num }), 800);
  } else {
    msg.textContent = 'Not quite. Try again.';
    msg.className = 'gate-msg bad';
    row.classList.remove('shake');
    void row.offsetWidth;
    row.classList.add('shake');
  }
});

/* ---------- typing a channel number ---------- */

function openKeypad() {
  showPanel();
  keypad.hidden = false;
  chDisplay.setAttribute('aria-expanded', 'true');
}
function closeKeypad() {
  keypad.hidden = true;
  chDisplay.setAttribute('aria-expanded', 'false');
}

function pressDigit(d) {
  entry = (entry + d).slice(-2);
  chNum.textContent = entry.padEnd(2, '_');
  if (booted) showOSD(`CH ${entry.padEnd(2, '_')}`, '', 0);
  clearTimeout(entryTimer);
  entryTimer = setTimeout(commitEntry, entry.length >= 2 ? 400 : 1100);
}

function clearEntry() {
  entry = '';
  clearTimeout(entryTimer);
  if (view) setActive(view);
  osd.classList.remove('show');
}

function commitEntry() {
  clearTimeout(entryTimer);
  if (!entry) return;
  const n = parseInt(entry, 10);
  entry = '';
  closeKeypad();
  flashButton(n);
  tune(n);
}

chDisplay.addEventListener('click', (e) => {
  e.stopPropagation();
  keypad.hidden ? openKeypad() : closeKeypad();
});

keypad.addEventListener('click', (e) => {
  e.stopPropagation();
  const k = e.target.closest('.key')?.dataset.key;
  if (!k) return;
  if (k === 'CLR') clearEntry();
  else if (k === 'OK') commitEntry();
  else pressDigit(k);
});

document.addEventListener('click', (e) => {
  if (!keypad.hidden && !keypad.contains(e.target) && !chDisplay.contains(e.target)) closeKeypad();
});

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target instanceof Element && e.target.closest('input, textarea, select')) return;
  if (/^\d$/.test(e.key)) {
    pressDigit(e.key);
  } else if (e.key === 'Enter' && entry) {
    e.preventDefault();
    commitEntry();
  } else if (e.key === 'Escape') {
    closeKeypad();
  }
});

/* ---------- links inside the pages ---------- */

content.addEventListener('click', (e) => {
  const post = e.target.closest('[data-post]');
  if (post) {
    e.preventDefault();
    switchTo({ ...view, post: post.dataset.post });
    return;
  }
  const go = e.target.closest('[data-goto]');
  if (go) {
    e.preventDefault();
    const pub = channels.find((c) => c.id === go.dataset.goto);
    const priv = privateRoom.channels.find((c) => c.id === go.dataset.goto);
    if (pub) switchTo({ room: 'public', ch: pub, num: pub.num, post: go.dataset.open });
    else if (priv) switchTo(privateView(priv));
    return;
  }
  if (e.target.closest('[data-placeholder]')) {
    showOSD('NO PDF YET', 'ADD IT IN content.js', 2600, true);
    return;
  }
  if (e.target.closest('a[href="#"]')) {
    e.preventDefault();
    showOSD('COMING SOON', 'CHECK BACK LATER', 2600, true);
  }
});

// a picture that isn't there yet falls back to the placeholder behind it
content.addEventListener('error', (e) => e.target instanceof HTMLImageElement && e.target.remove(), true);

// back / forward buttons flip channels too
addEventListener('popstate', () => switchTo(viewFromHash(), { push: false }));

/* ---------- switch on ---------- */

const first = viewFromHash();
buildButtons(first.room);
setActive(first);
setTimeout(() => switchTo(first, { push: false }), 500);
