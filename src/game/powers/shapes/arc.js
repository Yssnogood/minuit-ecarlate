// Arc shape: a slash on the side the hero faces (and behind her from
// count 2), hitting everything inside a half-ellipse, once per swing.
// With `cross` (Kaen's Twin blade boon), a second, upright slash follows
// on the same side: the two cross, and what stands where they meet is hit
// twice.

import { damageEnemy } from '../../combat/damage.js';
import { breakShotsInArc } from '../../combat/parry.js';
import { runModifiers } from '../modifiers.js';
import { cooldownOf } from './common.js';

const QUERY_MARGIN = 16;
const SWING_TIME = 0.2; // s the slash stays visible (pure display)
const CROSS_DELAY = 0.1; // s between a slash and the one crossing it
const near = [];

/** Reach of the slash, with the hero's area bonus. */
export function arcReach(power, player) {
  const area = player.areaMultiplier;
  return { range: power.stats.range * area, height: power.stats.height * area };
}

export const arc = {
  init(power) {
    power.state.timer = 0; // first swing right away
    power.state.swing = 0; // s of display left
    power.state.side = 1;
    power.state.cross = 0; // s before the crossing slash (Twin blade boon)
    power.state.crossSwing = 0; // s of its display left
  },

  update(power, game, dt) {
    const { state, stats } = power;
    const { player } = game;
    if (state.swing > 0) state.swing -= dt;
    if (state.crossSwing > 0) state.crossSwing -= dt;
    if (state.cross > 0 && (state.cross -= dt) <= 0) crossSlash(power, game);
    state.timer -= dt;
    if (state.timer > 0) return;
    state.timer += cooldownOf(power, player);
    state.swing = SWING_TIME;
    state.side = player.facing;
    game.events.push({ type: 'attack', power: power.def.id });
    if (stats.cross) state.cross = CROSS_DELAY;

    const cx = player.x;
    const cy = player.y + player.hitbox.offsetY;
    const { range, height } = arcReach(power, player);
    breakShotsInArc(game, cx, cy, range, height, state.side, stats.count >= 2, stats.breakShots, null);
    game.grid.query(cx, cy, Math.max(range, height) + QUERY_MARGIN, near);

    for (const e of near) {
      if (e.dead) continue;
      const dx = e.x - cx;
      const dy = e.y - e.radius - cy;
      // In front means |dx| on the facing side, with a little overlap behind.
      const front = dx * state.side >= -4;
      if (!front && stats.count < 2) continue;
      const rx = range + e.radius;
      const ry = height + e.radius;
      if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 1) continue;
      const pushSide = front ? state.side : -state.side;
      damageEnemy(game, e, power, pushSide, 0);
      runModifiers('onImpact', game, power, e, e.x, e.y - e.radius);
    }
  },
};

/**
 * The crossing slash: upright, on the side of the first one, as tall as the
 * first is long.
 */
function crossSlash(power, game) {
  const { player } = game;
  const { state } = power;
  state.crossSwing = SWING_TIME;
  const { range, height } = arcReach(power, player);
  const cx = player.x + state.side * range * 0.5;
  const cy = player.y + player.hitbox.offsetY;
  const rx = height * 1.2;
  const ry = range;
  breakShotsInArc(game, cx, cy, rx, ry, state.side, true, power.stats.breakShots, null);
  game.grid.query(cx, cy, Math.max(rx, ry) + QUERY_MARGIN, near);
  for (const e of near) {
    if (e.dead) continue;
    const dx = e.x - cx;
    const dy = e.y - e.radius - cy;
    const ex = rx + e.radius;
    const ey = ry + e.radius;
    if ((dx * dx) / (ex * ex) + (dy * dy) / (ey * ey) > 1) continue;
    damageEnemy(game, e, power, state.side, 0);
    runModifiers('onImpact', game, power, e, e.x, e.y - e.radius);
  }
}
