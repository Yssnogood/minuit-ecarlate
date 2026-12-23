// Spectre: 32 × 32, a pale ghost with hollow eyes and a ragged tail. It
// drifts half-seen (the renderer draws it see-through while it cannot be
// hit); to strike, it takes shape, mouth agape, claws out.
//
// Grid legend:
//   p P q    ghostly body (light, mid, shade)
//   e        hollow eyes
//   m        mouth
//   G        eye glow (striking)

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  p: '#e4ecff',
  P: '#a8b8e0',
  q: '#6a78a8',
  e: '#1b1a3a',
  m: '#2a2448',
  G: '#9ff0ff',
};

const HEAD = [
  '.....pppp.....',
  '...ppppppPp...',
  '..pppppppPPp..',
  '..ppeeppeePp..',
  '.pppeeppeePPp.',
  '.ppppppppPPPp.',
  '.pppppmmpPPPp.',
  '.ppppmmmmPPPq.',
  'pppppppppPPPqq',
  'ppPpppppPPPPq.',
  'pPPppppPPPPqq.',
  'pPPPpppPPPPq..',
  '.PPPPpPPPPqq..',
];
const TAIL_A = ['.qPPPPPPPqq...', '..qPqPPqPq....', '..q.qPq.qq....', '.....q...q....'];
const TAIL_B = ['..qPPPPPPPq...', '...qPqPPqPq...', '...qq.qPq.q...', '....q...q.....'];

const BODY = { name: 'body', x: 9, y: 9, rows: [...HEAD, ...TAIL_A] };
const BODY_B = { ...BODY, rows: [...HEAD, ...TAIL_B] };

// Striking: glowing eyes, a wide mouth, claws reaching out.
const STRIKE_HEAD = HEAD.map((row, i) => {
  if (i === 3 || i === 4) return row.replace(/e/g, 'G');
  if (i === 6) return '.ppppmmmmPPPp.';
  if (i === 7) return '.pppmmmmmmPPq.';
  return row;
});
const STRIKE = { name: 'body', x: 9, y: 8, rows: [...STRIKE_HEAD, ...TAIL_A] };
const CLAWS = { name: 'claws', x: 4, y: 16, rows: ['qPp..............pPq', 'q.q................q', '..q..............q..'] };

const SPEC = {
  id: 'spectre',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#1b1a3a' },
  layers: [{ ...BODY, bob: true }, { ...CLAWS, bob: true }],
  feet: {},
  animations: {
    idle: [
      { bob: 0, replace: { claws: null } },
      { bob: 1, replace: { body: BODY_B, claws: null } },
    ],
    walk: [
      { bob: 0, replace: { claws: null } },
      { bob: 1, replace: { body: BODY_B, claws: null } },
    ],
    strike: [{ bob: 0, replace: { body: STRIKE } }, { bob: 1, replace: { body: STRIKE } }],
  },
};

let cache = null;

/** Spectre animation frames. */
export function buildSpectre() {
  cache ??= buildCharacter(SPEC);
  return cache;
}
