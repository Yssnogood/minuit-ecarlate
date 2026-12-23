// Debug mode (?debug=1). Loaded with a dynamic import, so regular players
// never download it. Everything it does goes through the app and the scene:
// game code knows nothing about debugging.

import { DEBUG } from '../config/debug.js';
import { jumpToMinute } from '../game/game.js';
import { createDebugPanel } from './panel.js';

/**
 * @param {object} options
 * @param {HTMLElement} options.root
 * @param {object} options.app
 * @param {object} options.scene        play scene (exposes game and camera)
 * @param {object} options.renderer
 * @param {object} options.input
 * @param {object} options.texts        data/texts.js
 * @param {string[]} options.styles     hero sprite styles
 * @param {string} options.style        current style
 * @param {(style: string) => void} options.onStyleChange persists the choice
 * @param {number} options.seed
 */
export function installDebug({ root, app, scene, renderer, input, texts, styles, style, onStyleChange, seed }) {
  const { game } = scene;
  const state = { style };
  let panel = null;

  const actions = {
    setTimeScale(value) {
      app.timeScale = value;
      panel.setTimeScale(value);
    },
    jumpToMinute(minute) {
      jumpToMinute(game, minute);
    },
    setSpeed(value) {
      game.player.speedMultiplier = value;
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
  };

  panel = createDebugPanel(root, {
    texts: texts.debug,
    styleNames: Object.fromEntries(styles.map((id) => [id, texts.lysStyles[id]?.name ?? id])),
    timeScales: DEBUG.timeScales,
    speedMultipliers: DEBUG.speedMultipliers,
    baseSpeed: game.player.baseSpeed,
    initial: { timeScale: app.timeScale, speedMultiplier: 1, style, hitbox: false },
    actions,
  });

  const cycle = (list, current) => list[(list.indexOf(current) + 1) % list.length];
  const keys = DEBUG.keys;
  input.keyboard.onPress((code) => {
    if (code === keys.hitbox) actions.setHitbox(!app.renderOptions.hitbox);
    else if (code === keys.timeScale) actions.setTimeScale(cycle(DEBUG.timeScales, app.timeScale));
    else if (code === keys.style) actions.setStyle(cycle(styles, state.style));
    else if (code === keys.panel) panel.toggle();
  });

  app.onFrame((frameTime) => {
    panel.update(frameTime, {
      time: game.time,
      x: game.player.x,
      y: game.player.y,
      viewWidth: renderer.viewport.width,
      viewHeight: renderer.viewport.height,
      zoom: renderer.viewport.zoom,
      seed,
    });
  });

  // Handy from the browser console.
  Object.assign(window, { __app: app, __game: game, __camera: scene.camera });
}
