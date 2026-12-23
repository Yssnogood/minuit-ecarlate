// Keeps the right number of enemies around the hero: spawns them just off
// screen, never on the hero, and brings stragglers back in front of him.

import { spawnEnemy } from './enemies.js';

/** Wave row active at a given time (minutes), or the last one. */
export function currentWave(waves, minutes) {
  for (const wave of waves) {
    if (minutes >= wave.from && minutes < wave.to) return wave;
  }
  return waves[waves.length - 1];
}

/** How many enemies the wave wants on screen at a given time. */
export function waveTarget(wave, minutes) {
  const t = wave.target;
  if (typeof t === 'number') return t;
  const progress = Math.min(Math.max((minutes - wave.from) / t.overMinutes, 0), 1);
  return Math.round(t.start + (t.end - t.start) * progress);
}

function pickWeighted(rng, entries) {
  let total = 0;
  for (const [, weight] of entries) total += weight;
  let r = rng.next() * total;
  for (const [id, weight] of entries) {
    r -= weight;
    if (r < 0) return id;
  }
  return entries[entries.length - 1][0];
}

/**
 * Point on the rectangle just outside the screen, around the hero.
 * With an angle, the point lies in that direction; otherwise it is random
 * along the whole border.
 */
export function pointOutsideView(game, angle, out = { x: 0, y: 0 }) {
  const { player, view } = game;
  const margin = game.rules.combat.spawn.margin;
  const hw = view.halfWidth + margin;
  const hh = view.halfHeight + margin;

  if (angle === undefined) {
    // Uniform along the perimeter.
    let t = game.rng.next() * (4 * hw + 4 * hh);
    if (t < 2 * hw) {
      out.x = player.x - hw + t;
      out.y = player.y - hh;
    } else if ((t -= 2 * hw) < 2 * hw) {
      out.x = player.x - hw + t;
      out.y = player.y + hh;
    } else if ((t -= 2 * hw) < 2 * hh) {
      out.x = player.x - hw;
      out.y = player.y - hh + t;
    } else {
      t -= 2 * hh;
      out.x = player.x + hw;
      out.y = player.y - hh + t;
    }
    return out;
  }

  // Ray from the hero to the rectangle border.
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const scale = Math.min(Math.abs(cos) > 1e-6 ? hw / Math.abs(cos) : Infinity, Math.abs(sin) > 1e-6 ? hh / Math.abs(sin) : Infinity);
  out.x = player.x + cos * scale;
  out.y = player.y + sin * scale;
  return out;
}

const spawnPoint = { x: 0, y: 0 };

/** Spawns a group (a bat swarm, a single ghoul…) of one enemy type. */
export function spawnGroup(game, def, angle) {
  pointOutsideView(game, angle, spawnPoint);
  const [min, max] = def.swarm;
  const count = game.rng.int(min, max);
  const spread = count > 1 ? 14 : 0;
  for (let i = 0; i < count; i++) {
    spawnEnemy(game, def, spawnPoint.x + game.rng.range(-spread, spread), spawnPoint.y + game.rng.range(-spread, spread));
  }
  return count;
}

/** Spawns enemies while the horde is below the wave target, within a per-second budget. */
export function updateSpawner(game, dt) {
  const { rules } = game;
  const minutes = game.time / 60;
  const wave = currentWave(rules.waves, minutes);
  const target = waveTarget(wave, minutes);

  game.spawnBudget = Math.min(game.spawnBudget + rules.combat.spawn.maxPerSecond * dt, rules.combat.spawn.maxPerSecond);
  while (game.enemies.size < target && game.spawnBudget >= 1) {
    const def = rules.enemies[pickWeighted(game.rng, wave.enemies)];
    game.spawnBudget -= spawnGroup(game, def);
  }
}

/** Enemies left far behind are moved back in front of the hero. */
export function recycleFarEnemies(game) {
  const { player, view } = game;
  const limit = Math.hypot(view.halfWidth, view.halfHeight) * game.rules.combat.spawn.recycleDistance;
  const limit2 = limit * limit;
  const moving = player.vx !== 0 || player.vy !== 0;
  const heading = Math.atan2(player.vy, player.vx);

  for (const e of game.enemies.active) {
    const dx = e.x - player.x;
    const dy = e.y - player.y;
    if (dx * dx + dy * dy <= limit2) continue;
    const angle = moving ? heading + game.rng.range(-0.8, 0.8) : undefined;
    pointOutsideView(game, angle, spawnPoint);
    e.x = e.prevX = spawnPoint.x;
    e.y = e.prevY = spawnPoint.y;
    e.kbx = e.kby = 0;
  }
}
