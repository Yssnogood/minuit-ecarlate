// Hero stats derived from passive items. Recomputed from scratch whenever a
// passive is gained or levelled up, so the order of the picks never matters.

/**
 * @param {object} player
 * @param {Array<{def: object, level: number}>} passives
 */
export function refreshHeroStats(player, passives) {
  const bonus = { damage: 0, cooldown: 0, speed: 0, pickup: 0, maxHp: 0, armor: 0 };
  for (const p of passives) bonus[p.def.stat] += p.def.perLevel * p.level;

  player.damageMultiplier = 1 + bonus.damage;
  player.cooldownMultiplier = Math.max(0.1, 1 + bonus.cooldown);
  player.moveMultiplier = 1 + bonus.speed;
  player.pickupMultiplier = 1 + bonus.pickup;
  player.armor = bonus.armor;

  // Extra max HP is also granted as healing, so picking a Heart never hurts.
  const maxHp = player.baseMaxHp + bonus.maxHp;
  if (maxHp > player.maxHp) player.hp += maxHp - player.maxHp;
  player.maxHp = maxHp;
  player.hp = Math.min(player.hp, player.maxHp);
}
