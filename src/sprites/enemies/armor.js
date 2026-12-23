// Haunted armour: 32 × 32, an empty suit of plate with a cold light in its
// visor, a sword in the back hand and a tall kite shield on the side it
// faces. The shield shows where it cannot be hurt.
//
// Grid legend:
//   s S d D  steel (light, mid, dark, deepest)
//   e        visor light
//   a A g    shield (field, light, gold rim)

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  s: '#d4d6ea',
  S: '#8e92ad',
  d: '#5a5f7e',
  D: '#363a52',
  e: '#7ad8ff',
  a: '#2e3a6a',
  A: '#4a5c9a',
  g: '#d9a84e',
};

const SWORD = { x: 7, y: 6, rows: ['.s.', '.s.', '.s.', '.s.', '.s.', '.s.', '.s.', 'dDd', '.D.', '.D.'] };
const BACK_ARM = { x: 7, y: 14, rows: ['dSd', 'dSd', 'dSd'] };

const HELM = {
  x: 11,
  y: 4,
  rows: ['...dddd...', '..dSSSSd..', '.dSsssSSd.', '.dSsSSsSd.', '.dDeeeeDd.', '.dSSSSSSd.', '.dSDSDSSd.', '..dSSSSd..'],
};

const TORSO = {
  x: 9,
  y: 12,
  rows: [
    '..dSSSSSSSd...',
    '.dSssSSSSSSd..',
    'dSsSSSSSSSSSd.',
    'dSSSdSSSdSSSd.',
    'dSSSSdSdSSSSd.',
    '.dSSSSdSSSSd..',
    '.dDDDDDDDDDd..',
    '.dSSSdSSSSSd..',
    '.dSSd..dSSSd..',
  ],
};

const SHIELD = {
  x: 19,
  y: 11,
  rows: ['.gggg..', 'gAAAAg.', 'gAaaAAg', 'gAaAaAg', 'gAaAaAg', 'gAaAaAg', 'gAAAAAg', '.gAAAg.', '.gAAAg.', '..gAg..', '..gAg..', '...g...'],
};

const LEGS = {
  stand: { x: 10, y: 21, rows: ['.dSd..dSd.', '.dSd..dSd.', '.dSd..dSd.', '.dSd..dSd.', '.dSd..dSd.', 'dDSd.dDSSd', 'DDDD.DDDDD'] },
  stepA: { x: 10, y: 21, rows: ['.dSd..dSd.', 'dSd....dSd', 'dSd....dSd', 'dSd....dSd', 'dSd....dSd', 'DSSd...DSd', 'DDDD..DDDD'] },
  pass: { x: 10, y: 21, rows: ['..dSddSd..', '..dSddSd..', '..dSddSd..', '..dSddSd..', '..dSddSd..', '.dDSdDSSd.', '.DDDDDDDD.'] },
};

const SPEC = {
  id: 'armor',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#120818' },
  layers: [
    { ...SWORD, bob: true },
    { ...BACK_ARM, bob: true },
    { feet: true },
    { ...TORSO, bob: true },
    { ...HELM, bob: true },
    { ...SHIELD, bob: true },
  ],
  feet: LEGS,
  animations: {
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

/** Haunted armour animation frames. */
export function buildArmor() {
  cache ??= buildCharacter(SPEC);
  return cache;
}
