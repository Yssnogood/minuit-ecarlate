// The Scarlet Countess: 64 × 64, long white hair, crimson ball gown, black
// lace parasol. She glides rather than walks. Poses: casting (parasol
// closed and pointed like a wand) and spinning (arms out, gown flared).
//
// Grid legend:
//   h H j    white hair (light, shade, dark)
//   f F      pale skin (light, shade)
//   e        red eyes
//   l        lips
//   r R s S  gown (dark, mid, light, highlight)
//   k K      black lace (dark, mid)
//   q        pale lace edge
//   g G      gold (dark, light)
//   p P      parasol canopy (dark, light)
//   w        parasol handle
//   b        blood glow (casting)

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  h: '#f4f0ff',
  H: '#c9c2e0',
  j: '#8f88ad',
  f: '#f6e6ee',
  F: '#d4b4c6',
  e: '#ff2e4c',
  l: '#b3122f',
  r: '#5c0a20',
  R: '#9a1232',
  s: '#cf2747',
  S: '#ff5c78',
  k: '#1c0d22',
  K: '#3d1d40',
  q: '#e6d6f0',
  g: '#c9963e',
  G: '#ffd166',
  p: '#2a1230',
  P: '#4f2350',
  w: '#8a6a44',
  b: '#ff2e4c',
};

const SKIRT_TOP = 33;
const SKIRT_ROWS = 26;
const SKIRT_WIDTH = 40;

/**
 * Bell-shaped gown, generated: widening rows, a few folds catching the light
 * from the top left, a lace band and a scalloped hem.
 * @param {number} sway   hem shift in px (gliding)
 * @param {number} flare  extra half-width at the hem (spinning)
 */
function gownRows(sway = 0, flare = 0) {
  const rows = [];
  const centre = SKIRT_WIDTH / 2;
  for (let y = 0; y < SKIRT_ROWS; y++) {
    const t = y / (SKIRT_ROWS - 1);
    const half = Math.round(6 + (9 + flare) * Math.pow(t, 0.75));
    const cx = centre + Math.round(sway * t * t);
    let row = '';
    for (let x = 0; x < SKIRT_WIDTH; x++) {
      const dx = x - cx;
      if (dx < -half || dx >= half) {
        row += '.';
        continue;
      }
      const u = (dx + half) / (2 * half); // 0 left edge → 1 right edge
      let ch = u < 0.5 ? 'R' : 'r';
      if (u > 0.82) ch = 'r';
      // Folds: a dark crease with a lit edge on its left.
      for (const fold of [0.22, 0.5, 0.74]) {
        const fx = Math.round(-half + fold * 2 * half);
        if (dx === fx && y > 2) ch = 'r';
        else if (dx === fx - 1 && y > 4) ch = u < 0.5 ? 'S' : 's';
      }
      if (dx === -half) ch = 's';
      // Lace band two thirds down, then the hem.
      if (y === 15) ch = 'k';
      if (y === 16) ch = (x + y) % 2 ? 'K' : 'k';
      if (y >= SKIRT_ROWS - 3) ch = 'k';
      if (y === SKIRT_ROWS - 1) ch = x % 3 === 0 ? '.' : 'q';
      row += ch;
    }
    rows.push(row);
  }
  return rows;
}

const GOWN = {
  stand: { x: 12, y: SKIRT_TOP, rows: gownRows(0) },
  glideA: { x: 12, y: SKIRT_TOP, rows: gownRows(1) },
  glideB: { x: 12, y: SKIRT_TOP, rows: gownRows(-1) },
  flare: { x: 12, y: SKIRT_TOP, rows: gownRows(0, 4) },
};

const BACK_HAIR = {
  x: 20,
  y: 20,
  rows: [
    '.hhh.....',
    'hHhh.....',
    'hHHh.....',
    'hHHhh....',
    'hHjHh....',
    'hHjHh....',
    '.hHjHh...',
    '.hHjHh...',
    '..hHjh...',
    '..hHHh...',
    '...hh....',
  ],
};

const BODICE = {
  x: 25,
  y: 24,
  rows: [
    '....kFFFk.....',
    '..kkfffffkk...',
    '.kRRsfffsRRk..',
    '.kRsRRffRRsRk.',
    '.kRsRRRRRRsRk.',
    '..kRsRGGRsRk..',
    '..kRsRRRRsRk..',
    '...kRsRRsRk...',
    '...kRRGGRRk...',
    '....kkggkk....',
  ],
};

const HEAD = {
  x: 23,
  y: 9,
  rows: [
    '......hhhhhh......',
    '....hhhhhhhhhh....',
    '...hhhhhhhhhhhh...',
    '..hHhhhhhhhhhhhh..',
    '..hHhhhhhhhhHhhh..',
    '.hHhhhhhhffffhhh..',
    '.hHhhhhffffffffh..',
    '.hHhhhffffffffffh.',
    '.hHhhhkkkfffkkkff.',
    '.hHhhhfeqffffeqf..',
    '.hHhhhfffffffffFf.',
    '.hHhhhhFffffllfF..',
    '.hHjhhhhFFffffF...',
    '.hHjhhhhhFFFF.....',
    '.hHjhHhhhkGk......',
  ],
};

// Open parasol over her head, held in the front hand.
const CANOPY = {
  name: 'canopy',
  x: 26,
  y: 1,
  rows: [
    '............kk............',
    '.........kkPPPPkk.........',
    '......kkPPPpPPPPPPkk......',
    '....kPPPPPpPPPPPPPPPPk....',
    '...kPPPPPpPPPPPPPPPPPPk...',
    '..kPPPPPpPPPPPPPPPPPPPPk..',
    '.kPPPPPpPPPPPPPPpPPPPPPPk.',
    'kqkqkqkqkqkqkqkqkqkqkqkqkq',
    '.q.q.q.q.q.q.q.q.q.q.q.q.q',
  ],
};

const HANDLE = { name: 'handle', x: 39, y: 10, rows: ['k', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'w', 'ww', '.w'] };

const BACK_ARM = { name: 'backArm', x: 24, y: 27, rows: ['.kR', 'kRR', 'kRs', 'kRs', '.kF', '.FF'] };

const ARM = {
  name: 'arm',
  x: 35,
  y: 26,
  rows: ['kRRk..', 'kRsRk.', '.kRsRk', '..kRff', '...kff'],
};

// Casting: parasol closed and thrust forward, a drop of blood at its tip.
const ARM_CAST = {
  x: 35,
  y: 25,
  rows: [
    'kRRk......................',
    'kRsRRkk...................',
    '.kRsRRffwwwwwwwkPPPPPPpkbb',
    '..kkkkffw.....kPPPPPpk.bSb',
    '...............kkkkkk...b.',
  ],
};

// Spinning: both arms out, the parasol held wide.
const BACK_ARM_SPIN = { x: 14, y: 26, rows: ['FFkk.......', '.FRRkkk....', '...kRRRRk..', '......kkk..'] };
const ARM_SPIN = { x: 36, y: 26, rows: ['..kkRRRk....', 'kRRRRRkkFF..', '.kkk....FFw.', '..........w.'] };
const CANOPY_SPIN = {
  x: 38,
  y: 5,
  rows: [
    '........kkk.......',
    '.....kkPPPPPkk....',
    '...kPPPPpPPPPPPk..',
    '..kPPPPpPPPPPPPPk.',
    '.kPPPPpPPPPPPPPPPk',
    'kqkqkqkqkqkqkqkqkq',
    '.q.q.q.q.q.q.q.q.q',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
    '........w.........',
  ],
};

const SPEC = {
  id: 'countess',
  size: 64,
  anchor: { x: 32, y: 60 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#120818' },
  layers: [
    { ...CANOPY, bob: true },
    { ...BACK_HAIR, bob: true },
    { ...BACK_ARM, bob: true },
    { feet: true },
    { ...BODICE, bob: true },
    { ...HEAD, bob: true },
    { ...HANDLE, bob: true },
    { ...ARM, bob: true },
  ],
  feet: GOWN,
  animations: {
    idle: [
      { bob: 0, feet: 'stand' },
      { bob: 1, feet: 'stand' },
    ],
    walk: [
      { bob: 0, feet: 'glideA' },
      { bob: 1, feet: 'stand' },
      { bob: 0, feet: 'glideB' },
      { bob: 1, feet: 'stand' },
    ],
    cast: [
      { bob: 0, feet: 'stand', replace: { canopy: null, handle: null, arm: { ...ARM_CAST, bob: true } } },
      { bob: 1, feet: 'stand', replace: { canopy: null, handle: null, arm: { ...ARM_CAST, bob: true } } },
    ],
    spin: [
      {
        bob: 0,
        feet: 'flare',
        replace: { canopy: { ...CANOPY_SPIN, bob: true }, handle: null, backArm: { ...BACK_ARM_SPIN, bob: true }, arm: { ...ARM_SPIN, bob: true } },
      },
      {
        bob: 1,
        feet: 'flare',
        replace: { canopy: { ...CANOPY_SPIN, bob: true }, handle: null, backArm: { ...BACK_ARM_SPIN, bob: true }, arm: { ...ARM_SPIN, bob: true } },
      },
    ],
  },
};

let cache = null;

/** Countess animation frames. */
export function buildCountess() {
  if (!cache) cache = buildCharacter(SPEC);
  return cache;
}
