// Outils de pixel art en code, sans DOM : on décrit un sprite par des grilles de
// caractères (une lettre = une couleur de la palette, '.' = transparent),
// on les superpose, on ajoute un contour automatique, puis on produit des pixels RGBA.

const TRANSPARENT = '.';

/**
 * Superpose des calques dans une grille w × h.
 * @param {number} width
 * @param {number} height
 * @param {Array<{rows: string[], x?: number, y?: number}>} parts dans l'ordre d'empilement
 * @returns {string[][]} grille [y][x] de caractères
 */
export function compose(width, height, parts) {
  const grid = Array.from({ length: height }, () => new Array(width).fill(TRANSPARENT));
  for (const part of parts) {
    const ox = part.x ?? 0;
    const oy = part.y ?? 0;
    part.rows.forEach((row, r) => {
      const gy = oy + r;
      if (gy < 0 || gy >= height) return;
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === TRANSPARENT || ch === ' ') continue;
        const gx = ox + c;
        if (gx >= 0 && gx < width) grid[gy][gx] = ch;
      }
    });
  }
  return grid;
}

/** '#rgb', '#rrggbb' ou '#rrggbbaa' → [r, g, b, a] */
export function parseColor(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255;
  return [r, g, b, a];
}

// Voisins examinés pour le contour : bas, haut, gauche, droite.
const NEIGHBOURS = [
  [0, 1],
  [0, -1],
  [-1, 0],
  [1, 0],
];

/**
 * Transforme une grille en image RGBA, avec contour automatique.
 *
 * Modes de contour :
 * - 'none'     : aucun contour
 * - 'uniform'  : une seule couleur (outline.color)
 * - 'colored'  : couleur selon la zone touchée (outline.colors[clé]), sinon outline.color
 * - 'selout'   : comme 'colored', mais les bords du haut (éclairés) prennent outline.light[clé]
 *
 * Les clés listées dans outline.ignore (halos, lueurs) ne reçoivent pas de contour.
 *
 * @returns {{width: number, height: number, data: Uint8ClampedArray}}
 */
export function rasterize(grid, palette, outline = { mode: 'none' }) {
  const height = grid.length;
  const width = grid[0].length;
  const data = new Uint8ClampedArray(width * height * 4);
  const ignore = new Set(outline.ignore ?? []);
  const colorCache = new Map();
  const rgba = (hex) => {
    if (!colorCache.has(hex)) colorCache.set(hex, parseColor(hex));
    return colorCache.get(hex);
  };
  const solid = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return null;
    const ch = grid[y][x];
    return ch === TRANSPARENT || ignore.has(ch) ? null : ch;
  };
  const put = (x, y, hex) => {
    const [r, g, b, a] = rgba(hex);
    const i = (y * width + x) * 4;
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = a;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ch = grid[y][x];
      if (ch !== TRANSPARENT && !(ignore.has(ch) && outline.mode !== 'none' && touchesSolid(x, y))) {
        const hex = palette[ch];
        if (hex === undefined) throw new Error(`Couleur inconnue « ${ch} » en (${x}, ${y})`);
        put(x, y, hex);
        continue;
      }
      if (outline.mode === 'none') continue;

      // Pixel vide (ou halo collé au sprite) : contour s'il touche une zone pleine.
      for (const [dx, dy] of NEIGHBOURS) {
        const key = solid(x + dx, y + dy);
        if (!key) continue;
        let hex = outline.color;
        if (outline.mode === 'colored' || outline.mode === 'selout') {
          hex = outline.colors?.[key] ?? outline.color;
        }
        if (outline.mode === 'selout' && dy === 1) {
          hex = outline.light?.[key] ?? hex;
        }
        put(x, y, hex);
        break;
      }
    }
  }
  return { width, height, data };

  function touchesSolid(x, y) {
    return NEIGHBOURS.some(([dx, dy]) => solid(x + dx, y + dy));
  }
}

/** Copie miroir horizontale d'une image RGBA. */
export function flipHorizontal(image) {
  const { width, height, data } = image;
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = (y * width + (width - 1 - x)) * 4;
      out[dst] = data[src];
      out[dst + 1] = data[src + 1];
      out[dst + 2] = data[src + 2];
      out[dst + 3] = data[src + 3];
    }
  }
  return { width, height, data: out };
}

/** Raccourci : une seule grille, un contour, une image. */
export function sprite(rows, palette, outline) {
  const width = Math.max(...rows.map((r) => r.length));
  return rasterize(compose(width, rows.length, [{ rows }]), palette, outline);
}

/** Variante avec une marge transparente de 1 px pour laisser la place au contour. */
export function outlinedSprite(rows, palette, outline) {
  const width = Math.max(...rows.map((r) => r.length)) + 2;
  return rasterize(compose(width, rows.length + 2, [{ rows, x: 1, y: 1 }]), palette, outline);
}
