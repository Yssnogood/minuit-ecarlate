// Beam shape: an instant bolt that hurts everything along the way.
// Modifiers (chain) start from the target. Two ways to aim:
//   default            from the hero to the nearest enemies in range
//   from: 'cloud'      from a cloud over the hero's head down onto random
//                      enemies within range, hurting those within `splash`
//                      px of the target (grumpy cloud)

import { damageEnemy } from '../../combat/damage.js';
import { runModifiers } from '../modifiers.js';
import { nearestEnemies, randomEnemyNear } from '../targeting.js';
import { cooldownOf, heroBody } from './common.js';

const QUERY_MARGIN = 16;
// The cloud floats this high above the hero's feet (matches the renderer).
export const CLOUD_HEIGHT = 44;
const STRIKE_FLASH = 0.18; // s the cloud lights up after a strike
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
  game.events.push({ type: 'bolt', x1: origin.x, y1: origin.y, x2: tx, y2: ty, sky: stats.from === 'cloud' });
  const dx = tx - origin.x;
  const dy = ty - origin.y;
  const length = Math.hypot(dx, dy) || 1;

  if (stats.from === 'cloud') {
    // Lightning from above: only what stands around the target is hit.
    game.grid.query(tx, ty, stats.splash + QUERY_MARGIN, near);
    for (const e of near) {
      if (e.dead || e === target) continue;
      const ex = e.x - tx;
      const ey = e.y - e.radius - ty;
      const reach = stats.splash + e.radius;
      if (ex * ex + ey * ey > reach * reach) continue;
      damageEnemy(game, e, power, ex / (Math.hypot(ex, ey) || 1), ey / (Math.hypot(ex, ey) || 1));
    }
  } else {
    // Everything close enough to the bolt is hit; the target always is.
    game.grid.query((origin.x + tx) / 2, (origin.y + ty) / 2, length / 2 + stats.width + QUERY_MARGIN, near);
    for (const e of near) {
      if (e.dead || e === target) continue;
      const reach = stats.width + e.radius;
      if (segmentDistance2(e.x, e.y - e.radius, origin.x, origin.y, tx, ty) > reach * reach) continue;
      damageEnemy(game, e, power, dx / length, dy / length);
    }
  }
  if (!target.dead) damageEnemy(game, target, power, dx / length, dy / length);
  runModifiers('onImpact', game, power, target, tx, ty);
}

/** Up to `count` distinct random enemies within `range` of the hero. */
function randomTargets(game, count, range) {
  targets.length = 0;
  for (let tries = 0; tries < count * 3 && targets.length < count; tries++) {
    const e = randomEnemyNear(game, game.player.x, game.player.y, range);
    if (!e) break;
    if (!targets.includes(e)) targets.push(e);
  }
  return targets;
}

export const beam = {
  init(power) {
    power.state.timer = 0.4;
    power.state.flash = 0; // the cloud lights up when it strikes
  },

  update(power, game, dt) {
    const { state, stats } = power;
    const { player } = game;
    if (state.flash > 0) state.flash -= dt;
    state.timer -= dt;
    if (state.timer > 0 || !player.alive) return;

    if (stats.from === 'cloud') {
      origin.x = player.x;
      origin.y = player.y - CLOUD_HEIGHT;
      if (randomTargets(game, stats.count, stats.range).length === 0) return; // wait for a target
      state.flash = STRIKE_FLASH;
      game.events.push({ type: 'attack', power: power.def.id });
    } else {
      heroBody(player, origin);
      const found = nearestEnemies(game, origin.x, origin.y, stats.range, stats.count);
      if (found.length === 0) return; // wait for a target
      // Copy: the strikes below may run other searches.
      targets.length = 0;
      for (const e of found) targets.push(e);
    }
    // Strikes may run other searches (chains, jumps): work on a copy.
    const list = targets.slice();
    for (const t of list) strike(game, power, t);
    state.timer += cooldownOf(power, player);
  },
};
