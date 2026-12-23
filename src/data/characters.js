// Playable characters. See GAME_DESIGN.md §3.
// The order of this object is the order of the character select screen.

export const CHARACTERS = {
  lys: {
    id: 'lys',
    maxHp: 100,
    speed: 60, // px/s
    critChance: 0.05,
    startWeapon: 'lightOrbs',
    trait: { type: 'healOnGems', gems: 12, heal: 1 },
    hitbox: { radius: 6, offsetY: -6 }, // circle around the feet, in px
    sprite: 'lys',
  },
  kaen: {
    id: 'kaen',
    maxHp: 80,
    speed: 72,
    critChance: 0.15, // ×2 damage (combat.critMultiplier), 5 % for the others
    startWeapon: 'foxBlade',
    trait: null,
    hitbox: { radius: 6, offsetY: -6 },
    sprite: 'kaen',
  },
  mira: {
    id: 'mira',
    maxHp: 90,
    speed: 52,
    critChance: 0.05,
    areaMultiplier: 1.2, // every area: explosions, pools, slashes, orbits
    startWeapon: 'fireball',
    trait: null,
    hitbox: { radius: 6, offsetY: -6 },
    sprite: 'mira',
  },
};

export const DEFAULT_CHARACTER = 'lys';
