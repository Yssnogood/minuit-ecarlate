// Waves: which enemies appear and how many should be on screen.
// See GAME_DESIGN.md §6.
//
// - target     enemies wanted on screen; from one row to the next it ramps
//              over `rampSeconds`, so the pressure rises without a jump
// - enemies    [enemy id, spawn weight, from minute (optional)]: an enemy
//              joins the mix only from that minute on (EXTENSION_V1-5.md §3)
// - swarms     big bat swarms from one side, every `every` s (optional)
// The Blood Moon (data/night.js) multiplies the target of rows 5 to 7.

export const WAVE_RAMP_SECONDS = 25;

export const WAVES = [
  { from: 0, to: 1, target: 20, enemies: [['bat', 1]] },
  { from: 1, to: 2, target: 45, enemies: [['bat', 2], ['ghoul', 1], ['slime', 0.6, 1.5]] },
  {
    from: 2,
    to: 4,
    target: 80,
    enemies: [['bat', 2], ['ghoul', 1.2], ['acolyte', 0.8], ['slime', 0.6], ['gargoyle', 0.2], ['necromancer', 0.25, 3]],
    swarms: { every: [28, 36], size: [10, 14] },
  },
  {
    from: 4,
    to: 5,
    target: 120,
    enemies: [['bat', 2], ['ghoul', 1.2], ['acolyte', 0.8], ['werewolf', 0.6], ['slime', 0.5], ['gargoyle', 0.25], ['necromancer', 0.25]],
    swarms: { every: [22, 30], size: [12, 16] },
  },
  // Blood Moon: every enemy, frequent swarms; spectres rise with it.
  {
    from: 5,
    to: 7,
    target: 250,
    enemies: [
      ['bat', 3],
      ['ghoul', 1.2],
      ['acolyte', 0.9],
      ['werewolf', 0.8],
      ['slime', 0.5],
      ['gargoyle', 0.25],
      ['necromancer', 0.25],
      ['spectre', 0.6],
      ['armor', 0.4, 6],
    ],
    swarms: { every: [8, 12], size: [16, 24] },
  },
  // After the Moon: fewer bats, more of the sturdy ones.
  {
    from: 7,
    to: 9,
    target: 220,
    enemies: [
      ['bat', 1],
      ['ghoul', 1.6],
      ['acolyte', 1.1],
      ['werewolf', 1.1],
      ['slime', 0.5],
      ['gargoyle', 0.3],
      ['necromancer', 0.3],
      ['spectre', 0.6],
      ['armor', 0.6],
    ],
    swarms: { every: [20, 28], size: [10, 14] },
  },
  // Around the Countess (milestone 5): the plain calms down.
  { from: 9, to: Infinity, target: 80, enemies: [['bat', 2], ['ghoul', 1]] },
];

// Ambushes: special enemies that come once per run, at a random time
// within [from, to] minutes (the biting chest, EXTENSION_V1-5.md §3).
export const AMBUSHES = [{ enemy: 'mimic', at: [3, 4.5] }];

// Elites: a giant version of an enemy at fixed times (minutes).
export const ELITES = {
  schedule: [
    { at: 2.5, enemy: 'ghoul' },
    { at: 4.5, enemy: 'acolyte' },
    { at: 7.5, enemy: 'werewolf' },
  ],
  scale: 2, // drawn twice as big, collision radius too
  hp: 12, // × the enemy's health at that time
  damage: 1.5,
  xp: 10,
  knockbackResist: 0.95,
};
