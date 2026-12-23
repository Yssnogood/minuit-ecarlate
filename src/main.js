// Entry point: reads the URL, wires the modules together and starts the app.

import { createApp } from './app/app.js';
import { createPlayScene } from './app/scenes/play.js';
import { loadSettings, saveSettings } from './app/storage.js';
import { AMBIENCE } from './config/ambience.js';
import { CONTROLS } from './config/controls.js';
import { ENGINE } from './config/engine.js';
import { FEEL } from './config/feel.js';
import { seedFromString } from './core/rng.js';
import { CHARACTERS, DEFAULT_CHARACTER } from './data/characters.js';
import { COMBAT } from './data/combat.js';
import { ELEMENTS } from './data/elements.js';
import { ENEMIES } from './data/enemies.js';
import { TERRAIN } from './data/terrain.js';
import { TEXTS } from './data/texts.js';
import { WAVES } from './data/waves.js';
import { WEAPONS } from './data/weapons.js';
import { createInput } from './input/input.js';
import { createRenderer } from './render/renderer.js';
import { heroStyles } from './sprites/index.js';
import { createGameOverScreen } from './ui/gameover.js';
import { createOverlay } from './ui/overlay.js';

const params = new URLSearchParams(window.location.search);
const debug = params.get('debug') === '1';
// The only Math.random call in the game: picking the seed of a new run.
// With ?seed=…, every run (restarts included) replays the same night.
const fixedSeed = params.has('seed') ? seedFromString(params.get('seed')) : null;
const newSeed = () => fixedSeed ?? Math.floor(Math.random() * 2 ** 32) >>> 0;
const seed = newSeed();

// Everything the pure game code needs to know, gathered in one place.
const RULES = { feel: FEEL, combat: COMBAT, enemies: ENEMIES, weapons: WEAPONS, elements: ELEMENTS, waves: WAVES };

const character = CHARACTERS[DEFAULT_CHARACTER];
const styles = heroStyles(character.sprite);

// Saved settings; ?lys=B lets sprites.html open the game with a given style.
const settings = loadSettings(ENGINE.storage);
const requestedStyle = params.get('lys')?.toUpperCase();
if (requestedStyle && styles.includes(requestedStyle)) settings.lysStyle = requestedStyle;
if (!styles.includes(settings.lysStyle)) settings.lysStyle = styles[0];
saveSettings(ENGINE.storage, settings);

const root = document.getElementById('game');
const canvas = document.getElementById('screen');
document.title = TEXTS.title;

const renderer = createRenderer(canvas, {
  engine: ENGINE,
  feel: FEEL,
  ambience: AMBIENCE,
  terrain: TERRAIN,
  seed,
  heroStyle: settings.lysStyle,
});
const input = createInput({ element: root, controls: CONTROLS, allowMouseJoystick: debug });
const overlay = createOverlay(root, TEXTS);
const gameOver = createGameOverScreen(root, TEXTS);
const app = createApp({ engine: ENGINE, renderer, input, overlay, pauseKeys: CONTROLS.keys.pause });

// Touch devices get the on-screen pause button and touch-specific help.
const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
if (coarsePointer) overlay.enableTouchControls();
input.joystick.onTouch(() => {
  overlay.enableTouchControls();
  overlay.setHintText(TEXTS.hint.touch);
});

function playScene(runSeed, hint) {
  return createPlayScene({
    seed: runSeed,
    character,
    rules: RULES,
    feel: FEEL,
    input,
    renderer,
    overlay,
    hint,
    onGameOver(game) {
      gameOver.show({ time: game.time, kills: game.stats.kills, damageByPower: game.stats.damageByPower }, restart);
    },
  });
}

/** New run with a new night, in one click or key press. */
function restart() {
  gameOver.hide();
  const runSeed = newSeed();
  renderer.setSeed(runSeed);
  app.setScene(playScene(runSeed));
}
input.onKeys(CONTROLS.keys.restart, () => {
  if (gameOver.visible) gameOver.restart();
});

app.start(playScene(seed, coarsePointer ? TEXTS.hint.touch : TEXTS.hint.keyboard));

if (debug) {
  const { installDebug } = await import('./debug/debug.js');
  installDebug({
    root,
    app,
    renderer,
    input,
    texts: TEXTS,
    enemyIds: Object.keys(ENEMIES),
    styles,
    style: settings.lysStyle,
    onStyleChange(style) {
      settings.lysStyle = style;
      saveSettings(ENGINE.storage, settings);
    },
  });
}
