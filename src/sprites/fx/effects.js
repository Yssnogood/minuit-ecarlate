// Small effect sprites: projectiles, XP gems and HUD / damage glyphs.
// Player attacks are never bright red (GAME_DESIGN.md §7): light is gold or
// white, fire is orange, ice is pale blue, lightning lavender.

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

const FIRE = { o: '#c2410c', Y: '#ff8a3d', y: '#ffd166', W: '#fff3c4' };

/** Fireball, flying to the right; two frames so the flame flickers. */
export const FIREBALL = [
  sprite(['....ooo..', '..ooYYyy.', '.oYYyyWWy', 'oYYyyWWWy', '.oYYyyWWy', '..ooYYyy.', '....ooo..'], FIRE),
  sprite(['...o.oo..', '.o.oYYyy.', '..oYyyWWy', 'ooYYyWWWy', '..oYyyWWy', '.o.oYYyy.', '...o.oo..'], FIRE),
];

/** Frost dagger, pointing to the right. */
export const FROST_DAGGER = outlinedSprite(
  ['...g.......', '.hhgbcccc..', 'hhhgcWWWWWw', '.hhgbcccc..', '...g.......'],
  { g: '#c6d4e8', h: '#2e3566', b: '#4a8fd6', c: '#9be7ff', W: '#e8fbff', w: '#ffffff' },
  { mode: 'uniform', color: '#10213a' },
);

const GEM = { W: '#e6fdff', c: '#5ce1e6', C: '#2fb3c4', D: '#1f6f86' };
const GEM_OUTLINE = { mode: 'uniform', color: '#0d0b1f' };

/** XP gems, by size (value tiers are in data/progression.js). */
export const GEMS = {
  gemSmall: outlinedSprite(['..W..', '.WcC.', 'WccCD', '.cCD.', '..D..'], GEM, GEM_OUTLINE),
  gemMedium: outlinedSprite(
    ['...W...', '..WcC..', '.WccCC.', 'WcccCCD', '.ccCCD.', '..cCD..', '...D...'],
    GEM,
    GEM_OUTLINE,
  ),
  gemLarge: outlinedSprite(
    ['....W....', '...WWc...', '..WccCC..', '.WcccCCC.', 'WccccCCCD', '.cccCCCD.', '..ccCCD..', '...cCD...', '....D....'],
    GEM,
    GEM_OUTLINE,
  ),
};

// 3 × 5 glyphs (N is 4 wide), drawn in one colour then outlined.
const GLYPH_ROWS = {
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
  '+': ['...', '.#.', '###', '.#.', '...'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'], // 4 wide, like V below it reads better
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
};

function glyphSet(color, outline) {
  return Object.fromEntries(
    Object.entries(GLYPH_ROWS).map(([d, rows]) => [d, outlinedSprite(rows, { '#': color }, { mode: 'uniform', color: outline })]),
  );
}

/** Damage digits and HUD glyphs, by style. */
export const DIGITS = {
  normal: glyphSet('#ffffff', '#1b1a3a'),
  crit: glyphSet('#ffd166', '#5a2a10'),
  hurt: glyphSet('#ff2e4c', '#2a0a12'), // damage taken by the hero
  heal: glyphSet('#8dff9e', '#12331a'),
  xp: glyphSet('#c8fbff', '#0d2a33'),
};
