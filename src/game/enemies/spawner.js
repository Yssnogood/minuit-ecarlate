// Keeps the right number of enemies around the hero: spawns them just off
// screen, never on the hero, and brings stragglers back in front of her.

import { spawnEnemy } from './enemies.js';

/** Wave row active at a given time (minutes), or the last one. */
export function currentWave(waves, minutes) {
  for (const wave of waves) {
    if (minutes >= wave.from && minutes < wave.to) return wave;
  }
  return waves[waves.length - 1];
}

/**
 * How many enemies the waves want on screen at a given time. Entering a new
 * row, the target slides from the previous row's over `rampSeconds`, so
 * there is never a sudden jump (nor a sudden lull).
 */
export function waveTarget(waves, minutes, rampSeconds = 0) {
  const index = waves.indexOf(currentWave(waves, minutes));
  const wave = waves[index];
  if (index === 0 || rampSeconds <= 0) return wave.target;
  const t = Math.min(1, ((minutes - wave.from) * 60) / rampSeconds);
  const previous = waves[index - 1].target;
  return Math.round(previous + (wave.target - previous) * t);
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

/** Spawns a group of one enemy type (a bat swarm, a single ghoul…). */
export function spawnGroup(game, def, angle, count = game.rng.int(def.swarm[0], def.swarm[1])) {
  pointOutsideView(game, angle, spawnPoint);
  const spread = count > 1 ? Math.min(40, 8 + count * 2) : 0;
  for (let i = 0; i < count; i++) {
    spawnEnemy(game, def, spawnPoint.x + game.rng.range(-spread, spread), spawnPoint.y + game.rng.range(-spread, spread));
  }
  return count;
}

/** Index of the first elite still to come at a given time. */
export function nextEliteIndex(schedule, minutes) {
  const i = schedule.findIndex((e) => e.at > minutes);
  return i < 0 ? schedule.length : i;
}

/**
 * Keeps the horde at the wave's target, within a per-second budget, and
 * runs the timed events: bat swarms and elites.
 */
export function updateSpawner(game, dt) {
  const { rules, night } = game;
  const minutes = game.time / 60;
  const wave = currentWave(rules.waves, minutes);
  const cap = rules.combat.spawn.maxEnemies;

  // Elites arrive at fixed times, whatever the horde is doing.
  const schedule = rules.elites.schedule;
  while (game.nextElite < schedule.length && minutes >= schedule[game.nextElite].at) {
    const { enemy } = schedule[game.nextElite++];
    pointOutsideView(game, undefined, spawnPoint);
    spawnEnemy(game, rules.enemies[enemy], spawnPoint.x, spawnPoint.y, true);
    game.events.push({ type: 'eliteSpawn', enemy });
  }

  if (!night.spawning) return; // respite after the Blood Moon

  const target = Math.min(cap, Math.round(waveTarget(rules.waves, minutes, rules.waveRamp) * night.targetMultiplier));
  game.spawnBudget = Math.min(game.spawnBudget + rules.combat.spawn.maxPerSecond * dt, rules.combat.spawn.maxPerSecond);
  while (game.enemies.size < target && game.spawnBudget >= 1) {
    const def = rules.enemies[pickWeighted(game.rng, wave.enemies)];
    game.spawnBudget -= spawnGroup(game, def);
  }

  // Big bat swarms from one side of the screen.
  if (wave.swarms) {
    game.swarmTimer -= dt;
    if (game.swarmTimer <= 0) {
      const [min, max] = wave.swarms.every;
      game.swarmTimer = game.rng.range(min, max);
      const size = Math.min(game.rng.int(wave.swarms.size[0], wave.swarms.size[1]), cap - game.enemies.size);
      if (size > 0) {
        spawnGroup(game, rules.enemies.bat, game.rng.range(0, Math.PI * 2), size);
        game.events.push({ type: 'swarm', size });
      }
    }
  } else game.swarmTimer = Math.min(game.swarmTimer, 10);
}

/** Enemies left far behind are moved back in front of the hero. */
export function recycleFarEnemies(game) {
  const { player, view } = game;
  const limit = Math.hypot(view.halfWidth, view.halfHeight) * game.rules.combat.spawn.recycleDistance;
  const limit2 = limit * limit;
  const moving = player.vx !== 0 || player.vy !== 0;
  const heading = Math.atan2(player.vy, player.vx);

  for (const e of game.enemies.active) {
    if (e.boss) continue; // she walks back on her own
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
