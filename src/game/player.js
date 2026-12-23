// Le personnage joué : état et déplacement. Aucune dépendance au DOM.

export function createPlayer(character, x = 0, y = 0) {
  return {
    characterId: character.id,
    x,
    y,
    prevX: x,
    prevY: y,
    vx: 0,
    vy: 0,
    baseSpeed: character.speed,
    speedMultiplier: 1,
    maxHp: character.maxHp,
    hp: character.maxHp,
    hitbox: { ...character.hitbox },
    facing: 1, // 1 = droite, -1 = gauche
    moving: false,
    animTime: 0,
    distance: 0,
  };
}

/**
 * Fait avancer le joueur d'un pas.
 * @param {object} player
 * @param {{x: number, y: number}} direction vecteur de longueur ≤ 1
 * @param {number} dt durée du pas (s)
 * @param {{facingThreshold: number}} tuning
 */
export function updatePlayer(player, direction, dt, tuning) {
  player.prevX = player.x;
  player.prevY = player.y;

  const speed = player.baseSpeed * player.speedMultiplier;
  player.vx = direction.x * speed;
  player.vy = direction.y * speed;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  const wasMoving = player.moving;
  player.moving = direction.x !== 0 || direction.y !== 0;
  if (player.moving !== wasMoving) player.animTime = 0;
  player.animTime += dt;
  player.distance += Math.hypot(player.vx, player.vy) * dt;

  if (direction.x > tuning.facingThreshold) player.facing = 1;
  else if (direction.x < -tuning.facingThreshold) player.facing = -1;
}

/** Place le joueur sans interpolation (téléportation, début de partie). */
export function placePlayer(player, x, y) {
  player.x = player.prevX = x;
  player.y = player.prevY = y;
}
