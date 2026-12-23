// The hero being played: state and movement. No DOM access.

export function createPlayer(character, x = 0, y = 0) {
  return {
    characterId: character.id,
    spriteId: character.sprite,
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
    alive: true,
    hurtTimer: 0, // s of invulnerability left after a hit
    invincible: false, // debug only
    armor: 0, // damage removed from each hit (Thick Cape, milestone 3)
    damageMultiplier: 1,
    critChance: character.critChance,
    hitbox: { ...character.hitbox },
    facing: 1, // 1 = right, -1 = left
    moving: false,
    animTime: 0,
    distance: 0,
  };
}

/**
 * Advances the hero by one step.
 * @param {object} player
 * @param {{x: number, y: number}} direction vector of length ≤ 1
 * @param {number} dt step duration (s)
 * @param {{facingThreshold: number}} feel
 */
export function updatePlayer(player, direction, dt, feel) {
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

  if (player.hurtTimer > 0) player.hurtTimer -= dt;

  if (direction.x > feel.facingThreshold) player.facing = 1;
  else if (direction.x < -feel.facingThreshold) player.facing = -1;
}

/** Moves the hero without interpolation (teleport, start of a run). */
export function placePlayer(player, x, y) {
  player.x = player.prevX = x;
  player.y = player.prevY = y;
}
