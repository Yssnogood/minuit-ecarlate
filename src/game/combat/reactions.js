// Reactions between elements (EXTENSION_V1-5.md §2). Values come from
// data/reactions.js. A reaction is looked for before a direct hit deals its
// damage (a thermal shock doubles it), and finished once it has landed.

import { damageEnemy, hurtEnemy, HIT } from './damage.js';
import { clearChill, isChilled } from './status.js';

const CONDUCTION_ELEMENTS = Object.freeze(['lightning']);
const near = [];
const conducted = [];

/**
 * The reaction a hit with these elements triggers on this enemy, or null.
 * One reaction per hit at most, and none while the enemy is on cooldown.
 */
export function findReaction(game, enemy, elements) {
  if (enemy.reactionCooldown > 0 || enemy.dead) return null;
  let fire = false;
  let ice = false;
  let lightning = false;
  for (const id of elements) {
    if (id === 'fire') fire = true;
    else if (id === 'ice') ice = true;
    else if (id === 'lightning') lightning = true;
  }
  if (!fire && !ice && !lightning) return null;
  const chilled = isChilled(enemy);
  for (const id of game.rules.reactionOrder) {
    if (id === 'toxicExplosion' && fire && enemy.poisonTimer > 0 && enemy.poisonStacks > 0) return id;
    if (id === 'thermalShock' && ((fire && chilled) || (ice && enemy.burnTimer > 0))) return id;
    if (id === 'conduction' && lightning && chilled) return id;
  }
  return null;
}

/** Effects of a reaction once the triggering hit has landed. */
export function finishReaction(game, id, enemy, power, scale) {
  const rules = game.rules.reactions;
  enemy.reactionCooldown = rules.cooldown;
  enemy.reactionFlash = game.rules.feel.reactionFlash ?? 0.3;
  enemy.reaction = id;
  game.stats.reactions[id] = (game.stats.reactions[id] ?? 0) + 1;
  const first = !game.reactionsSeen.includes(id);
  if (first) game.reactionsSeen.push(id);
  const x = enemy.x;
  const y = enemy.y - enemy.radius;
  game.events.push({ type: 'reaction', id, x, y, first });

  if (id === 'thermalShock') {
    enemy.burnTimer = 0;
    enemy.slowTimer = 0;
    clearChill(enemy);
  } else if (id === 'conduction') {
    const { targets, range, damage } = rules.conduction;
    game.grid.query(x, y, range + 16, near);
    conducted.length = 0;
    for (const e of near) {
      if (e === enemy || e.dead || !isChilled(e)) continue;
      const dx = e.x - x;
      const dy = e.y - e.radius - y;
      if (dx * dx + dy * dy > range * range) continue;
      conducted.push(e);
      if (conducted.length >= targets) break;
    }
    for (const e of conducted) {
      const ty = e.y - e.radius;
      game.events.push({ type: 'bolt', small: true, conduction: true, x1: x, y1: y, x2: e.x, y2: ty });
      const dx = e.x - x;
      const dy = ty - y;
      const length = Math.hypot(dx, dy) || 1;
      damageEnemy(game, e, power, dx / length, dy / length, scale * damage, HIT.reaction, CONDUCTION_ELEMENTS);
    }
  } else if (id === 'toxicExplosion') {
    const { radius: base, damagePerStack } = rules.toxicExplosion;
    const radius = base * game.player.areaMultiplier;
    const amount = Math.max(1, Math.round(enemy.poisonStacks * damagePerStack * game.player.damageMultiplier));
    enemy.poisonTimer = 0;
    enemy.poisonStacks = 0;
    game.events.push({ type: 'explosion', x, y, radius, element: 'poison' });
    game.grid.query(x, y, radius + 16, near);
    for (const e of near) {
      if (e.dead) continue;
      const dx = e.x - x;
      const dy = e.y - e.radius - y;
      const reach = radius + e.radius;
      if (dx * dx + dy * dy > reach * reach) continue;
      hurtEnemy(game, e, amount, power.def.id);
    }
  }
}
