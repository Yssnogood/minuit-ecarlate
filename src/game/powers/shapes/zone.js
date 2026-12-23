// Zone shape: a patch on the ground that hurts everything inside it every
// `tickInterval`, for `duration` seconds. Lands on a random enemy within
// `throwRange`, or near the hero when there is none. Zone ticks set statuses
// up (burn, chill, poison) but never trigger a reaction. With `freezeAfter`,
// enemies that stay inside long enough freeze (Blizzard).

import { createPool } from '../../../core/pool.js';
import { damageEnemy, HIT } from '../../combat/damage.js';
import { chillEnemy } from '../../combat/status.js';
import { runModifiers } from '../modifiers.js';
import { randomEnemyNear } from '../targeting.js';
import { cooldownOf } from './common.js';

const QUERY_MARGIN = 16;
const FALLBACK_SPREAD = 40; // px around the hero when no enemy is in range

function createZone() {
  return { poolIndex: -1, power: null, x: 0, y: 0, radius: 0, life: 0, duration: 0, tick: 0 };
}

export function createZonePool() {
  return createPool(createZone, (z) => {
    z.power = null;
  });
}

const near = [];

/** Radius of a zone, with the hero's area bonus. */
export function zoneRadius(power, player) {
  return power.stats.radius * player.areaMultiplier;
}

export const zone = {
  init(power) {
    power.state.timer = 0.5;
  },

  update(power, game, dt) {
    const { state, stats } = power;
    const { player } = game;
    state.timer -= dt;
    if (state.timer > 0 || !player.alive) return;
    state.timer += cooldownOf(power, player);

    for (let i = 0; i < stats.count; i++) {
      const z = game.zones.acquire();
      const target = randomEnemyNear(game, player.x, player.y, stats.throwRange);
      if (target) {
        z.x = target.x;
        z.y = target.y;
      } else {
        const angle = game.rng.range(0, Math.PI * 2);
        const distance = game.rng.range(0, FALLBACK_SPREAD);
        z.x = player.x + Math.cos(angle) * distance;
        z.y = player.y + Math.sin(angle) * distance;
      }
      z.power = power;
      z.radius = zoneRadius(power, player);
      z.life = z.duration = stats.duration;
      z.tick = 0; // hurts as soon as it lands
      game.events.push({ type: 'splash', x: z.x, y: z.y, radius: z.radius, look: power.def.look, power: power.def.id });
    }
  },

  /** Ages every zone and applies its damage ticks. */
  step(game, dt) {
    const list = game.zones.active;
    for (let i = list.length - 1; i >= 0; i--) {
      const z = list[i];
      z.life -= dt;
      if (z.life <= 0) {
        game.zones.release(z);
        continue;
      }
      z.tick -= dt;
      if (z.tick > 0) continue;
      const { stats } = z.power;
      z.tick += stats.tickInterval;

      // Zones lie flat on the ground: compare with the enemies' feet,
      // on a squashed circle (the ground is seen at an angle).
      game.grid.query(z.x, z.y, z.radius + QUERY_MARGIN, near);
      for (const e of near) {
        if (e.dead) continue;
        const dx = e.x - z.x;
        const dy = (e.y - z.y) * 1.6;
        const reach = z.radius + e.radius * 0.5;
        if (dx * dx + dy * dy > reach * reach) continue;
        const length = Math.hypot(dx, dy) || 1;
        damageEnemy(game, e, z.power, (dx / length) * 0.3, (dy / length) * 0.3, 1, HIT.tick);
        if (stats.freezeAfter) chillEnemy(game, e, stats.tickInterval, stats.freezeAfter, stats.freezeDuration);
        runModifiers('onImpact', game, z.power, e, e.x, e.y - e.radius);
      }
    }
  },
};
