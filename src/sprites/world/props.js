// Éléments du décor de la plaine. Les grands éléments (tombes, arbres, clôtures)
// sont triés en profondeur avec les persos ; les petits sont peints dans le sol.

import { outlinedSprite, sprite } from '../lib/pixelart.js';

const STONE = {
  L: '#9a94ab', M: '#6c6782', D: '#45405c', K: '#2e2a42',
  G: '#3b6b5e', H: '#24494a', E: '#1b2b2e',
};
const WOOD = { T: '#4a2c4c', U: '#6a4064', V: '#2e1a32' };
const FENCE = { F: '#6a5e70', K: '#463c50', L: '#8a7f92' };
const OUTLINE = { mode: 'uniform', color: '#0d0b1f' };

const TOMB = [
  '...MLLLM...',
  '..MLLLLLLM.',
  '.MLLLLLLLLD',
  '.MLLLKLLLMD',
  '.MLLKKKLLMD',
  '.MLLLKLLLMD',
  '.MLLLKLLLMD',
  '.MLLLLLLLMD',
  '.MLLLLLLMMD',
  '.MMLLLLLMMD',
  '.GMMMMMMMGD',
  'GHGDDDDDGHG',
];

const TOMB_CRACKED = [
  '..MMLLLMM..',
  '.MLLLLLLLMD',
  '.MLLLLKLLMD',
  '.MLLLLKLLMD',
  '.MLLLKLLLMD',
  '.MLLLKLLLMD',
  '.MLLLLKLLMD',
  '.MLLLLLLLMD',
  '.GMLLLLLMMD',
  'GHGMMMMMGHG',
];

const CROSS = [
  '...LM...',
  '...LM...',
  '.LLLLMM.',
  '.MMLMDD.',
  '...LM...',
  '...LM...',
  '...LM...',
  '...LD...',
  '..GLDG..',
  '.GHDDHG.',
];

const TREE = [
  '..T..........T......',
  '..T.....T....T..T...',
  '...T....T...T..T....',
  'T..T...T....T.T.....',
  '.T.TT..T...TTT......',
  '..T.T..T..T.T.......',
  '...TT.TT.T..T....T..',
  '....TTUT.T..T...T...',
  '.....TUTT...TT.TT...',
  '......TUT....TTT....',
  '......TUT...TT......',
  '.......TUT.TT.......',
  '.......TUTTT........',
  '.......TUUT.........',
  '.......TUUT.........',
  '.......TUUT.........',
  '.......TUUT.........',
  '.......TUUT.........',
  '.......TUUT.........',
  '.......TUUT.........',
  '......TTUUT.........',
  '......TUUUTT........',
  '.....TTUUUUT........',
  '....TV.TUUTVT.......',
  '...TV..TUUT..VT.....',
];

const TREE_SMALL = [
  '.T.....T....',
  '..T...T..T..',
  '..TT.T..T...',
  '...TUT.T....',
  '....TUT.....',
  '....TUT.....',
  '....TUT.....',
  '...TTUUT....',
  '..TV.TUVT...',
];

const FENCE_SEGMENT = [
  '.L..............',
  'LFK.............',
  'LFK.............',
  'LFLLLLLLLLLLLLLL',
  'LFKFFFFFFFFFFFFF',
  'LFK.............',
  'LFLLLLLLLLLLLLLL',
  'LFKFFFFFFFFFFFFF',
  'LFK.............',
  'KKK.............',
];

const FENCE_POST = ['.L.', 'LFK', 'LFK', 'LFK', 'LFK', 'LFK', 'LFK', 'LFK', 'LFK', 'KKK'];

// Petits détails peints dans le sol (sans contour)
const GRASS = { G: '#3b6b5e', H: '#2f5a52', B: '#4a5a8c', P: '#8fa8d8', Y: '#fff3c4', S: '#6c6782', W: '#cfc8d8', D: '#8a8499' };

const TUFT_A = ['.G.G.', 'GHGHG'];
const TUFT_B = ['G...G', '.GHG.', 'HGHGH'];
const TUFT_C = ['..G..', '.GHG.'];
const FLOWER_A = ['.P.', 'PYP', '.G.'];
const FLOWER_B = ['B.B', '.Y.', 'GHG'];
const PEBBLES = ['.S..', 'SD.S'];
const SKULL = ['.WW.', 'WDDW', '.WW.'];

/**
 * Description de chaque élément : image et point d'ancrage (au sol, en bas au centre).
 * `solid: false` partout pour l'instant : le décor ne bloque pas.
 */
export const PROPS = {
  tomb: { image: outlinedSprite(TOMB, STONE, OUTLINE) },
  tombCracked: { image: outlinedSprite(TOMB_CRACKED, STONE, OUTLINE) },
  cross: { image: outlinedSprite(CROSS, STONE, OUTLINE) },
  tree: { image: outlinedSprite(TREE, WOOD, OUTLINE) },
  treeSmall: { image: outlinedSprite(TREE_SMALL, WOOD, OUTLINE) },
  fence: { image: outlinedSprite(FENCE_SEGMENT, FENCE, OUTLINE), anchor: 'left' },
  fencePost: { image: outlinedSprite(FENCE_POST, FENCE, OUTLINE), anchor: 'left' },
};

export const DETAILS = {
  tuftA: sprite(TUFT_A, GRASS),
  tuftB: sprite(TUFT_B, GRASS),
  tuftC: sprite(TUFT_C, GRASS),
  flowerA: sprite(FLOWER_A, GRASS),
  flowerB: sprite(FLOWER_B, GRASS),
  pebbles: sprite(PEBBLES, GRASS),
  skull: sprite(SKULL, GRASS),
};

/** Ombre au sol des persos, en ellipse pixelisée. */
export const SHADOW = sprite(
  ['...SSSSSS...', '.SSSSSSSSSS.', 'SSSSSSSSSSSS', '.SSSSSSSSSS.', '...SSSSSS...'],
  { S: '#0d0b1f73' },
);

/** Pour l'export de contrôle : une rangée par famille. */
export function PROP_SPRITES_FOR_SHEET() {
  return [Object.values(PROPS).map((p) => p.image), [...Object.values(DETAILS), SHADOW]];
}
