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
    baseMaxHp: character.maxHp,
    speedMultiplier: 1, // debug only; passives use moveMultiplier
    maxHp: character.maxHp,
    hp: character.maxHp,
    alive: true,
    hurtTimer: 0, // s of invulnerability left after a hit
    invincible: false, // debug only
    // Derived from passives by game/player/stats.js
    armor: 0, // damage removed from each hit (min 1 taken)
    damageMultiplier: 1,
    cooldownMultiplier: 1,
    moveMultiplier: 1,
    areaMultiplier: character.areaMultiplier ?? 1,
    pickupMultiplier: 1,
    critChance: character.critChance,
    boons: [], // hero effects of shrine boons (game/progression/boons.js)
    revives: 0, // the Elixir of youth brings her back once
    shieldHp: 0, // damage the bubble shield can still absorb
    shieldTime: 0, // s before the bubble fades
    reviveHeal: 0, // share of max HP she comes back with
    // Last direction the hero moved in (aim of movement-aimed weapons)
    aimX: 1,
    aimY: 0,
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

  const speed = player.baseSpeed * player.speedMultiplier * player.moveMultiplier;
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

  if (player.moving) {
    const length = Math.hypot(direction.x, direction.y);
    player.aimX = direction.x / length;
    player.aimY = direction.y / length;
  }

  if (direction.x > feel.facingThreshold) player.facing = 1;
  else if (direction.x < -feel.facingThreshold) player.facing = -1;
}

/** Moves the hero without interpolation (teleport, start of a run). */
export function placePlayer(player, x, y) {
  player.x = player.prevX = x;
  player.y = player.prevY = y;
}
