// Elements of the power system. See GAME_DESIGN.md §4.
// Only the effects needed so far are wired; the others are listed for later
// milestones and ignored by the game until their mechanic exists.

export const ELEMENTS = {
  physical: { knockback: 2 }, // stronger knockback
  light: { bonusVsTags: { vampire: 1.25 }, knockback: 1 }, // +25% vs vampires
  fire: { knockback: 1, burn: { duration: 3 } },
  ice: { knockback: 1, slow: { amount: 0.3, duration: 2 } },
  lightning: { knockback: 1, jump: true },
  poison: { knockback: 0.5, poison: { maxStacks: 5 } },
};
