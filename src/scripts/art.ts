// Animates every [data-art] scene at about 24 frames a second, only while it is on screen, the tab is visible and motion
// is on (reduced motion, or the pause button, leaves the still frame from the build).
//   hero:  the robot waves every 8 s with a line of text, blinks, watches the pointer; a click makes it wave at once.
//   ocean: waves, the robot's head bobbing in them; a click drops a drop that ripples out.
//   lost:  the 404 robot, head tilted, looking around.
import { frame, ocean, type Drop, type Mode } from '../lib/robot';

const LINES = ['hello, world', 'hi, i build backends', 'all tests green', 'scroll down ↓'];
const POKES = ['hey!', 'that tickles', 'ship it?', 'git push --no-force'];
const LOST = ['where am i?', '404?', 'this is not a page'];
const FPS = 24;

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const paused = () => reduced.matches || document.documentElement.dataset.motion === 'off';

const pointer = { x: 0, y: 0, seen: false };
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = true; }, { passive: true });

function animate(el: HTMLElement) {
  const mode = (el.dataset.art ?? 'hero') as Mode;
  const cols = +(el.dataset.cols ?? 160);
  const rows = +(el.dataset.rows ?? 40);
  const [bgPre, fgPre] = el.querySelectorAll('pre');
  const start = performance.now();
  const look = { x: mode === 'hero' ? -0.7 : 0, y: 0 };
  const drops: Drop[] = [];
  let visible = false;
  let raf = 0;
  let last = 0;
  let t = 0;
  let nextBlink = 1.5 + Math.random() * 2;
  let blinkAt = -1;
  let poke = { at: -99, line: '' };

  // Where the robot sits on screen, for aiming its eyes.
  const anchor = () => {
    const r = bgPre.getBoundingClientRect(); // the layer can be wider than the box on phones
    const fx = mode === 'hero' ? 0.66 : mode === 'ocean' ? 0.88 : 0.5;
    const fy = mode === 'ocean' ? 0.45 : 0.4;
    return { x: r.left + r.width * fx, y: r.top + r.height * fy, w: r.width, h: r.height };
  };

  function draw() {
    // Eyes: toward the pointer when there is one, otherwise a slow idle drift.
    const a = anchor();
    let tx: number, ty: number;
    if (pointer.seen && mode !== 'lost') {
      tx = Math.max(-1, Math.min(1, (pointer.x - a.x) / (a.w * 0.4)));
      ty = Math.max(-1, Math.min(1, (pointer.y - a.y) / (a.h * 0.8)));
    } else {
      tx = Math.sin(t * 0.7) * 0.8;
      ty = Math.sin(t * 0.43) * 0.4;
    }
    look.x += (tx - look.x) * 0.18;
    look.y += (ty - look.y) * 0.18;

    if (t > nextBlink) { blinkAt = t; nextBlink = t + 2.5 + Math.random() * 3; }
    const bt = t - blinkAt;
    const blink = bt >= 0 && bt < 0.15 ? Math.sin((bt / 0.15) * Math.PI) : 0;

    let f;
    if (mode === 'ocean') {
      while (drops.length && t - drops[0].t0 > 4) drops.shift();
      f = ocean({ cols, rows, t, look, blink, drops, robot: el.dataset.robot !== 'off' });
    } else {
      let wave = 0;
      let bubble = '';
      if (mode === 'hero') {
        const c = (t + 1) % 8; // starts mid-wave, matching the still frame
        wave = c < 0.4 ? c / 0.4 : c < 3.2 ? 1 : c < 3.7 ? 1 - (c - 3.2) / 0.5 : 0;
        if (wave > 0.6) bubble = LINES[Math.floor((t + 1) / 8) % LINES.length];
        const p = t - poke.at; // a click: wave now, whatever the cycle says
        if (p < 2.2) {
          const w = p < 0.3 ? p / 0.3 : p < 1.8 ? 1 : 1 - (p - 1.8) / 0.4;
          wave = Math.max(wave, w);
          bubble = w > 0.6 ? poke.line : bubble;
        }
        wave = wave * wave * (3 - 2 * wave);
      } else if (mode === 'lost') {
        bubble = LOST[Math.floor(t / 4) % LOST.length];
      }
      f = frame({ cols, rows, t, mode, look, blink, wave, bubble });
    }
    bgPre.textContent = f.bg;
    fgPre.textContent = f.fg;
  }

  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    if (now - last < 1000 / FPS) return;
    last = now;
    t = (now - start) / 1000;
    draw();
  }

  const run = () => {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden && !paused()) raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(el);
  document.addEventListener('visibilitychange', run);
  document.addEventListener('motionchange', run);
  reduced.addEventListener('change', run);

  // Clicks: a wave from the robot, or a drop into the sea. Nothing to do while paused.
  el.addEventListener('click', (e) => {
    if (paused()) return;
    if (mode === 'hero') {
      poke = { at: t, line: POKES[Math.floor(Math.random() * POKES.length)] };
    } else if (mode === 'ocean') {
      const r = bgPre.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * cols;
      if (drops.length < 6) drops.push({ x, t0: t });
    }
  });
}

document.querySelectorAll<HTMLElement>('[data-art]').forEach(animate);
