// What only the Countess needs: her swarm form (a cloud of bats), the
// warnings for her attacks (the blood fan's cone, the swarm's landing spot)
// and the golden-red arrow pointing to her when she is off screen.

import { enemySprite } from '../../sprites/index.js';
import { frameIndex } from '../../sprites/lib/character.js';
import { toCanvas, toFlippedCanvas } from '../images.js';

const CLOUD_BATS = 9;
const CONE_LENGTH = 70; // px of the fan preview
const MARK_RADIUS = 14;

export function createBossPass() {
  let bat = null;

  function drawCloud(ctx, e, x, y, time) {
    if (!bat) bat = enemySprite('bat');
    const frames = bat.animations.walk;
    for (let i = 0; i < CLOUD_BATS; i++) {
      // Each bat circles the centre on its own orbit and speed.
      const angle = time * (3 + (i % 3)) + (i * Math.PI * 2) / CLOUD_BATS;
      const radius = 6 + (i % 4) * 4;
      const bx = Math.round(x + Math.cos(angle) * radius * 1.3);
      const by = Math.round(y - e.radius - 4 + Math.sin(angle) * radius * 0.8);
      const image = frames[frameIndex(frames, time + i * 0.13, 12)];
      const canvas = Math.cos(angle) > 0 ? toCanvas(image) : toFlippedCanvas(image);
      ctx.drawImage(canvas, bx - 8, by - 8);
    }
  }

  /** Dashed lines showing where the blood fan will fly. */
  function drawCone(ctx, e, x, y, time) {
    const fan = e.def.attacks.fan;
    const base = Math.atan2(e.dirY, e.dirX);
    const sy = y - 30;
    ctx.fillStyle = '#ff2e4c';
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(time * 20);
    for (let i = 0; i < fan.count; i++) {
      const angle = base + (i / (fan.count - 1) - 0.5) * fan.spread;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      for (let d = 14; d < CONE_LENGTH; d += 5) ctx.fillRect(Math.round(x + dx * d), Math.round(sy + dy * d), 2, 1);
    }
    ctx.globalAlpha = 1;
  }

  /** Pulsing ring where the swarm will land. */
  function drawMark(ctx, e, view, time) {
    const x = Math.round(e.targetX) - view.x;
    const y = Math.round(e.targetY) - view.y;
    const r = MARK_RADIUS + Math.round(Math.sin(time * 10) * 2);
    ctx.fillStyle = '#ff2e4c';
    ctx.globalAlpha = 0.6;
    for (let a = 0; a < Math.PI * 2; a += 0.2) ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.5), 2, 1);
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.ellipse(x, y, r - 2, (r - 2) * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  return {
    /** On the ground, under everyone: the swarm's landing mark. */
    drawGround(ctx, boss, view, time) {
      if (!boss) return;
      if (boss.state === 'swarmWindup' || boss.state === 'swarm') drawMark(ctx, boss, view, time);
    },

    /** Over the actors: the bat cloud and the fan's cone. */
    drawAir(ctx, boss, view, alpha, time) {
      if (!boss) return;
      const x = Math.round(boss.prevX + (boss.x - boss.prevX) * alpha) - view.x;
      const y = Math.round(boss.prevY + (boss.y - boss.prevY) * alpha) - view.y;
      if (boss.intangible) drawCloud(ctx, boss, x, y, time);
      if (boss.state === 'fanWindup') drawCone(ctx, boss, x, y, time);
    },
  };
}
