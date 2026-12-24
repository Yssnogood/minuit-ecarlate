// Powers pass: draws what the power shapes put in the world. Two layers:
//   drawGround  things lying on the ground, under the characters (zones)
//   drawAir     things in the air, over the characters (orbs, slashes,
//               projectiles)
// Everything is interpolated between simulation steps and snapped to pixels.

import { arcReach } from '../../game/powers/shapes/arc.js';
import { CLOUD_HEIGHT } from '../../game/powers/shapes/beam.js';
import { pulseRadius } from '../../game/powers/shapes/pulse.js';
import { sweepLength } from '../../game/powers/shapes/sweep.js';
import { orbitCentre, orbitRadius } from '../../game/powers/shapes/orbit.js';
import { animatedEffect, effectSprite, projectileSprite } from '../../sprites/index.js';
import { context2d, createCanvas, toCanvas } from '../images.js';

const TAU = Math.PI * 2;
const STAR_HEIGHT = 90; // px a star falls from (starfall)
const SLASH_COLORS = ['#f4f0ff', '#a48cff', '#6a4fa8']; // shadow step, bright to dark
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

// Zone looks: rim colours (alternating), body, highlight, and the colour of
// what rises from it (sparkles, snowflakes, bubbles).
const ZONE_LOOKS = {
  holy: { rim: ['#c8e6ff', '#fff3c4'], body: 'rgba(92, 168, 230, 0.75)', light: 'rgba(200, 230, 255, 0.6)', inner: 'rgba(92, 168, 230, 0.55)', particle: '#fff3c4' },
  blizzard: { rim: ['#ffffff', '#c8f0ff'], body: 'rgba(160, 215, 245, 0.55)', light: 'rgba(235, 250, 255, 0.55)', inner: 'rgba(180, 225, 250, 0.35)', particle: '#ffffff' },
  poison: { rim: ['#7ee05a', '#c6ff5a'], body: 'rgba(60, 140, 50, 0.7)', light: 'rgba(126, 224, 90, 0.55)', inner: 'rgba(60, 140, 50, 0.5)', particle: '#c6ff5a' },
  // Pools of melted wax left by Mira's blessed candles (church boon).
  candle: { rim: ['#ffd166', '#fff3c4'], body: 'rgba(217, 168, 78, 0.6)', light: 'rgba(255, 243, 196, 0.5)', inner: 'rgba(255, 209, 102, 0.35)', particle: '#fff3c4' },
};

/** A zone on the ground: a squashed disc, dithered, with a bright rim. */
function buildPuddle(radius, look) {
  const rx = radius;
  const ry = Math.max(3, Math.round(radius / 1.6));
  return paint(rx * 2 + 1, ry * 2 + 1, (x, y) => {
    const dx = (x - rx) / rx;
    const dy = (y - ry) / ry;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1) return null;
    if (d > 0.86) return look.rim[(x + y) % 2];
    const threshold = BAYER[(y % 4) * 4 + (x % 4)] / 16;
    if (d > 0.6) return threshold < 0.75 ? look.body : look.light;
    return threshold < 0.45 ? look.inner : null;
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

/** Sprite of a projectile: a botched potion shows the colour of its element. */
function projectileSpriteId(p) {
  const id = p.power.def.sprite;
  if (!p.power.randomElements) return id;
  const element = p.elements[0];
  return `${id}${element[0].toUpperCase()}${element.slice(1)}`;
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
  const wispGlow = createGlow(10, '69, 174, 240', 0.45);
  const rayGlow = createGlow(8, '255, 225, 150', 0.35);
  const centre = { x: 0, y: 0 };
  const body = { x: 0, y: 0, hitbox: null };
  const puddles = new Map(); // "look,radius" → canvas
  const slashes = new Map(); // "range,height" → { right, left }

  function puddle(radius, lookId) {
    const r = Math.round(radius);
    const key = `${lookId},${r}`;
    if (!puddles.has(key)) puddles.set(key, buildPuddle(r, ZONE_LOOKS[lookId] ?? ZONE_LOOKS.holy));
    return puddles.get(key);
  }

  /** Snowflakes whirling around a blizzard, bubbles popping in poison, sparkles over holy water. */
  function zoneParticles(ctx, z, look, lookId, x, y, image, time) {
    const fade = Math.min(1, z.life / 0.4);
    ctx.fillStyle = look.particle;
    if (lookId === 'blizzard') {
      const rx = image.width >> 1;
      const ry = image.height >> 1;
      for (let i = 0; i < 10; i++) {
        const a = time * (1.6 + (i % 3) * 0.4) + i * 0.63;
        const r = 0.25 + ((i * 0.37) % 0.75);
        const height = (i * 7) % 9;
        ctx.globalAlpha = fade * (0.6 + (i % 2) * 0.4);
        ctx.fillRect(x + rx + Math.round(Math.cos(a) * rx * r), y + ry + Math.round(Math.sin(a) * ry * r) - height, 1, 1);
      }
      return;
    }
    const rise = lookId === 'poison' ? 6 : 12;
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.8 + i * 0.25 + z.x * 0.01) % 1;
      const sx = x + ((i * 37 + Math.floor(z.y)) % image.width);
      ctx.globalAlpha = fade * (1 - t);
      ctx.fillRect(sx, y + (image.height >> 1) - Math.round(t * rise), lookId === 'poison' && t > 0.8 ? 2 : 1, 1);
    }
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

  /** A pixel line from (x0, y0) to (x1, y1), stepping by one pixel. */
  function pixelLine(ctx, x0, y0, x1, y1, thickness) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
    const half = thickness >> 1;
    for (let i = 0; i <= steps; i++) {
      const t = steps ? i / steps : 0;
      ctx.fillRect(Math.round(x0 + (x1 - x0) * t) - half, Math.round(y0 + (y1 - y0) * t) - half, thickness, thickness);
    }
  }

  /** Shadow step: a dark slash on the ground along the way she walked. */
  function drawSlash(ctx, z, view) {
    const age = z.duration - z.life;
    const fade = Math.min(1, age / 0.06, z.life / 0.35);
    const len = z.radius * 0.85;
    const cx = Math.round(z.x) - view.x;
    const cy = Math.round(z.y) - view.y;
    // Two crossed cuts, the long one along the walk.
    const cuts = [
      [z.angle, len],
      [z.angle + 1.1, len * 0.7],
    ];
    for (const [a, l] of cuts) {
      const dx = Math.cos(a) * l;
      const dy = Math.sin(a) * l * 0.6; // flat on the ground
      SLASH_COLORS.forEach((color, i) => {
        ctx.globalAlpha = fade * (i === 0 ? 1 : 0.7);
        ctx.fillStyle = color;
        const shrink = 1 - i * 0.18;
        pixelLine(ctx, cx - dx * shrink, cy - dy * shrink + i, cx + dx * shrink, cy + dy * shrink + i, 1);
      });
    }
  }

  const airDrawers = {
    pulse(ctx, power, player, heroX, heroY, view, alpha, time) {
      const { state, stats } = power;
      if (state.wave < 0) return;
      const progress = Math.min(1, state.wave / stats.expandTime);
      const radius = pulseRadius(power, player) * progress;
      const cx = heroX - view.x;
      const cy = heroY + player.hitbox.offsetY - view.y;
      // The bell, swinging over her head while it rings.
      const frames = animatedEffect('bell');
      const bell = toCanvas(frames[Math.floor(state.wave * 14) % frames.length]);
      ctx.drawImage(bell, cx - (bell.width >> 1), cy - 30 - bell.height);
      // The holy wave: a gold ring of pixels, squashed on the ground.
      const steps = Math.max(16, Math.round(radius * 2.5));
      for (const [scale, color, a] of [
        [1, '#fff3c4', 1],
        [0.97, '#ffd166', 0.85],
        [0.9, '#ffd166', 0.4],
      ]) {
        ctx.globalAlpha = (1 - progress * 0.7) * a;
        ctx.fillStyle = color;
        for (let i = 0; i < steps; i++) {
          const angle = (i / steps) * TAU;
          ctx.fillRect(Math.round(cx + Math.cos(angle) * radius * scale), Math.round(cy + Math.sin(angle) * radius * scale * 0.7), 1, 1);
        }
      }
      ctx.globalAlpha = 1;
    },

    sweep(ctx, power, player, heroX, heroY, view, alpha, time) {
      const { state, stats } = power;
      if (state.time < 0) return;
      let delta = state.angle - state.prevAngle;
      const angle = state.prevAngle + delta * alpha;
      const length = sweepLength(power, player);
      const cx = heroX - view.x;
      const cy = heroY + player.hitbox.offsetY - view.y;
      const fade = Math.min(1, state.time / 0.15, (stats.sweepTime - state.time) / 0.2 + 0.2);
      for (let r = 0; r < stats.count; r++) {
        const a = angle + (r / stats.count) * TAU;
        const ex = cx + Math.cos(a) * length;
        const ey = cy + Math.sin(a) * length;
        // Glow along the ray, then a golden body and a white core.
        ctx.globalAlpha = fade;
        for (let d = 10; d < length; d += 12) additive(ctx, rayGlow, Math.round(cx + Math.cos(a) * d) - 8, Math.round(cy + Math.sin(a) * d) - 8);
        ctx.fillStyle = '#ffd166';
        pixelLine(ctx, cx, cy, ex, ey, Math.max(2, Math.round(stats.width / 2)));
        ctx.fillStyle = '#ffffff';
        pixelLine(ctx, cx, cy, ex, ey, 1);
      }
      ctx.globalAlpha = 1;
    },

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
      const { range, height } = arcReach(power, player);
      const images = slash(range, height);
      const cx = heroX - view.x;
      const cy = heroY + player.hitbox.offsetY - view.y;
      // Twin blade (forge boon): an upright slash crossing the first one.
      if (state.crossSwing > 0) {
        const image = images.right;
        ctx.globalAlpha = Math.min(1, (state.crossSwing / SWING_TIME) * 1.6);
        ctx.save();
        ctx.translate(Math.round(cx + state.side * range * 0.5), cy);
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(image, -(image.width >> 1), -(image.height >> 1));
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      if (state.swing <= 0) return;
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

    beam(ctx, power, player, heroX, heroY, view, alpha, time) {
      if (power.stats.from !== 'cloud') return;
      const image = toCanvas(effectSprite(power.state.flash > 0 ? 'cloudFlash' : 'cloud'));
      const bob = Math.round(Math.sin(time * 2.2) * 1.5);
      ctx.drawImage(image, heroX - view.x - (image.width >> 1), heroY - CLOUD_HEIGHT - view.y - (image.height >> 1) + bob);
    },
  };

  return {
    /** Zones on the ground, under every character. */
    drawGround(ctx, game, view, time) {
      for (const z of game.zones.active) {
        const lookId = z.power.def.look ?? 'holy';
        if (lookId === 'slash') {
          drawSlash(ctx, z, view);
          continue;
        }
        const look = ZONE_LOOKS[lookId] ?? ZONE_LOOKS.holy;
        const image = puddle(z.radius, lookId);
        const age = z.duration - z.life;
        ctx.globalAlpha = Math.min(1, age / 0.15, z.life / 0.4);
        const x = Math.round(z.x) - view.x - (image.width >> 1);
        const y = Math.round(z.y) - view.y - (image.height >> 1);
        ctx.drawImage(image, x, y);
        // A few particles, cheap and deterministic per zone.
        zoneParticles(ctx, z, look, lookId, x, y, image, time);
      }
      // Where the stars will land: a gold ring closing in.
      for (const s of game.strikes.active) {
        const t = 1 - s.fall / s.fallTime;
        const radius = s.radius * (1.3 - t * 0.3);
        const steps = Math.max(12, Math.round(radius * 2));
        ctx.globalAlpha = 0.4 + t * 0.5;
        ctx.fillStyle = t > 0.7 ? '#fff3c4' : '#ffd166';
        for (let i = 0; i < steps; i += 2) {
          const a = (i / steps) * TAU + time * 2;
          ctx.fillRect(Math.round(s.x + Math.cos(a) * radius) - view.x, Math.round(s.y + Math.sin(a) * radius * 0.6) - view.y, 1, 1);
        }
      }
      ctx.globalAlpha = 1;
    },

    /**
     * Orbs, slashes and projectiles, over the characters.
     * heroX/heroY: the hero's rendered (interpolated, rounded) position.
     */
    drawAir(ctx, game, heroX, heroY, view, alpha, time) {
      for (const power of game.powers) airDrawers[power.def.shape]?.(ctx, power, game.player, heroX, heroY, view, alpha, time);

      for (const p of game.projectiles.active) {
        const sprite = projectileSprite(projectileSpriteId(p));
        const step = Math.round((((p.angle % TAU) + TAU) % TAU) / (TAU / sprite.steps)) % sprite.steps;
        const frames = sprite.frames[step];
        const image = toCanvas(frames[Math.floor(time * 12) % frames.length]);
        const x = Math.round(p.prevX + (p.x - p.prevX) * alpha) - view.x;
        const y = Math.round(p.prevY + (p.y - p.prevY) * alpha) - view.y;
        if (p.power.stats.homing) additive(ctx, wispGlow, x - 10, y - 10);
        else if (p.elements.includes('fire')) additive(ctx, fireGlow, x - 10, y - 10);
        ctx.drawImage(image, x - (image.width >> 1), y - (image.height >> 1));
      }

      // Falling stars, with a short trail of sparkles.
      const star = toCanvas(effectSprite('star'));
      for (const s of game.strikes.active) {
        const t = 1 - Math.max(0, s.fall - alpha / 60) / s.fallTime;
        const x = Math.round(s.x + (1 - t) * 24) - view.x;
        const y = Math.round(s.y - (1 - t) * STAR_HEIGHT) - view.y;
        ctx.fillStyle = '#fff3c4';
        for (let i = 1; i <= 4; i++) {
          ctx.globalAlpha = 0.6 - i * 0.12;
          ctx.fillRect(x + i * 2, y - i * 6, 1, 2);
        }
        ctx.globalAlpha = 1;
        additive(ctx, rayGlow, x - 8, y - 8);
        ctx.drawImage(star, x - (star.width >> 1), y - (star.height >> 1));
      }
    },
  };
}
