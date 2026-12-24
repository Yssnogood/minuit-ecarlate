// Orbit shape: objects circling the hero, hitting whatever they touch.
// Each enemy can only be hit by this power once per `hitInterval`.
// The Hourglass makes the orbit turn faster, the area bonus makes it wider.

import { damageEnemy } from '../../combat/damage.js';
import { breakShots } from '../../combat/parry.js';
import { runModifiers } from '../modifiers.js';

const QUERY_MARGIN = 16; // largest enemy radius we expect

/** Centre the orbit turns around: the hero's body, not her feet. */
export function orbitCentre(player, out) {
  out.x = player.x;
  out.y = player.y + player.hitbox.offsetY - 4;
  return out;
}

/** Orbit radius and orb size, with the hero's area bonus. */
export function orbitRadius(power, player) {
  return power.stats.radius * player.areaMultiplier;
}

const centre = { x: 0, y: 0 };
const near = [];

export const orbit = {
  init(power) {
    power.state.angle = 0;
    power.state.prevAngle = 0;
  },

  update(power, game, dt) {
    const { stats, state, slot } = power;
    const { player } = game;
    state.prevAngle = state.angle;
    state.angle = (state.angle + (stats.angularSpeed / player.cooldownMultiplier) * dt) % (Math.PI * 2);
    orbitCentre(player, centre);
    const radius = orbitRadius(power, player);
    const hitRadius = stats.hitRadius * player.areaMultiplier;

    for (let i = 0; i < stats.count; i++) {
      const a = state.angle + (i / stats.count) * Math.PI * 2;
      const ox = centre.x + Math.cos(a) * radius;
      const oy = centre.y + Math.sin(a) * radius;
      if (stats.breakShots) breakShots(game, ox, oy, hitRadius, stats.breakShots, power);
      game.grid.query(ox, oy, hitRadius + QUERY_MARGIN, near);

      for (const e of near) {
        if (e.dead || e.hitCooldowns[slot] > 0) continue;
        const dx = e.x - ox;
        const dy = e.y - e.radius - oy;
        const reach = hitRadius + e.radius;
        if (dx * dx + dy * dy >= reach * reach) continue;
        // Push the enemy away from the hero.
        const px = e.x - player.x;
        const py = e.y - player.y;
        const length = Math.hypot(px, py) || 1;
        damageEnemy(game, e, power, px / length, py / length);
        e.hitCooldowns[slot] = stats.hitInterval;
        runModifiers('onImpact', game, power, e, ox, oy);
      }
    }
  },
};
