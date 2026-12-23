// The Countess's castle and the moon, seen only on the title screen
// (GAME_DESIGN.md §7). Both are generated: towers with pointed roofs, walls
// with crenellations, a few lit windows; a pale moon with craters.

import { rasterize } from '../lib/pixelart.js';

const WIDTH = 150;
const HEIGHT = 92;

// Towers from back to front: centre x, width, wall height, roof height.
const TOWERS = [
  { x: 22, w: 9, h: 30, roof: 11 },
  { x: 128, w: 9, h: 34, roof: 12 },
  { x: 44, w: 13, h: 46, roof: 16 },
  { x: 106, w: 13, h: 42, roof: 15 },
  { x: 75, w: 21, h: 60, roof: 22 },
  { x: 60, w: 7, h: 36, roof: 10 },
  { x: 91, w: 7, h: 38, roof: 11 },
];
// Curtain walls between towers: from x to x, height.
const WALLS = [
  { from: 14, to: 136, h: 18 },
  { from: 36, to: 114, h: 26 },
];

const PALETTE = {
  b: '#1b1a3a', // stone
  l: '#2e3566', // moonlit edge (the moon is on the right)
  d: '#121028', // roof
  L: '#262a52', // moonlit roof edge
  w: '#ffb45e', // lit window
  r: '#ff4d6a', // red-lit window
  k: '#0d0b1f', // dark window
};

function blank() {
  return Array.from({ length: HEIGHT }, () => new Array(WIDTH).fill('.'));
}

function put(grid, x, y, c) {
  if (x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT) grid[y][x] = c;
}

function wall(grid, from, to, h) {
  const top = HEIGHT - h;
  for (let x = from; x <= to; x++) {
    // Crenellations: 2 up, 2 down.
    const merlon = Math.floor((x - from) / 2) % 2 === 0;
    for (let y = merlon ? top - 2 : top; y < HEIGHT; y++) put(grid, x, y, x === to ? 'l' : 'b');
  }
}

function tower(grid, { x, w, h, roof }, index) {
  const left = x - (w >> 1);
  const right = left + w - 1;
  const top = HEIGHT - h;
  for (let yy = top; yy < HEIGHT; yy++) {
    for (let xx = left; xx <= right; xx++) put(grid, xx, yy, xx >= right - 1 ? 'l' : 'b');
  }
  // Pointed roof, one pixel wider than the tower on each side.
  for (let r = 0; r < roof; r++) {
    const half = Math.round(((w >> 1) + 1) * (r / (roof - 1)));
    const y = top - roof + r;
    for (let xx = x - half; xx <= x + half; xx++) put(grid, xx, y, xx >= x + half - 1 && half > 0 ? 'L' : 'd');
  }
  put(grid, x, top - roof - 1, 'd'); // spire tip
  // Windows: narrow slits every 9 px, a fixed pattern of lit and dark ones.
  for (let yy = top + 5, n = 0; yy < HEIGHT - 6; yy += 9, n++) {
    const kind = (index * 7 + n * 3) % 5;
    const c = kind === 0 ? 'r' : kind < 3 ? 'w' : 'k';
    put(grid, x, yy, c);
    put(grid, x, yy + 1, c);
    if (w >= 13) {
      const side = (index + n) % 3 === 0 ? 'w' : 'k';
      put(grid, x - 4, yy + 3, side);
      put(grid, x - 4, yy + 4, side);
    }
  }
}

function buildCastle() {
  const grid = blank();
  for (const w of WALLS) wall(grid, w.from, w.to, w.h);
  TOWERS.forEach((t, i) => tower(grid, t, i));
  // A great rose window on the keep.
  const keep = TOWERS[4];
  const cy = HEIGHT - keep.h + 12;
  for (const [dx, dy] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
    put(grid, keep.x + dx, cy + dy, dx === 0 && dy === 0 ? 'w' : 'r');
  }
  // Gate.
  for (let y = HEIGHT - 9; y < HEIGHT; y++) {
    const half = y < HEIGHT - 7 ? 1 : 3;
    for (let dx = -half; dx <= half; dx++) put(grid, keep.x + dx, y, 'k');
  }
  return rasterize(grid, PALETTE);
}

const MOON_RADIUS = 17;

function buildMoon() {
  const size = MOON_RADIUS * 2 + 1;
  const grid = Array.from({ length: size }, () => new Array(size).fill('.'));
  const craters = [
    [-6, -4, 3],
    [5, 3, 4],
    [-3, 8, 2],
    [8, -7, 2],
    [-9, 4, 2],
  ];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - MOON_RADIUS;
      const dy = y - MOON_RADIUS;
      const d = Math.hypot(dx, dy);
      if (d > MOON_RADIUS + 0.3) continue;
      let c = d > MOON_RADIUS - 1.2 ? 'e' : 'm';
      // Shade on the upper left, away from the light.
      if (dx + dy < -MOON_RADIUS * 0.9 && c === 'm') c = 's';
      for (const [cx, cy, r] of craters) if (Math.hypot(dx - cx, dy - cy) <= r) c = c === 'e' ? 'e' : 'c';
      grid[y][x] = c;
    }
  }
  return rasterize(grid, { m: '#fff0d6', e: '#ffd9b0', s: '#f2cfae', c: '#f3d8bc' });
}

export const CASTLE = buildCastle();
export const MOON = buildMoon();
