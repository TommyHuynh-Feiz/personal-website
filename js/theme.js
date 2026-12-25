// Dark mode and light mode. Clicking the cat picks dark, clicking the dog picks light (see pets.js).
// Dark is the default. The choice is remembered on this device. The colors are in style.css, section 1.
// A one-line script in the page's <head> sets a saved light mode early, so the page doesn't flash dark first.

const KEY = 'tv-theme';
const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let choice = 'dark';
let locked = false; // the CH 67 question page is always dark
const listeners = new Set();

try {
  if (localStorage.getItem(KEY) === 'light') choice = 'light';
} catch {} // storage is blocked: the choice just isn't remembered

function apply() {
  root.dataset.theme = locked ? 'dark' : choice;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', root.dataset.theme === 'light' ? '#eda69c' : '#0b0b0b');
  listeners.forEach((fn) => fn(root.dataset.theme));
}

/** Switches to 'dark' or 'light'. Returns false when the page can't change right now. */
export function setTheme(theme) {
  if (locked && theme !== 'dark') return false;
  if (theme === choice) return true;
  choice = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {}
  // a quick fade between the two, where the browser can do it
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
  else apply();
  return true;
}

/** Keeps the page dark while `on` is true, whatever the visitor picked. */
export function lockDark(on) {
  locked = on;
  apply();
}

/** Calls fn('dark' | 'light') now and after every change. */
export function onTheme(fn) {
  listeners.add(fn);
  fn(root.dataset.theme || choice);
}

apply();
