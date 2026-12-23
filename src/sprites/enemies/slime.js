// Blood slime: a quivering lump of dark blood that hops at the hero, and its
// smaller offspring. 32 × 32 (the small one 16 × 16).
//
// Grid legend:
//   r R S W  jelly (dark, mid, light, shine)
//   e        eyes
//   m        mouth

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  r: '#4a0a1c',
  R: '#8a1430',
  S: '#d0405a',
  W: '#ffc2cc',
  e: '#1a0d1f',
  m: '#2a0a14',
};
const OUTLINE = { mode: 'uniform', color: '#120818' };

// Flat and wide, resting between two hops.
const SQUASH = {
  name: 'body',
  x: 8,
  y: 18,
  rows: [
    '......rrrr......',
    '....rrRRRRrr....',
    '...rRRSSRRRRr...',
    '..rRRSWWSRRRRr..',
    '.rRRRSWSRRRRRRr.',
    '.rRRRRSRRRRRRRr.',
    'rRRRReRRRReRRRRr',
    'rRRRReRRRReRRRRr',
    'rRRRRRRmmRRRRRRr',
    'rrRRRRRRRRRRRRrr',
    '.rrrrrrrrrrrrrr.',
  ],
};
// Tall and narrow, about to leap.
const STRETCH = {
  name: 'body',
  x: 9,
  y: 17,
  rows: [
    '.....rrrr.....',
    '....rRRRRr....',
    '...rRSSRRRr...',
    '..rRSWWSRRRr..',
    '..rRSWSRRRRr..',
    '.rRRRSRRRRRRr.',
    '.rRRReRRReRRr.',
    '.rRRReRRReRRr.',
    'rRRRRRRmmRRRRr',
    'rRRRRRRRRRRRRr',
    'rrRRRRRRRRRRrr',
    '.rrrrrrrrrrrr.',
  ],
};
// In the air, a drop trailing under it.
const AIRBORNE = { ...STRETCH, y: 13 };
const DROP = { name: 'drop', x: 15, y: 26, rows: ['RR', '.r'] };

const SLIME = {
  id: 'slime',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: OUTLINE,
  layers: [{ ...SQUASH }, { ...DROP }],
  feet: {},
  animations: {
    idle: [
      { bob: 0, replace: { drop: null } },
      { bob: 0, replace: { body: STRETCH, drop: null } },
    ],
    walk: [
      { bob: 0, replace: { drop: null } },
      { bob: 0, replace: { body: STRETCH, drop: null } },
    ],
    hop: [
      { bob: 0, replace: { body: STRETCH, drop: null } },
      { bob: 0, replace: { body: AIRBORNE } },
    ],
  },
};

const SMALL_SQUASH = {
  name: 'body',
  x: 3,
  y: 7,
  rows: ['...rrrr...', '.rrRSRRrr.', 'rRRSWRRRRr', 'rRReRReRRr', 'rRRRRmRRRr', 'rrRRRRRRrr', '.rrrrrrrr.'],
};
const SMALL_STRETCH = {
  name: 'body',
  x: 4,
  y: 6,
  rows: ['..rrrr..', '.rRSRRr.', 'rRSWRRRr', 'rRSRRRRr', 'rReRReRr', 'rRRRmRRr', 'rrRRRRrr', '.rrrrrr.'],
};
const SMALL_AIRBORNE = { ...SMALL_STRETCH, y: 3 };

const SLIME_SMALL = {
  id: 'slimeSmall',
  size: 16,
  anchor: { x: 8, y: 14 },
  flash: true,
  palette: PALETTE,
  outline: OUTLINE,
  layers: [{ ...SMALL_SQUASH }],
  feet: {},
  animations: {
    idle: [{ bob: 0 }, { bob: 0, replace: { body: SMALL_STRETCH } }],
    walk: [{ bob: 0 }, { bob: 0, replace: { body: SMALL_STRETCH } }],
    hop: [{ bob: 0, replace: { body: SMALL_STRETCH } }, { bob: 0, replace: { body: SMALL_AIRBORNE } }],
  },
};

let cache = null;
let smallCache = null;

/** Blood slime animation frames. */
export function buildSlime() {
  cache ??= buildCharacter(SLIME);
  return cache;
}

/** Small blood slime animation frames. */
export function buildSlimeSmall() {
  smallCache ??= buildCharacter(SLIME_SMALL);
  return smallCache;
}
