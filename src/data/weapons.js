// Weapons. A weapon is a power: shape + element + modifiers (GAME_DESIGN.md §4).
// `base` holds level 1 stats; each entry of `levels` lists what changes when
// reaching levels 2 to 5 (used from milestone 3 on).

export const WEAPONS = {
  lightOrbs: {
    id: 'lightOrbs',
    shape: 'orbit',
    element: 'light',
    modifiers: [],
    base: {
      damage: 6,
      count: 2, // orbs
      radius: 30, // px from the hero
      angularSpeed: 3.2, // rad/s, about one turn every 2 s
      hitRadius: 6, // px, size of an orb
      hitInterval: 0.5, // s between two hits on the same enemy
    },
    levels: [
      { count: 3 },
      { damage: 8 },
      { radius: 36, angularSpeed: 3.8 },
      { count: 4, damage: 10 },
    ],
    sprite: 'lightOrb',
  },
};
