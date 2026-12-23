// The in-game scene: one run on the plain, from the first step to the hero's death.

import { createGame, updateGame } from '../../game/game.js';
import { createCamera, snapCamera, updateCamera } from '../../render/camera.js';

/**
 * @param {object} options
 * @param {number} options.seed
 * @param {object} options.character entry from data/characters.js
 * @param {object} options.rules     game rules bundle (see game/game.js)
 * @param {object} options.feel      config/feel.js
 * @param {object} options.input
 * @param {object} options.renderer
 * @param {object} options.overlay
 * @param {string} [options.hint]    start-up help text (first run only)
 * @param {(game: object) => void} options.onGameOver called once, a moment after death
 */
export function createPlayScene({ seed, character, rules, feel, input, renderer, overlay, hint, onGameOver }) {
  const game = createGame({ seed, character, rules });
  const camera = createCamera();
  snapCamera(camera, game.player.x, game.player.y);
  let hasMoved = false;
  let sinceDeath = 0;
  let reported = false;

  return {
    game,
    camera,

    get canPause() {
      return !game.over;
    },

    enter() {
      if (hint) overlay.showHint(hint, feel.hint.duration);
    },

    update(dt) {
      const view = renderer.viewport;
      game.view.halfWidth = view.width / 2;
      game.view.halfHeight = view.height / 2;

      updateGame(game, input.direction(), dt);
      updateCamera(camera, game.player.x, game.player.y, feel.camera.followRate, dt);
      // Events of this step go to the effects, then are dropped.
      if (game.events.length) {
        renderer.consume(game.events);
        game.events.length = 0;
      }

      if (hint && !hasMoved && game.player.moving) {
        hasMoved = true;
        overlay.hideHintIn(feel.hint.fadeAfterMove);
      }
      if (game.over && !reported) {
        sinceDeath += dt;
        if (sinceDeath >= feel.gameOverDelay) {
          reported = true;
          onGameOver(game);
        }
      }
    },

    render(alpha, options) {
      renderer.render(game, camera, alpha, options);
    },
  };
}
