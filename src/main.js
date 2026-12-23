// Entry point: reads the URL, wires the modules together and starts the app.

import { createApp } from './app/app.js';
import { RULES } from './app/rules.js';
import { createPlayScene } from './app/scenes/play.js';
import { loadSettings, saveSettings } from './app/storage.js';
import { AMBIENCE } from './config/ambience.js';
import { CONTROLS } from './config/controls.js';
import { ENGINE } from './config/engine.js';
import { FEEL } from './config/feel.js';
import { seedFromString } from './core/rng.js';
import { CHARACTERS, DEFAULT_CHARACTER } from './data/characters.js';
import { ENEMIES } from './data/enemies.js';
import { TERRAIN } from './data/terrain.js';
import { TEXTS } from './data/texts.js';
import { createInput } from './input/input.js';
import { createRenderer } from './render/renderer.js';
import { heroStyles } from './sprites/index.js';
import { createBanner } from './ui/banner.js';
import { createBossBar } from './ui/bossbar.js';
import { createGameOverScreen } from './ui/gameover.js';
import { createLevelUpScreen } from './ui/levelup.js';
import { createOverlay } from './ui/overlay.js';

const params = new URLSearchParams(window.location.search);
const debug = params.get('debug') === '1';
// The only Math.random call in the game: picking the seed of a new run.
// With ?seed=…, every run (restarts included) replays the same night.
const fixedSeed = params.has('seed') ? seedFromString(params.get('seed')) : null;
const newSeed = () => fixedSeed ?? Math.floor(Math.random() * 2 ** 32) >>> 0;
const seed = newSeed();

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
  gemTiers: RULES.progression.gems.tiers,
  seed,
  heroStyle: settings.lysStyle,
});
const input = createInput({ element: root, controls: CONTROLS, allowMouseJoystick: debug });
const overlay = createOverlay(root, TEXTS);
const gameOver = createGameOverScreen(root, TEXTS);
const banner = createBanner(root);
const bossBar = createBossBar(root, TEXTS);
const { keys } = CONTROLS;
const levelUp = createLevelUpScreen(root, TEXTS, {
  choose: keys.choose,
  left: keys.left,
  right: keys.right,
  confirm: keys.confirm,
  reroll: keys.reroll,
});
const app = createApp({ engine: ENGINE, renderer, input, overlay, pauseKeys: CONTROLS.keys.pause });

// Touch devices get the on-screen pause button and touch-specific help.
const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
let touchMode = coarsePointer;
if (coarsePointer) overlay.enableTouchControls();
input.joystick.onTouch(() => {
  touchMode = true;
  overlay.enableTouchControls();
  overlay.setHintText(TEXTS.hint.touch);
});

function playScene(runSeed, hint) {
  return createPlayScene({
    seed: runSeed,
    character,
    rules: RULES,
    feel: FEEL,
    texts: TEXTS,
    input,
    renderer,
    overlay,
    levelUp,
    banner,
    bossBar,
    ambience: AMBIENCE,
    isTouch: () => touchMode,
    hint,
    onGameOver(game) {
      gameOver.show(
        {
          won: game.won,
          bossTime: game.stats.bossTime,
          time: game.time,
          clock: game.night.clock,
          level: game.progress.level,
          kills: game.stats.kills,
          damageByPower: game.stats.damageByPower,
        },
        restart,
      );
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
    items: [
      ...Object.keys(RULES.weapons).map((id) => ({ kind: 'weapon', id, name: TEXTS.weapons[id].name })),
      ...Object.keys(RULES.passives).map((id) => ({ kind: 'passive', id, name: TEXTS.passives[id].name })),
    ],
    styles,
    style: settings.lysStyle,
    onStyleChange(style) {
      settings.lysStyle = style;
      saveSettings(ENGINE.storage, settings);
    },
  });
}
