// The hero: an ASCII sun over a mountain ridge. Night in the dark theme (stars, the odd shooting star, a sleepy sun),
// evening in the light theme (the sun low and sinking behind the far ridge, lit clouds, birds heading home). `day` in the
// code means the light theme's scene. Like the robot, the sun watches the pointer and blinks;
// a click sets off a flare that rings outward, and it says something.
//
// Three layers, each with its own colour in CSS: `bg` sky (stars or clouds), `mid` the mountains and birds, `fg` the sun.
// Units as in robot.ts: a cell is 1 wide and ASPECT tall.
import { ASPECT, BAYER, FG, bubble, clamp, hash, mix, type Frame } from './robot';

export type Flare = { t0: number };

export type SkyScene = {
  cols: number;
  rows: number;
  t: number;
  day: boolean;
  look?: { x: number; y: number };
  blink?: number;
  flares?: Flare[];
  bubble?: string;
  cols0?: number; // only columns cols0..cols1 are drawn (phones show a window of the scene)
  cols1?: number;
};

export const SUN = { x: 0.68, y: 0.36, yEvening: 0.5 }; // the sun's centre, as fractions of the box; lower in the evening

// Mountain ridges: a far one and a near one, with sharp peaks (|sin| folds) over smooth swells.
function ridge(x: number, H: number, far: boolean) {
  if (far) return H * 0.7 - 7 * Math.abs(Math.sin(x * 0.045 + 1.2)) - 3.5 * Math.abs(Math.sin(x * 0.13 + 0.4)) - 1.2 * Math.sin(x * 0.37);
  return H * 0.84 - 5 * Math.abs(Math.sin(x * 0.03 + 3.1)) - 2.5 * Math.abs(Math.sin(x * 0.11 + 2)) - 0.8 * Math.sin(x * 0.5);
}

// A ray is drawn with the character that points its way: by angle in 45° steps, y pointing down.
const RAY_CHARS = ['-', '\\', '|', '/'];

export function sky(s: SkyScene): Frame {
  const { cols, rows, t, day } = s;
  const W = cols, H = rows * ASPECT;
  const c0 = s.cols0 ?? 0, c1 = s.cols1 ?? cols;
  const cx = W * SUN.x, cy = H * (day ? SUN.yEvening : SUN.y);
  const R = Math.min(H * 0.16, 13) * (day ? 1.12 : 1); // the evening sun looks bigger, low on the horizon
  const look = s.look ?? { x: 0, y: 0 };
  const blink = clamp(s.blink ?? 0);
  const flares = s.flares ?? [];
  const spin = t * 0.07;
  const RAYS = 16;

  // Flare: the newest one drives a ring and a burst of longer rays.
  let burst = 0;
  for (const f of flares) burst = Math.max(burst, Math.exp(-(t - f.t0) * 2.2));

  const fg: string[][] = [], mid: string[][] = [], bg: string[][] = [];
  const farY: number[] = [], nearY: number[] = [];
  for (let c = 0; c < cols; c++) { farY.push(ridge(c + 0.5, H, true)); nearY.push(ridge(c + 0.5, H, false)); }

  // Clouds (day): a few soft blobs drifting right, wrapping round.
  const clouds = [
    { x: 18, y: H * 0.18, s: 1.0, v: 1.1 },
    { x: 70, y: H * 0.1, s: 0.75, v: 0.8 },
    { x: 128, y: H * 0.24, s: 0.9, v: 1.3 },
    { x: 205, y: H * 0.14, s: 1.1, v: 0.95 },
  ].map((k) => ({ ...k, x: ((k.x + t * k.v) % (W + 60)) - 30 }));
  const cloudAt = (px: number, py: number) => {
    let v = 0;
    for (const k of clouds) {
      const dx = (px - k.x) / (14 * k.s), dy = (py - k.y) / (4.2 * k.s);
      const lobes = Math.exp(-(dx * dx + dy * dy) * 2) + 0.7 * Math.exp(-(((px - k.x - 6 * k.s) / (7 * k.s)) ** 2 + ((py - k.y + 2.4 * k.s) / (3.4 * k.s)) ** 2) * 2);
      v = Math.max(v, lobes);
    }
    return v;
  };

  // Birds (day) and a shooting star (night): one at a time, on a loop.
  const birdT = t % 14, birdX = -6 + birdT * 13, birdY = H * 0.2 + Math.sin(t * 0.9) * 2;
  const starT = t % 9, starOn = !day && starT < 1.1;
  const sx0 = W * 0.18 + ((Math.floor(t / 9) * 37) % 50), sy0 = 3;
  const sHead = { x: sx0 + starT * 34, y: sy0 + starT * 15 };

  for (let r = 0; r < rows; r++) {
    const fgRow: string[] = [], midRow: string[] = [], bgRow: string[] = [];
    for (let c = 0; c < cols; c++) {
      if (c < c0 || c >= c1) { fgRow.push(' '); midRow.push(' '); bgRow.push(' '); continue; }
      const px = c + 0.5, py = (r + 0.5) * ASPECT;
      let f = ' ', m = ' ', b = ' ';
      const dx = px - cx, dy = py - cy;
      const d = Math.hypot(dx, dy);

      // --- the sun ---
      if (d < R + 0.6) {
        const cover = clamp(R + 0.6 - d);
        // Face: two eyes (sleepy at night: the lids cover their tops) and a smile, cut out of the disc.
        const ex = look.x * R * 0.1, ey = look.y * R * 0.07;
        let hole = false;
        for (const side of [-1, 1]) {
          const ox = px - (cx + side * R * 0.34 + ex), oy = py - (cy - R * 0.14 + ey);
          const open = Math.max(0.12, 1 - blink) * (day ? 0.8 : 0.55); // evening: drowsy, night: half asleep
          const lid = day ? -Infinity : (cy - R * 0.14 + ey) - R * 0.03; // night: nothing above the lid
          if (Math.hypot(ox, oy / open) < R * 0.14 && py > lid) hole = true;
        }
        const sm = Math.hypot(px - cx - ex * 0.6, py - (cy + R * 0.02) - ey * 0.6);
        const ang = Math.atan2(py - (cy + R * 0.02), px - cx);
        if (Math.abs(sm - R * 0.42) < R * 0.07 && ang > 0.45 && ang < Math.PI - 0.45) hole = true;
        if (!hole && cover > 0.05) {
          // Limb darkening, a highlight to the upper left, and a slow shimmer.
          const rr = d / R;
          let v = 0.95 - 0.35 * rr * rr + 0.15 * clamp(-(dx * 0.6 + dy * 0.8) / R) + 0.05 * Math.sin(px * 0.8 + py * 0.6 + t * 3);
          v = clamp(v * mix(0.5, 1, cover));
          f = FG[Math.max(2, Math.round(v * (FG.length - 1)))];
        }
      } else {
        // Corona: a breathing glow just outside the disc.
        const pulse = 0.85 + 0.15 * Math.sin(t * 1.6);
        const glow = Math.exp(-(d - R) / (R * 0.22)) * pulse;
        if (glow > 0.35) f = glow > 0.75 ? ':' : '.';
        // Rays: sixteen spokes turning slowly, each breathing on its own; drawn with the character that points their way.
        const a = Math.atan2(dy, dx) - spin;
        const k = Math.round((a * RAYS) / (2 * Math.PI));
        const off = a - (k * 2 * Math.PI) / RAYS;
        const len = R * (2.05 + 0.2 * Math.sin(t * 1.9 + k * 1.7) + 0.55 * burst) - (k % 2 ? R * 0.4 : 0);
        if (Math.abs(off) * d < 0.8 && d > R * 1.3 && d < len) {
          const dir = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 4) + 4) % 4;
          f = RAY_CHARS[dir];
        }
        // Flares: a ring running outward from the sun.
        for (const fl of flares) {
          const age = t - fl.t0;
          const ring = R * 1.15 + age * 26;
          if (age > 0 && Math.abs(d - ring) < 0.9 && hash(c, r) < Math.exp(-age * 1.4)) f = hash(r, c) > 0.5 ? '*' : '+';
        }
      }

      // --- mountains (mid layer): ridge lines drawn by slope, fill getting denser toward the bottom ---
      const yf = farY[c], yn = nearY[c];
      const slope = (arr: number[]) => arr[Math.min(cols - 1, c + 1)] - arr[Math.max(0, c - 1)];
      if (py >= yn - 0.9) {
        if (py < yn + 1.1) { const sl = slope(nearY); m = sl < -0.8 ? '/' : sl > 0.8 ? '\\' : '_'; }
        else if (day) { const dd = py - yn; m = BAYER[r % 4][c % 4] < 0.4 + dd / 30 ? (dd < 4 ? ':' : dd < 9 ? '=' : '+') : '.'; } // day: sunlit hills, denser with depth
        else m = BAYER[r % 4][c % 4] < 0.1 + (py - yn) / 45 ? ':' : BAYER[r % 4][c % 4] < 0.3 ? '.' : ' ';
      } else if (py >= yf - 0.9) {
        if (py < yf + 1.1) { const sl = slope(farY); m = sl < -0.8 ? '/' : sl > 0.8 ? '\\' : '_'; }
        else if (day) m = BAYER[r % 4][c % 4] < 0.3 + (py - yf) / 40 ? ':' : BAYER[r % 4][c % 4] < 0.75 ? '.' : ' ';
        else m = BAYER[r % 4][c % 4] < 0.06 + (py - yf) / 90 ? '.' : ' ';
      }
      if (py >= yf - 0.9) f = ' '; // the sun and its rays sit behind the hills, never in front

      // --- sky (bg layer) ---
      if (f === ' ' && m === ' ') {
        if (day) {
          const cl = cloudAt(px, py);
          if (cl > 0.18) b = ' .:oO@'[clamp(Math.round(cl * 5 + BAYER[r % 4][c % 4] - 0.5), 1, 5)];
        } else if (py < yf - 1) {
          const h = hash(c, r);
          if (h > 0.982) b = Math.sin(t * (0.8 + h * 2.5) + h * 50) > 0.1 ? (h > 0.996 ? '*' : '+') : '.';
          else if (h > 0.972) b = '.';
          // the faint haze above the hills
          else if (py > yf - 8 && BAYER[r % 4][c % 4] < (py - (yf - 8)) / 60) b = '.';
        }
      }
      // A bird (two flapping wings) or the shooting star with its tail.
      if (day && Math.abs(py - birdY) < 1 && (Math.abs(px - birdX) < 0.6 || Math.abs(px - birdX - 5) < 0.6)) m = Math.sin(t * 8) > 0 ? 'v' : '-';
      if (starOn) {
        const along = (px - sHead.x) * 0.92 + (py - sHead.y) * 0.4;
        const across = Math.abs(-(px - sHead.x) * 0.4 + (py - sHead.y) * 0.92);
        if (across < 0.8 && along < 0.5 && along > -14) b = along > -1.5 ? '*' : along > -7 ? '-' : '.';
      }

      fgRow.push(f);
      midRow.push(m);
      bgRow.push(f !== ' ' ? ' ' : b);
    }
    fg.push(fgRow); mid.push(midRow); bg.push(bgRow);
  }

  if (s.bubble) bubble(fg, bg, Math.max(0, Math.floor((cy - R * 1.9) / ASPECT)), Math.round(cx - R * 1.6), s.bubble, [mid]);

  return { fg: fg.map((x) => x.join('')).join('\n'), mid: mid.map((x) => x.join('')).join('\n'), bg: bg.map((x) => x.join('')).join('\n') };
}
