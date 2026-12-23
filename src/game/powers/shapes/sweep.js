// Sweep shape: rays from the hero that turn through `sweepAngle` in
// `sweepTime` (dawn ray), hitting everything within `width` px of them,
// each enemy at most once per `hitInterval`. A sweep starts aimed just
// before the nearest enemy, so it swings through it.

import { damageEnemy } from '../../combat/damage.js';
import { runModifiers } from '../modifiers.js';
import { nearestEnemies } from '../targeting.js';
import { cooldownOf, heroBody } from './common.js';

const QUERY_MARGIN = 16;
const TARGET_RANGE = 220;
const origin = { x: 0, y: 0 };
const near = [];

/** Length of the rays, with the hero's area bonus. */
export function sweepLength(power, player) {
  return power.stats.length * player.areaMultiplier;
}

/** Distance from point (px, py) to segment (ax, ay)–(bx, by), squared. */
function segmentDistance2(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby || 1)));
  const dx = ax + abx * t - px;
  const dy = ay + aby * t - py;
  return dx * dx + dy * dy;
}

export const sweep = {
  init(power) {
    power.state.timer = 0.5;
    power.state.time = -1; // s into the current sweep, -1 when none
    power.state.start = 0; // angle of the first ray when the sweep began
    power.state.angle = 0; // current angle of the first ray
    power.state.prevAngle = 0;
    power.state.direction = 1;
  },

  update(power, game, dt) {
    const { state, stats, slot } = power;
    const { player } = game;
    state.timer -= dt;
    heroBody(player, origin);
    if (state.timer <= 0 && player.alive && state.time < 0) {
      state.timer += cooldownOf(power, player);
      const t = nearestEnemies(game, origin.x, origin.y, TARGET_RANGE, 1)[0];
      const aim = t ? Math.atan2(t.y - t.radius - origin.y, t.x - origin.x) : Math.atan2(player.aimY, player.aimX);
      state.direction = game.rng.chance(0.5) ? 1 : -1;
      state.start = aim - (state.direction * stats.sweepAngle) / 2;
      state.angle = state.prevAngle = state.start;
      state.time = 0;
      game.events.push({ type: 'attack', power: power.def.id });
    }
    if (state.time < 0) return;

    state.time += dt;
    const progress = Math.min(1, state.time / stats.sweepTime);
    state.prevAngle = state.angle;
    state.angle = state.start + state.direction * stats.sweepAngle * progress;
    const length = sweepLength(power, player);
    game.grid.query(origin.x, origin.y, length + QUERY_MARGIN, near);
    for (let r = 0; r < stats.count; r++) {
      const a = state.angle + (r / stats.count) * Math.PI * 2;
      const tx = origin.x + Math.cos(a) * length;
      const ty = origin.y + Math.sin(a) * length;
      for (const e of near) {
        if (e.dead || e.hitCooldowns[slot] > 0) continue;
        const reach = stats.width + e.radius;
        if (segmentDistance2(e.x, e.y - e.radius, origin.x, origin.y, tx, ty) > reach * reach) continue;
        damageEnemy(game, e, power, Math.cos(a) * 0.4, Math.sin(a) * 0.4);
        e.hitCooldowns[slot] = stats.hitInterval;
        runModifiers('onImpact', game, power, e, e.x, e.y - e.radius);
      }
    }
    if (progress >= 1) state.time = -1;
  },
};
