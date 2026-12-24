// Power modifiers (GAME_DESIGN.md §4): pierce, explosion, chain (bounce
// comes with the V2 power creator), and candles, given by a shrine.
//
// A modifier reacts to moments in a power's life. Shapes call `runModifiers`
// at those moments, so adding a modifier never means editing a shape.
//
// Hooks:
//   onSpawn(game, power, projectile)       a projectile was just fired
//   onImpact(game, power, enemy, x, y, elements)
//                                          a direct hit landed at (x, y), with
//                                          these elements

import { damageEnemy, HIT } from '../combat/damage.js';
import { nearestEnemy } from './targeting.js';

const explosionBuffer = [];
const chained = [];

export const MODIFIERS = {
  /** The projectile goes through `stats.pierce` extra enemies. */
  pierce: {
    onSpawn(game, power, projectile) {
      projectile.pierce = power.stats.pierce;
    },
  },

  /** Hurts every other enemy around the impact. */
  explosion: {
    onImpact(game, power, enemy, x, y, elements = power.elements) {
      const radius = power.stats.explosionRadius * game.player.areaMultiplier;
      game.events.push({ type: 'explosion', x, y, radius, element: elements[0] });
      game.grid.query(x, y, radius + 16, explosionBuffer);
      for (const e of explosionBuffer) {
        if (e === enemy || e.dead) continue;
        const dx = e.x - x;
        const dy = e.y - e.radius - y;
        const reach = radius + e.radius;
        if (dx * dx + dy * dy > reach * reach) continue;
        const length = Math.hypot(dx, dy) || 1;
        damageEnemy(game, e, power, dx / length, dy / length, power.stats.explosionDamage, HIT.direct, elements);
      }
    },
  },

  /**
   * Mira's Candles boon (shrines): a direct hit leaves a pool of light at
   * the enemy's feet, which burns like holy water for a moment.
   */
  candles: {
    onImpact(game, power, enemy) {
      const candle = power.candle;
      if (!candle) return;
      const z = game.zones.acquire();
      z.power = candle;
      z.x = enemy.x;
      z.y = enemy.y;
      z.angle = 0;
      z.radius = candle.stats.radius * game.player.areaMultiplier;
      z.life = z.duration = candle.stats.duration;
      z.tick = candle.stats.tickInterval; // the fireball itself just hit
      game.events.push({ type: 'splash', x: z.x, y: z.y, radius: z.radius, look: 'candle', power: power.def.id });
    },
  },

  /** Jumps from the target to `stats.chain` more enemies, one after another. */
  chain: {
    onImpact(game, power, enemy) {
      chained.length = 0;
      chained.push(enemy);
      const skip = (e) => chained.includes(e);
      let from = enemy;
      for (let i = 0; i < power.stats.chain; i++) {
        const fromY = from.y - from.radius;
        const next = nearestEnemy(game, from.x, fromY, power.stats.chainRange, skip);
        if (!next) break;
        const toY = next.y - next.radius;
        game.events.push({ type: 'bolt', x1: from.x, y1: fromY, x2: next.x, y2: toY });
        const dx = next.x - from.x;
        const dy = toY - fromY;
        const length = Math.hypot(dx, dy) || 1;
        damageEnemy(game, next, power, dx / length, dy / length, power.stats.chainDamage);
        chained.push(next);
        from = next;
      }
    },
  },
};

/** Runs one hook of every modifier the power has (its own, plus shrine ones). */
export function runModifiers(hook, game, power, ...args) {
  for (const id of power.modifiers ?? power.def.modifiers) {
    const modifier = MODIFIERS[id];
    if (!modifier) throw new Error(`Unknown modifier "${id}"`);
    modifier[hook]?.(game, power, ...args);
  }
}
