// Animates every [data-art] scene: the robot waves, blinks, says things and watches the pointer. Runs only while the
// scene is on screen and the tab is visible, at about 24 frames a second. With reduced motion it does nothing: the still
// frame from the build stays.
import { frame, type Mode } from '../lib/robot';

const LINES = ['hello, world', 'hi, i build backends', 'all tests green', 'scroll down ↓'];
const LOST = ['where am i?', '404?', 'this is not a page'];
const FPS = 24;

const pointer = { x: -1e4, y: -1e4, seen: false };
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = true; }, { passive: true });

function animate(el: HTMLElement) {
  const mode = (el.dataset.art ?? 'hero') as Mode;
  const cols = +(el.dataset.cols ?? 160);
  const rows = +(el.dataset.rows ?? 40);
  const [bgPre, fgPre] = el.querySelectorAll('pre');
  const start = performance.now();
  const look = { x: mode === 'hero' ? -0.7 : 0, y: 0 };
  let visible = false;
  let raf = 0;
  let last = 0;
  let nextBlink = 1.5 + Math.random() * 2;
  let blinkAt = -1;
  let riseFrom = -1;

  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    if (now - last < 1000 / FPS) return;
    last = now;
    const t = (now - start) / 1000;

    // Eyes: toward the pointer when there is one, otherwise a slow idle drift.
    const r = bgPre.getBoundingClientRect(); // the layer can be wider than the box on phones
    const robotX = r.left + r.width * (mode === 'hero' ? 0.66 : 0.5);
    const robotY = r.top + r.height * (mode === 'peek' ? 0.9 : 0.4);
    let tx: number, ty: number;
    if (pointer.seen && mode !== 'lost') {
      tx = Math.max(-1, Math.min(1, (pointer.x - robotX) / (r.width * 0.4)));
      ty = Math.max(-1, Math.min(1, (pointer.y - robotY) / (r.height * 0.8)));
    } else {
      tx = Math.sin(t * 0.7) * 0.8;
      ty = Math.sin(t * 0.43) * 0.4;
    }
    look.x += (tx - look.x) * 0.18;
    look.y += (ty - look.y) * 0.18;

    // Blink every few seconds, for about a seventh of a second.
    if (t > nextBlink) { blinkAt = t; nextBlink = t + 2.5 + Math.random() * 3; }
    const bt = t - blinkAt;
    const blink = bt >= 0 && bt < 0.15 ? Math.sin((bt / 0.15) * Math.PI) : 0;

    // Wave once every 8 s, with a line of text while the arm is up.
    let wave = 0;
    let bubble = '';
    if (mode === 'hero') {
      const cycle = Math.floor((t + 1) / 8);
      const c = (t + 1) % 8; // starts mid-wave, matching the still frame
      wave = c < 0.4 ? c / 0.4 : c < 3.2 ? 1 : c < 3.7 ? 1 - (c - 3.2) / 0.5 : 0;
      wave = wave * wave * (3 - 2 * wave);
      if (wave > 0.6) bubble = LINES[cycle % LINES.length];
    } else if (mode === 'lost') {
      bubble = LOST[Math.floor(t / 4) % LOST.length];
    }

    let rise = 1;
    if (mode === 'peek') {
      if (riseFrom < 0) riseFrom = t;
      const p = Math.min(1, (t - riseFrom) / 0.9);
      rise = 1 - Math.pow(1 - p, 3);
    }

    const f = frame({ cols, rows, t, mode, look, blink, wave, bubble, rise });
    bgPre.textContent = f.bg;
    fgPre.textContent = f.fg;
  }

  const run = () => {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden) raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(el);
  document.addEventListener('visibilitychange', run);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll<HTMLElement>('[data-art]').forEach(animate);
}
