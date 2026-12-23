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
    damageNumbers: true, // default; the player can turn them off in the options
    numberLife: 0.6, // s
    numberRise: 18, // px/s
    maxNumbers: 40, // on screen at once, so a big fight stays readable
    gravity: 160, // px/s² on particles
  },

  orbGlow: { radius: 12, color: '255, 225, 150', strength: 0.35 },

  // Status tints on enemies (EXTENSION_V1-5.md §2): [colour, strength].
  // Burning flickers and poison pulses between their two strengths. Never
  // bright red (enemy bolts) nor gold (elites).
  statusTints: {
    slowed: ['#8fd0ff', 0.48],
    frozen: ['#c8f0ff', 0.78],
    burning: [['#ff9a40', 0.55], ['#ff9a40', 0.25]],
    burnFlicker: 10, // Hz
    poisoned: [['#7ee05a', 0.72], ['#7ee05a', 0.42]],
    poisonPulse: 2.5, // Hz
    // Blinks in these colours when a reaction hits the enemy
    reactions: {
      thermalShock: ['#fff0d8', 0.85],
      conduction: ['#d8ccff', 0.85],
      toxicExplosion: ['#d8ff8a', 0.85],
    },
    reactionBlink: 16, // Hz
  },

  // Blood Moon (GAME_DESIGN.md §2): the scene is multiplied by a red tint and
  // the edges sink into crimson. Faded in and out by the night's moonLight.
  bloodMoon: {
    tint: '#ff6a7a',
    tintStrength: 0.55,
    vignetteColor: '110, 0, 24',
    vignetteStrength: 0.7,
    vignetteInner: 0.25,
  },

  // Dawn: a faint warm light from the bottom of the screen during the last
  // part of the night (from `from` of the clock's progress to 6 AM).
  dawn: { from: 0.85, color: '255, 159, 67', strength: 0.2, reach: 0.6 },

  // Screen shake (render only), in buffer px; it fades out over `decay` s.
  shake: { explosion: 1, eliteSpawn: 2, eliteKill: 4, bossSpawn: 3, bossKill: 7, quake: 3, sunrise: 3, decay: 0.3 },

  // s of frozen simulation when an elite dies (hit-stop)
  leapHeight: 26, // px Vorgath rises at the top of his leap
  hitstop: { eliteKill: 0.12, bossKill: 0.4 },

  // Sunrise once the Countess falls: a warm wave of light from the hero
  // (its front edge, then the morning light it leaves behind).
  sunrise: { color: '255, 214, 150', edge: '255, 243, 196', morning: 0.32, edgeWidth: 18 },

  // Spectres: see-through while out of reach, then while taking shape
  ghostAlpha: { drift: 0.35, forming: 0.7 },

  // Red "!" above a werewolf about to charge
  warning: { offsetY: 6, blink: 8 },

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
