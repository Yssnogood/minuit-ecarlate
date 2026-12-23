// Powers = shape + element + modifiers (GAME_DESIGN.md §4).
// A weapon from data/weapons.js becomes a power instance here; its shape
// module decides how it moves and hits, its element how hits behave, its
// modifiers what happens around them. The V2 power creator builds on this.

import { orbit } from './shapes/orbit.js';

/** Shape modules by id. Each exposes init(power) and update(power, game, dt). */
export const SHAPES = { orbit };

/** Stats of a weapon at a given level (1 to 1 + levels.length). */
export function resolveStats(def, level) {
  const stats = { ...def.base };
  for (let i = 0; i < level - 1 && i < def.levels.length; i++) Object.assign(stats, def.levels[i]);
  return stats;
}

/**
 * Gives a power to the hero.
 * @returns {object} the power instance
 */
export function addPower(game, def, level = 1) {
  const shape = SHAPES[def.shape];
  if (!shape) throw new Error(`Unknown power shape "${def.shape}"`);
  if (game.powers.length >= game.rules.combat.maxWeapons) throw new Error('Too many weapons');
  const power = {
    def,
    level,
    slot: game.powers.length, // index into each enemy's hit cooldowns
    stats: resolveStats(def, level),
    state: {},
  };
  shape.init(power);
  game.powers.push(power);
  return power;
}

export function updatePowers(game, dt) {
  for (const power of game.powers) SHAPES[power.def.shape].update(power, game, dt);
}
