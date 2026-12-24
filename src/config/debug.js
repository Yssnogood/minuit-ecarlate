// Debug mode settings (?debug=1).

export const DEBUG = {
  timeScales: [1, 2, 4, 8],
  speedMultipliers: [0.8, 1, 1.2, 1.4, 1.6],
  spawnCounts: [1, 10, 50, 100],
  // Stress test: this many enemies at once, mixed like the real waves.
  stress: {
    count: 400,
    mix: { bat: 3, ghoul: 1.2, acolyte: 0.9, werewolf: 0.8, slime: 0.5, gargoyle: 0.35, necromancer: 0.1, spectre: 0.6, armor: 0.5 },
  },
  // Forcing a status on enemies: within this many px of the hero, for this long.
  statusRange: 160,
  statusDuration: 6,
  dropOffset: 28, // px to the right of the hero where a given item lands
  keys: {
    hitbox: 'KeyH',
    invincible: 'KeyI',
    levelUp: 'KeyL',
    timeScale: 'KeyT',
    panel: 'Backquote', // the ² key on AZERTY
  },
};
