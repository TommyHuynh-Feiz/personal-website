// Glowing embers drifting up the screen in the secret channel (CH 67 and the private room).
// mountEmbers(canvas) starts them and returns a function that stops them.

export function mountEmbers(canvas) {
  const g = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0;
  let h = 0;
  let raf = 0;
  let last = 0;
  const parts = [];

  const spawn = (anywhere) => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 8,
    vy: 14 + Math.random() * 36, // rise speed, px per second
    sway: 6 + Math.random() * 18,
    phase: Math.random() * Math.PI * 2,
    freq: 0.4 + Math.random() * 0.9,
    r: 0.6 + Math.random() * 1.7,
    hue: 6 + Math.random() * 26, // deep red to orange
    flick: Math.random() * Math.PI * 2,
  });

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = box.width;
    h = box.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const want = Math.round(Math.min(90, (w * h) / 9000));
    while (parts.length < want) parts.push(spawn(true));
    parts.length = want;
    if (still) draw(0);
  };

  function draw(t) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      p.y -= p.vy * dt;
      p.phase += p.freq * dt;
      p.flick += dt * 7;
      if (p.y < -8) Object.assign(p, spawn(false));
      const x = p.x + Math.sin(p.phase) * p.sway;
      // bright near the bottom, fading out as they rise
      const a = (0.55 + 0.35 * Math.sin(p.flick)) * Math.max(0, Math.min(1, p.y / h)) ** 0.8;
      g.fillStyle = `hsla(${p.hue}, 100%, 50%, ${a * 0.16})`;
      g.beginPath();
      g.arc(x, p.y, p.r * 4.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = `hsla(${p.hue + 12}, 100%, 66%, ${a})`;
      g.beginPath();
      g.arc(x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    if (!still) raf = requestAnimationFrame(draw);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  if (!still) raf = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    g.clearRect(0, 0, w, h);
  };
}
