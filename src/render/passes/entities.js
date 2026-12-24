// Everything that stands on the ground (decor, hero, enemies), drawn back to
// front: what is lower on screen is drawn in front. The hero is the
// exception: she is always drawn last, so a crowd or a giant elite never
// hides her.

import { frameIndex } from '../../sprites/lib/character.js';
import { scale } from '../../sprites/lib/pixelart.js';
import { SHADOW, SHADOW_SMALL } from '../../sprites/world/props.js';
import { toCanvas, toFlippedCanvas } from '../images.js';

const byDepth = (a, b) => (a.front ? 1 : 0) - (b.front ? 1 : 0) || a.y - b.y || a.x - b.x;

/**
 * @param {object} options
 * @param {object} options.ground   ground pass (draws props)
 * @param {object} options.feel     config/feel.js
 * @param {number} options.shadowOffsetY
 */
export function createEntityPass({ ground, feel, shadowOffsetY }) {
  const shadows = { normal: toCanvas(SHADOW), small: toCanvas(SHADOW_SMALL), large: toCanvas(scale(SHADOW, 2)) };
  const drawList = []; // reused every frame
  const actors = [];
  const actorItems = [];
  const images = [];
  const imageItems = [];

  function drawActor(ctx, item, x, y) {
    const { sprite, entity } = item;
    const moving = entity.moving;
    const set = item.flash && sprite.flashAnimations ? sprite.flashAnimations : sprite.animations;
    // A special pose (wind-up, charge, cast) wins over walking.
    const posed = entity.pose ? set[entity.pose] : null;
    const animation = posed ?? (moving ? set.walk : set.idle);
    const fps = posed || moving ? feel.animation.walkFps : feel.animation.idleFps;
    const image = animation[frameIndex(animation, entity.animTime, fps)];
    // Spinning (the Countess's waltz): she turns on herself.
    const facing = entity.pose === 'spin' ? (Math.floor(entity.animTime * 10) % 2 ? 1 : -1) : entity.facing;
    const right = facing >= 0;
    const anchorX = right ? sprite.anchor.x : sprite.size - sprite.anchor.x;
    if (item.alpha < 1) ctx.globalAlpha = item.alpha;
    ctx.drawImage(right ? toCanvas(image) : toFlippedCanvas(image), x - anchorX, y - sprite.anchor.y - item.lift);
    ctx.globalAlpha = 1;
  }

  function drawImage(ctx, item, view) {
    const { canvas, cut } = item;
    const h = canvas.height - cut;
    if (h <= 0) return;
    // Rising out of the ground: the top shows first, at the base line.
    ctx.drawImage(canvas, 0, 0, canvas.width, h, item.x - (canvas.width >> 1) - view.x, item.y - h + 1 - view.y, canvas.width, h);
  }

  return {
    /** Starts a new frame. */
    begin() {
      actors.length = 0;
      images.length = 0;
    },

    /**
     * Queues a still image standing on the ground (a shrine, a statue),
     * anchored at the middle of its bottom row.
     * @param {HTMLCanvasElement} canvas
     * @param {number} x  world position of its base, already rounded
     * @param {number} y
     * @param {number} [cut]  rows hidden from the bottom (rising, sinking)
     */
    addImage(canvas, x, y, cut = 0) {
      const index = images.length;
      imageItems[index] ??= { isImage: true, canvas: null, x: 0, y: 0, cut: 0 };
      const item = imageItems[index];
      item.canvas = canvas;
      item.x = x;
      item.y = y;
      item.cut = cut;
      images.push(item);
    },

    /**
     * Queues an animated character for this frame.
     * @param {object} entity  game entity (moving, animTime, facing)
     * @param {object} sprite  built character sprite
     * @param {number} x       world position, already rounded
     * @param {number} y
     * @param {object} [options]
     * @param {boolean} [options.flash]   draw the white hit-flash frames
     * @param {string} [options.shadow]   'normal', 'small', 'large' or 'none'
     * @param {boolean} [options.hidden]  keep the shadow, skip the sprite (blink)
     * @param {boolean} [options.front]   always drawn over the others (the hero)
     * @param {number} [options.alpha]    opacity (a spectre drifting out of reach)
     * @param {number} [options.lift]     px above its shadow (Vorgath in mid-leap)
     */
    addActor(entity, sprite, x, y, options) {
      const index = actors.length;
      if (!actorItems[index]) {
        actorItems[index] = { isActor: true, entity: null, sprite: null, x: 0, y: 0, flash: false, shadow: 'normal', hidden: false, front: false, alpha: 1, lift: 0 };
      }
      const item = actorItems[index];
      item.entity = entity;
      item.sprite = sprite;
      item.x = x;
      item.y = y;
      item.flash = options?.flash ?? false;
      item.shadow = options?.shadow ?? 'normal';
      item.hidden = options?.hidden ?? false;
      item.front = options?.front ?? false;
      item.alpha = options?.alpha ?? 1;
      item.lift = options?.lift ?? 0;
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
      for (const item of images) drawList.push(item);
      for (const item of actors) if (!item.hidden) drawList.push(item);
      drawList.sort(byDepth);

      for (const item of drawList) {
        if (item.isActor) drawActor(ctx, item, item.x - view.x, item.y - view.y);
        else if (item.isImage) drawImage(ctx, item, view);
        else ground.drawProp(ctx, item, view.x, view.y);
      }
    },
  };
}
