// Mira, clumsy witch: violet hair, a huge hat sliding over her eyes, a green
// cape and a stubby wand with an ember on the tip. Same chibi base as Lys.
//
// Grid legend (on top of chibi.js):
//   H I J    hat (mid, light edge, shadow)
//   g G      hat band and buckle
//   k K j    cape (mid, shadow, light)
//   w x      dress (mid, shade)
//   m n      wand wood
//   q o      ember (glow, core)

import { buildCharacter } from '../lib/character.js';
import { CHIBI_FEET, CHIBI_HEAD, chibiAnimations, swayRows } from './chibi.js';

// The hat: taller than she is wide, its tip bent over, the brim sitting low
// on the right so it covers one eye.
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
    '......IHHHHHHHHHHHHJ..',
    '.....IggggggGGggggggJ.',
    '....IHHHHHHHHHHHHHHHHJ',
    '..IIHHHHHHHHHHHHHHHHHJ',
    'IIIHHHHHHHHHHHHHHHHHHJ',
    '.JJJJJJJJJJJHHHHHHHHJJ',
    '............JJJJJJJJ..',
  ],
};
// The bent tip nods with each step.
const HAT_NOD = {
  ...HAT,
  rows: ['', '................HHJ...', '...............HHJJ...', ...HAT.rows.slice(3)],
};

const BODY = {
  name: 'body',
  x: 8,
  y: 18,
  rows: [
    '...KkkkkkkK.....',
    '..KkkkGkkkkK....',
    '.KkkwwwwwwkkK.ss',
    '.Kkkwwwwwwwkkktt',
    '.KkkwxwwwwxkkK..',
    'KkkKwwwwwwwwKkk.',
    'KkkKwwxwwwxwKkkK',
    'KkkKwwwxwwwxKkkK',
    'KkKwwwxwwwwwxKkK',
    'KKjjwwwwwwwwwjjK',
  ],
};
const BODY_SWAY_LEFT = swayRows(BODY, -1, 6);
const BODY_SWAY_RIGHT = swayRows(BODY, 1, 6);

// Stubby wand, slightly crooked, with an ember on the tip.
const WAND = {
  x: 23,
  y: 11,
  rows: ['..qq.', '.qooq', '.qooq', '..qq.', '..m..', '..m..', '.mn..', '.m...', '.n...'],
};
const HAND = { x: 23, y: 20, rows: ['ss', 'tt'] };

const PALETTE = {
  a: '#c9a0ff', b: '#9a6ee0', c: '#6a44a8', d: '#efe0ff',
  s: '#ffe0c8', t: '#eab49a', r: '#f49aa6', z: '#b8475e',
  e: '#1b1a3a', f: '#3fae7a', l: '#ffffff',
  H: '#3d3a6b', I: '#6a64a8', J: '#252248',
  g: '#ffd166', G: '#fff3c4',
  k: '#3f9a5a', K: '#2a6a44', j: '#7fc47a',
  w: '#5a3a7a', x: '#432a5e',
  m: '#9a6a44', n: '#5e3a28',
  q: '#ffb45e', o: '#fff0c0',
  u: '#6a4a3a', v: '#4a3028',
};

const outlineColors = (hair, skin, eye, hat, cape, dress, wood, ember, shoe) => ({
  a: hair, b: hair, c: hair, d: hair,
  s: skin, t: skin, r: skin, z: skin,
  e: eye, f: eye, l: eye,
  H: hat, I: hat, J: hat, g: hat, G: hat,
  k: cape, K: cape, j: cape,
  w: dress, x: dress,
  m: wood, n: wood,
  q: ember, o: ember,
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
    color: '#1b1a3a',
    colors: outlineColors('#3a1e5e', '#8a4652', '#1b1a3a', '#0f0e24', '#143a24', '#2a1640', '#2e1a14', '#9a4a1e', '#2a1a14'),
  },
  layers: [
    { feet: true },
    { ...BODY, bob: true },
    { ...CHIBI_HEAD, bob: true },
    { ...HAT, bob: true },
    { ...WAND, bob: true },
    { ...HAND, bob: true },
  ],
  feet: CHIBI_FEET,
  animations: chibiAnimations([
    { body: BODY_SWAY_LEFT },
    { hat: HAT_NOD },
    { body: BODY_SWAY_RIGHT },
    { hat: HAT_NOD },
  ]),
};

let built = null;

/** Mira's animation frames, built once. */
export function buildMira() {
  built ??= buildCharacter(MIRA);
  return built;
}
