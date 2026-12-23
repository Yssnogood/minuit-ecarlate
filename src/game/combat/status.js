// Lasting effects on enemies: burning, slowed, frozen, poisoned, and the
// reaction cooldown. Set by powers/elements.js and combat/reactions.js.

import { hurtEnemy } from './damage.js';

/** Slowed or frozen: what lightning and fire react with. */
export function isChilled(enemy) {
  return enemy.slowTimer > 0 || enemy.freezeTimer > 0;
}

/** Ends a freeze and forgets the time spent in a freezing zone. */
export function clearChill(enemy) {
  enemy.freezeTimer = 0;
  enemy.chill = 0;
}

/** Bosses, elites and enemies tagged noFreeze are only slowed. */
export function canFreeze(enemy) {
  return !enemy.boss && !enemy.elite && !enemy.def.tags.includes('noFreeze');
}

/**
 * Time spent in a freezing zone (Blizzard). After `after` seconds the enemy
 * freezes for `duration` seconds; those who cannot freeze are slowed.
 * @param {number} seconds time this tick represents
 */
export function chillEnemy(game, enemy, seconds, after, duration) {
  if (enemy.dead || enemy.freezeTimer > 0) return;
  const { forgetAfter, slowInstead } = game.rules.freeze;
  if (game.time - enemy.chillTime > forgetAfter + seconds) enemy.chill = 0;
  enemy.chillTime = game.time;
  enemy.chill += seconds;
  if (enemy.chill + 1e-6 < after) return;
  enemy.chill = 0;
  if (canFreeze(enemy)) {
    enemy.freezeTimer = duration;
    enemy.kbx = enemy.kby = 0;
    game.events.push({ type: 'freeze', x: enemy.x, y: enemy.y - enemy.radius });
  } else {
    enemy.slowAmount = Math.max(enemy.slowTimer > 0 ? enemy.slowAmount : 0, slowInstead.amount);
    enemy.slowTimer = Math.max(enemy.slowTimer, slowInstead.duration);
  }
}

export function updateStatus(game, dt) {
  for (const e of game.enemies.active) {
    if (e.dead) continue;
    if (e.slowTimer > 0) e.slowTimer -= dt;
    if (e.freezeTimer > 0) e.freezeTimer -= dt;
    if (e.reactionCooldown > 0) e.reactionCooldown -= dt;
    if (e.reactionFlash > 0) e.reactionFlash -= dt;
    if (e.burnTimer > 0) {
      e.burnTimer -= dt;
      e.burnTick -= dt;
      if (e.burnTick <= 0) {
        e.burnTick += e.burnInterval;
        hurtEnemy(game, e, e.burnDamage, e.burnSource, false, false);
      }
    }
    if (e.poisonTimer > 0 && !e.dead) {
      e.poisonTimer -= dt;
      e.poisonTick -= dt;
      if (e.poisonTick <= 0) {
        e.poisonTick += e.poisonInterval;
        hurtEnemy(game, e, Math.max(1, Math.round(e.poisonStacks * e.poisonDamage)), e.poisonSource, false, false);
      }
      if (e.poisonTimer <= 0) e.poisonStacks = 0;
    }
  }
}
