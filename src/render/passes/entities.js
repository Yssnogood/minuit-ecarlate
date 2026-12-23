// Everything that stands on the ground (decor, hero, enemies), drawn back to
// front: what is lower on screen is drawn in front.

import { frameIndex } from '../../sprites/lib/character.js';
import { SHADOW, SHADOW_SMALL } from '../../sprites/world/props.js';
import { toCanvas, toFlippedCanvas } from '../images.js';

const byDepth = (a, b) => a.y - b.y || a.x - b.x;

/**
 * @param {object} options
 * @param {object} options.ground   ground pass (draws props)
 * @param {object} options.feel     config/feel.js
 * @param {number} options.shadowOffsetY
 */
export function createEntityPass({ ground, feel, shadowOffsetY }) {
  const shadows = { normal: toCanvas(SHADOW), small: toCanvas(SHADOW_SMALL) };
  const drawList = []; // reused every frame
  const actors = [];
  const actorItems = [];

  function drawActor(ctx, item, x, y) {
    const { sprite, entity } = item;
    const moving = entity.moving;
    const set = item.flash && sprite.flashAnimations ? sprite.flashAnimations : sprite.animations;
    const animation = moving ? set.walk : set.idle;
    const fps = moving ? feel.animation.walkFps : feel.animation.idleFps;
    const image = animation[frameIndex(animation, entity.animTime, fps)];
    const right = entity.facing >= 0;
    const anchorX = right ? sprite.anchor.x : sprite.size - sprite.anchor.x;
    ctx.drawImage(right ? toCanvas(image) : toFlippedCanvas(image), x - anchorX, y - sprite.anchor.y);
  }

  return {
    /** Starts a new frame. */
    begin() {
      actors.length = 0;
    },

    /**
     * Queues an animated character for this frame.
     * @param {object} entity  game entity (moving, animTime, facing)
     * @param {object} sprite  built character sprite
     * @param {number} x       world position, already rounded
     * @param {number} y
     * @param {object} [options]
     * @param {boolean} [options.flash]   draw the white hit-flash frames
     * @param {string} [options.shadow]   'normal', 'small' or 'none'
     * @param {boolean} [options.hidden]  keep the shadow, skip the sprite (blink)
     */
    addActor(entity, sprite, x, y, options) {
      const index = actors.length;
      if (!actorItems[index]) {
        actorItems[index] = { isActor: true, entity: null, sprite: null, x: 0, y: 0, flash: false, shadow: 'normal', hidden: false };
      }
      const item = actorItems[index];
      item.entity = entity;
      item.sprite = sprite;
      item.x = x;
      item.y = y;
      item.flash = options?.flash ?? false;
      item.shadow = options?.shadow ?? 'normal';
      item.hidden = options?.hidden ?? false;
      actors.push(item);
    },

    /** Draws shadows, then props and actors sorted by depth. */
    draw(ctx, view) {
      for (const item of actors) {
        if (item.shadow === 'none') continue;
        const shadow = shadows[item.shadow];
        const sx = item.x - view.x;
        const sy = item.y - view.y;
        ctx.drawImage(shadow, sx - (shadow.width >> 1), sy - (shadow.height >> 1) + shadowOffsetY);
      }

      drawList.length = 0;
      for (const prop of ground.collectProps(view)) drawList.push(prop);
      for (const item of actors) if (!item.hidden) drawList.push(item);
      drawList.sort(byDepth);

      for (const item of drawList) {
        if (item.isActor) drawActor(ctx, item, item.x - view.x, item.y - view.y);
        else ground.drawProp(ctx, item, view.x, view.y);
      }
    },
  };
}
