// Weapons that break enemy bolts (EXTENSION_V1-5.md §6): a weapon with a
// `breakShots` stat has that chance to erase a bolt it touches. Each weapon
// (each dagger, each orbit, each swing) rolls only once per bolt, so a bolt
// grazing an orb for a few frames is not rolled sixty times a second.

/**
 * @param {object} game
 * @param {number} x         centre of the weapon's hit circle
 * @param {number} y
 * @param {number} radius    its radius
 * @param {number} chance    0 → 1, the weapon's breakShots stat
 * @param {?object} breaker  whatever rolls once per bolt (a projectile, a power…);
 *                           null for a one-off check (a single slash)
 * @returns {number} bolts broken
 */
export function breakShots(game, x, y, radius, chance, breaker) {
  if (!chance) return 0;
  let broken = 0;
  const list = game.shots.active;
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    const dx = s.x - x;
    const dy = s.y - y;
    const reach = radius + s.radius;
    if (dx * dx + dy * dy >= reach * reach) continue;
    if (breaker) {
      if (s.tried.includes(breaker)) continue;
      s.tried.push(breaker);
    }
    if (!game.rng.chance(chance)) continue;
    game.events.push({ type: 'shotBreak', x: s.x, y: s.y });
    game.shots.release(s);
    broken++;
  }
  return broken;
}

/**
 * Same, inside a half-ellipse in front of (cx, cy) on `side` (arc slashes);
 * `both` covers the back as well.
 */
export function breakShotsInArc(game, cx, cy, rx, ry, side, both, chance, breaker) {
  if (!chance) return 0;
  let broken = 0;
  const list = game.shots.active;
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    const dx = s.x - cx;
    const dy = s.y - cy;
    if (!both && dx * side < -4) continue;
    if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 1) continue;
    if (breaker) {
      if (s.tried.includes(breaker)) continue;
      s.tried.push(breaker);
    }
    if (!game.rng.chance(chance)) continue;
    game.events.push({ type: 'shotBreak', x: s.x, y: s.y });
    game.shots.release(s);
    broken++;
  }
  return broken;
}
