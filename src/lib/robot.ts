// The ASCII Android robot. Pure functions, no DOM: the build calls `frame` once for the static picture, and the browser
// calls it again on every animation tick. The robot is drawn with signed distance functions (SDFs), so the same maths runs
// in Node and in the page.
//
// Units: one character cell is 1 wide and ASPECT tall (Geist Mono advance 0.6em, line-height 1.2em: 1.2 / 0.6 = 2).
// The Android robot is reproduced or modified from work created and shared by Google and used according to terms
// described in the Creative Commons 3.0 Attribution License.

export const ASPECT = 2;

export type Mode = 'hero' | 'lost' | 'ocean';

export type Scene = {
  cols: number;
  rows: number;
  t: number; // seconds
  mode?: Mode;
  look?: { x: number; y: number }; // where the eyes look, -1..1 on each axis
  blink?: number; // 0 open, 1 shut
  wave?: number; // 0 arm down, 1 arm fully raised
  bubble?: string; // speech bubble text, '' for none
};

export type Frame = { fg: string; bg: string; mid?: string }; // mid: a third layer with its own colour (scenery)

// Ramps, sparse to dense. ASCII only: anything else falls back to another font with another width, and the row
// it sits in comes out shorter than the rest.
export const FG = ' .:-=+*#%@';
const BG = ' ..:';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// --- SDF primitives -----------------------------------------------------------------------------------------------------
const circle = (px: number, py: number, cx: number, cy: number, r: number) => Math.hypot(px - cx, py - cy) - r;

function box(px: number, py: number, x0: number, y0: number, x1: number, y1: number, r: number) {
  // rounded box from corners; r rounds every corner
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
  const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function capsule(px: number, py: number, ax: number, ay: number, bx: number, by: number, r: number) {
  const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h) - r;
}

// --- the robot ----------------------------------------------------------------------------------------------------------
type Rig = {
  cx: number; // centre line
  headY: number; // flat base of the head
  R: number; // head radius = half the body width
  bodyTop: number;
  bodyBot: number;
  armW: number;
  legLen: number;
  wave: number;
  look: { x: number; y: number };
  blink: number;
  antenna: number; // wiggle angle, radians
  tilt: number; // whole-head tilt, radians (lost mode)
  time: number;
  headOnly: boolean;
  eyes: boolean;
};

function robotSDF(px: number, py: number, k: Rig) {
  const { cx, R, bodyTop, bodyBot, armW } = k;
  const gap = 1.1;

  // Head: a half disc, tilted about its base centre.
  let hx = px - cx, hy = py - k.headY;
  if (k.tilt) {
    const c = Math.cos(-k.tilt), s = Math.sin(-k.tilt);
    [hx, hy] = [hx * c - hy * s, hx * s + hy * c];
  }
  let head = Math.max(circle(hx, hy, 0, 0, R), hy); // keep y <= 0
  // Antennae, leaning out from the top of the head.
  for (const side of [-1, 1]) {
    const a0 = side * (0.62 + k.antenna * side);
    const sx = Math.sin(a0) * (R - 1.2), sy = -Math.cos(a0) * (R - 1.2);
    const ex = Math.sin(a0) * (R + 4.2), ey = -Math.cos(a0) * (R + 4.2);
    head = Math.min(head, capsule(hx, hy, sx, sy, ex, ey, 0.75));
  }
  // Eyes, cut out of the head.
  const ex = k.look.x * 1.3, ey = k.look.y * 0.9;
  const eyeR = 1.9;
  for (const side of [-1, 1]) {
    if (!k.eyes) break;
    const dx = hx - (side * R * 0.42 + ex), dy = (hy - (-R * 0.45 + ey)) / Math.max(0.12, 1 - k.blink);
    head = Math.max(head, -(Math.hypot(dx, dy) - eyeR));
  }

  if (k.headOnly) return head;

  // Body: flat top, round bottom corners.
  let body = box(px, py, cx - R, bodyTop, cx + R, bodyBot, 0);
  body = Math.max(body, box(px, py, cx - R, bodyTop - 8, cx + R, bodyBot, R * 0.32));

  // Arms: the viewer's left arm hangs, the right one waves from its shoulder.
  const ax = cx - R - gap - armW / 2;
  const armTop = bodyTop + armW / 2;
  const armLen = (bodyBot - bodyTop) * 0.68;
  let arms = capsule(px, py, ax, armTop, ax, armTop + armLen, armW / 2);
  const sx = cx + R + gap + armW / 2;
  const ang = mix(0, 2.55, k.wave); // radians from hanging
  const flap = Math.sin(k.time * 9) * 0.32 * clamp((k.wave - 0.5) * 2);
  const a = ang + flap;
  arms = Math.min(arms, capsule(px, py, sx, armTop, sx + Math.sin(a) * armLen, armTop + Math.cos(a) * armLen, armW / 2));

  // Legs.
  let legs = Infinity;
  for (const side of [-1, 1]) {
    const lx = cx + side * R * 0.42;
    legs = Math.min(legs, capsule(px, py, lx, bodyBot - 2, lx, bodyBot + k.legLen - armW / 2, armW / 2));
  }

  return Math.min(head, body, arms, legs);
}

// --- text stamping ------------------------------------------------------------------------------------------------------
export function stamp(grid: string[][], row: number, col: number, text: string) {
  if (row < 0 || row >= grid.length) return;
  for (let i = 0; i < text.length; i++) {
    const c = col + i;
    if (c >= 0 && c < grid[row].length) grid[row][c] = text[i];
  }
}

export function bubble(fg: string[][], bg: string[][], row: number, rightCol: number, text: string, extra: string[][][] = []) {
  const w = text.length + 2;
  const col = rightCol - w - 1;
  const lines: [number, number, string][] = [
    [row, col, ' ' + '_'.repeat(w) + ' '],
    [row + 1, col, '( ' + text + ' )'],
    [row + 2, col, ' ' + '-'.repeat(w - 3) + '\\  '],
    [row + 3, col + w - 1, ' \\'],
  ];
  for (const [r, c, line] of lines) {
    stamp(fg, r, c, line);
    stamp(bg, r, c, ' '.repeat(line.length));
    for (const g of extra) stamp(g, r, c, ' '.repeat(line.length));
  }
}

// --- the frame ----------------------------------------------------------------------------------------------------------
export function frame(s: Scene): Frame {
  const { cols, rows, t } = s;
  const mode = s.mode ?? 'hero';
  const W = cols, H = rows * ASPECT;

  // Rig size and place.
  const R = Math.min(H * 0.25, W * 0.1);
  const cx = mode === 'lost' ? W * 0.5 : W * 0.66;
  const ground = H - 3.2;
  const armW = R * 0.42;
  const legLen = R * 0.62;
  const bodyH = R * 1.62;
  const bodyBot = ground - legLen;
  const bodyTop = bodyBot - bodyH;
  const k: Rig = {
    cx,
    R,
    headY: bodyTop - 1.1,
    bodyTop,
    bodyBot,
    armW,
    legLen,
    wave: mode === 'hero' ? clamp(s.wave ?? 0) : 0,
    look: s.look ?? { x: 0, y: 0 },
    blink: clamp(s.blink ?? 0),
    antenna: Math.sin(t * 1.7) * 0.05 + (mode === 'lost' ? 0.18 : 0),
    tilt: mode === 'lost' ? Math.sin(t * 0.8) * 0.12 - 0.14 : 0,
    time: t,
    headOnly: false,
    eyes: true,
  };
  const noEyes: Rig = { ...k, eyes: false };

  const L = { x: -0.55, y: -0.83 }; // light from the upper left
  const fg: string[][] = [];
  const bg: string[][] = [];
  const glowX = cx, glowY = (k.headY + bodyBot) / 2;

  for (let r = 0; r < rows; r++) {
    const fgRow: string[] = [];
    const bgRow: string[] = [];
    for (let c = 0; c < cols; c++) {
      const px = c + 0.5, py = (r + 0.5) * ASPECT;

      // Robot.
      const d = robotSDF(px, py, k);
      const cover = clamp(0.5 - d / 1.1);
      let ch = ' ';
      if (cover > 0.02) {
        const e = 0.6;
        const gx = robotSDF(px + e, py, k) - robotSDF(px - e, py, k);
        const gy = robotSDF(px, py + e, k) - robotSDF(px, py - e, k);
        const gl = Math.hypot(gx, gy) || 1;
        const depth = clamp(-d / (R * 0.45)); // 0 on the outline, 1 deep inside
        const edgeLight = ((gx / gl) * L.x + (gy / gl) * L.y) * (1 - depth); // lit rim facing the light
        const top = 1 - clamp((py - (k.headY - R)) / (H * 1.1)) * 0.35; // brighter at the top
        let b = (0.66 + 0.3 * edgeLight + 0.08 * depth) * top;
        b = clamp(b * mix(0.4, 1, cover));
        ch = FG[Math.max(1, Math.round(b * (FG.length - 1)))];
      }
      fgRow.push(ch);

      // Background: dark at the top, grey at the bottom, a soft glow behind the robot, a dither for texture.
      let g = clamp(py / H) * 0.55;
      g += 0.28 * Math.exp(-((px - glowX) ** 2 / (R * R * 7) + (py - glowY) ** 2 / (R * R * 9)));
      // floor shadow under the feet
      const fx = (px - cx) / (R * 1.9), fy = (py - ground) / 1.6;
      g -= 0.35 * Math.exp(-(fx * fx + fy * fy));
      const bayer = BAYER[r % 4][c % 4];
      let bch = ' ';
      const inSilhouette = cover <= 0.02 && robotSDF(px, py, noEyes) < 0;
      if (cover <= 0.02 && !inSilhouette) {
        const lvl = g * (BG.length - 1) + bayer - 0.5;
        bch = BG[clamp(Math.round(lvl), 0, BG.length - 1)];
        // a handful of slow twinkling stars in the upper half
        const star = hash(c, r);
        if (py < H * 0.45 && star > 0.987) bch = Math.sin(t * (1 + star * 2) + star * 40) > 0.2 ? '+' : '.';
      }
      bgRow.push(bch);
    }
    fg.push(fgRow);
    bg.push(bgRow);
  }

  if (s.bubble) {
    const headTopRow = Math.floor((k.headY - R) / ASPECT);
    if (mode === 'lost') {
      bubble(fg, bg, Math.max(0, headTopRow - 3), Math.round(cx - R * 0.6), s.bubble);
    } else {
      bubble(fg, bg, Math.max(0, headTopRow - 2), Math.round(cx - R - 2), s.bubble);
    }
  }

  return { fg: fg.map((r) => r.join('')).join('\n'), bg: bg.map((r) => r.join('')).join('\n') };
}

export const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

export function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

// --- the ocean (footer) -------------------------------------------------------------------------------------------------
// Waves in the background layer, the robot's head bobbing in the water in the foreground layer. Every click drops a drop:
// it falls, lands, and sends a ripple out both ways ("from each drop, doth the ocean rise").

export type Drop = { x: number; t0: number }; // x in columns, t0 in seconds (same clock as `t`)

export type OceanScene = {
  cols: number;
  rows: number;
  t: number;
  look?: { x: number; y: number };
  blink?: number;
  drops?: Drop[];
  robotX?: number; // 0..1 across the width
  robot?: boolean; // false: just the sea
  day?: boolean; // the light theme's evening: lit clouds, gulls, a sun setting into the sea; night: stars
};

const FALL = 0.45; // seconds a drop takes to fall

export function ocean(s: OceanScene): Frame {
  const { cols, rows, t } = s;
  const W = cols, H = rows * ASPECT;
  const level = H * 0.6;
  const drops = s.drops ?? [];

  const surface = (x: number) => {
    let y =
      level +
      2.3 * Math.sin(x * 0.07 + t * 1.15) +
      1.3 * Math.sin(x * 0.17 - t * 0.85 + 1.7) +
      0.6 * Math.sin(x * 0.41 + t * 1.9 + 0.4);
    for (const d of drops) {
      const age = t - d.t0 - FALL;
      if (age < 0) continue;
      const dist = Math.abs(x - d.x);
      const front = age * 22;
      const amp = 2.6 * Math.exp(-age * 1.1);
      y -= amp * Math.exp(-(((dist - front) / 3.2) ** 2)) * Math.cos((dist - front) * 0.9);
      y += 1.6 * Math.exp(-age * 5) * Math.exp(-((dist / 2.2) ** 2)); // the dip where it lands
    }
    return y;
  };

  // The head, floating: it rides the swell under it and tilts with the slope.
  const R = Math.min(H * 0.22, 9);
  const cx = W * (s.robotX ?? 0.91);
  const sy = surface(cx);
  const slope = (surface(cx + R) - surface(cx - R)) / (2 * R);
  const k: Rig = {
    cx, R, headY: sy + R * 0.18, bodyTop: 0, bodyBot: 0, armW: 1, legLen: 0, wave: 0,
    look: s.look ?? { x: 0, y: 0 }, blink: clamp(s.blink ?? 0), antenna: Math.sin(t * 2.1) * 0.08,
    tilt: Math.atan(slope) * 0.9, time: t, headOnly: true, eyes: true,
  };
  const noEyes: Rig = { ...k, eyes: false };

  const fg: string[][] = [];
  const bg: string[][] = [];
  const mid: string[][] = []; // sky: stars at night, clouds and gulls by day
  const day = !!s.day;
  const surf: number[] = [];
  const gullX = ((t * 6) % (W + 40)) - 20, gullY = level * 0.42 + Math.sin(t * 0.7) * 1.5;
  const cloud = (px: number, py: number) => {
    let v = 0;
    for (const [x0, y0, sc, sp] of [[20, 0.22, 1, 0.9], [95, 0.12, 0.8, 0.6], [150, 0.3, 0.9, 1.1]]) {
      const x = ((x0 + t * sp) % (W + 50)) - 25;
      const dx = (px - x) / (13 * sc), dy = (py - level * y0) / (3 * sc);
      v = Math.max(v, Math.exp(-(dx * dx + dy * dy) * 2));
    }
    return v;
  };
  for (let c = 0; c < cols; c++) surf.push(surface(c + 0.5));

  for (let r = 0; r < rows; r++) {
    const fgRow: string[] = [];
    const bgRow: string[] = [];
    const midRow: string[] = [];
    for (let c = 0; c < cols; c++) {
      const px = c + 0.5, py = (r + 0.5) * ASPECT;
      const y0 = surf[c];
      let mch = ' ';
      const depth = py - y0;
      let ch = ' ';
      let bch = ' ';

      if (depth < 0) {
        // Above water: the head, and a few stars.
        const d = s.robot === false ? Infinity : robotSDF(px, py, k);
        const cover = clamp(0.5 - d / 1.1);
        if (cover > 0.02) {
          const e = 0.6;
          const gx = robotSDF(px + e, py, k) - robotSDF(px - e, py, k);
          const gy = robotSDF(px, py + e, k) - robotSDF(px, py - e, k);
          const gl = Math.hypot(gx, gy) || 1;
          const inner = clamp(-d / (R * 0.45));
          const b = clamp((0.66 + 0.3 * ((gx / gl) * -0.55 + (gy / gl) * -0.83) * (1 - inner)) * mix(0.4, 1, cover));
          ch = FG[Math.max(1, Math.round(b * (FG.length - 1)))];
        } else if (s.robot === false || robotSDF(px, py, noEyes) >= 0) {
          const star = hash(c, r);
          if (depth > -1.2) bch = '.'; // spray just above the crest
          else if (!day && py < level * 0.7 && star > 0.985) mch = Math.sin(t * (1 + star * 2) + star * 40) > 0.2 ? '+' : '.';
          else if (day) {
            const cl = cloud(px, py);
            if (cl > 0.2) mch = ' .:oO'[clamp(Math.round(cl * 4 + BAYER[r % 4][c % 4] - 0.5), 1, 4)];
            if (Math.abs(py - gullY) < 1 && (Math.abs(px - gullX) < 0.6 || Math.abs(px - gullX - 4) < 0.6)) mch = Math.sin(t * 7) > 0 ? 'v' : '-';
          }
        }
      } else if (depth < 1.6) {
        // The crest line, drawn by slope.
        const sl = surf[Math.min(cols - 1, c + 1)] - surf[Math.max(0, c - 1)];
        bch = sl < -0.9 ? '/' : sl > 0.9 ? '\\' : depth < 0.7 ? '~' : '-';
      } else {
        // Under the surface: drifting ripples that thin out with depth.
        const ripple = 0.5 + 0.5 * Math.sin(px * 0.32 + py * 0.9 - t * 2.2 + Math.sin(px * 0.05 + t * 0.4) * 2);
        const v = clamp(Math.exp(-depth / 14) * (0.45 + 0.55 * ripple)) + BAYER[r % 4][c % 4] * 0.3 - 0.1;
        bch = ' .-~='[clamp(Math.round(v * 4), 0, 4)];
      }

      // Evening: the sun half sunk on the horizon, and its reflection shimmering down the water toward you.
      if (day) {
        const sx = W * 0.2, sr = 7.5;
        const ds = Math.hypot(px - sx, (py - level) * 1.05);
        if (depth < 0 && ds < sr) { mch = ds < sr * 0.55 ? '@' : ds < sr * 0.85 ? '%' : '*'; bch = ' '; }
        else if (depth > 1 && Math.abs(px - sx) < sr * 0.8 + depth * 0.45) {
          const flick = hash(c, r + Math.floor(t * 5)) ;
          const fade = Math.exp(-depth / 16) * (1 - Math.abs(px - sx) / (sr * 0.8 + depth * 0.45));
          if (flick < fade * 1.4) { mch = flick < fade * 0.5 ? '=' : '-'; bch = ' '; }
        }
      }

      // A falling drop.
      for (const d of drops) {
        const a = t - d.t0;
        if (a < 0 || a > FALL) continue;
        const dy = (a / FALL) ** 2 * surface(d.x);
        if (Math.abs(px - d.x) < 0.6 && Math.abs(py - dy) < 1.1) { ch = 'o'; bch = ' '; }
      }
      fgRow.push(ch);
      bgRow.push(ch !== ' ' ? ' ' : bch);
      midRow.push(ch !== ' ' || bch !== ' ' ? ' ' : mch);
    }
    fg.push(fgRow);
    bg.push(bgRow);
    mid.push(midRow);
  }
  return { fg: fg.map((r) => r.join('')).join('\n'), bg: bg.map((r) => r.join('')).join('\n'), mid: mid.map((r) => r.join('')).join('\n') };
}
