// State of one run and the order in which a simulation step updates it.
// No DOM access: everything here runs under node --test.

import { createRng } from '../core/rng.js';
import { createSpatialGrid } from '../core/spatial-grid.js';
import { updateContacts } from './combat/contact.js';
import { updateStatus } from './combat/status.js';
import { createEnemyPool, separateEnemies, spawnEnemy, updateEnemies } from './enemies/enemies.js';
import { recycleFarEnemies, updateSpawner } from './enemies/spawner.js';
import { createPlayer, updatePlayer } from './player/player.js';
import { refreshHeroStats } from './player/stats.js';
import { createGemPool, updateGems } from './progression/gems.js';
import { createProgress } from './progression/xp.js';
import { addPower, updatePowers } from './powers/powers.js';
import { createProjectilePool } from './powers/shapes/projectile.js';
import { createZonePool } from './powers/shapes/zone.js';

/**
 * Everything a run needs from data/ and config/, passed in so game/ never
 * imports them directly (tests can feed their own).
 *
 * @typedef {object} Rules
 * @property {object} feel      config/feel.js
 * @property {object} combat    data/combat.js
 * @property {object} enemies   data/enemies.js
 * @property {object} weapons   data/weapons.js
 * @property {object} passives  data/passives.js
 * @property {object} elements  data/elements.js
 * @property {object} progression data/progression.js
 * @property {Array}  waves     data/waves.js
 */

/**
 * @param {object} options
 * @param {number} options.seed
 * @param {object} options.character entry from data/characters.js
 * @param {Rules} options.rules
 * @param {boolean} [options.spawning=true] turn the wave spawner off (tests, debug)
 */
export function createGame({ seed, character, rules, spawning = true }) {
  const game = {
    seed,
    rng: createRng(seed),
    rules,
    tick: 0,
    time: 0, // seconds of game time elapsed
    over: false,
    spawning,
    spawnBudget: 0,
    // Half size of the visible area in world px, set by the scene each step.
    // Enemies spawn just beyond it.
    view: { halfWidth: 240, halfHeight: 135 },
    player: createPlayer(character, 0, 0),
    trait: character.trait ?? null,
    enemies: createEnemyPool(),
    nextUid: 0,
    grid: createSpatialGrid(rules.combat.spawn.gridCellSize),
    powers: [], // weapons, in the order they were gained
    passives: [], // { def, level }
    projectiles: createProjectilePool(),
    zones: createZonePool(),
    gems: createGemPool(),
    progress: createProgress(rules.progression.xpCurve, rules.progression.rerolls),
    xpMultiplier: 1, // the Blood Moon doubles it (milestone 4)
    // Things that happened during the last steps, for the renderer and audio.
    // Whoever consumes them clears the array.
    events: [],
    stats: { kills: 0, damageByPower: {} },
    scratch: { near: [] }, // reusable query buffer
  };
  addPower(game, rules.weapons[character.startWeapon]);
  refreshHeroStats(game.player, game.passives);
  return game;
}

/**
 * One simulation step. The order matters: move, then collide, then clean up.
 * @param {object} game
 * @param {{x: number, y: number}} direction where the player wants to go
 * @param {number} dt
 */
export function updateGame(game, direction, dt) {
  if (game.over) return;
  game.tick++;
  game.time += dt;

  updatePlayer(game.player, direction, dt, game.rules.feel);
  if (game.spawning) updateSpawner(game, dt);
  updateEnemies(game, dt);

  rebuildGrid(game);
  separateEnemies(game, dt);
  updatePowers(game, dt);
  updateStatus(game, dt);
  updateContacts(game);

  game.enemies.releaseWhere((e) => e.dead);
  updateGems(game, dt);
  recycleFarEnemies(game);
}

function rebuildGrid(game) {
  game.grid.clear();
  for (const e of game.enemies.active) game.grid.insert(e);
}

/** Jumps to a given minute (debug mode). */
export function jumpToMinute(game, minute) {
  game.time = Math.max(0, minute) * 60;
}

/** Spawns `count` enemies of a type around the hero, just off screen (debug, tests). */
export function spawnAround(game, enemyId, count) {
  const def = game.rules.enemies[enemyId];
  for (let i = 0; i < count; i++) {
    const angle = game.rng.range(0, Math.PI * 2);
    const distance = Math.hypot(game.view.halfWidth, game.view.halfHeight) * game.rng.range(0.6, 1.1);
    spawnEnemy(game, def, game.player.x + Math.cos(angle) * distance, game.player.y + Math.sin(angle) * distance);
  }
}

/** Removes every enemy (debug). */
export function clearEnemies(game) {
  game.enemies.releaseAll();
}
