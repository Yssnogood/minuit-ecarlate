// Lys, apprentice priestess: pale blond hair, white and gold robe, a staff too
// tall for her. Crisp chibi style with a dark coloured outline; the head,
// feet and walk come from chibi.js, shared by every hero.
//
// Grid legend:
//   a b c d  hair (light, mid, shadow, highlight)
//   s t r z  skin, skin shadow, cheeks, mouth
//   e f l    eyes (lashes, iris, shine)
//   w x y W  robe (white, shade, deep shade, highlight)
//   g h i    gold (mid, shadow, light)
//   m n      staff wood
//   q o      orb (halo, core)
//   u v      boots

import { buildCharacter } from '../lib/character.js';
import { CHIBI_FEET, CHIBI_HEAD, chibiAnimations, swayRows } from './chibi.js';

// ─── Shapes ──────────────────────────────────────────────────────────────────

// Gold hair clip over the left lock.
const CLIP = { x: 9, y: 10, rows: ['gi', 'hg'] };

// A stray lock on top, so the hair reads as hair and not as a helmet.
const AHOGE = {
  x: 15,
  y: 1,
  rows: ['...b', '..b.', '.bb.'],
};

const BACK_HAIR = {
  name: 'backHair',
  x: 7,
  y: 16,
  rows: ['cbb', 'cbb', 'cbb', 'ccb', '.cc', '..c'],
};
// The tip of the hair trails behind each step.
const BACK_HAIR_SWAY = { ...BACK_HAIR, rows: ['cbb', 'cbb', 'cbb', 'ccb', 'cc.', 'c..'] };

const BODY = {
  name: 'body',
  x: 8,
  y: 18,
  rows: [
    '....hgiiigh.....',
    '...xwgwwwgwwx...',
    '..xwwwgwgwwwwwww',
    '..xwwwwiwwwxxxxx',
    '..xwhggggghwx...',
    '...xwwwwwwwwx...',
    '...xwwxwwwxwwx..',
    '..xwwwxwwwwxwwx.',
    '.xwwwxwwwwwxwwx.',
    '.hggggggggggggh.',
  ],
};
const BODY_SWAY_LEFT = swayRows(BODY, -1, 7);
const BODY_SWAY_RIGHT = swayRows(BODY, 1, 7);

const STAFF_TOP = {
  x: 21,
  y: 1,
  rows: [
    '...ig...',
    '.hggggg.',
    'hgqooqgg',
    'hqooooqi',
    'hqooooqg',
    'hgqooqgh',
    '.hhgggh.',
    '...hg...',
  ],
};

const STAFF_WOOD = {
  x: 24,
  y: 9,
  rows: [...Array(19).fill('mn'), 'hh'],
};

const HAND = {
  x: 23,
  y: 20,
  rows: ['gss', 'htt'],
};

const ANIMATIONS = chibiAnimations([
  { body: BODY_SWAY_LEFT, backHair: BACK_HAIR_SWAY },
  undefined,
  { body: BODY_SWAY_RIGHT },
  { backHair: BACK_HAIR_SWAY },
]);

// ─── Palette and outline ─────────────────────────────────────────────────────

const PALETTE = {
  a: '#f3dfa0', b: '#d9b56a', c: '#a07a3e', d: '#fff8dc',
  s: '#ffe0c8', t: '#eab49a', r: '#f49aa6', z: '#b8475e',
  e: '#1b1a3a', f: '#4a6fc0', l: '#ffffff',
  w: '#f6f3ff', x: '#c9c3e6', y: '#8f88bd', W: '#ffffff',
  g: '#ffd166', h: '#c98a2e', i: '#fff3c4',
  m: '#9a6a44', n: '#5e3a28',
  q: '#ffe9a0', o: '#fffdf0',
  u: '#8a72a8', v: '#5a4470',
};

const outlineColors = (hair, skin, eye, robe, gold, wood, shoe) => ({
  a: hair, b: hair, c: hair, d: hair,
  s: skin, t: skin, r: skin, z: skin,
  e: eye, f: eye, l: eye,
  w: robe, x: robe, y: robe, W: robe,
  g: gold, h: gold, i: gold, q: gold, o: gold,
  m: wood, n: wood,
  u: shoe, v: shoe,
});

const LYS = {
  id: 'lys',
  size: 32,
  anchor: { x: 16, y: 30 },
  light: { x: 25, y: 5 },
  palette: PALETTE,
  outline: {
    mode: 'colored',
    color: '#1b1a3a',
    colors: outlineColors('#5a3a1e', '#8a4652', '#1b1a3a', '#3d3a6b', '#7a4416', '#2e1a14', '#2a1a3a'),
  },
  layers: [
    { ...BACK_HAIR, bob: true },
    { feet: true },
    { ...BODY, bob: true },
    { ...CHIBI_HEAD, bob: true },
    { ...CLIP, bob: true },
    { ...AHOGE, bob: true },
    { ...STAFF_WOOD, bob: true },
    { ...STAFF_TOP, bob: true },
    { ...HAND, bob: true },
  ],
  feet: CHIBI_FEET,
  animations: ANIMATIONS,
};

// ─── Export ───────────────────────────────────────────────────────────────────

let built = null;

/** Lys's animation frames, built once. */
export function buildLys() {
  built ??= buildCharacter(LYS);
  return built;
}
