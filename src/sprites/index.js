// Sprite registry: the rest of the code asks for sprites by id and never
// imports a drawing directly. Adding a hero or an enemy means drawing it in
// its own file and registering it here.

import { buildAcolyte } from './enemies/acolyte.js';
import { buildArmor } from './enemies/armor.js';
import { buildBat } from './enemies/bat.js';
import { buildCountess } from './enemies/countess.js';
import { buildGargoyle } from './enemies/gargoyle.js';
import { buildGhoul } from './enemies/ghoul.js';
import { buildMimic } from './enemies/mimic.js';
import { buildNecromancer } from './enemies/necromancer.js';
import { buildSlime, buildSlimeSmall } from './enemies/slime.js';
import { buildSpectre } from './enemies/spectre.js';
import { buildStoneKnight } from './enemies/stoneKnight.js';
import { buildVorgath, buildVorgathGlowing } from './enemies/vorgath.js';
import { buildWerewolf } from './enemies/werewolf.js';
import {
  BELL_FRAMES,
  BLOOD_SHOT,
  BLOOD_SHOT_LARGE,
  CHEST_FRAMES,
  CLOCK_ICONS,
  CLOUD,
  CLOUD_FLASH,
  DIGITS,
  DROP_ITEMS,
  FIREBALL,
  FROST_DAGGER,
  GEMS,
  KUNAI,
  LIGHT_ORB,
  POINTER,
  POTIONS,
  STAR,
  WISP_FRAMES,
  BOSS_POINTER,
  SHIELD_BUBBLE,
} from './fx/effects.js';
import { buildKaen } from './heroes/kaen.js';
import { buildLys } from './heroes/lys.js';
import { buildMira } from './heroes/mira.js';
import { ICONS } from './icons/icons.js';
import { outline, rotate, scale, silhouette, tint } from './lib/pixelart.js';
import { CASTLE, MOON } from './world/castle.js';

const HEROES = {
  lys: buildLys,
  kaen: buildKaen,
  mira: buildMira,
};

const ENEMIES = {
  bat: buildBat,
  ghoul: buildGhoul,
  acolyte: buildAcolyte,
  werewolf: buildWerewolf,
  slime: buildSlime,
  slimeSmall: buildSlimeSmall,
  gargoyle: buildGargoyle,
  necromancer: buildNecromancer,
  mimic: buildMimic,
  spectre: buildSpectre,
  armor: buildArmor,
  stoneKnight: buildStoneKnight,
  countess: buildCountess,
  vorgath: buildVorgath,
  vorgathGlow: buildVorgathGlowing,
};

// Elites (GAME_DESIGN.md §6): twice the size, pixels doubled so they stay
// crisp, with a gold outline.
const ELITE_SCALE = 2;
const ELITE_OUTLINE = '#ffd166';
const elites = new Map();

const EFFECTS = {
  lightOrb: LIGHT_ORB,
  cloud: CLOUD,
  cloudFlash: CLOUD_FLASH,
  star: STAR,
  pointer: POINTER,
  bossPointer: BOSS_POINTER,
  ...GEMS,
  ...CLOCK_ICONS,
  ...DROP_ITEMS,
  shieldBubble: SHIELD_BUBBLE,
};

// Effects with several frames (pulsing, glinting).
const ANIMATED_EFFECTS = {
  bloodShot: BLOOD_SHOT,
  bloodShotLarge: BLOOD_SHOT_LARGE,
  chest: CHEST_FRAMES,
  bell: BELL_FRAMES,
};

// Projectiles drawn pointing right, as animation frames; rotated on demand.
const PROJECTILES = {
  fireball: FIREBALL,
  frostDagger: [FROST_DAGGER],
  ...POTIONS, // potionFire, potionIce, potionLightning, potionPoison
  kunai: [KUNAI],
  wisp: WISP_FRAMES,
};
const ROTATION_STEPS = 16;
const rotated = new Map();

/** Animation frames of a hero (built once, then cached by the hero module). */
export function heroSprite(id) {
  const build = HEROES[id];
  if (!build) throw new Error(`Unknown hero sprite "${id}"`);
  return build();
}

export function heroSpriteIds() {
  return Object.keys(HEROES);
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

const tinted = new Map();

/**
 * A character sprite pulled towards one colour (status tints: frozen,
 * burning, poisoned…), built once per sprite and tint.
 * @param {object} sprite  built sprite (enemy, elite)
 * @param {string} key     cache key of the tint
 * @param {string} hex     colour
 * @param {number} amount  0 → 1, how far towards the colour
 */
export function tintedSprite(sprite, key, hex, amount) {
  const id = `${sprite.id}:${key}`;
  if (!tinted.has(id)) {
    const animations = Object.fromEntries(
      Object.entries(sprite.animations).map(([name, frames]) => [name, frames.map((f) => tint(f, hex, amount))]),
    );
    tinted.set(id, { ...sprite, id, animations, flashAnimations: sprite.flashAnimations });
  }
  return tinted.get(id);
}

export function enemySpriteIds() {
  return Object.keys(ENEMIES);
}

// Title screen backdrop.
const WORLD = { castle: CASTLE, moon: MOON };

/** Large single images of the world (castle, moon). */
export function worldSprite(id) {
  const image = WORLD[id];
  if (!image) throw new Error(`Unknown world sprite "${id}"`);
  return image;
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
