// Game feel: camera, animation pacing, on-screen help timing.

export const FEEL = {
  camera: {
    followRate: 9, // 1/s: higher means the camera sticks closer to the hero
  },

  animation: {
    walkFps: 8,
    idleFps: 2,
  },

  // Horizontal input below this does not flip the sprite (avoids flicker
  // when walking almost straight up or down).
  facingThreshold: 0.2,

  // s an enemy blinks in the colour of a reaction that just hit it
  reactionFlash: 0.3,

  // s between the hero's death and the game over screen, to watch her fall
  gameOverDelay: 1.2,

  hint: {
    duration: 6, // s the start-up hint stays on screen
    fadeAfterMove: 2.5, // s after the first move
    step: 5, // s each of the next first-run hints stays
    gap: 1, // s between two hints
  },
};
