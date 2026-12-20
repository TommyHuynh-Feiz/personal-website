// Phones: the screen scrolls slower than the browser's default.
// The finger's movement is scaled by SPEED, and a flick glides on and slows down by FRICTION.

const SPEED = 0.6; // 1 is the browser's normal speed
const FRICTION = 0.94; // how much of the glide speed is kept every 16 ms

export function slowScroll(el, when) {
  let active = false;
  let lastY = 0;
  let lastT = 0;
  let v = 0; // px per ms
  let raf = 0;

  const stop = () => cancelAnimationFrame(raf);
  // any new touch anywhere stops a glide
  addEventListener('touchstart', stop, { passive: true, capture: true });

  el.addEventListener(
    'touchstart',
    (e) => {
      active = when.matches && e.touches.length === 1;
      lastY = e.touches[0].clientY;
      lastT = performance.now();
      v = 0;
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
      v = 0.7 * (dy / Math.max(1, now - lastT)) + 0.3 * v;
      lastY = y;
      lastT = now;
    },
    { passive: false }
  );

  el.addEventListener('touchend', () => {
    if (!active) return;
    active = false;
    if (performance.now() - lastT > 80) return; // finger stopped before lifting: no glide
    let prev = performance.now();
    const glide = (now) => {
      const dt = now - prev;
      prev = now;
      el.scrollTop += v * dt;
      v *= FRICTION ** (dt / 16);
      if (Math.abs(v) > 0.02) raf = requestAnimationFrame(glide);
    };
    raf = requestAnimationFrame(glide);
  });
}
