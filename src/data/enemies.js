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
};
