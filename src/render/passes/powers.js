// Powers pass: draws what each power shape puts in the world (orbs, and later
// projectiles, auras…). One drawer per shape, interpolated between steps.

import { orbitCentre } from '../../game/powers/shapes/orbit.js';
import { effectSprite } from '../../sprites/index.js';
import { createCanvas, toCanvas } from '../images.js';

const TAU = Math.PI * 2;

function createGlow(radius, color, strength) {
  const canvas = createCanvas(radius * 2, radius * 2);
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, `rgba(${color}, ${strength})`);
  gradient.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, radius * 2, radius * 2);
  return canvas;
}

/**
 * @param {object} settings config/ambience.js → orbGlow
 */
export function createPowerPass(settings) {
  const glow = createGlow(settings.radius, settings.color, settings.strength);
  const centre = { x: 0, y: 0 };
  const body = { x: 0, y: 0, hitbox: null };

  const drawers = {
    orbit(ctx, power, player, heroX, heroY, view, alpha) {
      const { state, stats } = power;
      let delta = state.angle - state.prevAngle;
      if (delta < 0) delta += TAU; // the angle wrapped around
      const angle = state.prevAngle + delta * alpha;
      body.x = heroX;
      body.y = heroY;
      body.hitbox = player.hitbox;
      orbitCentre(body, centre);
      const image = toCanvas(effectSprite(power.def.sprite));
      const half = image.width >> 1;

      for (let i = 0; i < stats.count; i++) {
        const a = angle + (i / stats.count) * TAU;
        const x = Math.round(centre.x + Math.cos(a) * stats.radius) - view.x;
        const y = Math.round(centre.y + Math.sin(a) * stats.radius) - view.y;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(glow, x - settings.radius, y - settings.radius);
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(image, x - half, y - half);
      }
    },
  };

  return {
    /** heroX/heroY: the hero's rendered (interpolated, rounded) position. */
    draw(ctx, game, heroX, heroY, view, alpha) {
      for (const power of game.powers) drawers[power.def.shape]?.(ctx, power, game.player, heroX, heroY, view, alpha);
    },
  };
}
