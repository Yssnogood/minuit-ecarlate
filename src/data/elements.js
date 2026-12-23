// Elements of the power system. See GAME_DESIGN.md §4 and EXTENSION_V1-5.md §1-2.
// A weapon may have several elements: each one applies its own effect.

export const ELEMENTS = {
  physical: { knockback: 2 }, // stronger knockback
  light: {
    knockback: 1,
    bonusVsTags: { vampire: 1.25 }, // +25% vs vampires
    // Holy Wrath: +30% on every enemy during the Blood Moon, on top of the
    // vampire bonus (×1.25 then ×1.3 on a bat).
    bloodMoonBonus: 1.3,
  },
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
  poison: {
    knockback: 0.5,
    // Each hit adds a stack (up to 5) and refreshes the duration. Every tick
    // deals damagePerStack × stacks, with the hero's damage bonus.
    poison: { maxStacks: 5, duration: 4, tickInterval: 0.5, damagePerStack: 1 },
  },
};

// Freezing (Blizzard): an enemy that spent `after` seconds in a freezing
// zone is frozen solid. Bosses, elites and enemies tagged `noFreeze` are
// only slowed instead.
export const FREEZE = {
  slowInstead: { amount: 0.3, duration: 2 },
  // Time in the zone is forgotten if the enemy stays out of it this long.
  forgetAfter: 0.8,
};
