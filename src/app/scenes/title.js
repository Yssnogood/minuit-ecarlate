// Title screen scene: the castle backdrop, title music, Play, the Grimoire
// and Options.

/**
 * @param {object} options
 * @param {object} options.renderer
 * @param {object} options.screen    ui/title.js
 * @param {object} options.audio
 * @param {{time: number}} options.backdrop shared with the character select, so the sky does not jump
 * @param {() => boolean} options.isTouch
 * @param {() => void} options.onPlay
 * @param {() => void} options.onOptions
 * @param {() => void} options.onGrimoire
 */
export function createTitleScene({ renderer, screen, audio, backdrop, isTouch, onPlay, onOptions, onGrimoire }) {
  return {
    canPause: false,

    enter() {
      screen.show({ touch: isTouch() }, { onPlay, onOptions, onGrimoire });
      audio.setMusic('title');
    },

    exit() {
      screen.hide();
    },

    update(dt) {
      backdrop.time += dt;
    },

    render() {
      renderer.renderTitle(backdrop.time);
    },
  };
}
