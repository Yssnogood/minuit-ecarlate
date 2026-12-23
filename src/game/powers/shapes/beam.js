// Beam shape: an instant bolt from the hero to the nearest enemies in range,
// hurting everything along the way. Modifiers (chain) start from the target.

import { damageEnemy } from '../../combat/damage.js';
import { runModifiers } from '../modifiers.js';
import { nearestEnemies } from '../targeting.js';
import { cooldownOf, heroBody } from './common.js';

const QUERY_MARGIN = 16;
const origin = { x: 0, y: 0 };
const near = [];
const targets = [];

/** Distance from point (px, py) to segment (ax, ay)–(bx, by), squared. */
function segmentDistance2(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby || 1)));
  const dx = ax + abx * t - px;
  const dy = ay + aby * t - py;
  return dx * dx + dy * dy;
}

function strike(game, power, target) {
  const { stats } = power;
  const tx = target.x;
  const ty = target.y - target.radius;
  game.events.push({ type: 'bolt', x1: origin.x, y1: origin.y, x2: tx, y2: ty });
  const dx = tx - origin.x;
  const dy = ty - origin.y;
  const length = Math.hypot(dx, dy) || 1;

  // Everything close enough to the bolt is hit; the target always is.
  game.grid.query((origin.x + tx) / 2, (origin.y + ty) / 2, length / 2 + stats.width + QUERY_MARGIN, near);
  for (const e of near) {
    if (e.dead || e === target) continue;
    const reach = stats.width + e.radius;
    if (segmentDistance2(e.x, e.y - e.radius, origin.x, origin.y, tx, ty) > reach * reach) continue;
    damageEnemy(game, e, power, dx / length, dy / length);
  }
  if (!target.dead) damageEnemy(game, target, power, dx / length, dy / length);
  runModifiers('onImpact', game, power, target, tx, ty);
}

export const beam = {
  init(power) {
    power.state.timer = 0.4;
  },

  update(power, game, dt) {
    const { state, stats } = power;
    const { player } = game;
    state.timer -= dt;
    if (state.timer > 0 || !player.alive) return;
    heroBody(player, origin);
    const found = nearestEnemies(game, origin.x, origin.y, stats.range, stats.count);
    if (found.length === 0) return; // wait for a target
    // Copy: the strikes below may run other searches.
    targets.length = 0;
    for (const e of found) targets.push(e);
    for (const t of targets) strike(game, power, t);
    state.timer += cooldownOf(power, player);
  },
};
