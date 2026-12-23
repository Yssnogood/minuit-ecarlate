// Mira, witch of midnight: long black hair, a tall black hat with a crimson
// band and a red rose, a crimson cape with a high collar over a fitted black
// dress with a red sash, heeled boots and a slender black wand tipped with a
// crimson gem. Elegant and sure of herself; her potions still go wrong.
// Same chibi base as Lys (chibi.js).
//
// Grid legend (on top of chibi.js):
//   H I J    hat (black, sheen, shadow)
//   g G      hat band (crimson) and gold clasp
//   y Y      red sash, hem frills and rose (light, deep)
//   k K j    cape (crimson, shadow, light lining)
//   w x      dress (black sheen, shade)
//   m n      wand
//   q o      gem (glow, core)

import { buildCharacter } from '../lib/character.js';
import { CHIBI_FEET, CHIBI_HEAD, chibiAnimations, swayRows } from './chibi.js';

// The hat: tall, its tip bent over, worn proudly so both eyes show. A red
// rose is pinned on the band.
const HAT = {
  name: 'hat',
  x: 4,
  y: 0,
  rows: [
    '.................HJ...',
    '...............HHJJ...',
    '..............HHHJ....',
    '.............IHHHJ....',
    '...........IIHHHHJ....',
    '.........IIHHHHHHHJ...',
    '.......IIHHHHHHHHHJ...',
    '.....yYyHHHHHHHHHHHJ..',
    '....YyYyggggggGGgggJ..',
    '....IYYHHHHHHHHHHHHHHJ',
    '..IIHHHHHHHHHHHHHHHHHJ',
    'IIIHHHHHHHHHHHHHHHHHHJ',
    '.JJJJJJJJJJJHHHHHHHHJJ',
  ],
};
// The bent tip nods with each step.
const HAT_NOD = {
  ...HAT,
  rows: ['', '................HHJ...', '...............HHJJ...', ...HAT.rows.slice(3)],
};

// Long hair flowing down her back, past the collar of the cape.
const HAIR_BACK = {
  name: 'hairBack',
  x: 5,
  y: 16,
  rows: [
    'cbb.',
    'cbbb',
    '.cbb',
    '.cbb',
    '..cb',
    '..cb',
    '...c',
  ],
};
const HAIR_SWAY = { ...HAIR_BACK, rows: ['cbb.', 'cbbb', 'cbb.', '.cbb', '.cbb', '..cb', '..c.'] };

// Fitted black dress with a red sash under a crimson cape; red frills at the hem.
const BODY = {
  name: 'body',
  x: 8,
  y: 18,
  rows: [
    '...KkkwwwwkkK...',
    '..KkkwwGGwwkkK..',
    '.KkKwwxwwxwKkKss',
    '.KkKwwwwwwwKkktt',
    '.KkKYyyGyyYKkK..',
    'KkkKxwwwwwwxKkk.',
    'KkkKwwxwwwxwKkkK',
    'KkkKwxwwwxwwKkkK',
    'KkKwwwwxwwwwwKkK',
    'KKjyYyYyYyYyYjjK',
  ],
};
const BODY_SWAY_LEFT = swayRows(BODY, -1, 6);
const BODY_SWAY_RIGHT = swayRows(BODY, 1, 6);

// Slender black wand with a crimson gem on the tip.
const WAND = {
  x: 23,
  y: 11,
  rows: ['..qq.', '.qooq', '.qooq', '..qq.', '..m..', '..m..', '..n..', '.m...', '.n...'],
};
const HAND = { x: 23, y: 20, rows: ['ss', 'tt'] };

const PALETTE = {
  a: '#3d3552', b: '#282136', c: '#151020', d: '#6e5e90',
  s: '#ffe0c8', t: '#eab49a', r: '#f49aa6', z: '#b8475e',
  e: '#120d18', f: '#d4243f', l: '#ffffff',
  H: '#2a2236', I: '#51456a', J: '#15101c',
  g: '#c41e3a', G: '#ffd166',
  y: '#ef3a52', Y: '#8a1024',
  k: '#b3182f', K: '#6e0e1e', j: '#e8566a',
  w: '#2e2640', x: '#191322',
  m: '#51456a', n: '#231c2e',
  q: '#ff4d6a', o: '#ffe0e6',
  u: '#2e2640', v: '#120d18',
};

const outlineColors = (hair, skin, eye, hat, red, cape, dress, wood, gem, shoe) => ({
  a: hair, b: hair, c: hair, d: hair,
  s: skin, t: skin, r: skin, z: skin,
  e: eye, f: eye, l: eye,
  H: hat, I: hat, J: hat, g: hat, G: hat,
  y: red, Y: red,
  k: cape, K: cape, j: cape,
  w: dress, x: dress,
  m: wood, n: wood,
  q: gem, o: gem,
  u: shoe, v: shoe,
});

const MIRA = {
  id: 'mira',
  size: 32,
  anchor: { x: 16, y: 30 },
  light: { x: 25, y: 13 },
  palette: PALETTE,
  outline: {
    mode: 'colored',
    color: '#0a0710',
    colors: outlineColors('#07050b', '#8a4652', '#120d18', '#07050b', '#4a0614', '#3a0610', '#07050b', '#07050b', '#6a0a20', '#07050b'),
  },
  layers: [
    { ...HAIR_BACK, bob: true },
    { feet: true },
    { ...BODY, bob: true },
    { ...CHIBI_HEAD, bob: true },
    { ...HAT, bob: true },
    { ...WAND, bob: true },
    { ...HAND, bob: true },
  ],
  feet: CHIBI_FEET,
  animations: chibiAnimations([
    { body: BODY_SWAY_LEFT, hairBack: HAIR_SWAY },
    { hat: HAT_NOD },
    { body: BODY_SWAY_RIGHT, hairBack: HAIR_SWAY },
    { hat: HAT_NOD },
  ]),
};

let built = null;

/** Mira's animation frames, built once. */
export function buildMira() {
  built ??= buildCharacter(MIRA);
  return built;
}
