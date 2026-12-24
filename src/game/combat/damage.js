// Damage dealt to enemies and to the hero. Every visible consequence (flash,
// number, particles, death) is reported through game.events for the renderer
// and the audio.

import { spawnEnemy } from '../enemies/enemies.js';
import { recordGrave } from '../enemies/necromancer.js';
import { dropChest } from '../progression/chests.js';
import { dropOnKill } from '../progression/drops.js';
import { dropGem } from '../progression/gems.js';
import { applyElements, elementKnockback, elementMultiplier } from '../powers/elements.js';
import { finishReaction, findReaction } from './reactions.js';

/**
 * Kinds of hits on an enemy. Only direct hits and lightning jumps may
 * trigger a reaction (EXTENSION_V1-5.md §2); only direct hits may jump.
 */
export const HIT = Object.freeze({
  direct: 0, // a weapon's own hit: slash, projectile, bolt, explosion, chain
  jump: 1, // a lightning jump (never jumps again)
  tick: 2, // a zone hurting what stands in it, again and again
  reaction: 3, // caused by a reaction (never triggers another)
});

/**
 * Takes health off an enemy and handles its death. No crit, no knockback, no
 * element: the building block of every other kind of damage (burn ticks…).
 * @param {?string} sourceId  weapon id, for the end-of-run stats (null: not counted)
 * @returns {number} damage dealt
 */
export function hurtEnemy(game, enemy, amount, sourceId, crit = false, flash = true) {
  if (enemy.dead || enemy.intangible) return 0;
  enemy.hp -= amount;
  enemy.struck = true;
  if (flash) enemy.flash = game.rules.combat.hitFlash;
  if (sourceId) game.stats.damageByPower[sourceId] = (game.stats.damageByPower[sourceId] ?? 0) + amount;
  game.events.push({ type: 'hit', x: enemy.x, y: enemy.y - enemy.radius * 2, value: amount, crit });

  if (enemy.hp <= 0) {
    enemy.dead = true;
    game.stats.kills++;
    game.events.push({ type: 'kill', x: enemy.x, y: enemy.y, enemy: enemy.def.id, elite: enemy.elite });
    dropGem(game, enemy.x, enemy.y - 2, enemy.xp);
    if (enemy.elite || enemy.def.dropsChest) dropChest(game, enemy.x, enemy.y);
    dropOnKill(game, enemy.x + 6, enemy.y);
    if (enemy.def.raisable) recordGrave(game, enemy);
    if (enemy.def.split) splitEnemy(game, enemy);
  }
  return amount;
}

/** A blood slime bursts into smaller ones. */
function splitEnemy(game, enemy) {
  const { into, count, spread } = enemy.def.split;
  const def = game.rules.enemies[into];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + game.rng.range(-0.5, 0.5);
    spawnEnemy(game, def, enemy.x + Math.cos(angle) * spread, enemy.y + Math.sin(angle) * spread);
  }
  game.events.push({ type: 'split', x: enemy.x, y: enemy.y });
}

/**
 * Share of a hit a haunted armour lets through: its shield takes most of
 * the projectiles and slashes that come at it from the front.
 */
function armorShare(game, enemy, power, dirX, dirY) {
  const armor = enemy.def.armor;
  if (!armor || !armor.blocks.includes(power.def.shape)) return 1;
  // The hit travels along (dirX, dirY): it comes from the front when it
  // flies against the way the armour faces.
  const against = -(dirX * enemy.dirX + dirY * enemy.dirY);
  if (against < Math.cos(armor.frontAngle)) return 1;
  game.events.push({ type: 'clang', x: enemy.x, y: enemy.y - enemy.radius * 2 });
  return armor.front;
}

/**
 * Hits an enemy with a power: hero multipliers, elements, reaction, crit,
 * knockback.
 * @param {object} game
 * @param {object} enemy
 * @param {object} power      power instance (stats, def, elements)
 * @param {number} dirX       push direction (normalized)
 * @param {number} dirY
 * @param {number} [scale=1]  fraction of the power's damage (explosions, chains…)
 * @param {number} [kind=HIT.direct] see HIT
 * @param {string[]} [elements=power.elements] elements of this hit (a botched
 *                            potion picks its own on every throw)
 * @returns {number} damage actually dealt
 */
export function damageEnemy(game, enemy, power, dirX, dirY, scale = 1, kind = HIT.direct, elements = power.elements) {
  if (enemy.dead || enemy.intangible) return 0;
  const { combat } = game.rules;
  const { player } = game;

  const reaction = kind <= HIT.jump ? findReaction(game, enemy, elements) : null;

  let amount = power.stats.damage * scale * player.damageMultiplier * elementMultiplier(game, elements, enemy.def);
  if (reaction === 'thermalShock') amount *= game.rules.reactions.thermalShock.multiplier;
  amount *= armorShare(game, enemy, power, dirX, dirY);
  const crit = game.rng.chance(player.critChance + (power.stats.critBonus ?? 0));
  if (crit) amount *= combat.critMultiplier;
  amount = Math.max(1, Math.round(amount));

  const push =
    combat.knockback.speed * elementKnockback(game.rules.elements, elements) * (power.stats.knockback ?? 1) * (1 - enemy.knockbackResist);
  enemy.kbx += dirX * push;
  enemy.kby += dirY * push;

  hurtEnemy(game, enemy, amount, power.def.id, crit);
  // A thermal shock consumes burn and chill: this hit sets neither again.
  applyElements(game, power, enemy, amount, kind, elements, reaction === 'thermalShock');
  if (reaction) finishReaction(game, reaction, enemy, power, scale);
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
  let taken = Math.max(1, Math.round(amount - player.armor));
  if (player.shieldHp > 0) {
    // The bubble shield soaks the hit first (EXTENSION_V1-5.md §6).
    const soaked = Math.min(player.shieldHp, taken);
    player.shieldHp -= soaked;
    taken -= soaked;
    if (player.shieldHp <= 0) {
      player.shieldTime = 0;
      game.events.push({ type: 'shieldBreak', x: player.x, y: player.y });
    }
    if (taken <= 0) {
      player.hurtTimer = game.rules.combat.invulnerability;
      game.events.push({ type: 'shieldHit', x: player.x, y: player.y });
      return true;
    }
  }
  player.hp = Math.max(0, player.hp - taken);
  player.hurtTimer = game.rules.combat.invulnerability;
  game.events.push({ type: 'hurt', x: player.x, y: player.y - 24, value: taken });
  if (player.hp <= 0 && player.revives > 0) {
    // The Elixir of youth: back on her feet once, briefly untouchable.
    player.revives--;
    player.hp = Math.max(1, Math.round(player.maxHp * player.reviveHeal));
    player.hurtTimer = game.rules.combat.reviveInvulnerability;
    game.events.push({ type: 'revive', x: player.x, y: player.y });
    return true;
  }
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
