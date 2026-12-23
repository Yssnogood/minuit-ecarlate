// Biting chest: 32 × 32, pixel for pixel the elites' chest (fx/effects.js)
// while it waits, but for the eyes it opens now and then. Awake, its lid
// gapes on rows of teeth and a long tongue.
//
// Grid legend (the chest's own colours, plus):
//   W        teeth
//   k        mouth
//   T        tongue
//   e        eyes

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  k: '#2a1430',
  b: '#5a2e22',
  B: '#8a4a2e',
  g: '#d9a84e',
  G: '#ffd166',
  l: '#120818',
  W: '#fff3c4',
  T: '#ff5c78',
  e: '#ff4d6a',
};

const LID = ['..gggggggggg..', '.gBBBgBBgBBBg.', 'gBBBBgBBgBBBBg', 'gbbbbgbbgbbbbg'];
const BASE = ['ggggggGGgggggg', 'gBBBBgGGgBBBBg', 'gbbbbgllgbbbbg', 'gbbbbggggbbbbg', 'gbbbbgbbgbbbbg', 'gggggggggggggg'];

const CLOSED = { name: 'body', x: 9, y: 18, rows: [...LID, ...BASE] };
// Its only tell: two eyes under the lid.
const BLINK = { ...CLOSED, rows: [LID[0], LID[1], LID[2], 'gbbebgbbgbebbg', ...BASE] };
// Gaping: the lid thrown up, teeth top and bottom, tongue out.
const BITE = {
  name: 'body',
  x: 9,
  y: 16,
  rows: [
    ...LID.slice(0, 3),
    'gWbWbWbWbWbWbg',
    '.kekkkkkkkkek.',
    '.kkkkTTTTkkkk.',
    'gWkWkWTTWkWkWg',
    ...BASE.slice(1),
  ],
};
const LEAP = { ...BITE, y: 12 };

const SPEC = {
  id: 'mimic',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#120818' },
  layers: [{ ...CLOSED }],
  feet: {},
  animations: {
    closed: [{ bob: 0 }],
    blink: [{ bob: 0, replace: { body: BLINK } }],
    bite: [{ bob: 0, replace: { body: BITE } }, { bob: 0, replace: { body: { ...BITE, y: 17 } } }],
    leap: [{ bob: 0, replace: { body: LEAP } }],
    idle: [{ bob: 0 }],
    walk: [{ bob: 0, replace: { body: BITE } }],
  },
};

let cache = null;

/** Biting chest animation frames. */
export function buildMimic() {
  cache ??= buildCharacter(SPEC);
  return cache;
}
