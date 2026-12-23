// Werewolf: 32 × 32, hunched, long arms and claws. Before charging it rears
// up with a snarl (windup), then lunges forward low (charge).
//
// Grid legend:
//   k w W    fur (dark, mid, light)
//   l        pale belly
//   e        yellow eyes
//   n        nose
//   m t      mouth, fangs
//   c        claws

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  k: '#251c2e',
  w: '#463a52',
  W: '#6b5c78',
  l: '#8f7f8c',
  e: '#ffd23f',
  n: '#0d0812',
  m: '#4a0f1e',
  t: '#f2e8dc',
  c: '#e6dccb',
};

const TAIL = { x: 3, y: 15, rows: ['kw....', 'kWw...', '.kWww.', '..kkww'] };

const BACK_ARM = { x: 19, y: 15, rows: ['kww.....', '.kwww...', '..kkwwc.', '....kcc.'] };

const TORSO = {
  name: 'torso',
  x: 7,
  y: 10,
  rows: [
    '.....kkwww....',
    '...kkwwWWWw...',
    '..kwwWWWWWWw..',
    '.kwwWWWWllWWw.',
    'kwwWWWWlllWWw.',
    'kwWWWWWlllWWk.',
    'kwwWWWWllWWwk.',
    '.kwwWWWWWWwk..',
    '..kkwwwwwwk...',
    '....kkkkk.....',
  ],
};

const HEAD = {
  name: 'head',
  x: 17,
  y: 4,
  rows: [
    '.k...k......',
    '.wk.kw......',
    '.wWkWw......',
    'kwWWWWw.....',
    'kWWeWWWwww..',
    'kWWWWWWWWWn.',
    'kwWWWtmtmt..',
    '.kwwWWWWw...',
    '..kkwww.....',
  ],
};

// Rearing up, jaws wide open.
const HEAD_SNARL = {
  x: 16,
  y: 2,
  rows: [
    '..k...k.....',
    '..wk.kw.....',
    '..wWkWw.....',
    '.kwWWWWw....',
    '.kWWeWWWwwn.',
    '.kWWWWWtmtt.',
    '.kwWWWmmmm..',
    '..kwWWtmtt..',
    '...kkwwww...',
  ],
};

const FRONT_ARM = {
  name: 'arm',
  x: 17,
  y: 13,
  rows: ['wWWw....', '.wWWw...', '..wWWw..', '...wWWwc', '....kwcc', '.....c.c'],
};

// Claws raised above the head.
const ARM_RAISED = {
  x: 22,
  y: 4,
  rows: ['.....c.c', '....ccc.', '...wWWc.', '..wWWw..', '.wWWw...', 'wWWw....', 'wWw.....', 'ww......'],
};

// Thrown forward, claws first.
const ARM_LUNGE = {
  x: 18,
  y: 12,
  rows: ['wWWWw.....', '.kwWWWWwcc', '..kkwwwWcc', '.......c.c'],
};

const LEGS = {
  stand: {
    x: 9,
    y: 20,
    rows: ['.kww..kww..', '.kwW..kwW..', '..kw...kw..', '..kw...kw..', '.kw...kw...', '.kw...kw...', '.kw...kw...', 'kkwc.kkwc..', '...........'],
  },
  stepA: {
    x: 9,
    y: 20,
    rows: ['.kww..kww..', 'kwW....kwW.', 'kw......kw.', 'kw......kw.', 'kw.......kw', 'kw.......kw', 'kw.......kw', 'kkwc....kkwc', '...........'],
  },
  pass: {
    x: 9,
    y: 20,
    rows: ['..kww.kww..', '..kwWkwW...', '...kwkw....', '...kwkw....', '..kwkw.....', '..kwkw.....', '..kwkw.....', '.kkwkkwc...', '...........'],
  },
  stepB: {
    x: 9,
    y: 20,
    rows: ['.kww..kww..', '.kwW..kwW..', '.kw....kw..', 'kw.....kw..', 'kw......kw.', 'kw......kw.', 'kw......kw.', 'kkwc....kkwc', '...........'],
  },
  crouch: {
    x: 8,
    y: 22,
    rows: ['.kww...kww...', 'kwW.....kwW..', 'kw.......kw..', 'kw........kw.', 'kw........kw.', 'kkwc.....kkwc', '.............'],
  },
  lunge: {
    x: 6,
    y: 20,
    rows: ['....kww.kww...', '..kwW....kwW..', '.kw.......kw..', 'kw.........kw.', 'kw..........kw', 'w...........kw', '............kw', '...........kkwc'],
  },
};

const SPEC = {
  id: 'werewolf',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#0d0812' },
  layers: [
    { ...TAIL, bob: true },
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
      { bob: 0, feet: 'pass' },
      { bob: 1, feet: 'stepB' },
      { bob: 0, feet: 'pass' },
    ],
    windup: [
      { bob: 2, feet: 'crouch', replace: { head: { ...HEAD_SNARL, bob: true }, arm: { ...ARM_RAISED, bob: true } } },
      { bob: 1, feet: 'crouch', replace: { head: { ...HEAD_SNARL, bob: true }, arm: { ...ARM_RAISED, bob: true } } },
    ],
    charge: [
      { bob: 2, feet: 'lunge', replace: { arm: { ...ARM_LUNGE, bob: true } } },
      { bob: 1, feet: 'lunge', replace: { arm: { ...ARM_LUNGE, bob: true } } },
    ],
  },
};

let cache = null;

/** Werewolf animation frames. */
export function buildWerewolf() {
  if (!cache) cache = buildCharacter(SPEC);
  return cache;
}
