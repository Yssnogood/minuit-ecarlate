// Sprite registry: the rest of the code asks for sprites by id and never
// imports a drawing directly. Adding a hero or an enemy means drawing it in
// its own file and registering it here.

import { buildAcolyte } from './enemies/acolyte.js';
import { buildBat } from './enemies/bat.js';
import { buildCountess } from './enemies/countess.js';
import { buildGhoul } from './enemies/ghoul.js';
import { buildWerewolf } from './enemies/werewolf.js';
import {
  BLOOD_SHOT,
  BLOOD_SHOT_LARGE,
  CHEST_FRAMES,
  CLOCK_ICONS,
  DIGITS,
  FIREBALL,
  FROST_DAGGER,
  GEMS,
  LIGHT_ORB,
  POINTER,
  BOSS_POINTER,
} from './fx/effects.js';
import { buildLys, DEFAULT_LYS_STYLE, LYS_STYLE_IDS } from './heroes/lys.js';
import { ICONS } from './icons/icons.js';
import { outline, rotate, scale, silhouette } from './lib/pixelart.js';

const HEROES = {
  lys: { build: buildLys, styles: LYS_STYLE_IDS, defaultStyle: DEFAULT_LYS_STYLE },
};

const ENEMIES = {
  bat: buildBat,
  ghoul: buildGhoul,
  acolyte: buildAcolyte,
  werewolf: buildWerewolf,
  countess: buildCountess,
};

// Elites (GAME_DESIGN.md §6): twice the size, pixels doubled so they stay
// crisp, with a gold outline.
const ELITE_SCALE = 2;
const ELITE_OUTLINE = '#ffd166';
const elites = new Map();

const EFFECTS = {
  lightOrb: LIGHT_ORB,
  pointer: POINTER,
  bossPointer: BOSS_POINTER,
  ...GEMS,
  ...CLOCK_ICONS,
};

// Effects with several frames (pulsing, glinting).
const ANIMATED_EFFECTS = {
  bloodShot: BLOOD_SHOT,
  bloodShotLarge: BLOOD_SHOT_LARGE,
  chest: CHEST_FRAMES,
};

// Projectiles drawn pointing right, as animation frames; rotated on demand.
const PROJECTILES = {
  fireball: FIREBALL,
  frostDagger: [FROST_DAGGER],
};
const ROTATION_STEPS = 16;
const rotated = new Map();

function hero(id) {
  const entry = HEROES[id];
  if (!entry) throw new Error(`Unknown hero sprite "${id}"`);
  return entry;
}

/** Animation frames of a hero (built once, then cached by the hero module). */
export function heroSprite(id, style) {
  const entry = hero(id);
  return entry.build(entry.styles.includes(style) ? style : entry.defaultStyle);
}

/** Style variants available for a hero (e.g. ['A', 'B', 'C']). */
export function heroStyles(id) {
  return hero(id).styles;
}

export function defaultHeroStyle(id) {
  return hero(id).defaultStyle;
}

/** Animation frames of an enemy, including white flash frames. */
export function enemySprite(id) {
  const build = ENEMIES[id];
  if (!build) throw new Error(`Unknown enemy sprite "${id}"`);
  return build();
}

/** Elite version of an enemy: same frames, ×2 and outlined in gold. */
export function eliteSprite(id) {
  if (!elites.has(id)) {
    const base = enemySprite(id);
    const grow = (frames) => frames.map((f) => outline(scale(f, ELITE_SCALE), ELITE_OUTLINE));
    const animations = Object.fromEntries(Object.entries(base.animations).map(([name, frames]) => [name, grow(frames)]));
    elites.set(id, {
      id: `${id}Elite`,
      size: base.size * ELITE_SCALE + 2,
      anchor: { x: base.anchor.x * ELITE_SCALE + 1, y: base.anchor.y * ELITE_SCALE + 1 },
      light: null,
      animations,
      flashAnimations: Object.fromEntries(Object.entries(animations).map(([name, frames]) => [name, frames.map((f) => silhouette(f))])),
    });
  }
  return elites.get(id);
}

export function enemySpriteIds() {
  return Object.keys(ENEMIES);
}

/** Single-image effect (projectile, orb…). */
export function effectSprite(id) {
  const image = EFFECTS[id];
  if (!image) throw new Error(`Unknown effect sprite "${id}"`);
  return image;
}

/** Frames of an animated effect (blood bolt, chest…). */
export function animatedEffect(id) {
  const frames = ANIMATED_EFFECTS[id];
  if (!frames) throw new Error(`Unknown animated effect "${id}"`);
  return frames;
}

/** Glyph images (digits, +, N, V, :, !) for damage numbers and the HUD, by style. */
export function digitSprites(style) {
  return DIGITS[style];
}

/**
 * Projectile frames pre-rotated in 16 directions, built once per id.
 * @returns {{steps: number, frames: Array<Array<object>>}} frames[direction][frame]
 */
export function projectileSprite(id) {
  if (!rotated.has(id)) {
    const source = PROJECTILES[id];
    if (!source) throw new Error(`Unknown projectile sprite "${id}"`);
    const frames = [];
    for (let i = 0; i < ROTATION_STEPS; i++) frames.push(source.map((f) => rotate(f, (i / ROTATION_STEPS) * Math.PI * 2)));
    rotated.set(id, { steps: ROTATION_STEPS, frames });
  }
  return rotated.get(id);
}

/** 16 × 16 icon of a weapon, a passive item, or 'heal'. */
export function iconSprite(id) {
  const image = ICONS[id];
  if (!image) throw new Error(`Unknown icon "${id}"`);
  return image;
}

export function iconIds() {
  return Object.keys(ICONS);
}
