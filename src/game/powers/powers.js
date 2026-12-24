// Powers = shape + elements + modifiers (GAME_DESIGN.md §4).
// A weapon from data/weapons.js becomes a power instance here; its shape
// module decides how it moves and hits, its elements how hits behave, its
// modifiers what happens around them. The V2 power creator builds on this.

import { arc } from './shapes/arc.js';
import { beam } from './shapes/beam.js';
import { orbit } from './shapes/orbit.js';
import { projectile } from './shapes/projectile.js';
import { pulse } from './shapes/pulse.js';
import { strike } from './shapes/strike.js';
import { sweep } from './shapes/sweep.js';
import { zone } from './shapes/zone.js';

/**
 * Shape modules by id. Each exposes:
 *   init(power)                 sets up power.state
 *   update(power, game, dt)     casts and hits, once per power per step
 *   step?(game, dt)             once per step for the whole shape (moves the
 *                               projectiles or zones shared by every power)
 */
export const SHAPES = { orbit, arc, projectile, zone, beam, strike, pulse, sweep };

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
  if (game.powers.length >= (game.maxWeapons ?? game.rules.progression.maxWeapons)) throw new Error('Too many weapons');
  const power = {
    def,
    // Elements and modifiers of this power: copies, so a shrine can add one
    // during a run (game/progression/boons.js).
    elements: [...def.elements],
    modifiers: [...def.modifiers],
    boosts: [], // shrine stat changes, applied over the level's stats
    // A botched potion draws one of these on every throw (one array each,
    // made once, so a throw allocates nothing).
    randomElements: def.randomElements?.map((id) => [id]) ?? null,
    level,
    slot: game.powers.length, // index into each enemy's hit cooldowns
    stats: resolveStats(def, level),
    state: {},
  };
  shape.init(power);
  game.powers.push(power);
  return power;
}

/** Recomputes a power's stats: its level's, then its shrine boosts. */
export function refreshPowerStats(power) {
  const stats = resolveStats(power.def, power.level);
  for (const boost of power.boosts) {
    for (const key in boost.add) stats[key] = (stats[key] ?? 0) + boost.add[key];
    for (const key in boost.mul) stats[key] = (stats[key] ?? 1) * boost.mul[key];
    Object.assign(stats, boost.set);
  }
  power.stats = stats;
}

/** Raises a power by one level, keeping its state (cooldown, angle…). */
export function levelUpPower(power) {
  power.level = Math.min(power.level + 1, power.def.levels.length + 1);
  refreshPowerStats(power);
}

export function updatePowers(game, dt) {
  for (const power of game.powers) SHAPES[power.def.shape].update(power, game, dt);
  for (const id in SHAPES) SHAPES[id].step?.(game, dt);
}
