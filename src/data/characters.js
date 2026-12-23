// Personnages jouables. Voir GAME_DESIGN.md §3.

export const CHARACTERS = {
  lys: {
    id: 'lys',
    maxHp: 100,
    speed: 60, // px/s
    critChance: 0.05,
    startWeapon: 'lightOrbs',
    trait: { type: 'healOnGems', gems: 12, heal: 1 },
    hitbox: { radius: 6, offsetY: -6 }, // cercle autour des pieds, en px
    sprite: 'lys',
  },
};

export const DEFAULT_CHARACTER = 'lys';
