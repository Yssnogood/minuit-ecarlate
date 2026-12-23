// Caméra qui suit le joueur avec un léger amorti. Pure, testable sans navigateur.

export function createCamera(x = 0, y = 0) {
  return { x, y, prevX: x, prevY: y };
}

/** Avance la caméra d'un pas de logique vers la cible (rattrapage exponentiel). */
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
 * Coin haut-gauche de la vue, en pixels entiers, pour le rendu.
 *
 * Le joueur et la caméra sont arrondis ensemble : on arrondit la position du
 * joueur, puis l'écart caméra-joueur. À vitesse constante l'écart ne bouge pas,
 * donc le sprite du joueur ne tremble pas d'un pixel à l'autre.
 *
 * @param {number} alpha facteur d'interpolation entre les deux derniers pas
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
