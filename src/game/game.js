// State of one run and the order in which a simulation step updates it.
// No DOM access: everything here runs under node --test.

import { createRng, hash2Float } from '../core/rng.js';
import { createSpatialGrid } from '../core/spatial-grid.js';
import { spawnCountess, updateBoss } from './boss/countess.js';
import { updateEnding } from './boss/ending.js';
import { spawnVorgath, updateVorgath } from './boss/vorgath.js';
import { createShrines, updateShrines } from './world/shrines.js';
import { updateContacts } from './combat/contact.js';
import { updateStatus } from './combat/status.js';
import { createEnemyPool, separateEnemies, spawnEnemy, updateEnemies } from './enemies/enemies.js';
import './enemies/necromancer.js'; // registers its behaviour
import { createShotPool, updateShots } from './enemies/shots.js';
import { nextEliteIndex, recycleFarEnemies, updateSpawner } from './enemies/spawner.js';
import { createNightState, updateNight } from './night/night.js';
import { createPlayer, updatePlayer } from './player/player.js';
import { refreshHeroStats } from './player/stats.js';
import { createChestPool, updateChests } from './progression/chests.js';
import { createDropPool, createDropState, updateDrops } from './progression/drops.js';
import { createGemPool, updateGems } from './progression/gems.js';
import { createProgress } from './progression/xp.js';
import { addPower, updatePowers } from './powers/powers.js';
import { createProjectilePool } from './powers/shapes/projectile.js';
import { createStrikePool } from './powers/shapes/strike.js';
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
 * @property {object} elements  data/elements.js → ELEMENTS
 * @property {object} freeze    data/elements.js → FREEZE
 * @property {object} reactions data/reactions.js → REACTIONS
 * @property {string[]} reactionOrder data/reactions.js → REACTION_ORDER
 * @property {object} progression data/progression.js
 * @property {Array}  waves     data/waves.js → WAVES
 * @property {number} waveRamp  data/waves.js → WAVE_RAMP_SECONDS
 * @property {object} elites    data/waves.js → ELITES
 * @property {Array}  ambushes  data/waves.js → AMBUSHES
 * @property {object} night     data/night.js
 * @property {object} boss      data/boss.js → COUNTESS
 * @property {object} sunrise   data/boss.js → SUNRISE
 * @property {object} [vorgath] data/boss.js → VORGATH
 * @property {object} [shrines] data/shrines.js → SHRINES
 * @property {object} [drops]   data/drops.js → DROPS
 */

const STILL = Object.freeze({ x: 0, y: 0 });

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
    swarmTimer: 10, // s before the next big bat swarm (when the wave has some)
    nextElite: 0, // index in rules.elites.schedule
    // Once-per-run enemies, each at its own time (drawn from the seed
    // without touching the main random sequence).
    ambushes: (rules.ambushes ?? []).map((a, i) => ({
      enemy: a.enemy,
      at: a.at[0] + (a.at[1] - a.at[0]) * hash2Float(seed, 7, i),
      done: false,
    })),
    graves: [], // where ghouls fell, for necromancers
    boss: null, // the Countess while she is alive
    bossSpawned: false,
    bossSpawnTime: 0,
    vorgath: null, // the Moon Beast while he is here (boss/vorgath.js)
    vorgathSpawned: false,
    vorgathSpawnTime: 0,
    maxWeapons: rules.progression.maxWeapons, // Vorgath's trophy adds one
    // Shrines (world/shrines.js): the three ruins, then the Blood Altar.
    shrines: createShrines(seed, rules.shrines),
    shrinesRevealed: false,
    altar: null,
    shrineOffer: null, // the shrine whose boon is on screen, waiting for an answer
    boons: [], // ids of the boons taken
    weaponBoons: [], // weapon effects of those boons, also for weapons picked up later
    countessHp: 1, // factor on the Countess's HP (the Blood Altar's pact)
    ending: null, // sunrise sequence once the Countess falls (boss/ending.js)
    won: false,
    night: createNightState(),
    // Half size of the visible area in world px, set by the scene each step.
    // Enemies spawn just beyond it.
    view: { halfWidth: 240, halfHeight: 135 },
    player: createPlayer(character, 0, 0),
    characterId: character.id,
    trait: character.trait ?? null,
    enemies: createEnemyPool(),
    nextUid: 0,
    grid: createSpatialGrid(rules.combat.spawn.gridCellSize),
    powers: [], // weapons, in the order they were gained
    passives: [], // { def, level }
    projectiles: createProjectilePool(),
    shots: createShotPool(), // enemy projectiles
    chests: createChestPool(),
    drops: createDropPool(), // heals, bubble, magnet
    dropState: createDropState(),
    zones: createZonePool(),
    strikes: createStrikePool(), // stars falling from the sky
    gems: createGemPool(),
    progress: createProgress(rules.progression.xpCurve, rules.progression.rerolls),
    xpMultiplier: 1, // the Blood Moon doubles it (milestone 4)
    // Things that happened during the last steps, for the renderer and audio.
    // Whoever consumes them clears the array.
    events: [],
    // vorgath: null (never met), 'escaped' or 'defeated'
    stats: { kills: 0, damageByPower: {}, bossTime: 0, reactions: {}, vorgath: null, vorgathTime: 0, met: {} },
    reactionsSeen: [], // reactions already named once this run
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
  updateNight(game);
  if (game.ending) {
    updatePlayer(game.player, STILL, dt, game.rules.feel);
    updateEnding(game, dt);
    game.enemies.releaseWhere((e) => e.dead);
    return;
  }

  updatePlayer(game.player, direction, dt, game.rules.feel);
  if (game.spawning) updateSpawner(game, dt);
  updateEnemies(game, dt);

  rebuildGrid(game);
  separateEnemies(game, dt);
  updatePowers(game, dt);
  updateStatus(game, dt);
  updateContacts(game);
  updateShots(game, dt);
  updateVorgath(game);
  updateBoss(game);
  updateShrines(game, dt);

  game.enemies.releaseWhere((e) => e.dead);
  if (game.ending) return; // the Countess just fell
  updateGems(game, dt);
  updateChests(game, dt);
  updateDrops(game, dt);
  recycleFarEnemies(game);
}

function rebuildGrid(game) {
  game.grid.clear();
  // An intangible enemy (the Countess as a swarm) is invisible to weapons
  // and contacts, which all look through the grid.
  for (const e of game.enemies.active) if (!e.intangible) game.grid.insert(e);
}

/** Jumps to a given minute (debug mode). */
export function jumpToMinute(game, minute) {
  game.time = Math.max(0, minute) * 60;
  // Elites whose time has passed are skipped, not all spawned at once.
  game.nextElite = nextEliteIndex(game.rules.elites.schedule, minute);
  for (const ambush of game.ambushes) if (ambush.at < minute) ambush.done = true;
  updateNight(game);
}

/** Spawns `count` enemies of a type around the hero, just off screen (debug, tests). */
export function spawnAround(game, enemyId, count, elite = false) {
  const def = game.rules.enemies[enemyId];
  for (let i = 0; i < count; i++) {
    const angle = game.rng.range(0, Math.PI * 2);
    const distance = Math.hypot(game.view.halfWidth, game.view.halfHeight) * game.rng.range(0.6, 1.1);
    spawnEnemy(game, def, game.player.x + Math.cos(angle) * distance, game.player.y + Math.sin(angle) * distance, elite);
  }
}

/** Removes every enemy (debug). */
export function clearEnemies(game) {
  game.enemies.releaseAll();
  game.boss = null;
  game.vorgath = null;
}

/** Brings the Countess right now (debug). */
export function summonBoss(game) {
  if (game.boss || game.ending) return null;
  return spawnCountess(game);
}

/**
 * Brings Vorgath right now (debug). He only stays during the Blood Moon, so
 * the clock jumps to its rise first if needed.
 */
export function summonVorgath(game) {
  if (game.vorgath || game.ending || !game.rules.vorgath) return null;
  if (game.night.phase !== 'active') jumpToMinute(game, game.rules.night.bloodMoon.from);
  return spawnVorgath(game);
}
