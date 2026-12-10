// Small blue dots that drift along the faint grid at the top of each page.
// Borrowed from the Electric Kitchen site. Plain canvas, no libraries.
// The dots fade out as they get close to the text column so they never sit behind words.
// They stop when the grid is off screen or the tab is hidden, and never start for
// visitors who have "reduce motion" turned on.
// setClean() ties them to California's grid: the cleaner the grid right now,
// the more dots there are and the faster they move.

const CELL = 24; // must match the grid size in global.css
const SPEED = 36; // pixels per second, slow on purpose
const TRAIL = 1.5; // seconds of tail kept behind each dot, so the tail is the same length at any frame rate
const CLEAR = 340; // half width of the text column, in pixels, where dots are invisible
const FADE = 140; // distance over which dots fade back in beside the column

interface Dot { x: number; y: number; dx: number; dy: number; age: number; life: number; trail: [number, number, number][] }

export function startGridDots(box: HTMLElement, canvas: HTMLCanvasElement) {
  const off = { setClean(_share: number) {} };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return off;
  const ctx = canvas.getContext("2d");
  if (!ctx) return off;

  // 0.5 means "no grid data yet": a middling number of dots at a middling speed.
  let clean = 0.5;
  const speed = () => SPEED * (0.6 + clean * 0.8);

  let w = 0, h = 0, dots: Dot[] = [];
  let running = false, onScreen = true, raf = 0, last = 0;
  const rand = (n: number) => Math.floor(Math.random() * n);
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  const spawn = (): Dot => {
    const [dx, dy] = dirs[rand(4)];
    return { x: rand(Math.floor(w / CELL) + 1) * CELL, y: rand(Math.floor(h / CELL) + 1) * CELL, dx, dy, age: 0, life: 8 + Math.random() * 8, trail: [] };
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = box.clientWidth; h = box.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Only the space beside the text column gets dots, so narrow screens get few or none.
    const side = Math.max(0, w / 2 - CLEAR);
    const count = Math.round(((side * 2 * h) / 16000) * (0.5 + clean));
    dots = Array.from({ length: Math.min(count, 24) }, () => { const d = spawn(); d.age = Math.random() * d.life; return d; });
  };

  // How visible a point is: 0 inside the text column, rising to 1 beside it.
  const sideFade = (x: number) => Math.min(1, Math.max(0, (Math.abs(x - w / 2) - CLEAR) / FADE));

  // Move toward the next grid crossing, sometimes turning there.
  const advance = (d: Dot, dist: number) => {
    while (dist > 0) {
      const across = d.dx !== 0;
      const pos = across ? d.x : d.y;
      const dir = across ? d.dx : d.dy;
      const next = dir > 0 ? (Math.floor(pos / CELL) + 1) * CELL : (Math.ceil(pos / CELL) - 1) * CELL;
      const gap = Math.abs(next - pos);
      if (gap > dist) { if (across) d.x += dir * dist; else d.y += dir * dist; return; }
      if (across) d.x = next; else d.y = next;
      dist -= gap;
      if (Math.random() < 0.3) {
        const s = Math.random() < 0.5 ? 1 : -1;
        if (across) { d.dx = 0; d.dy = s; } else { d.dy = 0; d.dx = s; }
      }
    }
  };

  const frame = (now: number) => {
    raf = 0;
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, w, h);
    const color = getComputedStyle(box).getPropertyValue("--dots").trim() || "#2f6fb3";
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";

    dots.forEach((d, i) => {
      d.age += dt;
      advance(d, speed() * dt);
      if (d.age > d.life || d.x < -CELL || d.x > w + CELL || d.y < -CELL || d.y > h + CELL) dots[i] = d = spawn();
      d.trail.push([d.x + 0.5, d.y + 0.5, d.age]);
      while (d.trail.length > 1 && d.trail[0][2] < d.age - TRAIL) d.trail.shift();
      const life = Math.min(d.age, 1) * Math.min(d.life - d.age, 1);
      if (life <= 0) return;
      for (let k = 1; k < d.trail.length; k++) {
        const [x0, y0] = d.trail[k - 1], [x1, y1] = d.trail[k];
        ctx.globalAlpha = (k / d.trail.length) * 0.6 * life * sideFade(x1);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      ctx.globalAlpha = life * sideFade(d.x);
      ctx.beginPath(); ctx.arc(d.x + 0.5, d.y + 0.5, 2.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };

  const update = () => {
    const should = onScreen && !document.hidden;
    if (should === running) return;
    running = should;
    if (running && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };

  resize();
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", update);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }).observe(box);
  update();

  return {
    setClean(share: number) {
      clean = Math.min(1, Math.max(0, share));
      resize();
    },
  };
}
