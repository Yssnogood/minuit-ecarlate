// Plaine sans bord, générée par morceaux carrés. Tout dépend de la graine et des
// coordonnées du morceau : revenir au même endroit redonne exactement le même décor.
// Pas de DOM ici : on produit des données, le rendu les dessine.

import { createRng, hash2, hash2Float } from '../../core/rng.js';

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const smoothstep = (t) => t * t * (3 - 2 * t);

/**
 * Calcule la teinte du sol (0, 1 ou 2) de chaque pixel d'un rectangle du monde.
 * Bruit de valeur à deux échelles, puis tramage ordonné pour un rendu pixel art.
 * Le résultat ne dépend que des coordonnées du monde : pas de couture entre morceaux.
 *
 * @returns {Uint8Array} teintes, ligne par ligne
 */
export function fillGroundTones(seed, x0, y0, width, height, ground, out = new Uint8Array(width * height)) {
  const field = new Float32Array(width * height);
  const layers = [
    { scale: ground.largeScale, weight: ground.largeWeight, seed: (seed ^ 0x9e3779b9) >>> 0 },
    { scale: ground.smallScale, weight: 1 - ground.largeWeight, seed: (seed ^ 0x7f4a7c15) >>> 0 },
  ];

  for (const layer of layers) {
    const s = layer.scale;
    const lx0 = Math.floor(x0 / s);
    const ly0 = Math.floor(y0 / s);
    const lx1 = Math.floor((x0 + width - 1) / s) + 1;
    const ly1 = Math.floor((y0 + height - 1) / s) + 1;
    const lw = lx1 - lx0 + 1;
    const lattice = new Float32Array(lw * (ly1 - ly0 + 1));
    for (let ly = ly0; ly <= ly1; ly++) {
      for (let lx = lx0; lx <= lx1; lx++) {
        lattice[(ly - ly0) * lw + (lx - lx0)] = hash2Float(layer.seed, lx, ly);
      }
    }

    for (let y = 0; y < height; y++) {
      const fy = (y0 + y) / s;
      const iy = Math.floor(fy);
      const ty = smoothstep(fy - iy);
      const row0 = (iy - ly0) * lw;
      const row1 = row0 + lw;
      for (let x = 0; x < width; x++) {
        const fx = (x0 + x) / s;
        const ix = Math.floor(fx);
        const tx = smoothstep(fx - ix);
        const i = ix - lx0;
        const top = lattice[row0 + i] + (lattice[row0 + i + 1] - lattice[row0 + i]) * tx;
        const bottom = lattice[row1 + i] + (lattice[row1 + i + 1] - lattice[row1 + i]) * tx;
        field[y * width + x] += (top + (bottom - top) * ty) * layer.weight;
      }
    }
  }

  const [t0, t1] = ground.thresholds;
  for (let y = 0; y < height; y++) {
    const wy = y0 + y;
    for (let x = 0; x < width; x++) {
      const wx = x0 + x;
      const bayer = BAYER4[((wy & 3) << 2) | (wx & 3)] / 16 - 15 / 32;
      const v = field[y * width + x] + bayer * ground.dither;
      out[y * width + x] = v < t0 ? 0 : v < t1 ? 1 : 2;
    }
  }
  return out;
}

/** Teinte d'un seul pixel du monde. */
export function groundToneAt(seed, wx, wy, ground) {
  return fillGroundTones(seed, wx, wy, 1, 1, ground)[0];
}

function weightedPick(rng, entries) {
  let total = 0;
  for (const [, w] of entries) total += w;
  let r = rng.next() * total;
  for (const [kind, w] of entries) {
    r -= w;
    if (r < 0) return kind;
  }
  return entries[entries.length - 1][0];
}

/** Index du morceau qui contient une coordonnée du monde. */
export function chunkIndex(value, chunkSize) {
  return Math.floor(value / chunkSize);
}

/**
 * Décor d'un morceau : grands éléments (triés en profondeur au rendu)
 * et petits détails (peints dans le sol).
 *
 * @returns {{cx: number, cy: number, props: Array<{kind: string, x: number, y: number}>,
 *            details: Array<{kind: string, x: number, y: number}>}}
 */
export function generateChunk(seed, cx, cy, terrain, chunkSize) {
  const rng = createRng(hash2((seed ^ 0x51ed270b) >>> 0, cx, cy));
  const x0 = cx * chunkSize;
  const y0 = cy * chunkSize;
  const m = terrain.edgeMargin;
  const props = [];
  const details = [];
  const blocked = []; // rectangles interdits aux éléments isolés

  const nearSpawn = (x, y) => Math.hypot(x, y) < terrain.spawnClearRadius;
  const inBlocked = (x, y) =>
    blocked.some((r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
  const tooClose = (x, y) =>
    props.some((p) => Math.abs(p.x - x) < terrain.minSpacing && Math.abs(p.y - y) < terrain.minSpacing);

  // Petit cimetière clôturé
  const g = terrain.graveyard;
  if (rng.chance(g.chance)) {
    const cols = rng.int(g.cols[0], g.cols[1]);
    const rows = rng.int(g.rows[0], g.rows[1]);
    const w = (cols - 1) * g.spacingX;
    const h = (rows - 1) * g.spacingY;
    const fm = g.fenceMargin;
    const room = chunkSize - 2 * m - 2 * fm;
    const gx = Math.round(x0 + m + fm + rng.range(0, Math.max(0, room - w)));
    const gy = Math.round(y0 + m + fm + 12 + rng.range(0, Math.max(0, room - h - 12)));
    const rect = { x0: gx - fm - 8, x1: gx + w + fm + 8, y0: gy - fm - 20, y1: gy + h + fm + 8 };
    const clearOfSpawn = !nearSpawn(Math.max(rect.x0, Math.min(0, rect.x1)), Math.max(rect.y0, Math.min(0, rect.y1)));

    if (clearOfSpawn) {
      blocked.push(rect);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (rng.chance(g.missingChance)) continue;
          props.push({
            kind: weightedPick(rng, g.kinds),
            x: gx + c * g.spacingX + rng.int(-g.jitter, g.jitter),
            y: gy + r * g.spacingY + rng.int(-1, 1),
          });
        }
      }
      // Clôture : rangée du fond, puis rangée de devant avec une entrée au milieu.
      const fx0 = gx - fm;
      const segments = Math.ceil((w + 2 * fm) / g.fenceSegment);
      const gateStart = Math.floor((segments - g.gateWidth) / 2);
      const fenceRows = [gy - fm, gy + h + fm];
      fenceRows.forEach((fy, rowIndex) => {
        for (let i = 0; i < segments; i++) {
          const isGate = rowIndex === 1 && i >= gateStart && i < gateStart + g.gateWidth;
          if (isGate) continue;
          // Juste avant l'entrée, un poteau seul : pas de traverse au-dessus du passage.
          const nextIsGate = rowIndex === 1 && i + 1 === gateStart;
          props.push({ kind: nextIsGate ? 'fencePost' : 'fence', x: fx0 + i * g.fenceSegment, y: fy });
        }
        props.push({ kind: 'fencePost', x: fx0 + segments * g.fenceSegment, y: fy });
      });
    }
  }

  // Éléments isolés
  const s = terrain.scattered;
  const count = rng.int(s.count[0], s.count[1]);
  for (let i = 0; i < count; i++) {
    for (let attempt = 0; attempt < 6; attempt++) {
      const x = Math.round(x0 + m + rng.next() * (chunkSize - 2 * m));
      const y = Math.round(y0 + m + rng.next() * (chunkSize - 2 * m));
      if (nearSpawn(x, y) || inBlocked(x, y) || tooClose(x, y)) continue;
      props.push({ kind: weightedPick(rng, s.kinds), x, y });
      break;
    }
  }

  // Petits détails du sol
  const dm = terrain.detailMargin;
  for (const [kind, average] of Object.entries(terrain.details)) {
    const n = Math.floor(average) + (rng.chance(average % 1) ? 1 : 0);
    for (let i = 0; i < n; i++) {
      details.push({
        kind,
        x: Math.round(x0 + dm + rng.next() * (chunkSize - 2 * dm)),
        y: Math.round(y0 + dm + rng.next() * (chunkSize - 2 * dm)),
      });
    }
  }

  return { cx, cy, props, details };
}
