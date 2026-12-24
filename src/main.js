// Entry point: reads the URL, wires the modules together and starts the app.
//
// Screens: title → character select → run → end screen → run again, or back
// to the character select. Options open over the title or the pause screen.

import { createApp } from './app/app.js';
import { mergeDiscoveries } from './app/discoveries.js';
import { buildGrimoirePages } from './app/grimoire-pages.js';
import { buildHeroCards } from './app/hero-cards.js';
import { updateRecord } from './app/records.js';
import { RULES } from './app/rules.js';
import { createPlayScene } from './app/scenes/play.js';
import { createSelectScene } from './app/scenes/select.js';
import { createTitleScene } from './app/scenes/title.js';
import { createSoundDirector } from './app/sounds.js';
import { loadSave, writeSave } from './app/storage.js';
import { createAudio } from './audio/audio.js';
import { AMBIENCE } from './config/ambience.js';
import { AUDIO } from './config/audio.js';
import { CONTROLS } from './config/controls.js';
import { ENGINE } from './config/engine.js';
import { FEEL } from './config/feel.js';
import { OPTIONS } from './config/options.js';
import { seedFromString } from './core/rng.js';
import { boonOf } from './game/world/shrines.js';
import { CHARACTERS, DEFAULT_CHARACTER } from './data/characters.js';
import { ENEMIES } from './data/enemies.js';
import { MUSIC } from './data/music.js';
import { SOUNDS } from './data/sounds.js';
import { TERRAIN } from './data/terrain.js';
import { TEXTS } from './data/texts.js';
import { createInput } from './input/input.js';
import { createRenderer } from './render/renderer.js';
import { createBanner } from './ui/banner.js';
import { createBossBar } from './ui/bossbar.js';
import { createGameOverScreen } from './ui/gameover.js';
import { createGrimoireScreen } from './ui/grimoire.js';
import { createLevelUpScreen } from './ui/levelup.js';
import { createShrineScreen } from './ui/shrine.js';
import { createOptionsScreen } from './ui/options.js';
import { createOverlay } from './ui/overlay.js';
import { createSelectScreen } from './ui/select.js';
import { createTitleScreen } from './ui/title.js';

const params = new URLSearchParams(window.location.search);
const debug = params.get('debug') === '1';
// The only Math.random call in the game: picking the seed of a new run.
// With ?seed=…, every run (restarts included) replays the same night.
const fixedSeed = params.has('seed') ? seedFromString(params.get('seed')) : null;
const newSeed = () => fixedSeed ?? Math.floor(Math.random() * 2 ** 32) >>> 0;

const save = loadSave(ENGINE.storage, OPTIONS.defaults);
const settings = save.settings;
const persist = () => writeSave(ENGINE.storage, save);
if (!CHARACTERS[settings.lastCharacter]) settings.lastCharacter = DEFAULT_CHARACTER;
// ?hero=kaen (from sprites.html) or ?debug=1 go straight into a run;
// ?debug=1&menu=1 starts on the title screen.
const directHero =
  CHARACTERS[params.get('hero')] ?? (debug && params.get('menu') !== '1' ? CHARACTERS[settings.lastCharacter] : null);

const root = document.getElementById('game');
const canvas = document.getElementById('screen');
document.title = TEXTS.title;

const renderer = createRenderer(canvas, {
  engine: ENGINE,
  feel: FEEL,
  ambience: AMBIENCE,
  terrain: TERRAIN,
  gemTiers: RULES.progression.gems.tiers,
  drops: RULES.drops,
  seed: newSeed(),
});
const input = createInput({ element: root, controls: CONTROLS, allowMouseJoystick: debug });
const overlay = createOverlay(root, TEXTS);
const gameOver = createGameOverScreen(root, TEXTS);
const banner = createBanner(root);
const bossBar = createBossBar(root);
const { keys } = CONTROLS;
const levelUp = createLevelUpScreen(root, TEXTS, keys);
const shrine = createShrineScreen(root, TEXTS, keys);
const titleScreen = createTitleScreen(root, TEXTS, keys);
const selectScreen = createSelectScreen(root, TEXTS, keys);
const optionsScreen = createOptionsScreen(root, TEXTS, keys, OPTIONS.volumeStep);
const grimoireScreen = createGrimoireScreen(root, TEXTS, keys);
const app = createApp({ engine: ENGINE, renderer, input, overlay, pauseKeys: keys.pause });

// ─── Sound ───────────────────────────────────────────────────────────────────

const audio = createAudio({ sounds: SOUNDS, music: MUSIC, mix: AUDIO });
const sounds = createSoundDirector(audio);
// Browsers only allow sound after a gesture: the first click, tap or key.
const unlock = () => audio.unlock();
window.addEventListener('pointerdown', unlock, { passive: true });
window.addEventListener('keydown', unlock);
app.onPauseChange((paused) => audio.setPaused(paused));
document.addEventListener('visibilitychange', () => audio.setPaused(document.hidden || app.paused));

// ─── Options ─────────────────────────────────────────────────────────────────

function applySettings() {
  audio.setVolumes({ music: settings.musicVolume, sfx: settings.sfxVolume });
  renderer.setOptions({ shake: settings.shake, damageNumbers: settings.damageNumbers });
}
applySettings();

/** Opens the options over `screen` (title or pause), which ignores input meanwhile. */
function openOptions(screen) {
  screen.setActive(false);
  optionsScreen.show(settings, {
    onChange(key, value) {
      settings[key] = value;
      applySettings();
      persist();
      if (key === 'sfxVolume') audio.play('uiMove');
    },
    onClose() {
      audio.play('uiBack');
      screen.setActive(true);
    },
  });
}

// ─── Touch ───────────────────────────────────────────────────────────────────

// Touch devices get the on-screen pause button and touch-specific help.
const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
let touchMode = coarsePointer;
const isTouch = () => touchMode;
if (coarsePointer) overlay.enableTouchControls();
input.joystick.onTouch(() => {
  touchMode = true;
  overlay.enableTouchControls();
  if (overlay.hintVisible) overlay.setHintText(TEXTS.hint.touch);
});

// ─── Scenes ──────────────────────────────────────────────────────────────────

const backdrop = { time: 0 }; // shared by title and select, so the sky does not jump

function showTitle() {
  app.setScene(
    createTitleScene({
      renderer,
      screen: titleScreen,
      audio,
      backdrop,
      isTouch,
      onPlay() {
        audio.play('uiConfirm');
        showSelect();
      },
      onOptions() {
        audio.play('uiConfirm');
        openOptions(titleScreen);
      },
      onGrimoire() {
        audio.play('uiConfirm');
        titleScreen.setActive(false);
        grimoireScreen.show(buildGrimoirePages(RULES, TEXTS, save.discoveries, isTouch()), {
          onClose() {
            audio.play('uiBack');
            titleScreen.setActive(true);
          },
        });
      },
    }),
  );
}

function showSelect() {
  const ids = Object.keys(CHARACTERS);
  app.setScene(
    createSelectScene({
      renderer,
      screen: selectScreen,
      audio,
      heroes: buildHeroCards(CHARACTERS, RULES, TEXTS, save.records),
      selected: Math.max(0, ids.indexOf(settings.lastCharacter)),
      backdrop,
      animation: FEEL.animation,
      isTouch,
      onStart: (id) => startRun(CHARACTERS[id]),
      onBack: showTitle,
    }),
  );
}

/** A new run with a new night. */
function startRun(character) {
  gameOver.hide();
  settings.lastCharacter = character.id; // picked first on the next character select
  persist();
  const runSeed = newSeed();
  renderer.setSeed(runSeed);
  app.setScene(
    createPlayScene({
      seed: runSeed,
      character,
      rules: RULES,
      feel: FEEL,
      texts: TEXTS,
      input,
      renderer,
      overlay,
      levelUp,
      shrine,
      banner,
      bossBar,
      ambience: AMBIENCE,
      audio,
      sounds,
      isTouch,
      tutorial: !settings.tutorialDone,
      onTutorialDone() {
        settings.tutorialDone = true;
        persist();
      },
      reactionHint: !settings.reactionHintDone,
      onReactionHintDone() {
        settings.reactionHintDone = true;
        persist();
      },
      onGameOver(game) {
        const run = { won: game.won, time: game.time, bossTime: game.stats.bossTime, vorgath: game.stats.vorgath === 'defeated' };
        const { record, isNew } = updateRecord(save.records[character.id], run);
        save.records[character.id] = record;
        const discovered = mergeDiscoveries(save.discoveries, game.stats);
        persist();
        gameOver.show(
          {
            heroName: TEXTS.characters[character.id].name,
            ...run,
            clock: game.night.clock,
            level: game.progress.level,
            kills: game.stats.kills,
            damageByPower: game.stats.damageByPower,
            newRecord: isNew,
            reactions: game.stats.reactions,
            vorgath: game.rules.vorgath ? { result: game.stats.vorgath ?? 'none', time: game.stats.vorgathTime } : null,
            boons: game.shrines.filter((s) => s.state === 'used').map((s) => TEXTS.shrines.boons[boonOf(game, s).id].name),
            discovered: discovered.map((key) => {
              const [kind, id] = key.split(':');
              return kind === 'reaction' ? TEXTS.reactions[id].title : (TEXTS.enemies[id] ?? TEXTS.grimoire.boss[id]);
            }),
          },
          {
            onRestart: () => startRun(character),
            onChange() {
              gameOver.hide();
              showSelect();
            },
          },
        );
      },
    }),
  );
}

input.onKeys(keys.restart, () => {
  if (gameOver.visible) gameOver.restart();
});
input.onKeys(keys.back, () => {
  if (gameOver.visible) gameOver.changeHero();
});

// Pause screen: options, or back to the title.
overlay.onOptions(() => openOptions(overlay));
overlay.onQuit(() => {
  // What was discovered before quitting still goes in the grimoire.
  const game = app.scene?.game;
  if (game) {
    mergeDiscoveries(save.discoveries, game.stats);
    persist();
  }
  app.setPaused(false);
  showTitle();
});

app.start();
if (directHero) startRun(directHero);
else showTitle();

if (debug) {
  const { installDebug } = await import('./debug/debug.js');
  installDebug({
    root,
    app,
    renderer,
    input,
    audio,
    texts: TEXTS,
    enemyIds: Object.keys(ENEMIES),
    items: [
      ...Object.keys(RULES.weapons).map((id) => ({ kind: 'weapon', id, name: TEXTS.weapons[id].name })),
      ...Object.keys(RULES.passives).map((id) => ({ kind: 'passive', id, name: TEXTS.passives[id].name })),
      ...Object.keys(RULES.drops.items).map((id) => ({ kind: 'drop', id, name: `↓ ${TEXTS.drops[id].name}` })),
    ],
  });
}
