// Pickups pass: XP gems lying on the ground (or flying to the hero), items
// dropped by enemies (heals, bubble, magnet) and the hero's bubble shield.

import { effectSprite } from '../../sprites/index.js';
import { toCanvas } from '../images.js';

/**
 * @param {Array<{min: number, sprite: string}>} tiers data/progression.js → gems.tiers
 */
const ITEM_BLINK_RATE = 8; // blinks a second while an item is about to vanish
const SHIELD_BLINK_AT = 3; // s left when the bubble starts blinking
const SHIELD_ALPHA = 0.75;

/**
 * @param {Array<{min: number, sprite: string}>} tiers data/progression.js → gems.tiers
 * @param {object} drops data/drops.js → DROPS (item sprites, blink timing)
 */
export function createPickupPass(tiers, drops) {
  const images = tiers.map((t) => ({ min: t.min, image: toCanvas(effectSprite(t.sprite)) }));
  const imageFor = (value) => images.find((t) => value >= t.min).image;
  const itemImages = Object.fromEntries(Object.entries(drops.items).map(([id, def]) => [id, toCanvas(effectSprite(def.sprite))]));
  const shield = toCanvas(effectSprite('shieldBubble'));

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

      for (const d of game.drops.active) {
        const x = Math.round(d.x) - view.x;
        const y = Math.round(d.y) - view.y;
        if (x < -12 || y < -16 || x > right + 4 || y > bottom + 8) continue;
        if (d.life < drops.blinkAt && Math.floor(d.life * ITEM_BLINK_RATE) % 2 === 0) continue;
        const image = itemImages[d.id];
        const bob = Math.round(Math.sin(time * 2.5 + d.x * 0.21) * 1.5);
        ctx.fillRect(x - 3, y + 1, 6, 1);
        ctx.drawImage(image, x - (image.width >> 1), y - image.height - 2 + bob);
      }
    },

    /** The bubble shield around the hero's body, blinking as it fades. */
    drawShield(ctx, player, px, py) {
      if (player.shieldHp <= 0 || player.shieldTime <= 0) return;
      if (player.shieldTime < SHIELD_BLINK_AT && Math.floor(player.shieldTime * ITEM_BLINK_RATE) % 2 === 0) return;
      ctx.globalAlpha = SHIELD_ALPHA;
      ctx.drawImage(shield, Math.round(px - (shield.width >> 1)), Math.round(py + player.hitbox.offsetY - (shield.height >> 1)));
      ctx.globalAlpha = 1;
    },
  };
}
