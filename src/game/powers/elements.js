// Element effects on a hit (GAME_DESIGN.md §4). Values come from data/elements.js.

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
