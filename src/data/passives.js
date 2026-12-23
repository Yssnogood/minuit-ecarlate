// Passive items (GAME_DESIGN.md §4): 5 levels each, the same bonus per level.
// `stat` names a hero stat (see game/player/stats.js), `perLevel` what each
// level adds to it.

export const PASSIVES = {
  rosary: { id: 'rosary', stat: 'damage', perLevel: 0.08, maxLevel: 5, icon: 'rosary' }, // +8% damage
  hourglass: { id: 'hourglass', stat: 'cooldown', perLevel: -0.06, maxLevel: 5, icon: 'hourglass' }, // -6% cooldowns
  boots: { id: 'boots', stat: 'speed', perLevel: 0.06, maxLevel: 5, icon: 'boots' }, // +6% speed
  magnet: { id: 'magnet', stat: 'pickup', perLevel: 0.25, maxLevel: 5, icon: 'magnet' }, // +25% pickup range
  heart: { id: 'heart', stat: 'maxHp', perLevel: 15, maxLevel: 5, icon: 'heart' }, // +15 max HP
  cape: { id: 'cape', stat: 'armor', perLevel: 1, maxLevel: 5, icon: 'cape' }, // -1 damage taken (min 1)
};
