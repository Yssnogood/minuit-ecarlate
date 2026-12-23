// Ghoul: 32 × 32, hunched, arms reaching forward, shuffling walk.
//
// Grid legend:
//   g h d    grey skin (light, mid, dark)
//   e        glowing eyes
//   m t      mouth, teeth
//   k p q    rags (dark, mid, light)

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  g: '#a39db5',
  h: '#78728f',
  d: '#4d4766',
  e: '#c6ff5a',
  m: '#1a0d1f',
  t: '#ddd6e6',
  k: '#2a1430',
  p: '#54204a',
  q: '#7d2f4f',
};

const BACK_ARM = {
  x: 17,
  y: 15,
  rows: ['ddhhhd..', '...ddhdd', '.....d.d'],
};

const TORSO = {
  x: 10,
  y: 13,
  rows: [
    '....kkpk...',
    '..kkppppkk.',
    '.kppqqpppk.',
    '.kpqqppppk.',
    'kkppppqppk.',
    '.kpppppppk.',
    '.kkpppppkk.',
    '..kpkpkpk..',
    '..k..k..k..',
  ],
};

const HEAD = {
  x: 16,
  y: 6,
  rows: [
    '..dhhh..',
    '.dhgggh.',
    'dhgggggh',
    'dgdggdgg',
    'dggegggeg',
    'dhgggggg.',
    '.dhgmtmg.',
    '..dhmmh..',
  ],
};

const FRONT_ARM = {
  x: 18,
  y: 16,
  rows: ['kphhhhgg..', 'kphgggghgg', '..d...dhd.', '.......d..'],
};

const LEGS = {
  stand: { x: 12, y: 22, rows: ['.dh..dh.', '.dh..dh.', '.dh..dh.', '.dh..dh.', 'ddh.ddhh', '........'] },
  stepA: { x: 12, y: 22, rows: ['.dh...dh.', 'dh....dh.', 'dh.....dh', 'dh.....dh', 'ddh....ddh', '.........'] },
  passA: { x: 12, y: 22, rows: ['..dh.dh.', '..dhdh..', '..ddh...', '..dh.dh.', '.ddhddh.', '........'] },
  stepB: { x: 12, y: 22, rows: ['.dh...dh.', '.dh....dh', 'dh.....dh', 'dh.....dh', 'ddh....ddh', '.........'] },
  passB: { x: 12, y: 22, rows: ['..dh.dh.', '...dhdh.', '...ddh..', '..dh.dh.', '.ddhddh.', '........'] },
};

const SPEC = {
  id: 'ghoul',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#120818' },
  layers: [
    { ...BACK_ARM, bob: true },
    { feet: true },
    { ...TORSO, bob: true },
    { ...HEAD, bob: true },
    { ...FRONT_ARM, bob: true },
  ],
  feet: LEGS,
  animations: {
    idle: [
      { bob: 0, feet: 'stand' },
      { bob: 1, feet: 'stand' },
    ],
    walk: [
      { bob: 1, feet: 'stepA' },
      { bob: 0, feet: 'passA' },
      { bob: 1, feet: 'stepB' },
      { bob: 0, feet: 'passB' },
    ],
  },
};

let cache = null;

/** Ghoul animation frames. */
export function buildGhoul() {
  if (!cache) cache = buildCharacter(SPEC);
  return cache;
}
