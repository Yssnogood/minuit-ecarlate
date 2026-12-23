// Kaen, white fox swordswoman: snow-white hair, ears and tail with an azure
// tip, an azure headband with long trailing ends, a white kimono over azure
// hakama, and a katana with a braided grip. Half samurai, half ninja.
// Same chibi base as Lys (chibi.js); quicker and sharper in the details.
//
// Grid legend (on top of chibi.js):
//   p        inner ear
//   T U      tail tip (azure light, azure)
//   k K j    azure trim and headband (mid, shadow, light)
//   W X      kimono (white, shadow)
//   g h      obi sash (navy, knot)
//   x y q    hakama (azure mid, deep, light)
//   o O      blade (steel, edge light)
//   n N      guard and pommel (dark steel, shadow)
//   m M      braided grip (azure, white)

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

// Bushy tail behind the body, azure tip up and to the left.
const TAIL = {
  name: 'tail',
  x: 1,
  y: 15,
  rows: [
    '.TT......',
    'TTTU.....',
    'TUUbb....',
    '.Ubaab...',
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
  rows: ['..TT.....', '.TTTU....', '.TUUbb...', '.Ubaab...', '.cbaab...', '..cbaab..', '..ccbaab.', '...ccbab.', '....ccbb.', '......cb.'],
};

// Headband across the forehead, over the hair.
const HEADBAND = { x: 7, y: 9, rows: ['KkkkkkjkkkkkkkkK'] };

// The headband's two long ends, trailing behind the head.
const RIBBON = { name: 'ribbon', x: 2, y: 9, rows: ['...kkk', '.kkK..', 'kK.kK.', 'K...K.'] };
const RIBBON_FLUTTER = { ...RIBBON, rows: ['..kkkk', 'kkK...', 'K..kK.', '...K..'] };

// White kimono with an azure collar, navy obi, azure hakama with pleats.
const BODY = {
  name: 'body',
  x: 8,
  y: 18,
  rows: [
    '..jkWWkssKWWX...',
    '..kKWWWkKWWWWX..',
    '..XKWWWWkWWWXkss',
    '..XXWWWWWKWXKKtt',
    '..XgggghggggggX.',
    '...yxqxhxxqxxy..',
    '...yxqxyxxqxxy..',
    '..yxxqxyxxxqxxy.',
    '.yxxqxxyxxxqxxy.',
    '.yyyyyyyyyyyyyy.',
  ],
};
const BODY_SWAY_LEFT = swayRows(BODY, -1, 7);
const BODY_SWAY_RIGHT = swayRows(BODY, 1, 7);

// Katana held upright in the right hand.
const BLADE = {
  x: 24,
  y: 5,
  rows: ['.O', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO', 'oO'],
};
const GUARD = { x: 23, y: 19, rows: ['NnnN'] };
const GRIP = { x: 24, y: 20, rows: ['mM', 'Mm', 'mM', 'nN'] };
const HAND = { x: 23, y: 20, rows: ['ss.', 'tt.'] };

const PALETTE = {
  a: '#eef3fc', b: '#c6d6f2', c: '#7f9bd0', d: '#ffffff',
  s: '#ffe0c8', t: '#eab49a', r: '#f49aa6', z: '#b8475e',
  e: '#1b1a3a', f: '#2fa8ee', l: '#ffffff',
  p: '#8fd6ff',
  T: '#8fd6ff', U: '#3d9fe6',
  k: '#45aef0', K: '#2672c4', j: '#a6e0ff',
  W: '#f7faff', X: '#c6d4ec',
  g: '#26386a', h: '#141f42',
  x: '#3d94dc', y: '#2463ae', q: '#70c2f4',
  o: '#cfd6e6', O: '#ffffff',
  n: '#3a4a78', N: '#222c4e',
  m: '#3d9fe6', M: '#eaf4ff',
  u: '#2e3c6a', v: '#1c2648',
};

const outlineColors = (hair, skin, eye, azure, white, navy, steel) => ({
  a: hair, b: hair, c: hair, d: hair, p: hair,
  s: skin, t: skin, r: skin, z: skin,
  e: eye, f: eye, l: eye,
  T: azure, U: azure, k: azure, K: azure, j: azure,
  x: azure, y: azure, q: azure, m: azure, M: azure,
  W: white, X: white,
  g: navy, h: navy, n: navy, N: navy, u: navy, v: navy,
  o: steel, O: steel,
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
    colors: outlineColors('#3c4a78', '#8a4652', '#1b1a3a', '#143a72', '#4a5a86', '#0e1430', '#3d4a66'),
  },
  layers: [
    { ...TAIL, bob: true },
    { ...EARS, bob: true },
    { ...RIBBON, bob: true },
    { feet: true },
    { ...BODY, bob: true },
    { ...CHIBI_HEAD, bob: true },
    { ...HEADBAND, bob: true },
    { ...BLADE, bob: true },
    { ...GUARD, bob: true },
    { ...GRIP, bob: true },
    { ...HAND, bob: true },
  ],
  feet: CHIBI_FEET,
  animations: chibiAnimations([
    { body: BODY_SWAY_LEFT, tail: TAIL_FLICK, ribbon: RIBBON_FLUTTER },
    undefined,
    { body: BODY_SWAY_RIGHT, ribbon: RIBBON_FLUTTER },
    { tail: TAIL_FLICK },
  ]),
};

let built = null;

/** Kaen's animation frames, built once. */
export function buildKaen() {
  built ??= buildCharacter(KAEN);
  return built;
}
