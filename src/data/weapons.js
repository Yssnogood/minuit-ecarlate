// Weapons. A weapon is a power: shape + elements + modifiers (GAME_DESIGN.md §4).
// `base` holds level 1 stats; each entry of `levels` lists what changes when
// reaching levels 2 to 5. The level-up screen describes an upgrade by
// comparing the stats before and after, so no text needs to be kept in sync.
//
// `owner` makes a weapon exclusive to one hero (EXTENSION_V1-5.md §1): it is
// never offered to the others. Weapons without an owner are shared.
// `look` picks how a zone is drawn.
//
// Shared stat names:
//   damage       per hit, before multipliers
//   cooldown     s between two casts (Hourglass reduces it)
//   count        objects per cast (orbs, slashes, projectiles, zones, bolts)
//   area-scaled  radius, range, explosionRadius (grow with the area bonus)

export const WEAPONS = {
  lightOrbs: {
    id: 'lightOrbs',
    shape: 'orbit',
    elements: ['light'],
    modifiers: [],
    base: {
      damage: 6,
      count: 2, // orbs
      radius: 30, // px from the hero
      angularSpeed: 3.2, // rad/s, about one turn every 2 s (Hourglass speeds it up)
      hitRadius: 6, // px, size of an orb
      hitInterval: 0.5, // s between two hits on the same enemy
    },
    levels: [{ count: 3 }, { damage: 8 }, { radius: 36, angularSpeed: 3.8 }, { count: 4, damage: 10 }],
    icon: 'lightOrbs',
    sprite: 'lightOrb',
  },

  foxBlade: {
    id: 'foxBlade',
    shape: 'arc',
    elements: ['physical'],
    modifiers: [],
    base: {
      damage: 12,
      cooldown: 0.9,
      count: 1, // 1: in front of the hero, 2: in front and behind
      range: 34, // px from the hero's body
      height: 22, // px, vertical reach of the slash
    },
    levels: [{ damage: 16 }, { count: 2 }, { range: 42, damage: 18 }, { damage: 24, cooldown: 0.75 }],
    icon: 'foxBlade',
  },

  fireball: {
    id: 'fireball',
    shape: 'projectile',
    elements: ['fire'],
    modifiers: ['explosion'],
    base: {
      damage: 15,
      cooldown: 1.6,
      count: 1, // each aims at a different enemy
      aim: 'nearest',
      speed: 120, // px/s
      lifetime: 1.6, // s
      size: 4, // px, hit radius
      explosionRadius: 22,
      explosionDamage: 0.6, // × damage, to the enemies around the impact
    },
    levels: [{ damage: 20 }, { count: 2 }, { explosionRadius: 30, damage: 25 }, { count: 3, cooldown: 1.3 }],
    icon: 'fireball',
    sprite: 'fireball',
  },

  frostDagger: {
    id: 'frostDagger',
    shape: 'projectile',
    elements: ['ice'],
    modifiers: ['pierce'],
    base: {
      damage: 8,
      cooldown: 1.0,
      count: 1, // fanned out around the aim
      spread: 0.14, // rad between two daggers
      aim: 'movement',
      speed: 210,
      lifetime: 0.9,
      size: 3,
      pierce: 1, // extra enemies a dagger goes through
    },
    levels: [{ count: 2 }, { damage: 11, pierce: 2 }, { count: 3 }, { damage: 14, pierce: 3, cooldown: 0.8 }],
    icon: 'frostDagger',
    sprite: 'frostDagger',
  },

  holyWater: {
    id: 'holyWater',
    shape: 'zone',
    elements: ['light'],
    modifiers: [],
    base: {
      damage: 5, // per tick
      cooldown: 3.5,
      count: 1,
      duration: 3, // s on the ground
      radius: 20,
      tickInterval: 0.5,
      throwRange: 100, // lands on an enemy up to this far, or near the hero
    },
    levels: [{ damage: 7 }, { count: 2 }, { radius: 26, duration: 3.5 }, { count: 3, damage: 9 }],
    icon: 'holyWater',
    look: 'holy',
  },

  lightning: {
    id: 'lightning',
    shape: 'beam',
    elements: ['lightning'],
    modifiers: ['chain'],
    base: {
      damage: 14,
      cooldown: 2.0,
      count: 1, // bolts per cast, on different enemies
      range: 150, // px to find a target
      width: 5, // px, everything this close to the bolt is hit
      chain: 2, // jumps after the first target
      chainRange: 64,
      chainDamage: 0.75, // × damage for each jump
    },
    levels: [{ damage: 18 }, { chain: 3 }, { count: 2 }, { damage: 24, chain: 4, cooldown: 1.6 }],
    icon: 'lightning',
  },

  // ── Mira's exclusive weapons (EXTENSION_V1-5.md §1) ──────────────────────

  blizzard: {
    id: 'blizzard',
    owner: 'mira',
    shape: 'zone',
    elements: ['ice'],
    modifiers: [],
    base: {
      damage: 4, // per tick
      cooldown: 4.5,
      count: 1,
      duration: 3,
      radius: 30,
      tickInterval: 0.5,
      throwRange: 110,
      freezeAfter: 2, // s spent inside before being frozen
      freezeDuration: 1,
    },
    levels: [{ damage: 5 }, { radius: 38 }, { duration: 4, freezeAfter: 1.5 }, { count: 2, damage: 6 }],
    icon: 'blizzard',
    look: 'blizzard',
  },

  grumpyCloud: {
    id: 'grumpyCloud',
    owner: 'mira',
    shape: 'beam',
    elements: ['lightning'],
    modifiers: [],
    base: {
      damage: 16,
      cooldown: 1.4,
      count: 1, // strikes per cast, on different enemies
      range: 110, // px around the hero
      from: 'cloud', // a cloud over her head strikes a random enemy
      aim: 'random',
      splash: 10, // px around the target that are hit too
    },
    levels: [{ damage: 20 }, { count: 2 }, { range: 140, damage: 24 }, { count: 3, cooldown: 1.1 }],
    icon: 'grumpyCloud',
  },

  botchedPotion: {
    id: 'botchedPotion',
    owner: 'mira',
    shape: 'projectile',
    elements: ['fire'], // replaced by a random one on every throw
    randomElements: ['fire', 'ice', 'lightning', 'poison'],
    modifiers: ['explosion'],
    base: {
      damage: 18,
      cooldown: 2.0,
      count: 1,
      aim: 'nearest',
      speed: 100,
      lifetime: 1.8,
      size: 4,
      explosionRadius: 26,
      explosionDamage: 0.7,
    },
    levels: [{ damage: 22 }, { explosionRadius: 32 }, { count: 2 }, { damage: 28, cooldown: 1.6 }],
    icon: 'botchedPotion',
    sprite: 'potion', // potionFire, potionIce… by element
  },

  poisonFlask: {
    id: 'poisonFlask',
    owner: 'mira',
    shape: 'zone',
    elements: ['poison'],
    modifiers: [],
    base: {
      damage: 3, // per tick, each tick also adds a poison stack
      cooldown: 3.2,
      count: 1,
      duration: 3,
      radius: 24,
      tickInterval: 0.5,
      throwRange: 110,
    },
    levels: [{ damage: 4 }, { radius: 30 }, { count: 2 }, { damage: 5, duration: 4 }],
    icon: 'poisonFlask',
    look: 'poison',
  },
};
