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

// Botched potion: a flask tumbling through the air, one liquid colour per
// element. Four frames, each a quarter turn: it spins as it flies.
const FLASK = ['..kk...', '..gg...', '.g..g..', 'gLLLLg.', 'gLWLLg.', 'gLLLLg.', '.gggg..'];
const LIQUIDS = {
  fire: { L: '#ff8a3d', W: '#ffd166' },
  ice: { L: '#5ca8e6', W: '#e8fbff' },
  lightning: { L: '#a48cff', W: '#f4f0ff' },
  poison: { L: '#4fae3f', W: '#c6ff5a' },
};
const turn = (rows, times) => {
  let out = rows;
  for (let t = 0; t < times; t++) {
    const h = out.length;
    const w = Math.max(...out.map((r) => r.length));
    const next = [];
    for (let x = 0; x < w; x++) {
      let row = '';
      for (let y = h - 1; y >= 0; y--) row += out[y][x] ?? '.';
      next.push(row);
    }
    out = next;
  }
  return out;
};
export const POTIONS = Object.fromEntries(
  Object.entries(LIQUIDS).map(([element, liquid]) => [
    `potion${element[0].toUpperCase()}${element.slice(1)}`,
    [0, 1, 2, 3].map((t) =>
      outlinedSprite(turn(FLASK, t), { k: '#8a5a2b', g: '#d8e0f0', ...liquid }, { mode: 'uniform', color: '#1b1a3a' }),
    ),
  ]),
);

// Grumpy cloud floating over Mira's head; a bright copy when it strikes.
const CLOUD_ROWS = [
  '.......gggg..........',
  '.....ggGGGGgg..ggg...',
  '..gggGGGGGGGGggGGGg..',
  '.gGGGGGGGGGGGGGGGGGg.',
  'gGGGGGeGGGGGGeGGGGGGg',
  'gGGGGGGeeGGGeeGGGGGGg',
  'gGGGGGGkGGGGGkGGGGGGg',
  '.gGGGGGGGGmGGGGGGGGg.',
  '..gdddddddddddddddg..',
  '....ggggggggggggg....',
];
const CLOUD_OUTLINE = { mode: 'uniform', color: '#1b1a3a' };
export const CLOUD = outlinedSprite(
  CLOUD_ROWS,
  { g: '#4a4466', G: '#8a84a8', d: '#625c80', e: '#1b1a3a', k: '#f4f0ff', m: '#1b1a3a' },
  CLOUD_OUTLINE,
);
export const CLOUD_FLASH = outlinedSprite(
  CLOUD_ROWS,
  { g: '#a48cff', G: '#f4f0ff', d: '#c8b8ff', e: '#1b1a3a', k: '#ffd166', m: '#1b1a3a' },
  CLOUD_OUTLINE,
);

/** Kaen's kunai, pointing to the right, with an azure ribbon. */
export const KUNAI = outlinedSprite(
  ['k.......', '.knssWW.', 'kknsssWw', '.knssWW.', 'k.......'],
  { k: '#45aef0', n: '#2b3a66', s: '#8a94b0', W: '#e8eef8', w: '#ffffff' },
  { mode: 'uniform', color: '#10213a' },
);

// Will-o'-wisp: a small blue flame trailing to the left; two frames.
const WISP = { b: '#2672c4', c: '#45aef0', l: '#a6e0ff', W: '#ffffff' };
export const WISP_FRAMES = [
  sprite(['...bb...', '.bbccb..', 'bcclWlb.', '.bccllWb', 'bcclWlb.', '.bbccb..', '...bb...'], WISP),
  sprite(['..b.b...', '.b.ccb..', '.bclWlb.', 'bbccllWb', '.bclWlb.', '.b.ccb..', '..b.b...'], WISP),
];

/** A falling star (starfall), point down, with a short trail. */
export const STAR = sprite(
  ['..y..', '.yWy.', 'yWOWy', '.yWy.', '..y..'],
  { y: '#ffd166', W: '#fff3c4', O: '#ffffff' },
);

/** Lys's holy bell, rung over her head; two frames swinging. */
const BELL = { k: '#8a5a2b', y: '#ffd166', O: '#fff3c4', d: '#b87a26', c: '#5a3a1e' };
export const BELL_FRAMES = [
  outlinedSprite(['...kk...', '..dyyd..', '.dyOyyd.', '.yOyyyd.', '.yyyyyd.', 'dyyyyyyd', 'dddddddd', '...cc...'], BELL, { mode: 'uniform', color: '#1b1a3a' }),
  outlinedSprite(['....kk..', '...dyyd.', '..dyOyyd', '.dyOyyd.', '.yyyyyd.', 'dyyyyyd.', 'ddddddd.', '..cc....'], BELL, { mode: 'uniform', color: '#1b1a3a' }),
  outlinedSprite(['..kk....', '.dyyd...', 'dyOyyd..', '.dyOyyd.', '.dyyyyy.', '.dyyyyyd', '.ddddddd', '....cc..'], BELL, { mode: 'uniform', color: '#1b1a3a' }),
];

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

// ── Items dropped by enemies (EXTENSION_V1-5.md §6) ─────────────────────────
// Heals are rose, never the bright red of the enemy bolts.

const HEART = { p: '#ff7aa8', P: '#c94a7c', d: '#8a2a5a', W: '#fff0f6' };

/** Items on the ground: small and large heal, bubble, moon magnet. */
export const DROP_ITEMS = {
  healSmall: outlinedSprite(
    ['.pp.pp.', 'pWpppPp', 'pppppPp', '.pppPp.', '..pPd..', '...d...'],
    HEART,
    { mode: 'uniform', color: '#1b0a1a' },
  ),
  // The large heal has a gold rim, so it reads as the better one at a glance.
  healLarge: outlinedSprite(
    [
      '..ppp.ppp..',
      '.pWWppppPp.',
      'pWWpppppPPp',
      'ppppppppPPp',
      'pppppppPPPd',
      '.pppppPPPd.',
      '..pppPPPd..',
      '...pPPPd...',
      '....pPd....',
      '.....d.....',
    ],
    HEART,
    { mode: 'uniform', color: '#ffd166' },
  ),
  bubble: outlinedSprite(
    ['...bbb...', '.bbcccbb.', '.bcWcccb.', 'bcWcccccb', 'bcccccccb', 'bccccccLb', '.bcccccb.', '.bbcLcbb.', '...bbb...'],
    { b: '#5fb8e8', c: '#bfeaff', L: '#8fd3f5', W: '#ffffff' },
    { mode: 'uniform', color: '#12263a' },
  ),
  // A moonstone horseshoe: violet body, silver tips.
  moonMagnet: outlinedSprite(
    ['.ww...ww.', 'wWWw.wWWw', 'vVVv.vVVv', 'vVVv.vVVv', 'vVVvvvVVv', '.vVVVVVv.', '..vvvvv..'],
    { v: '#6a3fc6', V: '#a985ff', w: '#c6d4e8', W: '#ffffff' },
    { mode: 'uniform', color: '#160c2e' },
  ),
};

/**
 * The bubble shield around the hero: a pale ring with a glint on the upper
 * left, computed rather than typed so it stays perfectly round.
 */
function bubbleRing(radius) {
  const size = radius * 2 + 1;
  const rows = [];
  for (let y = 0; y < size; y++) {
    let row = '';
    for (let x = 0; x < size; x++) {
      const dx = x - radius;
      const dy = y - radius;
      const d = Math.hypot(dx, dy);
      if (d > radius + 0.4 || d < radius - 1.2) row += '.';
      else if (dx < 0 && dy < 0 && Math.abs(dx - dy) < 4) row += 'W';
      else row += dy > radius * 0.4 ? 'B' : 'b';
    }
    rows.push(row);
  }
  return sprite(rows, { b: '#9be7ff', B: '#5fb8e8', W: '#ffffff' });
}

export const SHIELD_BUBBLE = bubbleRing(13);
