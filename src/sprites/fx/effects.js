// Small effect sprites: weapon projectiles and damage digits.
// Player attacks are never bright red (GAME_DESIGN.md §7): light is gold/white.

import { outlinedSprite, sprite } from '../lib/pixelart.js';

const ORB = {
  y: '#ffd166',
  o: '#fff3c4',
  O: '#ffffff',
};

/** Light orb (Light Orbs weapon), 7 × 7 with a soft gold rim. */
export const LIGHT_ORB = sprite(
  ['..yyy..', '.yoooy.', 'yooOooy', 'yoOOOoy', 'yooOooy', '.yoooy.', '..yyy..'],
  ORB,
);

// 3 × 5 digits, drawn in one colour then outlined.
const DIGIT_ROWS = {
  0: ['###', '#.#', '#.#', '#.#', '###'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'],
  7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '###'],
};

function digitSet(color, outline) {
  return Object.fromEntries(
    Object.entries(DIGIT_ROWS).map(([d, rows]) => [d, outlinedSprite(rows, { '#': color }, { mode: 'uniform', color: outline })]),
  );
}

/** Damage digits: normal hits in white, critical hits in gold. */
export const DIGITS = {
  normal: digitSet('#ffffff', '#1b1a3a'),
  crit: digitSet('#ffd166', '#5a2a10'),
  hurt: digitSet('#ff2e4c', '#2a0a12'), // damage taken by the hero
};
