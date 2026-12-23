// Element effects on a hit (GAME_DESIGN.md §4). Values come from data/elements.js.

import { damageEnemy } from '../combat/damage.js';
import { nearestEnemy } from './targeting.js';

/** Damage multiplier of an element against an enemy, from its tags. */
export function elementMultiplier(elements, elementId, enemyDef) {
  const bonus = elements[elementId]?.bonusVsTags;
  if (!bonus) return 1;
  let multiplier = 1;
  for (const tag of enemyDef.tags) multiplier *= bonus[tag] ?? 1;
  return multiplier;
}

/** Knockback multiplier of an element. */
export function elementKnockback(elements, elementId) {
  return elements[elementId]?.knockback ?? 1;
}

/**
 * Lasting effects of a hit: burn (fire), slow (ice), jump (lightning).
 * @param {number} amount     damage the hit dealt
 * @param {boolean} secondary true if this hit was itself caused by a hit
 */
export function applyElement(game, power, enemy, amount, secondary) {
  const element = game.rules.elements[power.def.element];
  if (!element) return;

  if (!enemy.dead && element.burn) {
    const { duration, tickInterval, ratio } = element.burn;
    if (enemy.burnTimer <= 0) enemy.burnTick = tickInterval;
    enemy.burnTimer = duration;
    enemy.burnInterval = tickInterval;
    enemy.burnDamage = Math.max(1, Math.round(amount * ratio));
    enemy.burnSource = power.def.id;
  }

  if (!enemy.dead && element.slow) {
    enemy.slowTimer = element.slow.duration;
    enemy.slowAmount = element.slow.amount;
  }

  if (!secondary && element.jump && game.rng.chance(element.jump.chance)) {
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
      damageEnemy(game, target, power, dx / length, dy / length, element.jump.damage, true);
    }
  }
}
