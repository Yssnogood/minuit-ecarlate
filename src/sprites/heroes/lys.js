// Lys, apprentie prêtresse : cheveux blonds pâles, robe blanche et or,
// bâton trop grand pour elle. Trois styles à comparer dans sprites.html.
//
// Légende des grilles :
//   a b c d  cheveux (clair, moyen, ombre, reflet)
//   s t r z  peau, ombre de peau, joues, bouche
//   e f l    yeux (cils, iris, reflet)
//   w x y W  robe (blanc, ombre, ombre profonde, reflet)
//   g h i    or (moyen, ombre, clair)
//   m n      bois du bâton
//   q o      orbe (halo, cœur)
//   u v      bottines
//   G F      lueur douce (style B)

import { buildCharacter } from '../lib/character.js';

// ─── Formes communes aux styles A et B ───────────────────────────────────────

const HEAD = {
  x: 7,
  y: 4,
  rows: [
    '.....cbbbbbc....',
    '...cbbaaaaabbc..',
    '..cbaaaddaaaabc.',
    '.cbaaaddaaaaaabc',
    '.cbaaaaaaaaaaabb',
    'cbbaaaaaaaaaaaab',
    'cbgibaaacaaaacab',
    'cbhgbaacsaacsaab',
    'cbbcbacssscsssab',
    'cbbcbcseessseesb',
    'cbbcbsslfssslfsb',
    'ccbcbssffsssffss',
    '.ccbbssrsszssrs.',
    '..ccbtsssssssst.',
  ],
};

const BACK_HAIR = {
  x: 7,
  y: 16,
  rows: ['cbb', 'cbb', 'cbb', 'ccb', '.cc', '..c'],
};

const BODY = {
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

const FEET_AB = {
  idle: { x: 8, y: 28, rows: ['....uv....uuv...', '...vvvv...vvvvv.'] },
  spreadA: { x: 8, y: 28, rows: ['................', '..uv.......uuv..', '.vvvv......vvvvv'] },
  passA: { x: 8, y: 28, rows: ['....uv..uuv.....', '........vvvvv...'] },
  spreadB: { x: 8, y: 28, rows: ['................', '..uuv......uv...', '.vvvvv.....vvvv.'] },
  passB: { x: 8, y: 28, rows: ['....uuv..uv.....', '...vvvvv........'] },
};

const ANIMATIONS = {
  idle: [
    { bob: 0, feet: 'idle' },
    { bob: 1, feet: 'idle' },
  ],
  walk: [
    { bob: 1, feet: 'spreadA' },
    { bob: 0, feet: 'passA' },
    { bob: 1, feet: 'spreadB' },
    { bob: 0, feet: 'passB' },
  ],
};

// ─── Style A : chibi net, contour sombre coloré ──────────────────────────────

const PALETTE_A = {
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

const STYLE_A = {
  id: 'A',
  size: 32,
  anchor: { x: 16, y: 30 },
  light: { x: 25, y: 5 },
  palette: PALETTE_A,
  outline: {
    mode: 'colored',
    color: '#1b1a3a',
    colors: outlineColors('#5a3a1e', '#8a4652', '#1b1a3a', '#3d3a6b', '#7a4416', '#2e1a14', '#2a1a3a'),
  },
  layers: [
    { ...BACK_HAIR, bob: true },
    { feet: true },
    { ...BODY, bob: true },
    { ...HEAD, bob: true },
    { ...STAFF_WOOD, bob: true },
    { ...STAFF_TOP, bob: true },
    { ...HAND, bob: true },
  ],
  feet: FEET_AB,
  animations: ANIMATIONS,
};

// ─── Style B : doux et lumineux, contour sélectif, halo doré ─────────────────

const PALETTE_B = {
  a: '#fff1c8', b: '#f0d494', c: '#c9a46a', d: '#ffffff',
  s: '#ffe6d4', t: '#f2bfa8', r: '#ff9fb4', z: '#c45a72',
  e: '#3a3570', f: '#6a8ee0', l: '#ffffff',
  w: '#fffaf0', x: '#e3d9f0', y: '#b3a7d6', W: '#ffffff',
  g: '#ffd98a', h: '#e0a64a', i: '#fff7dc',
  m: '#b07c52', n: '#7a4e34',
  q: '#fff0b8', o: '#ffffff',
  u: '#a08cc0', v: '#6e5a8e',
  G: '#ffe9a05c', F: '#ffe9a02a',
};

const GLOW = {
  x: 18,
  y: 0,
  rows: [
    '...FFFFFFFF...',
    '.FFFGGGGGGFFF.',
    'FFGGGGGGGGGGFF',
    'FGGGGGGGGGGGGF',
    'FGGGGGGGGGGGGF',
    'FGGGGGGGGGGGGF',
    'FGGGGGGGGGGGGF',
    'FFGGGGGGGGGGFF',
    '.FFFGGGGGGFFF.',
    '...FFFFFFFF...',
  ],
};

// Reflets supplémentaires, côté bâton (la lumière vient de l'orbe).
const HIGHLIGHTS_B = {
  x: 8,
  y: 18,
  rows: [
    '................',
    '..........W.....',
    '............WW..',
    '................',
    '................',
    '...........W....',
    '............W...',
    '.............W..',
    '................',
  ],
};

const HAIR_SHINE_B = {
  x: 7,
  y: 4,
  rows: ['', '', '', '..............d.', '.............dd.', '..............d.'],
};

const STYLE_B = {
  id: 'B',
  size: 32,
  anchor: { x: 16, y: 30 },
  light: { x: 25, y: 5 },
  palette: PALETTE_B,
  outline: {
    mode: 'selout',
    color: '#4a4070',
    colors: outlineColors('#9a7448', '#b8707a', '#3a3570', '#7a6ea8', '#a8702a', '#4a2e20', '#3e2c52'),
    light: outlineColors('#e0c488', '#f2bfa8', '#3a3570', '#d6cce8', '#e8b860', '#7a4e34', '#6e5a8e'),
    ignore: ['G', 'F'],
  },
  layers: [
    { ...GLOW, bob: true },
    { ...BACK_HAIR, bob: true },
    { feet: true },
    { ...BODY, bob: true },
    { ...HIGHLIGHTS_B, bob: true },
    { ...HEAD, bob: true },
    { ...HAIR_SHINE_B, bob: true },
    { ...STAFF_WOOD, bob: true },
    { ...STAFF_TOP, bob: true },
    { ...HAND, bob: true },
  ],
  feet: FEET_AB,
  animations: ANIMATIONS,
};

// ─── Style C : rétro compact, palette réduite, contour uniforme ──────────────

const PALETTE_C = {
  a: '#f6e7a8', b: '#c9a55a',
  s: '#ffd9c0', r: '#f2a0aa', z: '#a8405a',
  e: '#1b1a3a',
  w: '#f4f1ff', x: '#aaa6d0',
  g: '#ffd166', h: '#b87a26', i: '#fff3c4',
  m: '#8a5a3c', n: '#5a3626',
  o: '#fff3c4',
  u: '#7c66a0', v: '#5a4470',
};

const STYLE_C = {
  id: 'C',
  size: 32,
  anchor: { x: 16, y: 30 },
  light: { x: 22, y: 6 },
  palette: PALETTE_C,
  outline: { mode: 'uniform', color: '#1b0f26' },
  layers: [
    {
      x: 8,
      y: 16,
      bob: true,
      rows: ['.bb', 'bbb', 'bb.', 'b..'],
    },
    { feet: true },
    {
      x: 10,
      y: 19,
      bob: true,
      rows: [
        '...hgigh....',
        '..xwgwgwx...',
        '.xwwwgwwwww.',
        '.xwhggghxxx.',
        '..xwwwwwx...',
        '..xwxwwwwx..',
        '.xwwxwwwwwx.',
        '.xwwwwwwwwx.',
        '.hggggggggh.',
      ],
    },
    {
      x: 9,
      y: 9,
      bob: true,
      rows: [
        '...bbbbbb...',
        '..baaaaaabb.',
        '.baaaaaaaaab',
        'baaaaaaaaaab',
        'baaaaabaaaab',
        'baabsssbsssb',
        'bbbsesssesbb',
        'bbbsesssesbb',
        '.bbrsszssrs.',
        '..b.ssssss..',
      ],
    },
    { x: 21, y: 9, bob: true, rows: [...Array(19).fill('mn'), 'hh'] },
    {
      x: 19,
      y: 3,
      bob: true,
      rows: ['..hg..', '.hoog.', 'hoooog', 'hoooog', '.hoog.', '..hh..'],
    },
    { x: 21, y: 21, bob: true, rows: ['ss'] },
  ],
  feet: {
    idle: { x: 10, y: 28, rows: ['...vu..vu...', '..vvv.vvvv..'] },
    spreadA: { x: 10, y: 28, rows: ['............', '.vu......vu.', 'vvv.....vvvv'] },
    passA: { x: 10, y: 28, rows: ['...vu.vu....', '......vvvv..'] },
    spreadB: { x: 10, y: 28, rows: ['............', '.vu.....vu..', 'vvvv....vvv.'] },
    passB: { x: 10, y: 28, rows: ['...vu.vu....', '..vvvv......'] },
  },
  animations: ANIMATIONS,
};

// ─── Export ───────────────────────────────────────────────────────────────────

export const LYS_STYLES = { A: STYLE_A, B: STYLE_B, C: STYLE_C };
export const LYS_STYLE_IDS = Object.keys(LYS_STYLES);
export const DEFAULT_LYS_STYLE = 'A';

const cache = new Map();

/** Images d'animation de Lys pour un style donné (A, B ou C). */
export function buildLys(styleId = DEFAULT_LYS_STYLE) {
  const id = LYS_STYLES[styleId] ? styleId : DEFAULT_LYS_STYLE;
  if (!cache.has(id)) cache.set(id, buildCharacter(LYS_STYLES[id]));
  return cache.get(id);
}
