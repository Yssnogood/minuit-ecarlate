// Stone knight: a statue of a knight in a great helm, moss in the joints of
// its plate. It guards a shrine, greatsword planted point-down, hands on the
// pommel; when the ritual begins its visor lights up amber and it walks,
// blade raised. 32 × 32. The 'stone' frame is the dormant statue drawn at
// each shrine (render/passes/shrines.js).
//
// Grid legend:
//   L M D K  stone (light, mid, dark, deepest)
//   g        moss
//   e        visor light (awake)

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  L: '#cfc6b4',
  M: '#9c9384',
  D: '#6b6457',
  K: '#433e36',
  g: '#6e8a4a',
  e: '#ffb347',
};

const HELM_ROWS = (eyes) => ['...DDDD...', '..DMMMMD..', '.DMLLLMMD.', '.DMLMMLMD.', `.D${eyes}D.`, '.DMMMMMMD.', '.DMDMDMgD.', '..DMMMMD..'];
const HELM = { name: 'helm', x: 11, y: 4, rows: HELM_ROWS('KeeeeK') };
const DULL_HELM = { ...HELM, rows: HELM_ROWS('KKKKKK') };

const TORSO = {
  x: 9,
  y: 12,
  rows: [
    '..DMMMMMMMD...',
    '.DMLLMMMMMMD..',
    'DMLMMMMMMMMMD.',
    'DMMMgMMMDMMMD.',
    'DMMMMDMDMMMMD.',
    '.DMMMMDMMMMD..',
    '.DKKKKKKKKKD..',
    '.DMMMDMMgMMD..',
    '.DMMD..DMMMD..',
  ],
};

// Awake: greatsword held upright at its side.
const BLADE = ['..L..', ...Array(9).fill('.MLM.'), 'KDDDK', '..D..', '..D..', '..K..'];
const SWORD = { name: 'sword', x: 20, y: 1, rows: BLADE };
// Statue: planted point-down in front, hands resting on the pommel.
const PLANTED = { name: 'sword', x: 14, y: 14, rows: ['..K..', '.DDD.', 'KDDDK', ...Array(10).fill('.MLM.'), '..L..'] };

const LEGS = {
  stand: { x: 10, y: 21, rows: ['.DMD..DMD.', '.DMD..DMD.', '.DMD..DgD.', '.DMD..DMD.', '.DMD..DMD.', 'DKMD.DKMMD', 'KKKK.KKKKK'] },
  stepA: { x: 10, y: 21, rows: ['.DMD..DMD.', 'DMD....DMD', 'DMD....DMD', 'DMD....DgD', 'DMD....DMD', 'KMMD...KMD', 'KKKK..KKKK'] },
  pass: { x: 10, y: 21, rows: ['..DMDDMD..', '..DMDDMD..', '..DMDDMD..', '..DMDDgD..', '..DMDDMD..', '.DKMDKMMD.', '.KKKKKKKK.'] },
  // The statue stands on a plinth.
  plinth: { x: 8, y: 21, rows: ['...DMD..DMD.....', '...DMD..DMD.....', '...DMD..DgD.....', '...DMD..DMD.....', '..DKMD.DKMMD....', 'DLLLLLLLLLLLLLLD', 'KDDDDgDDDDDDDDDK'] },
};

const SPEC = {
  id: 'stoneKnight',
  size: 32,
  anchor: { x: 16, y: 29 },
  light: { x: 16, y: 8 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#120818' },
  layers: [{ feet: true }, { ...TORSO, bob: true }, { ...HELM, bob: true }, { ...SWORD, bob: true }],
  feet: LEGS,
  animations: {
    stone: [{ bob: 0, feet: 'plinth', replace: { helm: DULL_HELM, sword: PLANTED } }],
    idle: [
      { bob: 0, feet: 'stand' },
      { bob: 0, feet: 'stand' },
    ],
    walk: [
      { bob: 1, feet: 'stepA' },
      { bob: 0, feet: 'pass' },
      { bob: 1, feet: 'stepA' },
      { bob: 0, feet: 'stand' },
    ],
  },
};

let cache = null;

/** Stone knight animation frames. */
export function buildStoneKnight() {
  cache ??= buildCharacter(SPEC);
  return cache;
}

/** The dormant statue, alone: drawn at a shrine's posts until the ritual. */
export function stoneKnightStatue() {
  return buildStoneKnight().animations.stone[0];
}
