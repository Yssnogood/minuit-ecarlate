// Pickups pass: XP gems lying on the ground (or flying to the hero).

import { effectSprite } from '../../sprites/index.js';
import { toCanvas } from '../images.js';

/**
 * @param {Array<{min: number, sprite: string}>} tiers data/progression.js → gems.tiers
 */
export function createPickupPass(tiers) {
  const images = tiers.map((t) => ({ min: t.min, image: toCanvas(effectSprite(t.sprite)) }));
  const imageFor = (value) => images.find((t) => value >= t.min).image;

  return {
    draw(ctx, game, view, alpha, time) {
      const right = view.width + 8;
      const bottom = view.height + 8;
      ctx.fillStyle = 'rgba(13, 11, 31, 0.45)';
      for (const g of game.gems.active) {
        const x = Math.round(g.prevX + (g.x - g.prevX) * alpha) - view.x;
        const y = Math.round(g.prevY + (g.y - g.prevY) * alpha) - view.y;
        if (x < -8 || y < -8 || x > right || y > bottom) continue;
        const image = imageFor(g.value);
        // Resting gems bob gently, each at its own pace; flying ones do not.
        const bob = g.attracted ? 0 : Math.round(Math.sin(time * 3 + g.x * 0.37) * 1);
        if (!g.attracted) ctx.fillRect(x - 2, y + 2, 4, 1); // tiny shadow
        ctx.drawImage(image, x - (image.width >> 1), y - image.height + 2 + bob);
      }
    },
  };
}
