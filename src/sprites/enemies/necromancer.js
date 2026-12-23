// Necromancer: 32 × 32, a gaunt sorcerer in a grey-violet robe, a bone mask
// under the hood and a staff crowned with a skull. When it raises the dead,
// it lifts the staff and the skull's eyes flare violet.
//
// Grid legend:
//   k K v    robe (dark, mid, hood shadow)
//   g        violet trim
//   b B      bone (light, shade)
//   e        glowing eyes
//   m        mouth
//   s        staff wood
//   G        necrotic glow

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  k: '#231c30',
  K: '#433a58',
  v: '#120d18',
  g: '#7a5aa8',
  b: '#e8e0d0',
  B: '#a89f8f',
  e: '#c08cff',
  m: '#1a0d1f',
  s: '#5a4048',
  G: '#d6b8ff',
};

const HOOD = {
  name: 'hood',
  x: 11,
  y: 3,
  rows: [
    '...kkkk...',
    '..kKKKKk..',
    '.kKKKKKKk.',
    '.kKvvvvKKk',
    'kKvbbbbvKk',
    'kKvebbebKk',
    'kKvBbbbBKk',
    'kKKvbmbvKk',
    '.kKKvvvKKk',
    '..kKKKKKk.',
  ],
};

const ROBE = {
  x: 9,
  y: 12,
  rows: [
    '...kKKKKKKk...',
    '..kKKKgKKKKk..',
    '..kKKKgKKKKk..',
    '.kKKKKgKKKKKk.',
    '.kKKKKgKKKKKk.',
    '.kKKKKgKKKKKk.',
    'kKKKKKgKKKKKKk',
    'kKKKKKgKKKKKKk',
    'kKKKKKgKKKKKKk',
    'kKKKKKgKKKKKKk',
    'kKKKKKgKKKKKKk',
  ],
};

// Staff held upright in front, a small skull on top.
const STAFF = {
  name: 'staff',
  x: 21,
  y: 7,
  rows: ['.bbb.', 'bebeb', '.bmb.', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..'],
};
const ARM = { name: 'arm', x: 17, y: 14, rows: ['kKKk..', 'kKKKk.', '.kKKbb', '..kbb.'] };

// Raising the dead: the staff goes up and the skull flares.
const STAFF_CAST = {
  name: 'staff',
  x: 21,
  y: 1,
  rows: ['.GGG.', 'GbbbG', 'GbebG', '.GbG.', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..', '..s..'],
};
const ARM_CAST = { name: 'arm', x: 17, y: 8, rows: ['....bb', '...kbb', '..kKk.', '.kKKk.', 'kKKk..', 'kKk...'] };

const HEM = {
  stand: { x: 9, y: 23, rows: ['kKKKKgKKKKKKKk.', 'kKKKKgKKKKKKKKk', 'kkKKKgKKKKKKkkk', '.kkkkgkkkkkkk..', '...vv....vv....'] },
  swayA: { x: 9, y: 23, rows: ['kKKKKgKKKKKKKk.', '.kKKKKgKKKKKKKk', '.kkKKKgKKKKKKkk', '..kkkkgkkkkkk..', '....vv...vvv...'] },
  swayB: { x: 8, y: 23, rows: ['.kKKKKgKKKKKKKk', 'kKKKKgKKKKKKKk.', 'kkKKKgKKKKKKkk.', '.kkkkgkkkkkkk..', '..vvv...vv.....'] },
};

const cast = (bob) => ({ bob, feet: 'stand', replace: { staff: { ...STAFF_CAST, bob: true }, arm: { ...ARM_CAST, bob: true } } });

const SPEC = {
  id: 'necromancer',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#0d0814' },
  layers: [{ feet: true }, { ...ROBE, bob: true }, { ...HOOD, bob: true }, { ...STAFF, bob: true }, { ...ARM, bob: true }],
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
    cast: [cast(0), cast(1)],
  },
};

let cache = null;

/** Necromancer animation frames. */
export function buildNecromancer() {
  cache ??= buildCharacter(SPEC);
  return cache;
}
