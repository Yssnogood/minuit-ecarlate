// Finding enemies to aim at. Distances use the enemy's body centre (one
// radius above its feet). Each helper has its own scratch buffer, so a hit
// that triggers another search (a chain, a jump) never clobbers the caller's.

const searchBuffer = [];
const best = [];
const bestDistances = [];

/**
 * Closest living enemy within `range` of (x, y), skipping `exclude`
 * (an enemy, or a function returning true for enemies to skip).
 */
export function nearestEnemy(game, x, y, range, exclude) {
  game.grid.query(x, y, range + 16, searchBuffer);
  let found = null;
  let bestD2 = range * range;
  for (const e of searchBuffer) {
    if (e.dead || e === exclude || (typeof exclude === 'function' && exclude(e))) continue;
    const dx = e.x - x;
    const dy = e.y - e.radius - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      found = e;
    }
  }
  return found;
}

/**
 * Up to `count` distinct living enemies closest to (x, y), within `range`,
 * nearest first. A boss in range always comes first: otherwise the bats
 * around her soak up every aimed shot. Linear scan: called a few times per
 * second at most.
 * @returns {object[]} reused array, valid until the next call
 */
export function nearestEnemies(game, x, y, range, count) {
  best.length = 0;
  bestDistances.length = 0;
  const max = range * range;
  for (const e of game.enemies.active) {
    if (e.dead || e.intangible) continue;
    const dx = e.x - x;
    const dy = e.y - e.radius - y;
    let d2 = dx * dx + dy * dy;
    if (d2 > max) continue;
    if (e.boss) d2 = -1;
    if (best.length === count && d2 >= bestDistances[count - 1]) continue;
    // Insert in order (count is tiny); when full, the worst entry is replaced.
    if (best.length < count) {
      best.push(e);
      bestDistances.push(d2);
    }
    let i = best.length - 1;
    while (i > 0 && bestDistances[i - 1] > d2) {
      best[i] = best[i - 1];
      bestDistances[i] = bestDistances[i - 1];
      i--;
    }
    best[i] = e;
    bestDistances[i] = d2;
  }
  return best;
}

/**
 * A random living enemy within `range` of (x, y), or null. A boss in range is
 * picked half of the time.
 */
export function randomEnemyNear(game, x, y, range) {
  const max = range * range;
  let chosen = null;
  let seen = 0;
  let boss = null;
  // Reservoir sampling: one pass, uniform pick, no allocation.
  for (const e of game.enemies.active) {
    if (e.dead || e.intangible) continue;
    const dx = e.x - x;
    const dy = e.y - y;
    if (dx * dx + dy * dy > max) continue;
    if (e.boss) boss = e;
    seen++;
    if (game.rng.next() * seen < 1) chosen = e;
  }
  if (boss && game.rng.next() < 0.5) return boss;
  return chosen;
}
