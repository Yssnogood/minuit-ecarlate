// Hard-pixel shapes (no anti-aliasing), to stay true to the pixel-art style.

/** Circle outline, midpoint algorithm. */
export function strokeCircle(ctx, cx, cy, radius) {
  cx = Math.round(cx);
  cy = Math.round(cy);
  let x = Math.round(radius);
  let y = 0;
  let err = 1 - x;
  while (x >= y) {
    ctx.fillRect(cx + x, cy + y, 1, 1);
    ctx.fillRect(cx - x, cy + y, 1, 1);
    ctx.fillRect(cx + x, cy - y, 1, 1);
    ctx.fillRect(cx - x, cy - y, 1, 1);
    ctx.fillRect(cx + y, cy + x, 1, 1);
    ctx.fillRect(cx - y, cy + x, 1, 1);
    ctx.fillRect(cx + y, cy - x, 1, 1);
    ctx.fillRect(cx - y, cy - x, 1, 1);
    y++;
    if (err < 0) {
      err += 2 * y + 1;
    } else {
      x--;
      err += 2 * (y - x) + 1;
    }
  }
}

/** Filled disc, row by row. */
export function fillCircle(ctx, cx, cy, radius) {
  cx = Math.round(cx);
  cy = Math.round(cy);
  const r = Math.round(radius);
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8));
    ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}
