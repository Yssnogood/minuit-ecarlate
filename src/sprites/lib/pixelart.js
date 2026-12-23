// Pixel art in code, without the DOM: a sprite is described by character grids
// (one letter = one palette colour, '.' = transparent), stacked in layers,
// given an automatic outline, then turned into RGBA pixels.

const TRANSPARENT = '.';

/**
 * Stacks layers into a w × h grid.
 * @param {number} width
 * @param {number} height
 * @param {Array<{rows: string[], x?: number, y?: number}>} parts in stacking order
 * @returns {string[][]} [y][x] grid of characters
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

/** '#rgb', '#rrggbb' or '#rrggbbaa' → [r, g, b, a] */
export function parseColor(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255;
  return [r, g, b, a];
}

// Neighbours checked for the outline: below, above, left, right.
const NEIGHBOURS = [
  [0, 1],
  [0, -1],
  [-1, 0],
  [1, 0],
];

/**
 * Turns a grid into an RGBA image, with an automatic outline.
 *
 * Outline modes:
 * - 'none'     no outline
 * - 'uniform'  a single colour (outline.color)
 * - 'colored'  colour depends on the touched area (outline.colors[key]), else outline.color
 * - 'selout'   like 'colored', but top (lit) edges use outline.light[key]
 *
 * Keys listed in outline.ignore (halos, glows) get no outline.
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
        if (hex === undefined) throw new Error(`Unknown colour "${ch}" at (${x}, ${y})`);
        put(x, y, hex);
        continue;
      }
      if (outline.mode === 'none') continue;

      // Empty pixel (or halo touching the sprite): outline if it touches a solid area.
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

/** Horizontally mirrored copy of an RGBA image. */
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

/** Shortcut: one grid, one outline, one image. */
export function sprite(rows, palette, outline) {
  const width = Math.max(...rows.map((r) => r.length));
  return rasterize(compose(width, rows.length, [{ rows }]), palette, outline);
}

/** Same, with a 1 px transparent margin to make room for the outline. */
export function outlinedSprite(rows, palette, outline) {
  const width = Math.max(...rows.map((r) => r.length)) + 2;
  return rasterize(compose(width, rows.length + 2, [{ rows, x: 1, y: 1 }]), palette, outline);
}

/** Same shape filled with one colour (hit flash, silhouettes). Keeps alpha. */
export function silhouette(image, hex = '#ffffff') {
  const [r, g, b] = parseColor(hex);
  const out = new Uint8ClampedArray(image.data.length);
  for (let i = 0; i < out.length; i += 4) {
    if (image.data[i + 3] === 0) continue;
    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = image.data[i + 3];
  }
  return { width: image.width, height: image.height, data: out };
}
