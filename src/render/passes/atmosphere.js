// Night atmosphere: drifting fog, warm glow around the orb, vignette, the
// Blood Moon's red light, and the red edges that flash when the hero is hurt.

import { createRng, hash2Float } from '../../core/rng.js';
import { context2d, createCanvas } from '../images.js';

/**
 * Seamlessly tiling fog texture with hard pixels: periodic value noise, then
 * only a few opacity levels (no smooth gradient).
 */
function createFogTexture(seed, fog) {
  const size = fog.size;
  const canvas = createCanvas(size, size);
  const ctx = context2d(canvas);
  const image = ctx.createImageData(size, size);
  const cells = fog.cells;
  const step = size / cells;
  const value = (ix, iy) => hash2Float(seed, ((ix % cells) + cells) % cells, ((iy % cells) + cells) % cells);
  const smooth = (t) => t * t * (3 - 2 * t);
  const [r, g, b] = fog.color;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const fx = x / step;
      const fy = y / step;
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      const tx = smooth(fx - ix);
      const ty = smooth(fy - iy);
      const top = value(ix, iy) + (value(ix + 1, iy) - value(ix, iy)) * tx;
      const bottom = value(ix, iy + 1) + (value(ix + 1, iy + 1) - value(ix, iy + 1)) * tx;
      const v = top + (bottom - top) * ty;
      let alpha = 0;
      for (const [threshold, a] of fog.levels) if (v > threshold) alpha = a;
      const i = (y * size + x) * 4;
      image.data[i] = r;
      image.data[i + 1] = g;
      image.data[i + 2] = b;
      image.data[i + 3] = alpha;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function createGlow(radius, color, strength) {
  const size = radius * 2;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, `rgba(${color}, ${strength})`);
  gradient.addColorStop(0.45, `rgba(${color}, ${strength * 0.35})`);
  gradient.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export function createAtmosphere(seed, settings) {
  const fogTexture = createFogTexture(createRng(seed).int(1, 2 ** 31), settings.fog);
  const glow = createGlow(settings.glow.radius, settings.glow.color, settings.glow.strength);
  let vignette = null;
  let hurt = null;
  let bloodVignette = null;

  function buildVignette(width, height, color, strength, inner) {
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.hypot(cx, cy);
    const gradient = ctx.createRadialGradient(cx, cy, r * inner, cx, cy, r);
    gradient.addColorStop(0, `rgba(${color}, 0)`);
    gradient.addColorStop(1, `rgba(${color}, ${strength})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    return canvas;
  }

  return {
    resize(width, height) {
      const { vignette: v, hurtVignette: h } = settings;
      vignette = buildVignette(width, height, v.color, v.strength, v.inner);
      hurt = buildVignette(width, height, h.color, h.strength, v.inner);
      const b = settings.bloodMoon;
      bloodVignette = buildVignette(width, height, b.vignetteColor, b.vignetteStrength, b.vignetteInner);
    },

    /**
     * Blood Moon light, amount from 0 (none) to 1 (full): the whole scene
     * turns red (multiply), the edges darken to crimson.
     */
    drawBloodMoon(ctx, width, height, amount) {
      if (amount <= 0) return;
      const b = settings.bloodMoon;
      const previous = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = Math.min(1, amount) * b.tintStrength;
      ctx.fillStyle = b.tint;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = previous;
      ctx.globalAlpha = Math.min(1, amount);
      if (bloodVignette) ctx.drawImage(bloodVignette, 0, 0);
      ctx.globalAlpha = 1;
    },

    /**
     * Sunrise: a growing disc of warm light around the hero with a bright
     * front edge; once it has crossed the screen, morning light stays.
     * @param {object} ending game.ending (phase, radius, progress)
     */
    drawSunrise(ctx, width, height, x, y, ending) {
      const s = settings.sunrise;
      if (ending.phase === 'clock') return;
      const previous = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      if (ending.phase === 'sunrise') {
        const r = Math.max(1, ending.radius);
        const gradient = ctx.createRadialGradient(x, y, Math.max(0, r - s.edgeWidth * 3), x, y, r);
        gradient.addColorStop(0, `rgba(${s.color}, ${s.morning})`);
        gradient.addColorStop(0.8, `rgba(${s.edge}, 0.55)`);
        gradient.addColorStop(1, `rgba(${s.edge}, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(${s.color}, ${s.morning})`;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.globalCompositeOperation = previous;
    },

    /** Faint warm light rising from the bottom of the screen as dawn nears. */
    drawDawn(ctx, width, height, amount) {
      if (amount <= 0) return;
      const d = settings.dawn;
      const previous = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      const gradient = ctx.createLinearGradient(0, height, 0, height * (1 - d.reach));
      gradient.addColorStop(0, `rgba(${d.color}, ${d.strength * amount})`);
      gradient.addColorStop(1, `rgba(${d.color}, 0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = previous;
    },

    /** World-anchored fog, slowly drifting with the wind. */
    drawFog(ctx, originX, originY, width, height, time) {
      const size = settings.fog.size;
      const ox = Math.round(originX + time * settings.fog.wind[0]);
      const oy = Math.round(originY + time * settings.fog.wind[1]);
      const startX = -(((ox % size) + size) % size);
      const startY = -(((oy % size) + size) % size);
      for (let y = startY; y < height; y += size) {
        for (let x = startX; x < width; x += size) ctx.drawImage(fogTexture, x, y);
      }
    },

    /** Additive glow (light of Lys's orb). */
    drawGlow(ctx, x, y) {
      const previous = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(glow, Math.round(x - glow.width / 2), Math.round(y - glow.height / 2));
      ctx.globalCompositeOperation = previous;
    },

    drawVignette(ctx) {
      if (vignette) ctx.drawImage(vignette, 0, 0);
    },

    /** Red edges, amount from 0 (none) to 1 (just hit). */
    drawHurt(ctx, amount) {
      if (!hurt || amount <= 0) return;
      ctx.globalAlpha = Math.min(1, amount);
      ctx.drawImage(hurt, 0, 0);
      ctx.globalAlpha = 1;
    },
  };
}
