// Small effect sprites: projectiles, XP gems, chests and HUD / damage glyphs.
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

const BLOOD = { r: '#ff2e4c', R: '#c2122e', w: '#ffd0d8', W: '#ffffff' };
const BLOOD_OUTLINE = { mode: 'uniform', color: '#ffe3e8' }; // light rim: reads on any ground

/**
 * Acolyte blood bolts: bright red with a light outline (GAME_DESIGN.md §7),
 * the only bright red thing on screen. Two frames that pulse; the large one
 * is fired by elites.
 */
export const BLOOD_SHOT = [
  outlinedSprite(['.rr.', 'rWrR', 'rrRR', '.RR.'], BLOOD, BLOOD_OUTLINE),
  outlinedSprite(['.rr.', 'rwrR', 'rrRR', '.RR.'], BLOOD, BLOOD_OUTLINE),
];
export const BLOOD_SHOT_LARGE = [
  outlinedSprite(['..rrr..', '.rWwrR.', 'rWwrrRR', 'rwrrRRR', 'rrrRRRR', '.rRRRR.', '..RRR..'], BLOOD, BLOOD_OUTLINE),
  outlinedSprite(['..rrr..', '.rwrrR.', 'rwrrrRR', 'rrrrRRR', 'rrrRRRR', '.rRRRR.', '..RRR..'], BLOOD, BLOOD_OUTLINE),
];

const CHEST = { k: '#2a1430', b: '#5a2e22', B: '#8a4a2e', g: '#d9a84e', G: '#ffd166', W: '#fff3c4', l: '#120818' };

/** Elite chest, 14 × 12 with outline: dark wood, gold bands. Frame 2 glints. */
export const CHEST_FRAMES = [
  outlinedSprite(
    ['..gggggggggg..', '.gBBBgBBgBBBg.', 'gBBBBgBBgBBBBg', 'gbbbbgbbgbbbbg', 'ggggggGGgggggg', 'gBBBBgGGgBBBBg', 'gbbbbgllgbbbbg', 'gbbbbggggbbbbg', 'gbbbbgbbgbbbbg', 'gggggggggggggg'],
    CHEST,
    { mode: 'uniform', color: '#120818' },
  ),
  outlinedSprite(
    ['..gggggWgggg..', '.gBBBgBWWBBBg.', 'gBBBBgBBgBBBBg', 'gbbbbgbbgbbbbg', 'ggggggWGgggggg', 'gBBBBgGGgBBBBg', 'gbbbbgllgbbbbg', 'gbbbbggggbbbbg', 'gbbbbgbbgbbbbg', 'gggggggggggggg'],
    CHEST,
    { mode: 'uniform', color: '#120818' },
  ),
];

/** Small arrow pointing right, for an off-screen chest (rotated at draw time). */
export const POINTER = outlinedSprite(['G...', 'GG..', 'GGG.', 'GGGG', 'GGG.', 'GG..', 'G...'], { G: '#ffd166' }, {
  mode: 'uniform',
  color: '#3a2108',
});

/** Larger red arrow pointing to the Countess when she is off screen. */
export const BOSS_POINTER = outlinedSprite(
  ['R.....', 'RR....', 'RrR...', 'RrrR..', 'RrrrR.', 'RrrrrR', 'RrrrR.', 'RrrR..', 'RrR...', 'RR....', 'R.....'],
  { R: '#ff2e4c', r: '#ff8fa3' },
  { mode: 'uniform', color: '#2a0a12' },
);

/** Moon and sun for the night clock (9 × 9). */
export const CLOCK_ICONS = {
  moon: outlinedSprite(
    ['..mmm....', '.mMMm....', 'mMMm.....', 'mMm......', 'mMm......', 'mMMm.....', '.mMMmm.m.', '..mMMMMm.', '...mmmm..'],
    { m: '#c9c3e6', M: '#f2eeff' },
    { mode: 'uniform', color: '#1b1a3a' },
  ),
  bloodMoon: outlinedSprite(
    ['...rrr...', '.rRRRRr..', '.rRrRRRr.', 'rRRRRrRr.', 'rRrRRRRr.', 'rRRRRRRr.', '.rRRrRr..', '..rrrr...', '.........'],
    { r: '#9e1030', R: '#ff2e4c' },
    { mode: 'uniform', color: '#2a0a12' },
  ),
  sun: outlinedSprite(
    ['....y....', '.y.yyy.y.', '..yYYYy..', '.yYWWYYy.', 'yyYWYYYyy', '.yYYYYYy.', '..yYYYy..', '.y.yyy.y.', '....y....'],
    { y: '#ff9f43', Y: '#ffd166', W: '#fff3c4' },
    { mode: 'uniform', color: '#3a2108' },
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
  ':': ['.', '#', '.', '#', '.'], // 1 wide
  '!': ['#', '#', '#', '.', '#'], // 1 wide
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
  danger: glyphSet('#ff2e4c', '#2a0a12'), // warnings (werewolf about to charge)
  blood: glyphSet('#ffb3c1', '#3a0a16'), // the clock during the Blood Moon
};
