// XP, levels and upgrades (GAME_DESIGN.md §5).

export const PROGRESSION = {
  // XP needed to go from level n to n + 1:
  //   early.base + early.step × (n - 1)    up to level early.until
  //   late.base + late.step × (n - late.from)   after
  xpCurve: {
    early: { base: 5, step: 4, until: 19 },
    late: { base: 81, step: 8, from: 20 },
  },

  maxWeaponLevel: 5,
  maxWeapons: 4,
  maxPassives: 4,

  choices: 3, // cards on the level-up screen
  // While the hero owns fewer of her exclusive weapons than this, one of the
  // cards offers one (when a weapon slot is free). EXTENSION_V1-5.md §1.
  exclusiveGuarantee: 1,
  rerolls: 1, // free rerolls per run
  healWhenMaxed: 30, // HP, offered when there is nothing left to upgrade

  gems: {
    pickupRadius: 32, // px around the hero's body, before the Magnet
    attractSpeed: 70, // px/s when a gem starts flying to the hero
    attractAccel: 520, // px/s², it speeds up on the way
    collectRadius: 6, // px
    maxOnGround: 300, // past this, the farthest gems merge
    // Look by value: the first tier whose `min` is reached
    tiers: [
      { min: 10, sprite: 'gemLarge' },
      { min: 3, sprite: 'gemMedium' },
      { min: 0, sprite: 'gemSmall' },
    ],
  },
};
