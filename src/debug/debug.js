// Debug mode (?debug=1). Loaded with a dynamic import, so regular players
// never download it. Everything it does goes through the app and the current
// scene: game code knows nothing about debugging.

import { DEBUG } from '../config/debug.js';
import { hurtEnemy } from '../game/combat/damage.js';
import { clearEnemies, jumpToMinute, spawnAround, summonBoss } from '../game/game.js';
import { applyChoice } from '../game/progression/upgrades.js';
import { addXp } from '../game/progression/xp.js';
import { createDebugPanel } from './panel.js';

/**
 * @param {object} options
 * @param {HTMLElement} options.root
 * @param {object} options.app
 * @param {object} options.renderer
 * @param {object} options.input
 * @param {object} options.texts        data/texts.js
 * @param {string[]} options.enemyIds   enemy types that can be spawned
 * @param {Array<{kind: string, id: string, name: string}>} options.items weapons and passives to give
 * @param {object} options.audio      src/audio/audio.js (exposed as window.__audio)
 */
export function installDebug({ root, app, renderer, input, audio, texts, enemyIds, items }) {
  // Settings that outlive a run: re-applied to each new game after a restart.
  const state = { speedMultiplier: 1, invincible: false, spawning: true };
  let panel = null;
  let lastGame = null;

  /** The current run (changes on every restart), null outside a run. */
  function game() {
    const current = app.scene?.game ?? null;
    if (current && current !== lastGame) {
      lastGame = current;
      current.player.speedMultiplier = state.speedMultiplier;
      current.player.invincible = state.invincible;
      current.spawning = state.spawning;
      Object.assign(window, { __game: current, __camera: app.scene.camera });
    }
    return current;
  }

  const actions = {
    setTimeScale(value) {
      app.timeScale = value;
      panel.setTimeScale(value);
    },
    jumpToMinute(minute) {
      jumpToMinute(game(), minute);
    },
    setSpeed(value) {
      state.speedMultiplier = value;
      if (game()) game().player.speedMultiplier = value;
      panel.setSpeed(value);
    },
    setHitbox(value) {
      app.renderOptions.hitbox = value;
      panel.setHitbox(value);
      app.requestRender();
    },
    setInvincible(value) {
      state.invincible = value;
      if (game()) game().player.invincible = value;
      panel.setInvincible(value);
    },
    setSpawning(value) {
      state.spawning = value;
      if (game()) game().spawning = value;
      panel.setSpawning(value);
    },
    spawn(enemyId, count, elite = false) {
      spawnAround(game(), enemyId, count, elite);
      app.requestRender();
    },
    stress() {
      const { count, mix } = DEBUG.stress;
      const total = Object.values(mix).reduce((a, b) => a + b, 0);
      for (const [id, weight] of Object.entries(mix)) spawnAround(game(), id, Math.round((count * weight) / total));
      app.requestRender();
    },
    /** The Countess, right now, wherever the clock is. */
    summonBoss() {
      summonBoss(game());
      app.requestRender();
    },
    /** Finishes the Countess off (summoning her first if needed): the sunrise follows. */
    defeatBoss() {
      const current = game();
      const boss = current.boss ?? summonBoss(current);
      if (boss) hurtEnemy(current, boss, boss.hp + 1, null);
      app.requestRender();
    },
    killAll() {
      clearEnemies(game());
      app.requestRender();
    },
    /** Exactly enough XP for the next level: the level-up screen opens. */
    levelUp() {
      const g = game();
      if (g.over) return;
      addXp(g, (g.progress.next - g.progress.xp) / g.xpMultiplier);
    },
    /** Adds a weapon or passive, or raises it one level if already owned. */
    give(kind, id) {
      const g = game();
      const owned = (kind === 'weapon' ? g.powers : g.passives).find((p) => p.def.id === id);
      const max = kind === 'weapon' ? g.rules.progression.maxWeaponLevel : g.rules.passives[id].maxLevel;
      const full = kind === 'weapon' ? g.powers.length >= g.rules.progression.maxWeapons : g.passives.length >= g.rules.progression.maxPassives;
      if ((owned && owned.level >= max) || (!owned && full)) return;
      g.progress.pending++; // applyChoice consumes one
      applyChoice(g, { kind, id, level: owned ? owned.level + 1 : 1 });
      app.requestRender();
    },
  };

  // Actions on the run do nothing outside a run (title, character select).
  for (const name of ['jumpToMinute', 'spawn', 'stress', 'summonBoss', 'defeatBoss', 'killAll', 'levelUp', 'give']) {
    const action = actions[name];
    actions[name] = (...args) => (game() ? action(...args) : undefined);
  }

  panel = createDebugPanel(root, {
    texts: texts.debug,
    enemyNames: Object.fromEntries(enemyIds.map((id) => [id, texts.enemies[id] ?? id])),
    items,
    spawnCounts: DEBUG.spawnCounts,
    timeScales: DEBUG.timeScales,
    speedMultipliers: DEBUG.speedMultipliers,
    stressCount: DEBUG.stress.count,
    initial: { timeScale: app.timeScale, ...state, hitbox: false },
    actions,
  });

  const cycle = (list, current) => list[(list.indexOf(current) + 1) % list.length];
  const keys = DEBUG.keys;
  input.keyboard.onPress((code) => {
    if (code === keys.hitbox) actions.setHitbox(!app.renderOptions.hitbox);
    else if (code === keys.invincible) actions.setInvincible(!state.invincible);
    else if (code === keys.levelUp) actions.levelUp();
    else if (code === keys.timeScale) actions.setTimeScale(cycle(DEBUG.timeScales, app.timeScale));
    else if (code === keys.panel) panel.toggle();
  });

  app.onFrame((frameTime) => {
    const g = game();
    if (!g) return;
    panel.update(frameTime, {
      time: g.time,
      x: g.player.x,
      y: g.player.y,
      hp: g.player.hp,
      maxHp: g.player.maxHp,
      enemies: g.enemies.size,
      kills: g.stats.kills,
      viewWidth: renderer.viewport.width,
      viewHeight: renderer.viewport.height,
      zoom: renderer.viewport.zoom,
      seed: g.seed,
    });
  });

  // Handy from the browser console.
  window.__app = app;
  window.__audio = audio;
  window.__debug = actions;
}
