// Orbit shape: objects circling the hero, hitting whatever they touch.
// Each enemy can only be hit by this power once per `hitInterval`.

import { damageEnemy } from '../../combat/damage.js';
import { runModifiers } from '../modifiers.js';

const QUERY_MARGIN = 16; // largest enemy radius we expect

/** Centre the orbit turns around: the hero's body, not her feet. */
export function orbitCentre(player, out) {
  out.x = player.x;
  out.y = player.y + player.hitbox.offsetY - 4;
  return out;
}

const centre = { x: 0, y: 0 };

export const orbit = {
  init(power) {
    power.state.angle = 0;
    power.state.prevAngle = 0;
  },

  update(power, game, dt) {
    const { stats, state, slot } = power;
    state.prevAngle = state.angle;
    state.angle = (state.angle + stats.angularSpeed * dt) % (Math.PI * 2);
    orbitCentre(game.player, centre);

    const near = game.scratch.near;
    for (let i = 0; i < stats.count; i++) {
      const a = state.angle + (i / stats.count) * Math.PI * 2;
      const ox = centre.x + Math.cos(a) * stats.radius;
      const oy = centre.y + Math.sin(a) * stats.radius;
      game.grid.query(ox, oy, stats.hitRadius + QUERY_MARGIN, near);

      for (const e of near) {
        if (e.dead || e.hitCooldowns[slot] > 0) continue;
        const dx = e.x - ox;
        const dy = e.y - e.radius - oy;
        const reach = stats.hitRadius + e.radius;
        if (dx * dx + dy * dy >= reach * reach) continue;
        // Push the enemy away from the hero.
        const px = e.x - game.player.x;
        const py = e.y - game.player.y;
        const length = Math.hypot(px, py) || 1;
        damageEnemy(game, e, power, px / length, py / length);
        e.hitCooldowns[slot] = stats.hitInterval;
        runModifiers('onHit', game, power, e);
      }
    }
  },
};
