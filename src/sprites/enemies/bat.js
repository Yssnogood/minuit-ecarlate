// Bat: 16 × 16, seen from the front, four wing beats.
//
// Grid legend:
//   k p q    body and wings (dark, mid, light)
//   e        glowing eyes
//   f        fangs

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  k: '#2a1430',
  p: '#54204a',
  q: '#7d2f4f',
  e: '#ff8fb0',
  f: '#e8e0f0',
};

const BODY = {
  x: 5,
  y: 5,
  rows: ['.p..p.', '.pqqp.', 'peqqep', 'pqffqp', '.pqqp.', '..pp..'],
};

// Left wing poses; the right wing is the mirror image.
const WINGS = {
  up: { y: 2, rows: ['k....', 'kp...', 'kpp..', '.kpp.', '..kpp', '...kp'] },
  level: { y: 7, rows: ['kkppp', '.kppp', '..k.p'] },
  down: { y: 7, rows: ['..kpp', '.kpp.', 'kpp..', 'kp...', 'k....'] },
};

const mirror = (rows) => rows.map((row) => [...row].reverse().join(''));

function wingLayers(pose) {
  const w = WINGS[pose];
  return [
    { x: 0, y: w.y, rows: w.rows, bob: true },
    { x: 11, y: w.y, rows: mirror(w.rows), bob: true },
  ];
}

// Each wing pose is a separate "feet" slot, so the generic builder can swap it.
const SPEC = {
  id: 'bat',
  size: 16,
  anchor: { x: 8, y: 15 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#120818' },
  layers: [{ feet: true }, { ...BODY, bob: true }],
  feet: {},
  animations: {
    walk: [
      { bob: -1, feet: 'up' },
      { bob: 0, feet: 'level' },
      { bob: 1, feet: 'down' },
      { bob: 0, feet: 'level' },
    ],
  },
};

// The builder takes one "feet" part per frame: merge both wings into one part.
for (const pose of Object.keys(WINGS)) {
  const [left, right] = wingLayers(pose);
  const rows = [];
  for (let r = 0; r < left.rows.length; r++) {
    rows.push(left.rows[r].padEnd(11, '.') + right.rows[r]);
  }
  SPEC.feet[pose] = { x: 0, y: left.y, rows };
}
SPEC.animations.idle = SPEC.animations.walk;

let cache = null;

/** Bat animation frames (flying is both its idle and its walk). */
export function buildBat() {
  if (!cache) cache = buildCharacter(SPEC);
  return cache;
}
