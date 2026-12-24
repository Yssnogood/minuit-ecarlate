// Combat rules shared by every run. See GAME_DESIGN.md §6.

export const COMBAT = {
  // Hero
  invulnerability: 0.5, // s after taking a hit
  reviveInvulnerability: 2, // s untouchable after the Elixir of youth brings her back

  // Enemy health grows over time: hp × (1 + hpGrowthPerMinute × minutes)
  hpGrowthPerMinute: 0.12,

  // Knockback when an enemy is hit (before element and resistance)
  knockback: {
    speed: 90, // px/s at the moment of the hit
    decay: 12, // 1/s, how fast it fades
  },
  hitFlash: 0.1, // s an enemy stays white after a hit
  critMultiplier: 2,

  // Enemies keep a little distance from each other
  separation: {
    strength: 40, // px/s of push at full overlap
    flyingFactor: 0.5, // bats are looser
    // Enemies stop short of the hero instead of piling onto her sprite: they
    // halt at this fraction of the contact distance (close enough to hurt),
    // slowing down over the last `heroSpaceEase` px.
    heroSpace: 0.8,
    heroSpaceEase: 6,
  },

  // Spawning
  spawn: {
    margin: 24, // px beyond the screen edge
    maxPerSecond: 24, // spawn budget while below the wave target
    maxEnemies: 400, // hard cap, Blood Moon and swarms included
    // Enemies farther than this (× screen half-diagonal) are moved back in
    // front of the hero, on the side he is walking towards.
    recycleDistance: 1.6,
    gridCellSize: 32, // px, spatial grid for collisions
  },
};
