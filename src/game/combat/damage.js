// Damage dealt to enemies and to the hero. Every visible consequence (flash,
// number, particles, death) is reported through game.events for the renderer
// and, later, the audio.

import { elementKnockback, elementMultiplier } from '../powers/elements.js';

/**
 * Hits an enemy with a power.
 * @param {object} game
 * @param {object} enemy
 * @param {object} power  power instance (stats, def)
 * @param {number} dirX   push direction (normalized)
 * @param {number} dirY
 * @returns {number} damage actually dealt
 */
export function damageEnemy(game, enemy, power, dirX, dirY) {
  if (enemy.dead) return 0;
  const { combat, elements } = game.rules;
  const { player } = game;
  const element = power.def.element;

  let amount = power.stats.damage * player.damageMultiplier * elementMultiplier(elements, element, enemy.def);
  const crit = game.rng.chance(player.critChance);
  if (crit) amount *= combat.critMultiplier;
  amount = Math.max(1, Math.round(amount));

  enemy.hp -= amount;
  enemy.flash = combat.hitFlash;
  const push = combat.knockback.speed * elementKnockback(elements, element) * (1 - enemy.def.knockbackResist);
  enemy.kbx += dirX * push;
  enemy.kby += dirY * push;

  game.stats.damageByPower[power.def.id] = (game.stats.damageByPower[power.def.id] ?? 0) + amount;
  game.events.push({ type: 'hit', x: enemy.x, y: enemy.y - enemy.def.radius * 2, value: amount, crit });

  if (enemy.hp <= 0) {
    enemy.dead = true;
    game.stats.kills++;
    game.events.push({ type: 'kill', x: enemy.x, y: enemy.y, enemy: enemy.def.id });
  }
  return amount;
}

/**
 * Hits the hero, unless still invulnerable from the previous hit.
 * @returns {boolean} true if the hit landed
 */
export function damagePlayer(game, amount) {
  const { player } = game;
  if (player.hurtTimer > 0 || player.invincible || !player.alive) return false;
  const taken = Math.max(1, Math.round(amount - player.armor));
  player.hp = Math.max(0, player.hp - taken);
  player.hurtTimer = game.rules.combat.invulnerability;
  game.events.push({ type: 'hurt', x: player.x, y: player.y - 24, value: taken });
  if (player.hp <= 0) {
    player.alive = false;
    game.over = true;
    game.events.push({ type: 'death', x: player.x, y: player.y });
  }
  return true;
}
