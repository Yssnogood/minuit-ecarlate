// Pulse shape: a wave spreading from the hero (holy bell). The ring grows
// to `radius` in `expandTime` and hits each enemy once as it passes,
// pushing it away with `knockback` × the usual force.

import { damageEnemy } from '../../combat/damage.js';
import { runModifiers } from '../modifiers.js';
import { cooldownOf, heroBody } from './common.js';

const QUERY_MARGIN = 16;
const centre = { x: 0, y: 0 };
const near = [];

/** Radius of the wave, with the hero's area bonus. */
export function pulseRadius(power, player) {
  return power.stats.radius * player.areaMultiplier;
}

export const pulse = {
  init(power) {
    power.state.timer = 0.8;
    power.state.wave = -1; // s since the wave started, -1 when none
  },

  update(power, game, dt) {
    const { state, stats, slot } = power;
    const { player } = game;
    state.timer -= dt;
    if (state.timer <= 0 && player.alive) {
      state.timer += cooldownOf(power, player);
      state.wave = 0;
      game.events.push({ type: 'attack', power: power.def.id });
    }
    if (state.wave < 0) return;

    state.wave += dt;
    const progress = Math.min(1, state.wave / stats.expandTime);
    const radius = pulseRadius(power, player) * progress;
    heroBody(player, centre);
    game.grid.query(centre.x, centre.y, radius + QUERY_MARGIN, near);
    for (const e of near) {
      if (e.dead || e.hitCooldowns[slot] > 0) continue;
      const dx = e.x - centre.x;
      const dy = e.y - e.radius - centre.y;
      const reach = radius + e.radius;
      if (dx * dx + dy * dy > reach * reach) continue;
      const length = Math.hypot(dx, dy) || 1;
      damageEnemy(game, e, power, dx / length, dy / length);
      e.hitCooldowns[slot] = stats.expandTime + 0.1; // once per wave
      runModifiers('onImpact', game, power, e, e.x, e.y - e.radius);
    }
    if (progress >= 1) state.wave = -1;
  },
};
