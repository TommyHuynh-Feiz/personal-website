// Phone-only behavior (screens up to 760px wide):
// - the button panel slides away while scrolling down and comes back when scrolling up
// - the screen scrolls a little slower than the browser's default

const PHONE = '(max-width: 760px)';
const SPEED = 0.8; // finger movement is scaled by this (1 = the browser's normal speed)
const FRICTION = 0.955; // after a flick, how much of the glide speed is kept every 16 ms

/** Sets everything up. Returns showPanel(show = true), for bringing the panel back. */
export function setupPhone({ tv, panel, content }) {
  const phone = matchMedia(PHONE);

  function showPanel(show = true) {
    if (!show) tv.style.setProperty('--panel-h', `${panel.offsetHeight}px`);
    tv.classList.toggle('panel-hidden', !show);
  }

  hidePanelOnScroll(content, phone, showPanel);
  slowScroll(content, phone);
  phone.addEventListener('change', () => showPanel());
  return showPanel;
}

function hidePanelOnScroll(el, phone, showPanel) {
  let lastY = 0;
  let travel = 0; // how far the page has moved in the current direction
  el.addEventListener(
    'scroll',
    () => {
      const y = el.scrollTop;
      const dy = y - lastY;
      lastY = y;
      if (!phone.matches) return;
      if (y < 24) {
        travel = 0;
        return showPanel();
      }
      // hiding the panel makes the screen taller, which nudges the page up at the very bottom: ignore that
      const atBottom = y >= el.scrollHeight - el.clientHeight - 2;
      if (dy < 0 && atBottom) return;
      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      if (travel > 16) showPanel(false);
      else if (travel < -10) showPanel();
    },
    { passive: true }
  );
}

function slowScroll(el, phone) {
  let active = false;
  let lastY = 0;
  let lastT = 0;
  let speed = 0; // px per ms
  let raf = 0;

  // any new touch anywhere stops a glide
  addEventListener('touchstart', () => cancelAnimationFrame(raf), { passive: true, capture: true });

  el.addEventListener(
    'touchstart',
    (e) => {
      active = phone.matches && e.touches.length === 1;
      lastY = e.touches[0].clientY;
      lastT = performance.now();
      speed = 0;
    },
    { passive: true }
  );

  el.addEventListener(
    'touchmove',
    (e) => {
      if (!active) return;
      if (e.touches.length > 1) {
        active = false; // pinch zoom: leave it to the browser
        return;
      }
      e.preventDefault();
      const y = e.touches[0].clientY;
      const now = performance.now();
      const dy = (lastY - y) * SPEED;
      el.scrollTop += dy;
      speed = 0.7 * (dy / Math.max(1, now - lastT)) + 0.3 * speed;
      lastY = y;
      lastT = now;
    },
    { passive: false }
  );

  el.addEventListener('touchend', () => {
    if (!active) return;
    active = false;
    if (performance.now() - lastT > 80) return; // the finger stopped before lifting: no glide
    let prev = performance.now();
    const glide = (now) => {
      const dt = now - prev;
      prev = now;
      el.scrollTop += speed * dt;
      speed *= FRICTION ** (dt / 16);
      if (Math.abs(speed) > 0.02) raf = requestAnimationFrame(glide);
    };
    raf = requestAnimationFrame(glide);
  });
}
