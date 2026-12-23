// Elements of the power system. See GAME_DESIGN.md §4.
// Poison has no weapon in V1; it is listed for the V2 power creator.

export const ELEMENTS = {
  physical: { knockback: 2 }, // stronger knockback
  light: { bonusVsTags: { vampire: 1.25 }, knockback: 1 }, // +25% vs vampires
  fire: {
    knockback: 1,
    // Each tick deals `ratio` × the hit's damage (at least 1). A new hit
    // refreshes the burn instead of stacking it.
    burn: { duration: 3, tickInterval: 0.5, ratio: 0.1 },
  },
  ice: { knockback: 0.6, slow: { amount: 0.3, duration: 2 } }, // 30% slower for 2 s
  lightning: {
    knockback: 1,
    // A hit may jump to one nearby enemy (a jump never jumps again).
    jump: { chance: 0.25, range: 48, damage: 0.5 },
  },
  poison: { knockback: 0.5, poison: { maxStacks: 5 } },
};
