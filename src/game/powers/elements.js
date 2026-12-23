// Element effects on a hit (GAME_DESIGN.md §4, EXTENSION_V1-5.md §1-2).
// Values come from data/elements.js. A hit may carry several elements: each
// one applies its own effect.

import { damageEnemy, HIT } from '../combat/damage.js';
import { nearestEnemy } from './targeting.js';

/** Damage multiplier of a hit's elements against an enemy. */
export function elementMultiplier(game, elementIds, enemyDef) {
  const { elements } = game.rules;
  const bloodMoon = game.night.phase === 'active';
  let multiplier = 1;
  for (const id of elementIds) {
    const element = elements[id];
    if (!element) continue;
    if (element.bonusVsTags) for (const tag of enemyDef.tags) multiplier *= element.bonusVsTags[tag] ?? 1;
    if (bloodMoon && element.bloodMoonBonus) multiplier *= element.bloodMoonBonus;
  }
  return multiplier;
}

/** Knockback multiplier of a hit: the strongest of its elements. */
export function elementKnockback(elements, elementIds) {
  let knockback = 0;
  for (const id of elementIds) knockback = Math.max(knockback, elements[id]?.knockback ?? 1);
  return elementIds.length ? knockback : 1;
}

/** Slows an enemy (keeps the stronger of two slows). */
export function slowEnemy(enemy, amount, duration) {
  if (enemy.slowTimer <= 0 || amount >= enemy.slowAmount) enemy.slowAmount = amount;
  enemy.slowTimer = Math.max(enemy.slowTimer, duration);
}

/**
 * Lasting effects of a hit: burn (fire), slow (ice), poison, jump (lightning).
 * @param {number} amount        damage the hit dealt
 * @param {number} kind          HIT kind (only direct hits jump)
 * @param {boolean} consumed     a thermal shock just used up burn and chill
 */
export function applyElements(game, power, enemy, amount, kind, elementIds, consumed) {
  for (const id of elementIds) {
    const element = game.rules.elements[id];
    if (!element) continue;

    if (!enemy.dead && element.burn && !consumed) {
      const { duration, tickInterval, ratio } = element.burn;
      if (enemy.burnTimer <= 0) enemy.burnTick = tickInterval;
      enemy.burnTimer = duration;
      enemy.burnInterval = tickInterval;
      enemy.burnDamage = Math.max(1, Math.round(amount * ratio));
      enemy.burnSource = power.def.id;
    }

    if (!enemy.dead && element.slow && !consumed) slowEnemy(enemy, element.slow.amount, element.slow.duration);

    if (!enemy.dead && element.poison) {
      const { maxStacks, duration, tickInterval, damagePerStack } = element.poison;
      if (enemy.poisonTimer <= 0) {
        enemy.poisonStacks = 0;
        enemy.poisonTick = tickInterval;
      }
      enemy.poisonStacks = Math.min(maxStacks, enemy.poisonStacks + 1);
      enemy.poisonTimer = duration;
      enemy.poisonInterval = tickInterval;
      enemy.poisonDamage = damagePerStack * game.player.damageMultiplier;
      enemy.poisonSource = power.def.id;
    }

    if (kind === HIT.direct && element.jump && game.rng.chance(element.jump.chance)) {
      const target = nearestEnemy(game, enemy.x, enemy.y - enemy.radius, element.jump.range, enemy);
      if (target) {
        game.events.push({
          type: 'bolt',
          small: true,
          x1: enemy.x,
          y1: enemy.y - enemy.radius,
          x2: target.x,
          y2: target.y - target.radius,
        });
        const dx = target.x - enemy.x;
        const dy = target.y - enemy.y;
        const length = Math.hypot(dx, dy) || 1;
        damageEnemy(game, target, power, dx / length, dy / length, element.jump.damage, HIT.jump, elementIds);
      }
    }
  }
}
