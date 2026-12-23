// Camera following the hero with slight smoothing. Pure, testable without a browser.

export function createCamera(x = 0, y = 0) {
  return { x, y, prevX: x, prevY: y };
}

/** Moves the camera one simulation step towards its target (exponential follow). */
export function updateCamera(camera, targetX, targetY, followRate, dt) {
  camera.prevX = camera.x;
  camera.prevY = camera.y;
  const k = 1 - Math.exp(-followRate * dt);
  camera.x += (targetX - camera.x) * k;
  camera.y += (targetY - camera.y) * k;
}

export function snapCamera(camera, x, y) {
  camera.x = camera.prevX = x;
  camera.y = camera.prevY = y;
}

/**
 * Top-left corner of the view, in whole pixels, for rendering.
 *
 * Hero and camera are rounded together: the hero position is rounded, then the
 * camera-to-hero offset. At constant speed that offset does not change, so the
 * hero sprite never jitters back and forth by one pixel.
 *
 * @param {number} alpha interpolation factor between the last two steps
 */
export function cameraOrigin(camera, player, alpha, viewWidth, viewHeight, out = { x: 0, y: 0 }) {
  const px = player.prevX + (player.x - player.prevX) * alpha;
  const py = player.prevY + (player.y - player.prevY) * alpha;
  const cx = camera.prevX + (camera.x - camera.prevX) * alpha;
  const cy = camera.prevY + (camera.y - camera.prevY) * alpha;
  out.x = Math.round(px) + Math.round(cx - px) - Math.floor(viewWidth / 2);
  out.y = Math.round(py) + Math.round(cy - py) - Math.floor(viewHeight / 2);
  out.playerX = Math.round(px);
  out.playerY = Math.round(py);
  return out;
}
