// Character select scene: the castle backdrop behind the hero cards, with a
// live portrait of each hero (the chosen one walks, the others wait).

import { toCanvas } from '../../render/images.js';
import { heroSprite } from '../../sprites/index.js';
import { frameIndex } from '../../sprites/lib/character.js';

/**
 * @param {object} options
 * @param {object} options.renderer
 * @param {object} options.screen    ui/select.js
 * @param {object} options.audio
 * @param {Array}  options.heroes    app/hero-cards.js
 * @param {number} options.selected  index of the hero picked first
 * @param {{time: number}} options.backdrop
 * @param {{walkFps: number, idleFps: number}} options.animation config/feel.js → animation
 * @param {() => boolean} options.isTouch
 * @param {(id: string) => void} options.onStart
 * @param {() => void} options.onBack
 */
export function createSelectScene(options) {
  const { renderer, screen, audio, heroes, backdrop, animation, isTouch, onStart, onBack } = options;
  let selected = options.selected;
  let portraits = [];
  const sprites = heroes.map((h) => {
    const sprite = heroSprite(h.id);
    return { idle: sprite.animations.idle.map(toCanvas), walk: sprite.animations.walk.map(toCanvas) };
  });

  return {
    canPause: false,

    enter() {
      portraits = screen.show(
        { heroes, selected, touch: isTouch() },
        {
          onSelect(index) {
            if (index !== selected) audio.play('uiMove');
            selected = index;
          },
          onStart(index) {
            audio.play('uiConfirm');
            onStart(heroes[index].id);
          },
          onBack() {
            audio.play('uiBack');
            onBack();
          },
        },
      );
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
      const t = backdrop.time;
      portraits.forEach((canvas, i) => {
        const walking = i === selected;
        const frames = walking ? sprites[i].walk : sprites[i].idle;
        const frame = frames[frameIndex(frames, t, walking ? animation.walkFps : animation.idleFps)];
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(frame, 0, 0);
      });
    },
  };
}
