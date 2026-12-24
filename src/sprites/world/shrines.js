// The shrines of the plain (EXTENSION_V1-5.md §5), 96 × 96, generated: a
// ruined church with a pointed window, a broken forge with its furnace, an
// alchemist's shop with a cauldron, and the Blood Altar between two horned
// pillars. Each comes lit (its own light: gold, orange, green, red) and put
// out once used. The base of each building sits on the bottom row.

import { rasterize } from '../lib/pixelart.js';

export const SHRINE_SIZE = 96;
const S = SHRINE_SIZE;
const GROUND = 92; // row the buildings stand on

const STONE = {
  k: '#1a1626', // deepest
  D: '#3d3852', // dark stone
  M: '#5a5470', // stone
  L: '#8a8399', // moonlit stone
  l: '#b3acc4', // highlight
  m: '#4a6b3a', // moss
  w: '#3a2a22', // dark wood
  W: '#6b4a33', // wood
  i: '#2f3644', // iron
  I: '#5f6a7e', // iron, lit edge
  J: '#a9b4c6', // iron highlight
  P: '#6e6280', // plaster
  R: '#2e2640', // roof tiles
};

// Light colours: bright, mid, deep.
const LIGHTS = {
  church: ['#fff3c4', '#ffd166', '#c9963e'],
  forge: ['#fff0b0', '#ff8a3d', '#c2410c'],
  alchemy: ['#e8ffd0', '#7ee05a', '#2e7a2a'],
  altar: ['#ffc2cc', '#ff2e4c', '#7a1020'],
};
const OUT = ['#4a4560', '#2a2640', '#1a1626'];

function blank() {
  return Array.from({ length: S }, () => new Array(S).fill('.'));
}

function painter(grid) {
  const put = (x, y, c) => {
    if (x >= 0 && x < S && y >= 0 && y < S) grid[y][x] = c;
  };
  const fill = (x, y, w, h, c) => {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) put(xx, yy, c);
  };
  /** Stone wall: mortar seams every 4 rows, staggered, lit on its right edge. */
  const stones = (x, y, w, h, seed = 0) => {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        const row = Math.floor((yy - y) / 4);
        const seam = (yy - y) % 4 === 3 || (xx - x + row * 3 + seed) % 7 === 0;
        put(xx, yy, xx >= x + w - 2 ? 'L' : seam ? 'D' : 'M');
      }
    }
  };
  /** A pointed arch, filled with `c` (a window, a furnace mouth). */
  const arch = (cx, top, w, h, c) => {
    const half = w / 2;
    for (let yy = 0; yy < h; yy++) {
      const t = Math.min(1, yy / (half * 1.2));
      const span = Math.round(half * Math.sqrt(1 - (1 - t) * (1 - t)));
      for (let xx = -span; xx < span; xx++) put(cx + xx, top + yy, c);
    }
  };
  const disc = (cx, cy, r, c, squash = 1) => {
    for (let yy = -r; yy <= r; yy++) {
      for (let xx = -r; xx <= r; xx++) if (xx * xx + (yy * yy) / (squash * squash) <= r * r) put(cx + xx, cy + yy, c);
    }
  };
  return { put, fill, stones, arch, disc };
}

/** Fallen blocks at the foot of a ruin. */
function rubble(p, spots) {
  for (const [x, w] of spots) {
    p.fill(x, GROUND - 3, w, 3, 'M');
    p.fill(x, GROUND - 3, w, 1, 'L');
    p.put(x + w - 1, GROUND - 2, 'D');
  }
}

function church(p) {
  // Bell tower stump on the left, its top broken off.
  p.stones(12, 20, 16, GROUND - 20, 2);
  for (let x = 12; x < 28; x++) p.fill(x, 16 + ((x * 5) % 4), 1, 4, 'M');
  p.arch(20, 30, 6, 10, 'k');
  // The great wall with its pointed window; a jagged broken top.
  p.stones(28, 34, 46, GROUND - 34, 5);
  for (let x = 28; x < 74; x++) {
    const h = 34 - (x < 48 ? (x - 28) % 5 : 0) - (x >= 48 && x < 58 ? 4 : 0);
    p.fill(x, h, 1, 34 - h + 1, x >= 72 ? 'L' : 'M');
  }
  p.arch(51, 42, 20, 30, 'g');
  p.arch(51, 46, 12, 25, 'G');
  p.fill(50, 44, 2, 28, 'D'); // mullion
  p.fill(42, 58, 18, 1, 'D'); // transom
  p.fill(51 - 1, 56, 2, 1, 'H');
  // A cross over the window.
  p.fill(50, 20, 3, 12, 'g');
  p.fill(46, 23, 11, 3, 'g');
  p.fill(51, 21, 1, 10, 'H');
  // A low, broken side wall on the right.
  p.stones(74, 60, 12, GROUND - 60, 1);
  p.fill(74, 58, 6, 2, 'M');
  // Moss in the cracks.
  for (const [x, y] of [[30, 80], [33, 79], [70, 86], [15, 70], [76, 72]]) p.put(x, y, 'm');
  rubble(p, [[8, 5], [34, 4], [62, 6], [84, 5]]);
}

function forge(p) {
  // Chimney.
  p.stones(52, 12, 12, 38, 3);
  p.fill(50, 10, 16, 3, 'M');
  p.fill(50, 10, 16, 1, 'L');
  // The hearth, a wide block of stone with its glowing mouth.
  p.stones(22, 46, 50, GROUND - 46, 1);
  p.fill(20, 44, 54, 3, 'M');
  p.fill(20, 44, 54, 1, 'L');
  p.arch(46, 60, 24, 28, 'G');
  p.arch(46, 66, 16, 22, 'g');
  p.arch(46, 74, 8, 14, 'H');
  for (const x of [38, 43, 49, 53]) p.put(x, 85, 'H');
  // A broken roof beam leaning on the chimney.
  for (let i = 0; i < 30; i++) p.fill(18 + i, 38 - Math.floor(i / 3), 1, 3, i % 6 === 5 ? 'w' : 'W');
  // The anvil in front, on the right.
  p.fill(72, 76, 18, 4, 'I');
  p.fill(72, 76, 18, 1, 'J');
  p.fill(68, 77, 5, 2, 'I');
  p.fill(76, 80, 10, 4, 'i');
  p.fill(74, 84, 14, 4, 'i');
  p.fill(74, 84, 14, 1, 'I');
  // A hammer resting against it.
  p.fill(86, 66, 2, 10, 'W');
  p.fill(83, 63, 8, 4, 'i');
  p.fill(83, 63, 8, 1, 'J');
  rubble(p, [[10, 6], [66, 4]]);
}

function alchemy(p) {
  // Plaster walls with dark timber framing.
  p.fill(22, 40, 52, GROUND - 40, 'P');
  for (const x of [22, 36, 60, 72]) p.fill(x, 40, 2, GROUND - 40, 'w');
  p.fill(22, 40, 52, 2, 'w');
  p.fill(22, 64, 52, 2, 'w');
  for (let i = 0; i < 12; i++) p.put(24 + i, 42 + i * 2 > 63 ? 63 : 42 + i * 2, 'w');
  // The roof, steep, with a hole torn in its right side.
  for (let r = 0; r < 26; r++) {
    const half = Math.round(6 + r * 1.25);
    for (let x = 48 - half; x <= 48 + half; x++) {
      const hole = x > 56 && x < 66 && r > 10 && r < 20;
      p.put(x, 14 + r, hole ? '.' : x >= 48 + half - 1 ? 'L' : r % 4 === 3 ? 'k' : 'R');
    }
  }
  for (let r = 10; r < 20; r += 3) p.fill(57, 14 + r, 9, 1, 'W'); // bare rafters
  // A round window full of green light.
  p.disc(48, 54, 7, 'w');
  p.disc(48, 54, 6, 'G');
  p.disc(48, 54, 3, 'g');
  p.put(46, 52, 'H');
  // A shelf of bottles by the door.
  p.fill(25, 72, 10, 1, 'W');
  for (const [x, c] of [[26, 'g'], [29, 'G'], [32, 'H']]) {
    p.fill(x, 68, 2, 4, c);
    p.put(x, 67, 'k');
  }
  p.fill(40, 70, 14, GROUND - 70, 'w'); // door
  p.fill(41, 71, 12, GROUND - 71, 'W');
  p.put(51, 80, 'J');
  // The cauldron in front, bubbling.
  p.disc(68, 82, 10, 'i', 0.7);
  p.fill(58, 74, 21, 3, 'I');
  p.fill(60, 74, 17, 2, 'G');
  p.fill(62, 74, 13, 1, 'g');
  for (const [x, y] of [[64, 71], [69, 69], [73, 72], [66, 66]]) p.put(x, y, 'H');
  p.fill(60, 88, 3, 4, 'i');
  p.fill(74, 88, 3, 4, 'i');
  // Sign hanging from a bracket.
  p.fill(12, 46, 12, 1, 'i');
  p.fill(13, 48, 9, 7, 'W');
  p.fill(16, 50, 3, 4, 'g');
  rubble(p, [[8, 5], [84, 6]]);
}

function altar(p) {
  // Two horned pillars, a torch on each.
  for (const x of [16, 72]) {
    p.stones(x, 34, 8, GROUND - 34, x);
    p.fill(x - 1, 32, 10, 3, 'M');
    p.fill(x - 1, 32, 10, 1, 'L');
    // Horns curling out.
    for (let i = 0; i < 6; i++) {
      p.put(x - 1 - (i >> 1), 31 - i, 'l');
      p.put(x + 8 + (i >> 1), 31 - i, 'l');
    }
    p.fill(x + 2, 24, 4, 7, 'G');
    p.fill(x + 3, 21, 2, 6, 'g');
    p.put(x + 3, 20, 'H');
  }
  // Chains hanging between the pillars.
  for (let i = 0; i <= 48; i += 2) {
    const sag = Math.round(10 * Math.sin((i / 48) * Math.PI));
    p.put(24 + i, 38 + sag, i % 4 ? 'I' : 'J');
  }
  // The altar: a heavy slab on a carved block, a basin of blood on top.
  p.stones(32, 66, 32, GROUND - 66, 4);
  p.fill(28, 60, 40, 6, 'M');
  p.fill(28, 60, 40, 1, 'l');
  p.fill(28, 65, 40, 1, 'D');
  p.disc(48, 59, 9, 'D', 0.35);
  p.disc(48, 59, 7, 'G', 0.3);
  p.fill(45, 58, 4, 1, 'H');
  // A carved circle, glowing.
  p.disc(48, 79, 7, 'g', 1);
  p.disc(48, 79, 5, 'M', 1);
  p.fill(47, 73, 2, 13, 'g');
  p.fill(42, 78, 13, 2, 'g');
  // Blood running down the front.
  for (const x of [36, 41, 57]) p.fill(x, 66, 1, 5 + (x % 4), 'G');
  rubble(p, [[8, 5], [86, 5]]);
}

const DRAW = { church, forge, alchemy, altar };
const cache = new Map();

/**
 * A shrine's image.
 * @param {string} kind  church, forge, alchemy or altar
 * @param {boolean} lit  lit (waiting) or put out (used)
 */
export function shrineImage(kind, lit = true) {
  const key = `${kind}:${lit}`;
  if (!cache.has(key)) {
    const grid = blank();
    DRAW[kind](painter(grid));
    const [bright, mid, deep] = lit ? LIGHTS[kind] : OUT;
    const palette = { ...STONE, H: bright, g: mid, G: deep };
    cache.set(key, rasterize(grid, palette, { mode: 'uniform', color: '#0d0b1f' }));
  }
  return cache.get(key);
}

export const SHRINE_KINDS = Object.keys(DRAW);
