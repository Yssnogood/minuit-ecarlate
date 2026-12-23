// The night (GAME_DESIGN.md §2): a clock from midnight to 6 AM over 10 real
// minutes, and the Blood Moon. Times in minutes of game time.

export const NIGHT = {
  clock: {
    startHour: 0, // midnight
    endHour: 6,
    duration: 10, // real minutes for the whole night
    // The clock stops at 6 AM while the Countess lives (milestone 5). Until
    // she exists, it simply stops there.
  },

  bloodMoon: {
    from: 5, // 3:00 AM
    to: 7, // 4:12 AM
    warning: 5 / 60, // announced 5 s before (light change, later a sound)
    enemySpeed: 1.2, // enemies 20% faster
    xp: 2, // XP doubled
    targetMultiplier: 1.5, // 1.5× more enemies wanted on screen
  },

  // Short break right after the Blood Moon: no new enemies.
  respite: { duration: 10 / 60 },
};
