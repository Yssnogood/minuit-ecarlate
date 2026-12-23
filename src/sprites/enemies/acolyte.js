// Acolyte: 32 × 32, a hooded vampire cultist in a crimson robe. Glides more
// than it walks; raises a hand holding a blood bolt when it casts.
//
// Grid legend:
//   r R s    robe (dark, mid, light fold)
//   v        hood shadow
//   f F      pale skin (light, shade)
//   e        red eyes
//   g        gold trim
//   k        shoes
//   b B      blood bolt (core, light rim)

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  r: '#4a0d22',
  R: '#7a1832',
  s: '#a8304a',
  v: '#1f0812',
  f: '#eadcef',
  F: '#b59ac4',
  e: '#ff4d6a',
  g: '#d9a84e',
  k: '#1a0d1f',
  b: '#ff2e4c',
  B: '#ffd0d8',
};

const HOOD = {
  name: 'hood',
  x: 11,
  y: 3,
  rows: [
    '...rrrr...',
    '..rRRRRr..',
    '.rRRssRRr.',
    '.rRvvvvRRr',
    'rRvFffffRr',
    'rRvfefefRr',
    'rRvFffffRr',
    'rRRvFFFvRr',
    '.rRRvvvRRr',
    '..rRRRRRr.',
  ],
};

const ROBE = {
  x: 9,
  y: 12,
  rows: [
    '...rRRRRRRr...',
    '..rRRgRRRsRr..',
    '..rRRgRRRsRr..',
    '.rRRRgRRRRsRr.',
    '.rRRRgRRRRsRr.',
    '.rRRRgRRRRRsr.',
    'rRRRRgRRRRRsRr',
    'rRRRRgRRRRRRsr',
    'rRRRRgRRRRRRRr',
    'rRRRRgRRRRRRRr',
    'rRRRRgRRRRRRRr',
  ],
};

const BACK_SLEEVE = {
  x: 9,
  y: 14,
  rows: ['.rr', 'rRr', 'rRr', 'rRr', 'rRF', '.FF'],
};

const ARM = {
  name: 'arm',
  x: 15,
  y: 14,
  rows: ['rRRr...', 'rRsRr..', '.rRsRr.', '..rRRFf', '...rRff', '....rr.'],
};

// Casting: the hand goes up and forward, a bolt of blood forming in it.
const ARM_CAST = {
  x: 15,
  y: 8,
  rows: [
    '.......BBB.',
    '......BbbbB',
    '......BbbbB',
    '.....ffBBB.',
    '....fFf....',
    '...rRf.....',
    '..rRsr.....',
    '.rRsRr.....',
    'rRsRr......',
    'rRRr.......',
  ],
};

const HEM = {
  stand: { x: 9, y: 23, rows: ['rRRRRgRRRRRRRr', 'rRRRRgRRRRRRRRr', 'rrRRRgRRRRRRrrr', '.rrrrgrrrrrrr..', '...kk....kk....'] },
  swayA: { x: 9, y: 23, rows: ['rRRRRgRRRRRRRr', '.rRRRRgRRRRRRRr', '.rrRRRgRRRRRRrr', '..rrrrgrrrrrr..', '....kk...kkk...'] },
  swayB: { x: 8, y: 23, rows: ['.rRRRRgRRRRRRRr', 'rRRRRgRRRRRRRr.', 'rrRRRgRRRRRRrr.', '.rrrrgrrrrrrr..', '..kkk...kk.....'] },
};

const SPEC = {
  id: 'acolyte',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#120818' },
  layers: [
    { ...BACK_SLEEVE, bob: true },
    { feet: true },
    { ...ROBE, bob: true },
    { ...HOOD, bob: true },
    { ...ARM, bob: true },
  ],
  feet: HEM,
  animations: {
    idle: [
      { bob: 0, feet: 'stand' },
      { bob: 1, feet: 'stand' },
    ],
    walk: [
      { bob: 0, feet: 'swayA' },
      { bob: 1, feet: 'stand' },
      { bob: 0, feet: 'swayB' },
      { bob: 1, feet: 'stand' },
    ],
    cast: [
      { bob: 0, feet: 'stand', replace: { arm: { ...ARM_CAST, bob: true } } },
      { bob: 1, feet: 'stand', replace: { arm: { ...ARM_CAST, bob: true } } },
    ],
  },
};

let cache = null;

/** Acolyte animation frames. */
export function buildAcolyte() {
  if (!cache) cache = buildCharacter(SPEC);
  return cache;
}
