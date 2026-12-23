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

/** A rectangle cut out of an RGBA image. */
export function crop(image, left, top, width, height) {
  const out = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const from = ((top + y) * image.width + left) * 4;
    out.set(image.data.subarray(from, from + width * 4), y * width * 4);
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

/**
 * Same image pulled towards one colour, keeping its shading: each pixel is
 * mixed by `amount` with the colour scaled by the pixel's brightness. Used
 * for status tints (frozen, burning, poisoned…). Keeps alpha.
 */
export function tint(image, hex, amount) {
  const [r, g, b] = parseColor(hex);
  const out = new Uint8ClampedArray(image.data.length);
  for (let i = 0; i < out.length; i += 4) {
    const a = image.data[i + 3];
    if (a === 0) continue;
    const sr = image.data[i];
    const sg = image.data[i + 1];
    const sb = image.data[i + 2];
    const light = 0.45 + ((0.299 * sr + 0.587 * sg + 0.114 * sb) / 255) * 0.85;
    out[i] = sr + (Math.min(255, r * light) - sr) * amount;
    out[i + 1] = sg + (Math.min(255, g * light) - sg) * amount;
    out[i + 2] = sb + (Math.min(255, b * light) - sb) * amount;
    out[i + 3] = a;
  }
  return { width: image.width, height: image.height, data: out };
}

/**
 * Rotates an image by `angle` radians, nearest neighbour (no blur, no new
 * colours). The result is square, large enough for any angle, and keeps the
 * image centre in its centre.
 */
export function rotate(image, angle) {
  const size = Math.ceil(Math.hypot(image.width, image.height)) | 1;
  const out = new Uint8ClampedArray(size * size * 4);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const half = size / 2;
  const cx = image.width / 2;
  const cy = image.height / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Inverse rotation of the output pixel centre into the source.
      const dx = x + 0.5 - half;
      const dy = y + 0.5 - half;
      const sx = Math.floor(cos * dx + sin * dy + cx);
      const sy = Math.floor(-sin * dx + cos * dy + cy);
      if (sx < 0 || sy < 0 || sx >= image.width || sy >= image.height) continue;
      const src = (sy * image.width + sx) * 4;
      const dst = (y * size + x) * 4;
      out[dst] = image.data[src];
      out[dst + 1] = image.data[src + 1];
      out[dst + 2] = image.data[src + 2];
      out[dst + 3] = image.data[src + 3];
    }
  }
  return { width: size, height: size, data: out };
}

/** Image enlarged by a whole factor, each pixel becoming a square (stays crisp). */
export function scale(image, factor) {
  const width = image.width * factor;
  const height = image.height * factor;
  const out = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const sy = Math.floor(y / factor);
    for (let x = 0; x < width; x++) {
      const src = (sy * image.width + Math.floor(x / factor)) * 4;
      const dst = (y * width + x) * 4;
      out[dst] = image.data[src];
      out[dst + 1] = image.data[src + 1];
      out[dst + 2] = image.data[src + 2];
      out[dst + 3] = image.data[src + 3];
    }
  }
  return { width, height, data: out };
}

/**
 * Adds a 1 px outline of one colour around the opaque pixels of an image.
 * The result is 2 px wider and taller (the image moves by 1 px).
 */
export function outline(image, hex) {
  const [r, g, b, a] = parseColor(hex);
  const width = image.width + 2;
  const height = image.height + 2;
  const out = new Uint8ClampedArray(width * height * 4);
  const opaque = (x, y) => x >= 0 && y >= 0 && x < image.width && y < image.height && image.data[(y * image.width + x) * 4 + 3] > 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dst = (y * width + x) * 4;
      const sx = x - 1;
      const sy = y - 1;
      if (opaque(sx, sy)) {
        const src = (sy * image.width + sx) * 4;
        out[dst] = image.data[src];
        out[dst + 1] = image.data[src + 1];
        out[dst + 2] = image.data[src + 2];
        out[dst + 3] = image.data[src + 3];
      } else if (NEIGHBOURS.some(([dx, dy]) => opaque(sx + dx, sy + dy))) {
        out[dst] = r;
        out[dst + 1] = g;
        out[dst + 2] = b;
        out[dst + 3] = a;
      }
    }
  }
  return { width, height, data: out };
}
