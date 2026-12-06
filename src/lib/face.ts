// The ASCII portrait of Ishan, the avatar: ink characters on a paper tile, drawn from the photo's brightness grid
// (src/lib/face-data.ts, made by scripts/face.mjs). Pure functions, no DOM: the build renders the still portrait into
// the HTML and src/scripts/art.ts animates it. It types itself in from random characters, blinks now and then, and the
// pointer is a light that washes over it. ASCII only, as in the other scenes.
import { FACE } from './face-data';

export const COLS = FACE.cols;
export const ROWS = FACE.rows;
const ASPECT = FACE.line / 0.6; // a cell's height over its width

const RAMP = ' .:-=+*#%@'; // paper to ink
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hash = (x: number, y: number) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

// Ink per cell: the grey wall behind Ishan reads as paper, hair, glasses, beard and suit as ink.
const PAPER = 0.14; // brightness below 1 - PAPER starts to take ink
const GAMMA = 0.8; // under 1: mid-tones (skin, the shadows that make eyes, nose and mouth) take more ink
const INK = FACE.grid.map((row) => [...row].map((ch) => clamp((1 - parseInt(ch, 36) / 35 - PAPER) / (1 - PAPER)) ** GAMMA));

export type FaceScene = {
  t?: number; // seconds, for the scramble while typing in
  reveal?: number; // 0 = blank paper, 1 = the whole portrait; in between, a front of random characters runs down it
  blink?: number; // 0 open, 1 shut
  light?: { x: number; y: number } | null; // the pointer, in cells; null when it is nowhere near
};

const FRONT = 0.2; // how much of the reveal the scrambling front takes

export function face({ t = 0, reveal = 1, blink = 0, light = null }: FaceScene = {}): string {
  const lines: string[] = [];
  const shut = blink > 0.5;
  for (let r = 0; r < ROWS; r++) {
    let line = '';
    for (let c = 0; c < COLS; c++) {
      // Typing in: top to bottom, a little ragged.
      const th = (1 - FRONT) * (0.8 * (r / (ROWS - 1)) + 0.2 * hash(c, r));
      if (reveal < th) { line += ' '; continue; }
      if (reveal < th + FRONT) { line += RAMP[1 + Math.floor(hash(c + 97, r + Math.floor(t * 24)) * (RAMP.length - 1))]; continue; }

      let ink = INK[r][c];
      if (light) {
        // A soft, wide light: it lifts the ink on the side the pointer is on, more the closer it gets.
        const dx = c - light.x, dy = (r - light.y) * ASPECT;
        ink *= 1 - 0.7 * Math.exp(-(dx * dx + dy * dy) / (2 * 18 * 18));
      }
      let ch = RAMP[Math.round(ink * (RAMP.length - 1))];
      if (shut) for (const e of FACE.eyes) if (r === e.row && Math.abs(c - e.col) <= 2) ch = '-';
      line += ch;
    }
    lines.push(line);
  }
  return lines.join('\n');
}
