// Waves: which enemies appear and how many should be on screen.
// See GAME_DESIGN.md §6. `target` is a number or a linear ramp; `enemies`
// lists [enemy id, spawn weight].
//
// Milestone 2 only has bats and ghouls: the table follows the design up to
// 2:00, then a temporary row keeps the pressure rising until milestone 4
// brings acolytes, werewolves and the full night.

export const WAVES = [
  { from: 0, to: 1, target: 20, enemies: [['bat', 1]] },
  { from: 1, to: 2, target: 45, enemies: [['bat', 2], ['ghoul', 1]] },
  // Temporary (milestone 2): the target ramps from 60 to 140 over 4 minutes.
  {
    from: 2,
    to: Infinity,
    target: { start: 60, end: 140, overMinutes: 4 },
    enemies: [['bat', 2], ['ghoul', 1.5]],
  },
];
