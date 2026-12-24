// Vorgath, the Moon Beast: 64 × 64, a hulking werewolf with a shaggy mane,
// glowing red eyes and broken iron shackles on his wrists and neck. Poses:
// crouch (about to leap), leap (in the air, claws out), rest (winded after
// landing), chains (arms up, whirling his chains) and howl (muzzle to the
// moon). A second set of frames shows his chains glowing red-hot near the
// end of the Blood Moon.
//
// Grid legend:
//   k w W L  fur (darkest, dark, mid, moonlit)
//   l        pale mane tips and chest
//   e E      red eyes (glow, glint)
//   n        nose
//   m t      mouth, fangs
//   c        claws
//   i I J    iron (dark, mid, light)

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  k: '#171220',
  w: '#2e2638',
  W: '#4a3f58',
  L: '#6f6284',
  l: '#a597ad',
  e: '#ff2e4c',
  E: '#ffd0d8',
  n: '#0d0812',
  m: '#5a0f22',
  t: '#f2e8dc',
  c: '#e6dccb',
  i: '#2f3644',
  I: '#5f6a7e',
  J: '#a9b4c6',
};

// Red-hot iron, for the last 15 seconds of the Blood Moon.
const GLOW = { ...PALETTE, i: '#7a1020', I: '#ff3b4f', J: '#ffd166' };

const TAIL = {
  x: 4,
  y: 40,
  rows: ['.......kkk', '.....kkwwk', '...kkwwWWk', '..kwwWWWk.', '.kwWWWk...', 'kwWWLk....', 'kWLLk.....', 'kLlk......', '.kk.......'],
};

const BACK_ARM = {
  name: 'backArm',
  x: 9,
  y: 30,
  rows: [
    '...kwwwk',
    '..kwwwwk',
    '.kwwwwk.',
    '.kwwwwk.',
    'kwwwwk..',
    'kwwwwk..',
    'kwwwwk..',
    'kiIIik..',
    'kiiiik..',
    'kwwwwk..',
    'kwwwwwk.',
    'kckckck.',
    'c.c.c...',
  ],
};

const BACK_ARM_RAISED = {
  x: 8,
  y: 14,
  rows: ['c.c.....', 'kckck...', 'kwwwk...', 'kiIik...', 'kiiik...', '.kwwwk..', '.kwwwk..', '..kwwwk.', '..kwwwk.', '...kwwwk', '...kwwwk'],
};

const TORSO = {
  name: 'torso',
  x: 12,
  y: 21,
  rows: [
    '..........k.k.k..........',
    '......k.kkLkLkLk.........',
    '.....kLkLWLWLWLWkk.......',
    '...k.kLWWWWWWWWWWLk......',
    '..kLkLWWWLLWWWWWWWLk.....',
    '.kLWLWWWLLWWWWLWWWWWk....',
    '..kWWWWLLWWWWLLWWWWWWk...',
    '.kLWWWLLWWWWLLWWWWWWWlk..',
    'kLWWWWWWWWWLLWWWWWWWlllk.',
    '.kWWWwWWWWWWWWWWWWWlllllk',
    'kwWWwwwWWWWWWWWWWWlllllk.',
    '.kwWwwwwWWWWWWWWWWllllllk',
    'kwWWwwwwwWWWWWWWWlllllk..',
    '.kwWwwwwwwWWWWWWWWllllk..',
    'kwwWWwwwwwwWWWWWWWlllk...',
    '.kwwWWwwwwwwWWWWWWWlWk...',
    '..kwwWWWwwwwwWWWWWWWWk...',
    '..kwwwWWWWwwwwwWWWWWk....',
    '...kwwwwWWWWWWWWWWWk.....',
    '....kwwwwwwwwwwwwwk......',
    '.....kkwwwwwwwwwkk.......',
    '.......kkkkkkkkk.........',
  ],
};

const HEAD = {
  name: 'head',
  x: 31,
  y: 12,
  rows: [
    '...k.......k..........',
    '..kWk.....kWk.........',
    '..kWLk...kLWk.........',
    '..kwWLk.kLWwk.........',
    '..kwwWkkkWWwk.........',
    '.kwwWWLLLLWWwk........',
    '.kwWWLLLLLLWWWkk......',
    'kwwWWLLLLLLWWWWWkkk...',
    'kwWWWLLLLLeEWWWWWWWkk.',
    'kwWWWWLLLLeeWWWWWWWWnk',
    'kwwWWWWWWWWWWWWWWWWWnn',
    'kwwWWWWWWWWWWWwwwwwkk.',
    '.kwwWWWWWWwtmtmtmtmk..',
    '.kwwwWWWWwmmmmmmmmk...',
    '..kwwwWWwwtmtmtmk.....',
    '...kkwwwwwkkkkkk......',
    '.....kkkkk............',
  ],
};

// Head low and jaws hanging: winded after a landing.
const HEAD_REST = {
  x: 31,
  y: 16,
  rows: [
    '..k.......k...........',
    '.kWk.....kWk..........',
    '.kWLk...kLWk..........',
    '.kwWLkkkLWwk..........',
    'kwwWWLLLLWWwk.........',
    'kwWWLLLLLLWWWkk.......',
    'kwWWLLLLLLWWWWWkk.....',
    'kwWWWLLLLeEWWWWWWkk...',
    'kwWWWWWWWeeWWWWWWWWk..',
    'kwwWWWWWWWWWWWWWWWWWn.',
    '.kwWWWWWWWWWwwwwwwwknn',
    '.kwwWWWWWwtmtmtmtmk...',
    '..kwwWWWwmmmmmmmmk....',
    '...kkwwwkmmmmmmk......',
    '.....kkk.ktmtmk.......',
    '..........kkkk........',
  ],
};

// Muzzle raised to the moon.
const HEAD_HOWL = {
  x: 30,
  y: 10,
  rows: [
    '..........kk...',
    '.........knnk..',
    '........kWWWnk.',
    '........kWWWWk.',
    '...k...kWWWWtk.',
    '..kWk..kWWWmtk.',
    '..kWLk.kWWWmmk.',
    '..kwWLkWWWWmtk.',
    '..kwWWLLWWWmmk.',
    '.kwWWLLLWWWmtk.',
    '.kwWWLLLeEWWtk.',
    '.kwWWLLLLeWWk..',
    'kwwWWLLLLWWWk..',
    'kwWWWWWWWWWwk..',
    'kwwWWWWWWWwk...',
    '.kwwwWWWWwk....',
    '..kkwwwwkk.....',
  ],
};

const COLLAR = {
  name: 'collar',
  x: 29,
  y: 26,
  rows: ['..kkkkk..', '.kiIJJIk.', 'kiIJJIIik', '.kiiiiik.', '...kJk...', '...kik...', '...kJk...'],
};

const FRONT_ARM = {
  name: 'arm',
  x: 28,
  y: 29,
  rows: [
    'kwWWWWk.........',
    'kwWWLWWk........',
    'kwWWLLWWk.......',
    '.kwWWLWWWk......',
    '.kwWWWWWWk......',
    '..kwWWWWWWk.....',
    '..kwwWWWWWk.....',
    '...kwWWWWWWk....',
    '...kwwWWWWWk....',
    '....kiIJJJIik...',
    '....kiIIIIIik...',
    '....kiiiiiiik...',
    '....kwWWWWWWk...',
    '...kwWWWWWWWWk..',
    '...kwWWWWWWWWWk.',
    '...kcWkcWkcWkck.',
    '...c.c.c.c..c...',
  ],
};

// A broken chain swinging from the front shackle.
const CHAIN = {
  name: 'chain',
  x: 35,
  y: 41,
  rows: ['kJk', 'kik', '.k.', 'kJk', 'kik', '.k.', 'kJk', 'kik', '.k.', 'kJk', '.k.'],
};

// Both arms up, chains held high (the whirl itself is drawn by the boss pass).
const ARM_RAISED = {
  x: 30,
  y: 31,
  rows: [
    'kwWWWWk...............',
    'kwWWLWWWk.............',
    '.kwWWLWWWWWk..........',
    '..kwWWWWWWWWWkk.......',
    '...kkwwWWWWWWWkiIJJik.',
    '......kkwwwWWWkiIIIik.',
    '..........kkkkkiiiikcc',
    '................kcc.cc',
    '.................c.c..',
  ],
};

// Thrown forward in the air, claws first.
const ARM_LEAP = {
  x: 31,
  y: 26,
  rows: ['kwWWWWk...........', '.kwWWWWWWwk.......', '..kwWWWWWWWWkiIik.', '...kkwwWWWWWkiIikc', '......kkwwwwkkkkcc', '.............c.c.c'],
};

// Hanging limp after a landing.
const ARM_REST = {
  x: 28,
  y: 33,
  rows: [
    'kwWWWWk.......',
    'kwWWLWWk......',
    '.kwWWLWWk.....',
    '.kwWWWWWk.....',
    '..kwWWWWWk....',
    '..kwwWWWWk....',
    '...kwWWWWWk...',
    '...kiIJJJIik..',
    '...kiIIIIIik..',
    '...kiiiiiiik..',
    '...kwWWWWWWk..',
    '..kwWWWWWWWWk.',
    '..kwWWWWWWWWWk',
    '..kcWkcWkcWkck',
    '..c.c.c.c..c..',
  ],
};

const LEGS = {
  stand: {
    x: 15,
    y: 42,
    rows: [
      '..kwwWWk......kwwWWk....',
      '.kwwWWWWk....kwwWWWWk...',
      '.kwWWWWWk....kwWWWWWk...',
      '..kwWWWWk.....kwWWWWk...',
      '..kwwWWk......kwwWWk....',
      '...kwWWk.......kwWWk....',
      '...kwWk........kwWk.....',
      '..kwWk........kwWk......',
      '..kwWk........kwWk......',
      '.kwWk........kwWk.......',
      '.kwWWk.......kwWWk......',
      '..kwWWk.......kwWWk.....',
      '..kwwWWkk.....kwwWWkk...',
      '.kwwwWWWck...kwwwWWWck..',
      '.kkkkkkkcc...kkkkkkkcc..',
      '.......c.c.........c.c..',
    ],
  },
  stepA: {
    x: 13,
    y: 42,
    rows: [
      '....kwwWWk......kwwWWk....',
      '...kwwWWWWk....kwwWWWWk...',
      '..kwwWWWWWk.....kwWWWWWk..',
      '..kwWWWWk........kwWWWWk..',
      '.kwwWWk...........kwwWWk..',
      '.kwWWk.............kwWWk..',
      'kwWk................kwWk..',
      'kwWk.................kwWk.',
      'kwWk.................kwWk.',
      'kwWk..................kwWk',
      'kwWWk.................kwWk',
      '.kwWWk................kwWk',
      '.kwwWWkk.............kwwWk',
      'kwwwWWWck...........kwwWWk',
      'kkkkkkkcc...........kkkkcc',
      '.......c.c............c.c.',
    ],
  },
  pass: {
    x: 17,
    y: 42,
    rows: [
      '..kwwWWkkwwWWk....',
      '.kwwWWWWWWWWWWk...',
      '.kwWWWWWWWWWWWk...',
      '..kwWWWWkwWWWWk...',
      '..kwwWWk.kwwWWk...',
      '...kwWWk..kwWWk...',
      '...kwWk...kwWk....',
      '..kwWk...kwWk.....',
      '..kwWk...kwWk.....',
      '.kwWk...kwWk......',
      '.kwWWk..kwWWk.....',
      '..kwWWk..kwWWk....',
      '..kwwWWkkkwwWWkk..',
      '.kwwwWWWckwwwWWWck',
      '.kkkkkkkcckkkkkkcc',
      '.......c.c.....c.c',
    ],
  },
  stepB: {
    x: 13,
    y: 42,
    rows: [
      '....kwwWWk......kwwWWk....',
      '...kwwWWWWk....kwwWWWWk...',
      '...kwWWWWWk.....kwWWWWWk..',
      '....kwWWWWk......kwWWWWk..',
      '.....kwwWWk.......kwwWWk..',
      '.....kwWWk.........kwWWk..',
      '....kwWk.............kwWk.',
      '...kwWk...............kwWk',
      '..kwWk................kwWk',
      '.kwWk.................kwWk',
      'kwWWk.................kwWk',
      'kwWWk.................kwWk',
      'kwwWWkk..............kwwWk',
      'kwwWWWck............kwwWWk',
      'kkkkkkcc............kkkkcc',
      '......c.c.............c.c.',
    ],
  },
  crouch: {
    x: 12,
    y: 47,
    rows: [
      '...kwwWWk..........kwwWWk...',
      '..kwwWWWWk........kwwWWWWk..',
      '.kwWWWWWWk........kwWWWWWWk.',
      'kwWWWWk..............kwWWWk.',
      'kwWWk..................kwWk.',
      'kwWk...................kwWk.',
      'kwwWk..................kwwWk',
      'kwwWWkk...............kwwWWk',
      'kkkkkkcc..............kkkkcc',
      '......c.c...............c.c.',
    ],
  },
  tuck: {
    x: 14,
    y: 40,
    rows: [
      '..kwwWWk.....kwwWWk...',
      '.kwwWWWWk...kwwWWWWk..',
      '.kwWWWWWWk..kwWWWWWWk.',
      '..kwWWWWWWk..kwWWWWWWk',
      '....kwwWWWk....kwwWWWk',
      '..kkwwwWWk...kkwwwWWk.',
      '.kwwwwwwk...kwwwwwwk..',
      'kccwwkkk...kccwwkkk...',
      'c.c........c.c........',
    ],
  },
};

const BASE_LAYERS = [
  { ...TAIL, bob: true },
  { ...BACK_ARM, bob: true },
  { feet: true },
  { ...TORSO, bob: true },
  { ...COLLAR, bob: true },
  { ...HEAD, bob: true },
  { ...FRONT_ARM, bob: true },
  { ...CHAIN, bob: true },
];

const bobbing = (layer) => ({ ...layer, bob: true });
const NO_CHAIN = { chain: { rows: [], x: 0, y: 0 } };

function spec(id, palette) {
  return {
    id,
    size: 64,
    anchor: { x: 32, y: 61 },
    flash: true,
    palette,
    outline: { mode: 'uniform', color: '#0d0812' },
    layers: BASE_LAYERS,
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
      crouch: [
        { bob: 5, feet: 'crouch', replace: { ...NO_CHAIN, arm: bobbing(ARM_REST) } },
        { bob: 6, feet: 'crouch', replace: { ...NO_CHAIN, arm: bobbing(ARM_REST) } },
      ],
      leap: [{ bob: -6, feet: 'tuck', replace: { ...NO_CHAIN, arm: bobbing(ARM_LEAP) } }],
      rest: [
        { bob: 4, feet: 'crouch', replace: { head: bobbing(HEAD_REST), arm: bobbing(ARM_REST), ...NO_CHAIN } },
        { bob: 5, feet: 'crouch', replace: { head: bobbing(HEAD_REST), arm: bobbing(ARM_REST), ...NO_CHAIN } },
      ],
      chains: [
        { bob: 0, feet: 'stand', replace: { arm: bobbing(ARM_RAISED), backArm: bobbing(BACK_ARM_RAISED), ...NO_CHAIN } },
        { bob: 1, feet: 'stand', replace: { arm: bobbing(ARM_RAISED), backArm: bobbing(BACK_ARM_RAISED), ...NO_CHAIN } },
      ],
      howl: [
        { bob: 0, feet: 'stand', replace: { head: bobbing(HEAD_HOWL) } },
        { bob: -1, feet: 'stand', replace: { head: bobbing(HEAD_HOWL) } },
      ],
    },
  };
}

const cache = {};

/** Vorgath's animation frames (`glow`: his chains red-hot). */
export function buildVorgath(glow = false) {
  const key = glow ? 'glow' : 'cold';
  if (!cache[key]) cache[key] = buildCharacter(spec(glow ? 'vorgathGlow' : 'vorgath', glow ? GLOW : PALETTE));
  return cache[key];
}

/** The red-hot version, near the end of the Blood Moon. */
export const buildVorgathGlowing = () => buildVorgath(true);
