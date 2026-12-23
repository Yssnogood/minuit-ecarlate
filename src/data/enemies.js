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
};
