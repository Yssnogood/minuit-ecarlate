// Enemies of the plain. See GAME_DESIGN.md §6.
// Speeds in px/s, damage per contact hit, radius = collision circle in px.

export const ENEMIES = {
  bat: {
    id: 'bat',
    hp: 4,
    speed: 55,
    damage: 5,
    xp: 1,
    radius: 5,
    tags: ['vampire', 'flying'],
    behavior: 'flutter', // flies at the hero while weaving side to side
    weave: { amplitude: 0.9, frequency: [2.2, 3.4] }, // share of speed, Hz
    knockbackResist: 0, // 0 = full knockback, 1 = immovable
    swarm: [4, 7], // bats arrive in groups of this size
    sprite: 'bat',
  },
  ghoul: {
    id: 'ghoul',
    hp: 20,
    speed: 22,
    damage: 10,
    xp: 2,
    radius: 7,
    tags: ['undead'],
    behavior: 'chase', // walks straight at the hero
    raisable: true, // a necromancer can raise it from its grave
    knockbackResist: 0.75, // "hard to push back"
    swarm: [1, 1],
    sprite: 'ghoul',
  },
  acolyte: {
    id: 'acolyte',
    hp: 12,
    speed: 28,
    damage: 8,
    xp: 2,
    radius: 6,
    tags: ['vampire'],
    behavior: 'ranged', // keeps its distance and shoots
    ranged: {
      keepDistance: [80, 120], // px from the hero: closer backs off, farther walks in
      cooldown: [2.2, 3.0], // s between two shots
      range: 170, // only shoots when the hero is this close
      shot: { speed: 60, damage: 8, radius: 3, lifetime: 4 }, // slow blood bolt
    },
    knockbackResist: 0.3,
    swarm: [1, 2],
    sprite: 'acolyte',
  },
  werewolf: {
    id: 'werewolf',
    hp: 35,
    speed: 35,
    damage: 14,
    xp: 3,
    radius: 8,
    tags: ['beast'],
    behavior: 'charger', // stops, then charges in a straight line
    charge: {
      trigger: 120, // px: starts winding up when the hero is this close
      windup: 0.6, // s standing still, with a visible warning
      speed: 160,
      duration: 0.7, // s of charge (≈ 110 px)
      recover: 0.5, // s catching its breath
      cooldown: 2.5, // s before the next charge
    },
    knockbackResist: 0.5,
    swarm: [1, 1],
    sprite: 'werewolf',
  },

  // ── Version 1.5 (EXTENSION_V1-5.md §3) ────────────────────────────────────
  slime: {
    id: 'slime',
    hp: 24,
    speed: 26,
    damage: 8,
    xp: 2,
    radius: 7,
    tags: [],
    behavior: 'hop', // creeps forward in little hops
    hop: { frequency: 1.6, low: 0.25 }, // Hz, share of speed between two hops
    split: { into: 'slimeSmall', count: 2, spread: 8 }, // on death
    knockbackResist: 0.2,
    swarm: [1, 2],
    sprite: 'slime',
  },
  slimeSmall: {
    id: 'slimeSmall',
    hp: 10,
    speed: 40,
    damage: 5,
    xp: 1,
    radius: 5,
    tags: [],
    behavior: 'hop',
    hop: { frequency: 2.4, low: 0.25 },
    knockbackResist: 0,
    swarm: [1, 1],
    sprite: 'slimeSmall',
  },
  gargoyle: {
    id: 'gargoyle',
    hp: 60,
    speed: 42, // a little slower than the slowest hero (Mira, 52)
    damage: 14,
    xp: 4,
    radius: 7,
    tags: [], // flies once awake (behaviour)
    behavior: 'gargoyle', // a statue on the hero's path, until she comes close
    gargoyle: {
      wakeRange: 70, // px
      wakeTime: 0.5, // s of warning before it flies
      weave: { amplitude: 0.5, frequency: [1.2, 1.8] }, // flight, like a heavy bat
    },
    spawnAhead: true, // waits in front of the hero instead of walking in
    knockbackResist: 0.9,
    swarm: [1, 1],
    sprite: 'gargoyle',
  },
  necromancer: {
    id: 'necromancer',
    hp: 45,
    speed: 24,
    damage: 8,
    xp: 5,
    radius: 6,
    tags: ['undead'],
    behavior: 'necromancer', // keeps away and raises dead ghouls
    necromancer: {
      keepDistance: [110, 160], // px from the hero
      every: 5, // s between two raisings
      raise: 3, // ghouls raised at most each time
      reach: 180, // px: graves this close can be raised
      castTime: 0.6, // s with raised hands
    },
    maxAlive: 2, // on screen at once
    knockbackResist: 0.3,
    swarm: [1, 1],
    sprite: 'necromancer',
  },
  mimic: {
    id: 'mimic',
    hp: 120,
    speed: 50,
    damage: 18,
    xp: 10,
    radius: 7,
    tags: ['noFreeze'],
    behavior: 'mimic', // a chest that waits, then bounds at the hero
    mimic: {
      wakeRange: 45, // px
      leap: 0.35, // s of leap
      leapSpeed: 3, // × speed while leaping
      rest: 0.45, // s between two leaps
      blinkEvery: [2.5, 4.5], // s between two blinks while it waits
    },
    dropsChest: true,
    pointer: true, // an off-screen arrow, like a real chest
    knockbackResist: 0.6,
    swarm: [1, 1],
    sprite: 'mimic',
  },
  spectre: {
    id: 'spectre',
    hp: 18,
    speed: 45,
    damage: 12,
    xp: 3,
    radius: 6,
    tags: ['undead', 'flying'],
    behavior: 'spectre', // drifts through everything, solid only to strike
    spectre: {
      strikeRange: 40, // px: materialises this close to the hero
      warn: 0.25, // s fading in before it can hurt
      solid: 1.2, // s solid (warning included)
      rest: 2, // s fading away before it can strike again
      lunge: 1.1, // × speed while solid: a hero on the move gets away
    },
    knockbackResist: 0.2,
    swarm: [1, 2],
    sprite: 'spectre',
  },
  armor: {
    id: 'armor',
    hp: 50,
    speed: 20,
    damage: 14,
    xp: 4,
    radius: 7,
    tags: [],
    behavior: 'armor', // walks where it faces, and turns slowly
    armor: {
      turnSpeed: 0.7, // rad/s
      front: 0.2, // share of damage taken from the front
      frontAngle: 1.2, // rad on each side of where it faces
      blocks: ['projectile', 'arc'], // shapes it shields against
    },
    knockbackResist: 0.9,
    swarm: [1, 1],
    sprite: 'armor',
  },

  // Shrine guards (EXTENSION_V1-5.md §5): statues until a ritual starts,
  // then they walk at the hero. Not part of any wave.
  stoneKnight: {
    id: 'stoneKnight',
    hp: 80,
    speed: 20,
    damage: 14,
    xp: 5,
    radius: 9,
    tags: ['construct'],
    behavior: 'chase',
    guard: true, // never moved back in front of the hero like stragglers
    knockbackResist: 1,
    swarm: [1, 1],
    sprite: 'stoneKnight',
  },
};
