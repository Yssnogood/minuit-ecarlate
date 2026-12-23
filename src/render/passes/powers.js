// Powers pass: draws what the power shapes put in the world. Two layers:
//   drawGround  things lying on the ground, under the characters (zones)
//   drawAir     things in the air, over the characters (orbs, slashes,
//               projectiles)
// Everything is interpolated between simulation steps and snapped to pixels.

import { arcReach } from '../../game/powers/shapes/arc.js';
import { orbitCentre, orbitRadius } from '../../game/powers/shapes/orbit.js';
import { effectSprite, projectileSprite } from '../../sprites/index.js';
import { context2d, createCanvas, toCanvas } from '../images.js';

const TAU = Math.PI * 2;
const SWING_TIME = 0.2; // matches game/powers/shapes/arc.js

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

/** Plots pixels of `canvas` with `fill(x, y) → css colour | null`. */
function paint(width, height, fill) {
  const canvas = createCanvas(width, height);
  const ctx = context2d(canvas);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = fill(x, y);
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Holy water puddle: a squashed disc, dithered blue with a bright rim. */
function buildPuddle(radius) {
  const rx = radius;
  const ry = Math.max(3, Math.round(radius / 1.6));
  return paint(rx * 2 + 1, ry * 2 + 1, (x, y) => {
    const dx = (x - rx) / rx;
    const dy = (y - ry) / ry;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1) return null;
    if (d > 0.86) return (x + y) % 2 ? '#c8e6ff' : '#fff3c4';
    const threshold = BAYER[(y % 4) * 4 + (x % 4)] / 16;
    if (d > 0.6) return threshold < 0.75 ? 'rgba(92, 168, 230, 0.75)' : 'rgba(200, 230, 255, 0.6)';
    return threshold < 0.45 ? 'rgba(92, 168, 230, 0.55)' : null;
  });
}

/** Fox Blade slash facing right: a crescent, bright at its outer edge. */
function buildSlash(range, height) {
  const w = Math.ceil(range) + 2;
  const h = Math.ceil(height) * 2 + 1;
  const cy = Math.ceil(height);
  return paint(w, h, (x, y) => {
    const dx = x / range;
    const dy = (y - cy) / height;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1 || x < 2) return null;
    if (d > 0.9) return '#ffffff';
    if (d > 0.78) return '#d8e0f0';
    if (d > 0.62 && (x + y) % 2 === 0) return 'rgba(168, 180, 208, 0.7)';
    return null;
  });
}

function flip(canvas) {
  const out = createCanvas(canvas.width, canvas.height);
  const ctx = context2d(out);
  ctx.scale(-1, 1);
  ctx.drawImage(canvas, -canvas.width, 0);
  return out;
}

/**
 * @param {object} settings config/ambience.js → orbGlow
 */
export function createPowerPass(settings) {
  const glow = createGlow(settings.radius, settings.color, settings.strength);
  const fireGlow = createGlow(10, '255, 138, 61', 0.4);
  const centre = { x: 0, y: 0 };
  const body = { x: 0, y: 0, hitbox: null };
  const puddles = new Map(); // radius → canvas
  const slashes = new Map(); // "range,height" → { right, left }

  function puddle(radius) {
    const key = Math.round(radius);
    if (!puddles.has(key)) puddles.set(key, buildPuddle(key));
    return puddles.get(key);
  }

  function slash(range, height) {
    const key = `${Math.round(range)},${Math.round(height)}`;
    if (!slashes.has(key)) {
      const right = buildSlash(Math.round(range), Math.round(height));
      slashes.set(key, { right, left: flip(right) });
    }
    return slashes.get(key);
  }

  function additive(ctx, image, x, y) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(image, x, y);
    ctx.globalCompositeOperation = 'source-over';
  }

  const airDrawers = {
    orbit(ctx, power, player, heroX, heroY, view, alpha) {
      const { state, stats } = power;
      let delta = state.angle - state.prevAngle;
      if (delta < 0) delta += TAU; // the angle wrapped around
      const angle = state.prevAngle + delta * alpha;
      body.x = heroX;
      body.y = heroY;
      body.hitbox = player.hitbox;
      orbitCentre(body, centre);
      const radius = orbitRadius(power, player);
      const image = toCanvas(effectSprite(power.def.sprite));
      const half = image.width >> 1;
      for (let i = 0; i < stats.count; i++) {
        const a = angle + (i / stats.count) * TAU;
        const x = Math.round(centre.x + Math.cos(a) * radius) - view.x;
        const y = Math.round(centre.y + Math.sin(a) * radius) - view.y;
        additive(ctx, glow, x - settings.radius, y - settings.radius);
        ctx.drawImage(image, x - half, y - half);
      }
    },

    arc(ctx, power, player, heroX, heroY, view) {
      const { state, stats } = power;
      if (state.swing <= 0) return;
      const { range, height } = arcReach(power, player);
      const images = slash(range, height);
      const cx = heroX - view.x;
      const cy = heroY + player.hitbox.offsetY - view.y;
      ctx.globalAlpha = Math.min(1, (state.swing / SWING_TIME) * 1.6);
      const draw = (side) => {
        const image = side > 0 ? images.right : images.left;
        const x = side > 0 ? cx : cx - image.width;
        ctx.drawImage(image, x, cy - (image.height >> 1));
      };
      draw(state.side);
      if (stats.count >= 2) draw(-state.side);
      ctx.globalAlpha = 1;
    },
  };

  return {
    /** Zones on the ground, under every character. */
    drawGround(ctx, game, view, time) {
      for (const z of game.zones.active) {
        const image = puddle(z.radius);
        const age = z.duration - z.life;
        ctx.globalAlpha = Math.min(1, age / 0.15, z.life / 0.4);
        const x = Math.round(z.x) - view.x - (image.width >> 1);
        const y = Math.round(z.y) - view.y - (image.height >> 1);
        ctx.drawImage(image, x, y);
        // A few rising sparkles, cheap and deterministic per zone.
        ctx.fillStyle = '#fff3c4';
        for (let i = 0; i < 4; i++) {
          const t = (time * 0.8 + i * 0.25 + z.x * 0.01) % 1;
          const sx = x + ((i * 37 + Math.floor(z.y)) % image.width);
          ctx.globalAlpha = Math.min(1, z.life / 0.4) * (1 - t);
          ctx.fillRect(sx, y + (image.height >> 1) - Math.round(t * 12), 1, 1);
        }
      }
      ctx.globalAlpha = 1;
    },

    /**
     * Orbs, slashes and projectiles, over the characters.
     * heroX/heroY: the hero's rendered (interpolated, rounded) position.
     */
    drawAir(ctx, game, heroX, heroY, view, alpha, time) {
      for (const power of game.powers) airDrawers[power.def.shape]?.(ctx, power, game.player, heroX, heroY, view, alpha);

      for (const p of game.projectiles.active) {
        const sprite = projectileSprite(p.power.def.sprite);
        const step = Math.round((((p.angle % TAU) + TAU) % TAU) / (TAU / sprite.steps)) % sprite.steps;
        const frames = sprite.frames[step];
        const image = toCanvas(frames[Math.floor(time * 12) % frames.length]);
        const x = Math.round(p.prevX + (p.x - p.prevX) * alpha) - view.x;
        const y = Math.round(p.prevY + (p.y - p.prevY) * alpha) - view.y;
        if (p.power.def.element === 'fire') additive(ctx, fireGlow, x - 10, y - 10);
        ctx.drawImage(image, x - (image.width >> 1), y - (image.height >> 1));
      }
    },
  };
}
