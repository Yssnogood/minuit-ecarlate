// The in-game scene: one run on the plain, from the first step to the hero's
// death. When the hero levels up, the run freezes on the level-up screen
// until a card is picked (one screen per level gained).

import { createGame, updateGame } from '../../game/game.js';
import { applyChoice, rerollChoices, rollChoices } from '../../game/progression/upgrades.js';
import { createCamera, snapCamera, updateCamera } from '../../render/camera.js';
import { buildCards } from '../upgrade-cards.js';

/**
 * @param {object} options
 * @param {number} options.seed
 * @param {object} options.character entry from data/characters.js
 * @param {object} options.rules     game rules bundle (see game/game.js)
 * @param {object} options.feel      config/feel.js
 * @param {object} options.texts     data/texts.js
 * @param {object} options.input
 * @param {object} options.renderer
 * @param {object} options.overlay
 * @param {object} options.levelUp   ui/levelup.js
 * @param {() => boolean} options.isTouch  whether to show touch help
 * @param {string} [options.hint]    start-up help text (first run only)
 * @param {(game: object) => void} options.onGameOver called once, a moment after death
 */
export function createPlayScene(options) {
  const { seed, character, rules, feel, texts, input, renderer, overlay, levelUp, isTouch, hint, onGameOver } = options;
  const game = createGame({ seed, character, rules });
  const camera = createCamera();
  snapCamera(camera, game.player.x, game.player.y);
  let hasMoved = false;
  let sinceDeath = 0;
  let reported = false;
  let choices = null; // cards on screen, or null while playing
  const frozenOptions = {}; // render options while choosing: no effect time

  const view = () => ({
    level: game.progress.level - game.progress.pending + 1,
    cards: buildCards(game, choices, texts),
    rerolls: game.progress.rerolls,
    touch: isTouch(),
  });

  const handlers = {
    onPick(index) {
      applyChoice(game, choices[index]);
      flushEvents();
      if (game.progress.pending > 0) {
        choices = rollChoices(game);
        levelUp.show(view(), handlers);
      } else {
        choices = null;
        levelUp.hide();
        input.reset();
      }
    },
    onReroll() {
      const fresh = rerollChoices(game, choices);
      if (!fresh) return;
      choices = fresh;
      levelUp.update(view(), handlers);
    },
  };

  function openLevelUp() {
    choices = rollChoices(game);
    overlay.hideHintIn(0);
    levelUp.show(view(), handlers);
  }

  // Events of the last step go to the effects, then are dropped.
  function flushEvents() {
    if (game.events.length) {
      renderer.consume(game.events);
      game.events.length = 0;
    }
  }

  return {
    game,
    camera,

    get canPause() {
      return !game.over && !choices;
    },

    enter() {
      if (hint) overlay.showHint(hint, feel.hint.duration);
    },

    exit() {
      levelUp.hide();
    },

    update(dt) {
      if (choices) return; // frozen on the level-up screen
      const viewport = renderer.viewport;
      game.view.halfWidth = viewport.width / 2;
      game.view.halfHeight = viewport.height / 2;

      updateGame(game, input.direction(), dt);
      updateCamera(camera, game.player.x, game.player.y, feel.camera.followRate, dt);
      flushEvents();

      if (hint && !hasMoved && game.player.moving) {
        hasMoved = true;
        overlay.hideHintIn(feel.hint.fadeAfterMove);
      }
      if (game.progress.pending > 0 && !game.over) openLevelUp();
      if (game.over && !reported) {
        sinceDeath += dt;
        if (sinceDeath >= feel.gameOverDelay) {
          reported = true;
          onGameOver(game);
        }
      }
    },

    render(alpha, renderOptions) {
      if (choices) {
        Object.assign(frozenOptions, renderOptions);
        frozenOptions.frameTime = 0;
        renderer.render(game, camera, 1, frozenOptions);
      } else renderer.render(game, camera, alpha, renderOptions);
    },
  };
}
