// Technical settings: simulation, display, world streaming, storage.
// Gameplay balance does NOT belong here, it lives in src/data/.

export const ENGINE = {
  // Fixed-step simulation
  tickRate: 60,
  maxFrameTime: 0.1, // s: beyond this (frozen tab, debugger) we do not catch up
  maxTicksPerFrame: 240, // safety net, matters with debug time scaling

  // Display: the screen's short side shows ~270 game pixels, integer zoom
  view: {
    targetShortSide: 270,
    minShortSide: 220,
    maxZoom: 12,
  },

  world: {
    chunkSize: 256, // px
    chunkCacheSize: 48, // baked ground chunks kept in memory
  },

  storage: {
    key: 'minuit-ecarlate',
    version: 2, // 2: options and records (1 only held a sprite style)
  },
};
