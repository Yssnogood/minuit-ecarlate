// Things the horde leaves around: acolyte blood bolts (in the air, drawn over
// the actors) and elite chests (on the ground). Arrows at the screen edge
// point to chests (gold) and to the bosses (red) when out of sight.

import { animatedEffect, effectSprite } from '../../sprites/index.js';
import { rotate, tint } from '../../sprites/lib/pixelart.js';
import { toCanvas } from '../images.js';
import { shrineColor } from './shrines.js';

const CHEST_GLINT_PERIOD = 1.6; // s between two glints
const CHEST_GLINT_LENGTH = 0.15; // s
const POINTER_MARGIN = 10; // px from the screen edge
const POINTER_STEPS = 16;

export function createHazardPass() {
  const shotFrames = animatedEffect('bloodShot').map(toCanvas);
  const largeShotFrames = animatedEffect('bloodShotLarge').map(toCanvas);
  const chestFrames = animatedEffect('chest').map(toCanvas);
  // Pointers pre-rotated in 16 directions, built on first use.
  const pointers = {};

  // `color` tints the gold arrow (shrines: each in its own light).
  function pointerFor(id, angle, color) {
    if (!pointers[id]) {
      pointers[id] = [];
      const source = color ? tint(effectSprite('pointer'), color, 0.8) : effectSprite(id);
      for (let i = 0; i < POINTER_STEPS; i++) {
        pointers[id].push(toCanvas(rotate(source, (i / POINTER_STEPS) * Math.PI * 2)));
      }
    }
    const step = Math.round((angle / (Math.PI * 2)) * POINTER_STEPS);
    return pointers[id][((step % POINTER_STEPS) + POINTER_STEPS) % POINTER_STEPS];
  }

  /** Arrow at the screen edge, on the line from the hero to (worldX, worldY). */
  function pointTo(ctx, view, cx, cy, worldX, worldY, id, color) {
    const x = worldX - view.x;
    const y = worldY - view.y;
    if (x >= 0 && y >= 0 && x <= view.width && y <= view.height) return;
    const angle = Math.atan2(y - cy, x - cx);
    const halfW = view.width / 2 - POINTER_MARGIN;
    const halfH = view.height / 2 - POINTER_MARGIN;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const t = Math.min(Math.abs(halfW / (dx || 1e-6)), Math.abs(halfH / (dy || 1e-6)));
    const px = Math.round(view.width / 2 + dx * t);
    const py = Math.round(view.height / 2 + dy * t);
    const image = pointerFor(id, angle, color);
    ctx.drawImage(image, px - (image.width >> 1), py - (image.height >> 1));
  }

  return {
    /** Chests on the ground: a slow bob and a glint now and then. */
    drawChests(ctx, game, view, time) {
      for (const chest of game.chests.active) {
        const x = Math.round(chest.x) - view.x;
        const y = Math.round(chest.y) - view.y;
        if (x < -16 || y < -16 || x > view.width + 16 || y > view.height + 16) continue;
        const glint = (chest.age % CHEST_GLINT_PERIOD) < CHEST_GLINT_LENGTH ? 1 : 0;
        const image = chestFrames[glint];
        const bob = Math.round(Math.sin(time * 2.5) * 1);
        ctx.fillStyle = 'rgba(13, 11, 31, 0.5)';
        ctx.fillRect(x - 6, y, 12, 2);
        ctx.drawImage(image, x - (image.width >> 1), y - image.height + 1 + bob);
      }
    },

    /** Blood bolts, pulsing. */
    drawShots(ctx, game, view, alpha, time) {
      const frame = Math.floor(time * 10) % 2;
      for (const s of game.shots.active) {
        const x = Math.round(s.prevX + (s.x - s.prevX) * alpha) - view.x;
        const y = Math.round(s.prevY + (s.y - s.prevY) * alpha) - view.y;
        if (x < -8 || y < -8 || x > view.width + 8 || y > view.height + 8) continue;
        const image = (s.scale > 1 ? largeShotFrames : shotFrames)[frame];
        ctx.drawImage(image, x - (image.width >> 1), y - (image.height >> 1));
      }
    },

    /** Arrows at the screen edge pointing to chests, bosses and shrines. */
    drawPointers(ctx, game, view, playerX, playerY) {
      const cx = playerX - view.x;
      const cy = playerY - view.y;
      for (const chest of game.chests.active) pointTo(ctx, view, cx, cy, chest.x, chest.y, 'pointer');
      // The biting chest gets the same arrow as a real one: that is the trap.
      for (const e of game.enemies.active) if (e.def.pointer && !e.dead) pointTo(ctx, view, cx, cy, e.x, e.y, 'pointer');
      if (game.boss) pointTo(ctx, view, cx, cy, game.boss.x, game.boss.y - 20, 'bossPointer');
      if (game.vorgath) pointTo(ctx, view, cx, cy, game.vorgath.x, game.vorgath.y - 20, 'bossPointer');
      // Shrines from the first minute on, until their boon is taken; the
      // altar as long as it stands.
      const rules = game.rules.shrines;
      for (const shrine of game.shrines ?? []) {
        if (shrine.state === 'used' || shrine.state === 'gone') continue;
        if (shrine.kind !== 'altar' && !game.shrinesRevealed) continue;
        pointTo(ctx, view, cx, cy, shrine.x, shrine.y - 20, `shrine:${shrine.kind}`, shrineColor(rules, shrine.kind));
      }
    },
  };
}
