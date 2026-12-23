// The in-game scene: one run on the plain.

import { createGame, updateGame } from '../../game/game.js';
import { createCamera, snapCamera, updateCamera } from '../../render/camera.js';

/**
 * @param {object} options
 * @param {number} options.seed
 * @param {object} options.character entry from data/characters.js
 * @param {object} options.feel      config/feel.js
 * @param {object} options.input
 * @param {object} options.renderer
 * @param {object} options.overlay
 * @param {string} options.hint      start-up help text
 */
export function createPlayScene({ seed, character, feel, input, renderer, overlay, hint }) {
  const game = createGame({ seed, character, feel });
  const camera = createCamera();
  snapCamera(camera, game.player.x, game.player.y);
  let hasMoved = false;

  return {
    game,
    camera,

    enter() {
      overlay.showHint(hint, feel.hint.duration);
    },

    update(dt) {
      updateGame(game, input.direction(), dt);
      updateCamera(camera, game.player.x, game.player.y, feel.camera.followRate, dt);
      if (!hasMoved && game.player.moving) {
        hasMoved = true;
        overlay.hideHintIn(feel.hint.fadeAfterMove);
      }
    },

    render(alpha, options) {
      renderer.render(game, camera, alpha, options);
    },
  };
}
