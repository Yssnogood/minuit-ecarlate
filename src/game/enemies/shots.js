// Enemy projectiles (acolyte blood bolts). Bright red with a light outline
// on screen (GAME_DESIGN.md §7), so they never look like the hero's attacks.

import { createPool } from '../../core/pool.js';
import { damagePlayer } from '../combat/damage.js';

function createShot() {
  return { poolIndex: -1, x: 0, y: 0, prevX: 0, prevY: 0, vx: 0, vy: 0, life: 0, damage: 0, radius: 0, scale: 1, tried: [] };
}

export function createShotPool() {
  return createPool(createShot);
}

/**
 * @param {object} shot   { speed, damage, radius, lifetime } from data/enemies.js
 * @param {number} scale  elites fire bigger, harder-hitting bolts
 */
export function fireEnemyShot(game, x, y, angle, shot, scale = 1) {
  const s = game.shots.acquire();
  s.x = s.prevX = x;
  s.y = s.prevY = y;
  s.vx = Math.cos(angle) * shot.speed;
  s.vy = Math.sin(angle) * shot.speed;
  s.life = shot.lifetime;
  s.damage = shot.damage * scale;
  s.radius = shot.radius * scale;
  s.scale = scale;
  s.tried.length = 0; // weapons that already tried to break it (combat/parry.js)
  return s;
}

/** Moves the bolts; one touching the hero hurts her and disappears. */
export function updateShots(game, dt) {
  const { player } = game;
  const cx = player.x;
  const cy = player.y + player.hitbox.offsetY;
  const list = game.shots.active;
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    s.prevX = s.x;
    s.prevY = s.y;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    const dx = s.x - cx;
    const dy = s.y - cy;
    const reach = s.radius + player.hitbox.radius;
    if (player.alive && dx * dx + dy * dy < reach * reach) {
      damagePlayer(game, s.damage);
      game.shots.release(s);
    } else if (s.life <= 0) game.shots.release(s);
  }
}
