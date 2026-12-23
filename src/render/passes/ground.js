// Dessin de la plaine : le sol de chaque morceau est peint une fois dans un canvas
// gardé en cache, les grands éléments sont renvoyés pour être triés avec les persos.

import { chunkIndex, fillGroundTones, generateChunk } from '../../game/world/terrain.js';
import { parseColor } from '../../sprites/lib/pixelart.js';
import { DETAILS, PROPS } from '../../sprites/world/props.js';
import { context2d, createCanvas, toCanvas } from '../images.js';

// Marge pour les éléments hauts dont la base est hors de la vue (arbres).
const PROP_MARGIN_X = 24;
const PROP_MARGIN_BOTTOM = 48;

export function createGroundPass({ seed, terrain, chunkSize, cacheSize }) {
  const chunks = new Map(); // "cx,cy" → { data, canvas }
  const toneColors = terrain.ground.colors.map(parseColor);
  const tones = new Uint8Array(chunkSize * chunkSize);
  const visibleProps = [];

  function getChunk(cx, cy, bake) {
    const key = `${cx},${cy}`;
    let chunk = chunks.get(key);
    if (chunk) {
      // Réinsertion : la Map garde l'ordre d'usage, le plus ancien sort en premier.
      chunks.delete(key);
      chunks.set(key, chunk);
    } else {
      chunk = { data: generateChunk(seed, cx, cy, terrain, chunkSize), canvas: null };
      chunks.set(key, chunk);
      if (chunks.size > cacheSize) chunks.delete(chunks.keys().next().value);
    }
    if (bake && !chunk.canvas) chunk.canvas = bakeGround(chunk.data);
    return chunk;
  }

  function bakeGround(data) {
    const x0 = data.cx * chunkSize;
    const y0 = data.cy * chunkSize;
    fillGroundTones(seed, x0, y0, chunkSize, chunkSize, terrain.ground, tones);

    const canvas = createCanvas(chunkSize, chunkSize);
    const ctx = context2d(canvas);
    const pixels = new ImageData(chunkSize, chunkSize);
    const out = pixels.data;
    for (let i = 0; i < tones.length; i++) {
      const [r, g, b] = toneColors[tones[i]];
      out[i * 4] = r;
      out[i * 4 + 1] = g;
      out[i * 4 + 2] = b;
      out[i * 4 + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);

    for (const d of data.details) {
      const img = toCanvas(DETAILS[d.kind]);
      ctx.drawImage(img, d.x - x0 - (img.width >> 1), d.y - y0 - img.height);
    }
    return canvas;
  }

  return {
    /** Peint le sol visible. view = { x, y, width, height } en pixels du monde. */
    drawGround(ctx, view) {
      const cx0 = chunkIndex(view.x, chunkSize);
      const cy0 = chunkIndex(view.y, chunkSize);
      const cx1 = chunkIndex(view.x + view.width - 1, chunkSize);
      const cy1 = chunkIndex(view.y + view.height - 1, chunkSize);
      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          const chunk = getChunk(cx, cy, true);
          ctx.drawImage(chunk.canvas, cx * chunkSize - view.x, cy * chunkSize - view.y);
        }
      }
    },

    /** Grands éléments visibles, à trier avec les persos. Le tableau est réutilisé. */
    collectProps(view) {
      visibleProps.length = 0;
      const left = view.x - PROP_MARGIN_X;
      const right = view.x + view.width + PROP_MARGIN_X;
      const top = view.y;
      const bottom = view.y + view.height + PROP_MARGIN_BOTTOM;
      const cx0 = chunkIndex(left, chunkSize);
      const cy0 = chunkIndex(top, chunkSize);
      const cx1 = chunkIndex(right, chunkSize);
      const cy1 = chunkIndex(bottom, chunkSize);
      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          for (const p of getChunk(cx, cy, false).data.props) {
            if (p.x >= left && p.x <= right && p.y >= top && p.y <= bottom) visibleProps.push(p);
          }
        }
      }
      return visibleProps;
    },

    /** Dessine un grand élément du décor (ancré en bas). */
    drawProp(ctx, prop, originX, originY) {
      const def = PROPS[prop.kind];
      const img = toCanvas(def.image);
      const x = def.anchor === 'left' ? prop.x - 1 : prop.x - (img.width >> 1);
      ctx.drawImage(img, x - originX, prop.y - img.height + 1 - originY);
    },

    get cachedChunks() {
      return chunks.size;
    },
  };
}
