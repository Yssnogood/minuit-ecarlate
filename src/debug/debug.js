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
 * @param {string[]} options.styles     hero sprite styles
 * @param {string} options.style        current style
 * @param {(style: string) => void} options.onStyleChange persists the choice
 */
export function installDebug({ root, app, renderer, input, texts, enemyIds, items, styles, style, onStyleChange }) {
  // Settings that outlive a run: re-applied to each new game after a restart.
  const state = { style, speedMultiplier: 1, invincible: false, spawning: true };
  let panel = null;
  let lastGame = null;

  /** The current run (changes on every restart). */
  function game() {
    const current = app.scene.game;
    if (current !== lastGame) {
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
      state.speedMultiplier = game().player.speedMultiplier = value;
      panel.setSpeed(value);
    },
    setStyle(value) {
      state.style = value;
      renderer.setHeroStyle(value);
      onStyleChange(value);
      panel.setStyle(value);
      app.requestRender();
    },
    setHitbox(value) {
      app.renderOptions.hitbox = value;
      panel.setHitbox(value);
      app.requestRender();
    },
    setInvincible(value) {
      state.invincible = game().player.invincible = value;
      panel.setInvincible(value);
    },
    setSpawning(value) {
      state.spawning = game().spawning = value;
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

  const initialGame = game();
  panel = createDebugPanel(root, {
    texts: texts.debug,
    styleNames: Object.fromEntries(styles.map((id) => [id, texts.lysStyles[id]?.name ?? id])),
    enemyNames: Object.fromEntries(enemyIds.map((id) => [id, texts.enemies[id] ?? id])),
    items,
    spawnCounts: DEBUG.spawnCounts,
    timeScales: DEBUG.timeScales,
    speedMultipliers: DEBUG.speedMultipliers,
    baseSpeed: initialGame.player.baseSpeed,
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
    else if (code === keys.style) actions.setStyle(cycle(styles, state.style));
    else if (code === keys.panel) panel.toggle();
  });

  app.onFrame((frameTime) => {
    const g = game();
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
  window.__debug = actions;
}
