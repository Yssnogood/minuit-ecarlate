// Direction de déplacement à partir des commandes.

/**
 * Combine des touches directionnelles en un vecteur de longueur 0 ou 1.
 * Deux touches opposées s'annulent. La diagonale n'est pas plus rapide.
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
 * Vecteur analogique (joystick) : zone morte au centre, longueur bornée à 1,
 * et remise à l'échelle pour que la vitesse démarre à 0 au bord de la zone morte.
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
