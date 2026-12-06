// Animates every [data-art] scene, only while it is on screen, the tab is visible and motion is on (reduced motion, or
// the pause button, leaves the still frames from the build). Each scene has a night and a day variant; only the one the
// theme shows is drawn.
//   sky:   the sun watches the pointer, blinks, says a line now and then; a click sets off a flare and a remark.
//   ocean: waves, the robot's head bobbing in them; a click drops a drop that ripples out.
//   lost:  the 404 robot, head tilted, looking around.
import { frame, ocean, type Drop } from '../lib/robot';
import { sky, SUN, type Flare } from '../lib/sky';

const LINES = {
  night: ['still up?', 'one more commit?', 'the stars are out', 'go to sleep, ishan'],
  day: ['good evening', 'golden hour', 'wrap it up?', 'one last deploy?'],
};
const POKES = {
  night: ['five more minutes...', 'too bright?', 'hey, i was asleep', '*yawn*'],
  day: ['hey!', 'that tickles', 'i was setting', 'five more minutes'],
};
const LOST = ['where am i?', '404?', 'this is not a page'];

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const paused = () => reduced.matches || root.dataset.motion === 'off';
const isDay = () => root.dataset.theme === 'light';
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
// Phones get fewer frames: the scenes are pretty at 20 fps and the battery is not.
const FPS = matchMedia('(max-width: 560px)').matches ? 20 : 24;

const pointer = { x: 0, y: 0, seen: false };
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = true; }, { passive: true });

function animate(el: HTMLElement) {
  const mode = el.dataset.art as 'sky' | 'ocean' | 'lost';
  const cols = +(el.dataset.cols ?? 160);
  const rows = +(el.dataset.rows ?? 40);
  const scenes = new Map<string, HTMLPreElement[]>();
  el.querySelectorAll<HTMLElement>('.art__scene').forEach((s) => scenes.set(s.dataset.variant!, [...s.querySelectorAll('pre')]));
  const start = performance.now();
  const look = { x: 0, y: 0 };
  const drops: Drop[] = [];
  const flares: Flare[] = [];
  let visible = false;
  let raf = 0;
  let last = 0;
  let t = 0;
  let nextBlink = 1.5 + Math.random() * 2;
  let blinkAt = -1;
  let said = { at: -99, line: '' };
  let nextLine = 4;

  // The visible window of columns (phones zoom in on part of the scene), from the CSS that sets it.
  let win = { c0: 0, c1: cols };
  const measure = () => {
    const cs = getComputedStyle(el);
    const view = parseFloat(cs.getPropertyValue('--view')) || cols;
    const shift = parseFloat(cs.getPropertyValue('--shift')) || 0;
    win = { c0: Math.max(0, Math.floor(shift) - 1), c1: Math.min(cols, Math.ceil(shift + view) + 1) };
  };
  measure();
  addEventListener('resize', measure, { passive: true });

  const layers = () => {
    const v = scenes.get('always') ?? scenes.get(isDay() ? 'day' : 'night')!;
    return v;
  };

  // Where the face is on screen, for aiming the eyes.
  const anchor = () => {
    const r = layers()[0].getBoundingClientRect(); // the layer can be wider than the box on phones
    const fx = mode === 'sky' ? SUN.x : mode === 'ocean' ? 0.91 : 0.5;
    const fy = mode === 'sky' ? (isDay() ? SUN.yEvening : SUN.y) : mode === 'ocean' ? 0.45 : 0.4;
    return { x: r.left + r.width * fx, y: r.top + r.height * fy, w: r.width, h: r.height };
  };

  function draw() {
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
    const day = isDay();

    let f;
    if (mode === 'sky') {
      if (t > nextLine) { said = { at: t, line: pick(LINES[day ? 'day' : 'night']) }; nextLine = t + 11 + Math.random() * 5; }
      while (flares.length && t - flares[0].t0 > 3) flares.shift();
      const bubble = t - said.at < 2.8 ? said.line : '';
      f = sky({ cols, rows, t, day, look, blink, flares, bubble, cols0: win.c0, cols1: win.c1 });
    } else if (mode === 'ocean') {
      while (drops.length && t - drops[0].t0 > 4) drops.shift();
      f = ocean({ cols, rows, t, look, blink, drops, day, robot: el.dataset.robot !== 'off' });
    } else {
      f = frame({ cols, rows, t, mode: 'lost', look, blink, bubble: LOST[Math.floor(t / 4) % LOST.length] });
    }
    const [bg, mid, fg] = layers();
    bg.textContent = f.bg;
    mid.textContent = f.mid ?? '';
    fg.textContent = f.fg;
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

  el.addEventListener('click', (e) => {
    if (paused()) return;
    if (mode === 'sky') {
      if (flares.length < 4) flares.push({ t0: t });
      said = { at: t, line: pick(POKES[isDay() ? 'day' : 'night']) };
      nextLine = t + 9;
    } else if (mode === 'ocean') {
      const r = layers()[0].getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * cols;
      if (drops.length < 6) drops.push({ x, t0: t });
    }
  });
}

document.querySelectorAll<HTMLElement>('[data-art]').forEach(animate);
