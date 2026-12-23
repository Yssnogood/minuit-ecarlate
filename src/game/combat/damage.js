// Damage dealt to enemies and to the hero. Every visible consequence (flash,
// number, particles, death) is reported through game.events for the renderer
// and, later, the audio.

import { dropChest } from '../progression/chests.js';
import { dropGem } from '../progression/gems.js';
import { applyElement, elementKnockback, elementMultiplier } from '../powers/elements.js';

/**
 * Takes health off an enemy and handles its death. No crit, no knockback, no
 * element: the building block of every other kind of damage (burn ticks…).
 * @param {?string} sourceId  weapon id, for the end-of-run stats (null: not counted)
 * @returns {number} damage dealt
 */
export function hurtEnemy(game, enemy, amount, sourceId, crit = false, flash = true) {
  if (enemy.dead || enemy.intangible) return 0;
  enemy.hp -= amount;
  if (flash) enemy.flash = game.rules.combat.hitFlash;
  if (sourceId) game.stats.damageByPower[sourceId] = (game.stats.damageByPower[sourceId] ?? 0) + amount;
  game.events.push({ type: 'hit', x: enemy.x, y: enemy.y - enemy.radius * 2, value: amount, crit });

  if (enemy.hp <= 0) {
    enemy.dead = true;
    game.stats.kills++;
    game.events.push({ type: 'kill', x: enemy.x, y: enemy.y, enemy: enemy.def.id, elite: enemy.elite });
    dropGem(game, enemy.x, enemy.y - 2, enemy.xp);
    if (enemy.elite) dropChest(game, enemy.x, enemy.y);
  }
  return amount;
}

/**
 * Hits an enemy with a power: hero multipliers, element, crit, knockback.
 * @param {object} game
 * @param {object} enemy
 * @param {object} power      power instance (stats, def)
 * @param {number} dirX       push direction (normalized)
 * @param {number} dirY
 * @param {number} [scale=1]  fraction of the power's damage (explosions, chains…)
 * @param {boolean} [secondary=false] set for hits caused by another hit, so
 *                            a lightning jump never jumps again
 * @returns {number} damage actually dealt
 */
export function damageEnemy(game, enemy, power, dirX, dirY, scale = 1, secondary = false) {
  if (enemy.dead || enemy.intangible) return 0;
  const { combat, elements } = game.rules;
  const { player } = game;
  const element = power.def.element;

  let amount = power.stats.damage * scale * player.damageMultiplier * elementMultiplier(elements, element, enemy.def);
  const crit = game.rng.chance(player.critChance);
  if (crit) amount *= combat.critMultiplier;
  amount = Math.max(1, Math.round(amount));

  const push = combat.knockback.speed * elementKnockback(elements, element) * (1 - enemy.knockbackResist);
  enemy.kbx += dirX * push;
  enemy.kby += dirY * push;

  hurtEnemy(game, enemy, amount, power.def.id, crit);
  applyElement(game, power, enemy, amount, secondary);
  return amount;
}

/**
 * Hits the hero, unless still invulnerable from the previous hit.
 * @returns {boolean} true if the hit landed
 */
export function damagePlayer(game, amount) {
  const { player } = game;
  // Nothing hurts her once the Countess has fallen and the sun is rising.
  if (player.hurtTimer > 0 || player.invincible || !player.alive || game.ending) return false;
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

/** Heals the hero (never above max HP). */
export function healPlayer(game, amount) {
  const { player } = game;
  if (!player.alive) return;
  const before = player.hp;
  player.hp = Math.min(player.maxHp, player.hp + amount);
  if (player.hp > before) game.events.push({ type: 'heal', x: player.x, y: player.y - 24, value: Math.round(player.hp - before) });
}
