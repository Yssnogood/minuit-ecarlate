// Kaen, fox swordsman: russet fox ears and tail, a blue scarf, a katana.
// Same chibi base as Lys (chibi.js); quicker and sharper in the details.
//
// Grid legend (on top of chibi.js):
//   p        inner ear
//   T U      tail tip (white, cream)
//   k K j    scarf (mid, shadow, light)
//   w x y    outfit: dark tunic, hakama (mid, deep)
//   g h      belt (mid, shadow)
//   o O      blade (steel, edge light)
//   n N      guard and pommel (gold, shadow)
//   m        grip

import { buildCharacter } from '../lib/character.js';
import { CHIBI_FEET, CHIBI_HEAD, chibiAnimations, swayRows } from './chibi.js';

// Fox ears, behind the top of the head.
const EARS = {
  x: 7,
  y: 1,
  rows: [
    '.c..........c...',
    '.cb........bc...',
    'cbpb......bpbc..',
    'cbppb....bppbc..',
    'cbbpb....bpbbc..',
  ],
};
// Shift the right ear one pixel so both sit on the dome (the head is not
// symmetric: its right side is one column narrower).
EARS.rows = EARS.rows.map((row) => row.slice(0, 8) + '.' + row.slice(8, 15));

// Bushy tail behind the body, tip up and to the left.
const TAIL = {
  name: 'tail',
  x: 1,
  y: 15,
  rows: [
    '.TT......',
    'TTTb.....',
    'TUbbb....',
    '.bbaab...',
    '.cbaab...',
    '..cbaab..',
    '..ccbaab.',
    '...ccbab.',
    '....ccbb.',
    '......cb.',
  ],
};
// The tip flicks with each step.
const TAIL_FLICK = {
  ...TAIL,
  rows: ['..TT.....', '.TTTb....', '.TUbbb...', '.bbaab...', '.cbaab...', '..cbaab..', '..ccbaab.', '...ccbab.', '....ccbb.', '......cb.'],
};

const BODY = {
  name: 'body',
  x: 8,
  y: 18,
  rows: [
    '....jkkkkkj.....',
    '...kKkkkkkKkx...',
    '..xwwKkkkwwwwwss',
    '..xwwwKwwwwxxxtt',
    '..xwhgggggghx...',
    '...yxxxxxxxxy...',
    '...yxxyxxxyxxy..',
    '..yxxxyxxxxyxxy.',
    '.yxxxyxxxxxyxxy.',
    '.yyyyyyyyyyyyyy.',
  ],
};
const BODY_SWAY_LEFT = swayRows(BODY, -1, 7);
const BODY_SWAY_RIGHT = swayRows(BODY, 1, 7);

// The scarf's loose end, flying behind the shoulder.
const SCARF_END = { name: 'scarf', x: 6, y: 19, rows: ['Kk..', '.Kk.', '..K.'] };
const SCARF_FLUTTER = { ...SCARF_END, rows: ['.Kk.', 'Kk..', 'K...'] };

// Katana held upright in the right hand.
const BLADE = {
  x: 24,
  y: 5,
  rows: ['.O', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO'],
};
const GUARD = { x: 23, y: 19, rows: ['NnnN'] };
const GRIP = { x: 24, y: 20, rows: ['mm', 'mm', 'mm', 'nN'] };
const HAND = { x: 23, y: 20, rows: ['ss.', 'tt.'] };

const PALETTE = {
  a: '#f08a4b', b: '#d0602e', c: '#93381f', d: '#ffc38a',
  s: '#ffe0c8', t: '#eab49a', r: '#f49aa6', z: '#b8475e',
  e: '#1b1a3a', f: '#e0a030', l: '#ffffff',
  p: '#ffd0b0',
  T: '#fff8ee', U: '#f3dcc4',
  k: '#4a8fe0', K: '#2e5fae', j: '#9cc8ff',
  w: '#3a3a5e', x: '#2a2a48', y: '#1e1e36',
  g: '#c2423a', h: '#8a2a2a',
  o: '#cfd6e6', O: '#ffffff',
  n: '#ffd166', N: '#c98a2e',
  m: '#5a3a4e',
  u: '#5a4470', v: '#3a2a50',
};

const outlineColors = (hair, skin, eye, scarf, cloth, steel, gold, shoe) => ({
  a: hair, b: hair, c: hair, d: hair, p: hair, T: hair, U: hair,
  s: skin, t: skin, r: skin, z: skin,
  e: eye, f: eye, l: eye,
  k: scarf, K: scarf, j: scarf,
  w: cloth, x: cloth, y: cloth, g: cloth, h: cloth, m: cloth,
  o: steel, O: steel,
  n: gold, N: gold,
  u: shoe, v: shoe,
});

const KAEN = {
  id: 'kaen',
  size: 32,
  anchor: { x: 16, y: 30 },
  light: null,
  palette: PALETTE,
  outline: {
    mode: 'colored',
    color: '#1b1a3a',
    colors: outlineColors('#5a1e14', '#8a4652', '#1b1a3a', '#1a2e5e', '#12121e', '#3d4a66', '#7a4416', '#1a1028'),
  },
  layers: [
    { ...TAIL, bob: true },
    { ...EARS, bob: true },
    { feet: true },
    { ...BODY, bob: true },
    { ...SCARF_END, bob: true },
    { ...CHIBI_HEAD, bob: true },
    { ...BLADE, bob: true },
    { ...GUARD, bob: true },
    { ...GRIP, bob: true },
    { ...HAND, bob: true },
  ],
  feet: CHIBI_FEET,
  animations: chibiAnimations([
    { body: BODY_SWAY_LEFT, tail: TAIL_FLICK, scarf: SCARF_FLUTTER },
    undefined,
    { body: BODY_SWAY_RIGHT, scarf: SCARF_FLUTTER },
    { tail: TAIL_FLICK },
  ]),
};

let built = null;

/** Kaen's animation frames, built once. */
export function buildKaen() {
  built ??= buildCharacter(KAEN);
  return built;
}
