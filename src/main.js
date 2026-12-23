// Démarrage et boucle principale.

import { AMBIENCE } from './data/ambience.js';
import { CHARACTERS, DEFAULT_CHARACTER } from './data/characters.js';
import { CONFIG } from './data/config.js';
import { TERRAIN } from './data/terrain.js';
import { TEXTS } from './data/texts.js';
import { createGame, jumpToMinute, updateGame } from './game/game.js';
import { createFixedStep } from './game/loop.js';
import { seedFromString } from './game/rng.js';
import { createInput } from './input/input.js';
import { createCamera, snapCamera, updateCamera } from './render/camera.js';
import { createRenderer } from './render/renderer.js';
import { LYS_STYLE_IDS, LYS_STYLES } from './sprites/lys.js';
import { loadSettings, saveSettings } from './storage.js';
import { createDebugPanel } from './ui/debug.js';
import { createOverlay } from './ui/overlay.js';

const params = new URLSearchParams(window.location.search);
const debug = params.get('debug') === '1';
const seed = params.has('seed')
  ? seedFromString(params.get('seed'))
  : Math.floor(Math.random() * 2 ** 32) >>> 0; // seul appel à Math.random : le choix de la graine

// Réglages sauvegardés ; ?lys=B permet d'essayer un style depuis sprites.html.
const settings = loadSettings(CONFIG.storage);
const requestedStyle = params.get('lys')?.toUpperCase();
if (requestedStyle && LYS_STYLES[requestedStyle]) {
  settings.lysStyle = requestedStyle;
  saveSettings(CONFIG.storage, settings);
}
if (!LYS_STYLES[settings.lysStyle]) settings.lysStyle = LYS_STYLE_IDS[0];

const root = document.getElementById('game');
const canvas = document.getElementById('screen');
document.title = TEXTS.title;

const game = createGame({ seed, character: CHARACTERS[DEFAULT_CHARACTER], config: CONFIG });
const camera = createCamera();
snapCamera(camera, game.player.x, game.player.y);

const renderer = createRenderer(canvas, {
  config: CONFIG,
  ambience: AMBIENCE,
  terrain: TERRAIN,
  seed,
  characterStyle: settings.lysStyle,
});
const input = createInput({ element: root, config: CONFIG, allowMouseJoystick: debug });
const overlay = createOverlay(root, TEXTS);
const loop = createFixedStep({
  tickRate: CONFIG.tickRate,
  maxFrameTime: CONFIG.maxFrameTime,
  maxTicks: CONFIG.maxTicksPerFrame,
});

const view = { paused: false, timeScale: 1, hitbox: false, alpha: 0, dirty: true };

// ─── Pause ────────────────────────────────────────────────────────────────────

function setPaused(paused) {
  if (view.paused === paused) return;
  view.paused = paused;
  overlay.setPaused(paused);
  input.reset();
  loop.reset();
  view.dirty = true;
}

input.keyboard.onPress((code) => {
  if (CONFIG.controls.pause.includes(code)) setPaused(!view.paused);
});
overlay.onPauseButton(() => setPaused(true));
overlay.onResume(() => setPaused(false));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPaused(true);
});
window.addEventListener('blur', () => setPaused(true));

// ─── Aide au démarrage ───────────────────────────────────────────────────────

const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
if (coarsePointer) overlay.enableTouchControls();
overlay.showHint(coarsePointer ? TEXTS.hint.touch : TEXTS.hint.keyboard, CONFIG.hint.duration);
input.joystick.onTouch(() => {
  overlay.enableTouchControls();
  overlay.setHintText(TEXTS.hint.touch);
});
let hasMoved = false;

// ─── Mode debug ──────────────────────────────────────────────────────────────

let debugPanel = null;
if (debug) {
  const styleNames = Object.fromEntries(LYS_STYLE_IDS.map((id) => [id, TEXTS.lysStyles[id].name]));
  const actions = {
    setTimeScale(value) {
      view.timeScale = value;
      debugPanel.setTimeScale(value);
    },
    jumpToMinute(minute) {
      jumpToMinute(game, minute);
    },
    setSpeed(value) {
      game.player.speedMultiplier = value;
      debugPanel.setSpeed(value);
    },
    setStyle(value) {
      settings.lysStyle = value;
      saveSettings(CONFIG.storage, settings);
      renderer.setCharacterStyle(value);
      debugPanel.setStyle(value);
      view.dirty = true;
    },
    setHitbox(value) {
      view.hitbox = value;
      debugPanel.setHitbox(value);
      view.dirty = true;
    },
  };
  debugPanel = createDebugPanel(root, {
    texts: TEXTS.debug,
    styleNames,
    timeScales: CONFIG.debug.timeScales,
    speedMultipliers: CONFIG.debug.speedMultipliers,
    baseSpeed: game.player.baseSpeed,
    initial: { timeScale: 1, speedMultiplier: 1, style: settings.lysStyle, hitbox: false },
    actions,
  });

  const keys = CONFIG.debug.controls;
  const cycle = (list, current) => list[(list.indexOf(current) + 1) % list.length];
  input.keyboard.onPress((code) => {
    if (code === keys.hitbox) actions.setHitbox(!view.hitbox);
    else if (code === keys.timeScale) actions.setTimeScale(cycle(CONFIG.debug.timeScales, view.timeScale));
    else if (code === keys.variant) actions.setStyle(cycle(LYS_STYLE_IDS, settings.lysStyle));
    else if (code === keys.panel) debugPanel.toggle();
  });

  // Accès depuis la console du navigateur : __game, __camera.
  Object.assign(window, { __game: game, __camera: camera });
}

// ─── Boucle ──────────────────────────────────────────────────────────────────

function step(dt) {
  const direction = input.direction();
  updateGame(game, direction, dt);
  updateCamera(camera, game.player.x, game.player.y, CONFIG.camera.followRate, dt);
  if (!hasMoved && game.player.moving) {
    hasMoved = true;
    overlay.hideHintIn(CONFIG.hint.fadeAfterMove);
  }
}

let last = performance.now();

function frame(now) {
  const frameTime = (now - last) / 1000;
  last = now;

  if (!view.paused) {
    view.alpha = loop.advance(frameTime, step, view.timeScale);
    view.dirty = true;
  }
  if (view.dirty) {
    renderer.render(game, camera, view.alpha, {
      hitbox: view.hitbox,
      joystick: input.joystick.state,
    });
    view.dirty = false;
  }
  debugPanel?.update(frameTime, {
    time: game.time,
    x: game.player.x,
    y: game.player.y,
    viewWidth: renderer.viewport.width,
    viewHeight: renderer.viewport.height,
    zoom: renderer.viewport.zoom,
    seed,
  });
  requestAnimationFrame(frame);
}

function resize() {
  renderer.resize();
  view.dirty = true;
}

window.addEventListener('resize', resize);
window.visualViewport?.addEventListener('resize', resize);
resize();
requestAnimationFrame((now) => {
  last = now;
  frame(now);
});
