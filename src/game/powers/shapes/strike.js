// Strike shape: impacts falling from the sky (starfall). Each cast marks
// `count` spots on the ground, on the densest crowds within `range`; after
// `fallTime` seconds, everything within `radius` of a spot is hit once.

import { createPool } from '../../../core/pool.js';
import { damageEnemy } from '../../combat/damage.js';
import { runModifiers } from '../modifiers.js';
import { cooldownOf } from './common.js';

const QUERY_MARGIN = 16;
const CANDIDATES = 24; // enemies sampled to find the crowds
const FALLBACK_SPREAD = 50; // px around the hero when nobody is in range

function createStrike() {
  return { poolIndex: -1, power: null, x: 0, y: 0, radius: 0, fall: 0, fallTime: 0 };
}

export function createStrikePool() {
  return createPool(createStrike, (s) => {
    s.power = null;
  });
}

const near = [];
const spots = [];
const candidates = [];

/** How many enemies stand within `radius` of (x, y). */
function crowdAt(game, x, y, radius) {
  game.grid.query(x, y, radius + QUERY_MARGIN, near);
  let count = 0;
  for (const e of near) {
    if (e.dead) continue;
    const dx = e.x - x;
    const dy = e.y - y;
    if (dx * dx + dy * dy <= radius * radius) count++;
  }
  return count;
}

/**
 * Up to `count` spots on the densest crowds within `range` of the hero, at
 * least one radius apart. Samples a few enemies in range (reservoir), scores
 * each by its crowd, keeps the best.
 */
function crowdSpots(game, count, range, radius) {
  const { player } = game;
  candidates.length = 0;
  let seen = 0;
  for (const e of game.enemies.active) {
    if (e.dead || e.intangible) continue;
    const dx = e.x - player.x;
    const dy = e.y - player.y;
    if (dx * dx + dy * dy > range * range) continue;
    seen++;
    if (candidates.length < CANDIDATES) candidates.push(e);
    else {
      const j = Math.floor(game.rng.next() * seen);
      if (j < CANDIDATES) candidates[j] = e;
    }
  }
  for (const e of candidates) e.crowdScore = crowdAt(game, e.x, e.y, radius) + (e.boss ? 100 : 0);
  candidates.sort((a, b) => b.crowdScore - a.crowdScore);
  spots.length = 0;
  for (const e of candidates) {
    if (spots.length >= count * 2) break;
    let apart = true;
    for (let i = 0; i < spots.length; i += 2) {
      const dx = spots[i] - e.x;
      const dy = spots[i + 1] - e.y;
      if (dx * dx + dy * dy < radius * radius) apart = false;
    }
    if (apart) spots.push(e.x, e.y);
  }
  return spots;
}

export const strike = {
  init(power) {
    power.state.timer = 0.6;
  },

  update(power, game, dt) {
    const { state, stats } = power;
    const { player } = game;
    state.timer -= dt;
    if (state.timer > 0 || !player.alive) return;
    state.timer += cooldownOf(power, player);

    const radius = stats.radius * player.areaMultiplier;
    const found = crowdSpots(game, stats.count, stats.range, radius);
    for (let i = 0; i < stats.count; i++) {
      const s = game.strikes.acquire();
      s.power = power;
      if (i * 2 < found.length) {
        s.x = found[i * 2];
        s.y = found[i * 2 + 1];
      } else {
        const angle = game.rng.range(0, Math.PI * 2);
        const distance = game.rng.range(10, FALLBACK_SPREAD);
        s.x = player.x + Math.cos(angle) * distance;
        s.y = player.y + Math.sin(angle) * distance;
      }
      s.radius = radius;
      s.fall = s.fallTime = stats.fallTime * (1 + i * 0.15); // a little apart
    }
    game.events.push({ type: 'attack', power: power.def.id });
  },

  /** Brings every falling strike down, and hits on impact. */
  step(game, dt) {
    const list = game.strikes.active;
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i];
      s.fall -= dt;
      if (s.fall > 0) continue;
      game.events.push({ type: 'explosion', x: s.x, y: s.y, radius: s.radius, element: s.power.elements[0], star: true });
      game.grid.query(s.x, s.y, s.radius + QUERY_MARGIN, near);
      for (const e of near) {
        if (e.dead) continue;
        const dx = e.x - s.x;
        const dy = (e.y - s.y) * 1.4; // the ground is seen at an angle
        const reach = s.radius + e.radius * 0.5;
        if (dx * dx + dy * dy > reach * reach) continue;
        const length = Math.hypot(dx, dy) || 1;
        damageEnemy(game, e, s.power, dx / length, dy / length);
        runModifiers('onImpact', game, s.power, e, e.x, e.y - e.radius);
      }
      game.strikes.release(s);
    }
  },
};
