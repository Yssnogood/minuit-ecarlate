// Title screen scene: the castle backdrop, title music, Play and Options.

/**
 * @param {object} options
 * @param {object} options.renderer
 * @param {object} options.screen    ui/title.js
 * @param {object} options.audio
 * @param {{time: number}} options.backdrop shared with the character select, so the sky does not jump
 * @param {() => boolean} options.isTouch
 * @param {() => void} options.onPlay
 * @param {() => void} options.onOptions
 */
export function createTitleScene({ renderer, screen, audio, backdrop, isTouch, onPlay, onOptions }) {
  return {
    canPause: false,

    enter() {
      screen.show({ touch: isTouch() }, { onPlay, onOptions });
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
