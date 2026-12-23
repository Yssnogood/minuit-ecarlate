// Movement direction from player input, as a vector of length 0 to 1.

/**
 * Combines directional keys into a vector of length 0 or 1.
 * Opposite keys cancel out. Diagonals are not faster.
 */
export function directionFromKeys(up, down, left, right, out = { x: 0, y: 0 }) {
  const x = (right ? 1 : 0) - (left ? 1 : 0);
  const y = (down ? 1 : 0) - (up ? 1 : 0);
  if (x !== 0 && y !== 0) {
    out.x = x * Math.SQRT1_2;
    out.y = y * Math.SQRT1_2;
  } else {
    out.x = x;
    out.y = y;
  }
  return out;
}

/**
 * Analog vector (joystick): dead zone in the middle, length capped at 1,
 * rescaled so speed starts from 0 at the edge of the dead zone.
 */
export function analogDirection(dx, dy, deadZone, out = { x: 0, y: 0 }) {
  const length = Math.hypot(dx, dy);
  if (length <= deadZone || length === 0) {
    out.x = 0;
    out.y = 0;
    return out;
  }
  const clamped = Math.min(length, 1);
  const scaled = (clamped - deadZone) / (1 - deadZone);
  out.x = (dx / length) * scaled;
  out.y = (dy / length) * scaled;
  return out;
}
