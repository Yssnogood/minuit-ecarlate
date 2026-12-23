// Visual settings for the night ambience.

export const AMBIENCE = {
  background: '#0d0b1f',

  fog: {
    size: 256, // px, tiled texture
    cells: 5, // noise cells across the texture
    color: [138, 156, 200],
    levels: [
      [0.6, 10],
      [0.72, 18],
      [0.84, 28],
    ], // [noise threshold, opacity out of 255]
    wind: [5, 1.5], // px/s
  },

  glow: {
    radius: 46,
    color: '255, 209, 102',
    strength: 0.18,
  },

  vignette: {
    color: '13, 11, 31',
    strength: 0.62,
    inner: 0.38, // share of the radius left clear
  },

  shadowOffsetY: 1,

  effects: {
    damageNumbers: true, // option to turn off in milestone 6
    numberLife: 0.6, // s
    numberRise: 18, // px/s
    maxNumbers: 40, // on screen at once, so a big fight stays readable
    gravity: 160, // px/s² on particles
  },

  orbGlow: { radius: 12, color: '255, 225, 150', strength: 0.35 },

  // Red edges when the hero is hurt (fades with her invulnerability)
  hurtVignette: { color: '179, 18, 47', strength: 0.45 },

  healthBar: {
    width: 16,
    offsetY: 3, // px below the feet
    back: '#1b1a3a',
    fill: '#e0405e',
    low: '#ff2e4c',
    lowThreshold: 0.3,
  },
};
