// Ambiance de nuit : brume qui dérive, halo chaud autour de l'orbe, vignette.

import { createRng, hash2Float } from '../../core/rng.js';
import { context2d, createCanvas } from '../images.js';

/**
 * Texture de brume qui se répète sans couture, en pixels francs : bruit de valeur
 * périodique, puis quelques niveaux d'opacité seulement (pas de dégradé lisse).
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

  function buildVignette(width, height) {
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.hypot(cx, cy);
    const gradient = ctx.createRadialGradient(cx, cy, r * settings.vignette.inner, cx, cy, r);
    gradient.addColorStop(0, `rgba(${settings.vignette.color}, 0)`);
    gradient.addColorStop(1, `rgba(${settings.vignette.color}, ${settings.vignette.strength})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    return canvas;
  }

  return {
    resize(width, height) {
      vignette = buildVignette(width, height);
    },

    /** Brume ancrée dans le monde, qui dérive lentement avec le vent. */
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

    /** Halo additif (lumière de l'orbe de Lys). */
    drawGlow(ctx, x, y) {
      const previous = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(glow, Math.round(x - glow.width / 2), Math.round(y - glow.height / 2));
      ctx.globalCompositeOperation = previous;
    },

    drawVignette(ctx) {
      if (vignette) ctx.drawImage(vignette, 0, 0);
    },
  };
}
