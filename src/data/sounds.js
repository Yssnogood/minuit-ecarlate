// Sound effects, synthesised by src/audio/audio.js. Each sound is a few
// voices played together:
//   wave     'square' | 'triangle' | 'sawtooth' | 'sine' | 'noise'
//   freq     Hz, or [from, to] for a sweep (ignored for noise)
//   time     s, attack included
//   gain     peak level
//   attack   s (default 5 ms), delay: s before the voice starts
//   filter   { type: 'lowpass' | 'highpass' | 'bandpass', freq: Hz or [from, to], q }
// gap: minimum s between two plays (hits come by the hundred);
// pitchSpread: random pitch variation, ± fraction.

export const SOUNDS = {
  // ─── Combat ───
  hit: {
    gap: 0.045,
    pitchSpread: 0.12,
    voices: [{ wave: 'square', freq: [520, 260], time: 0.05, gain: 0.07, filter: { type: 'lowpass', freq: 2400 } }],
  },
  crit: {
    gap: 0.06,
    pitchSpread: 0.08,
    voices: [
      { wave: 'square', freq: [1100, 520], time: 0.07, gain: 0.08, filter: { type: 'lowpass', freq: 3600 } },
      { wave: 'noise', time: 0.05, gain: 0.08, filter: { type: 'highpass', freq: 3000 } },
    ],
  },
  kill: {
    gap: 0.035,
    pitchSpread: 0.15,
    voices: [{ wave: 'noise', time: 0.08, gain: 0.12, filter: { type: 'lowpass', freq: [1800, 400] } }],
  },
  eliteKill: {
    voices: [
      { wave: 'sine', freq: [160, 40], time: 0.5, gain: 0.35 },
      { wave: 'noise', time: 0.45, gain: 0.2, filter: { type: 'lowpass', freq: [2400, 200] } },
      { wave: 'triangle', freq: 880, time: 0.5, gain: 0.08, delay: 0.1 },
      { wave: 'triangle', freq: 1320, time: 0.5, gain: 0.06, delay: 0.18 },
    ],
  },
  hurt: {
    gap: 0.15,
    voices: [
      { wave: 'square', freq: [240, 90], time: 0.16, gain: 0.14, filter: { type: 'lowpass', freq: 1200 } },
      { wave: 'noise', time: 0.08, gain: 0.1, filter: { type: 'bandpass', freq: 900, q: 1 } },
    ],
  },
  death: {
    voices: [
      { wave: 'sawtooth', freq: [440, 55], time: 1.4, gain: 0.14, filter: { type: 'lowpass', freq: [2000, 200] } },
      { wave: 'sine', freq: [220, 40], time: 1.6, gain: 0.2 },
    ],
  },

  // ─── Weapons (when they swing or fire) ───
  slash: {
    gap: 0.05,
    pitchSpread: 0.1,
    voices: [{ wave: 'noise', time: 0.12, gain: 0.12, filter: { type: 'bandpass', freq: [3200, 700], q: 1.4 } }],
  },
  fire: {
    gap: 0.08,
    pitchSpread: 0.1,
    voices: [
      { wave: 'noise', time: 0.22, gain: 0.1, attack: 0.03, filter: { type: 'lowpass', freq: [500, 1400] } },
      { wave: 'triangle', freq: [180, 320], time: 0.18, gain: 0.06 },
    ],
  },
  throw: {
    gap: 0.06,
    pitchSpread: 0.06,
    voices: [{ wave: 'sine', freq: [1900, 1300], time: 0.07, gain: 0.06 }],
  },
  explosion: {
    gap: 0.07,
    pitchSpread: 0.1,
    voices: [
      { wave: 'noise', time: 0.3, gain: 0.16, filter: { type: 'lowpass', freq: [1400, 120] } },
      { wave: 'sine', freq: [130, 40], time: 0.25, gain: 0.2 },
    ],
  },
  bolt: {
    gap: 0.06,
    pitchSpread: 0.1,
    voices: [
      { wave: 'sawtooth', freq: [1600, 200], time: 0.12, gain: 0.06, filter: { type: 'highpass', freq: 400 } },
      { wave: 'noise', time: 0.14, gain: 0.08, filter: { type: 'highpass', freq: 2500 } },
    ],
  },
  splash: {
    gap: 0.1,
    pitchSpread: 0.1,
    voices: [
      { wave: 'noise', time: 0.28, gain: 0.1, filter: { type: 'bandpass', freq: [1400, 500], q: 2 } },
      { wave: 'sine', freq: [660, 990], time: 0.15, gain: 0.05 },
    ],
  },

  // Mira's weapons
  blizzard: {
    gap: 0.2,
    voices: [
      { wave: 'noise', time: 0.7, gain: 0.09, attack: 0.15, filter: { type: 'bandpass', freq: [600, 1800], q: 3 } },
      { wave: 'noise', time: 0.5, gain: 0.05, attack: 0.1, delay: 0.1, filter: { type: 'highpass', freq: 4000 } },
    ],
  },
  thunder: {
    gap: 0.1,
    pitchSpread: 0.08,
    voices: [
      { wave: 'noise', time: 0.1, gain: 0.12, filter: { type: 'highpass', freq: 2000 } },
      { wave: 'noise', time: 0.45, gain: 0.12, delay: 0.03, filter: { type: 'lowpass', freq: [900, 90] } },
      { wave: 'sawtooth', freq: [900, 120], time: 0.1, gain: 0.05, filter: { type: 'highpass', freq: 500 } },
    ],
  },
  potion: {
    gap: 0.08,
    pitchSpread: 0.1,
    voices: [{ wave: 'sine', freq: [500, 900], time: 0.12, gain: 0.05 }],
  },
  shatter: {
    gap: 0.07,
    pitchSpread: 0.12,
    voices: [
      { wave: 'noise', time: 0.18, gain: 0.1, filter: { type: 'highpass', freq: 3500 } },
      { wave: 'triangle', freq: 2600, time: 0.08, gain: 0.05 },
      { wave: 'triangle', freq: 3300, time: 0.07, gain: 0.04, delay: 0.03 },
    ],
  },
  // Lys: a star tinkles as it falls, then lands with a bright crack.
  twinkle: {
    gap: 0.15,
    pitchSpread: 0.05,
    voices: [
      { wave: 'triangle', freq: 1760, time: 0.12, gain: 0.04 },
      { wave: 'triangle', freq: 2349, time: 0.12, gain: 0.035, delay: 0.06 },
      { wave: 'triangle', freq: 2960, time: 0.16, gain: 0.03, delay: 0.12 },
    ],
  },
  starImpact: {
    gap: 0.06,
    pitchSpread: 0.1,
    voices: [
      { wave: 'noise', time: 0.16, gain: 0.1, filter: { type: 'bandpass', freq: [4200, 1200], q: 1.2 } },
      { wave: 'sine', freq: [420, 120], time: 0.15, gain: 0.12 },
      { wave: 'triangle', freq: 2093, time: 0.2, gain: 0.03, delay: 0.02 },
    ],
  },
  // A church bell: a low strike and two long, slightly detuned partials.
  bell: {
    gap: 0.3,
    voices: [
      { wave: 'sine', freq: 392, time: 1.1, gain: 0.12, attack: 0.004 },
      { wave: 'sine', freq: 784.6, time: 0.8, gain: 0.06, attack: 0.004 },
      { wave: 'sine', freq: 1178, time: 0.5, gain: 0.04, attack: 0.004 },
      { wave: 'triangle', freq: [196, 190], time: 1.3, gain: 0.05 },
    ],
  },
  // The dawn ray hums as it sweeps.
  dawnRay: {
    gap: 0.5,
    voices: [
      { wave: 'sawtooth', freq: [220, 330], time: 1.6, gain: 0.03, attack: 0.2, filter: { type: 'lowpass', freq: 900 } },
      { wave: 'sine', freq: [880, 1320], time: 1.6, gain: 0.03, attack: 0.3 },
    ],
  },
  // Kaen: a fan of kunai is a quick double whistle.
  kunai: {
    gap: 0.08,
    pitchSpread: 0.05,
    voices: [
      { wave: 'noise', time: 0.06, gain: 0.08, filter: { type: 'bandpass', freq: [5200, 2600], q: 3 } },
      { wave: 'sine', freq: [2400, 1500], time: 0.06, gain: 0.04, delay: 0.03 },
    ],
  },
  shadowStep: {
    gap: 0.12,
    pitchSpread: 0.1,
    voices: [{ wave: 'noise', time: 0.14, gain: 0.07, attack: 0.03, filter: { type: 'bandpass', freq: [900, 2600], q: 1 } }],
  },
  wisp: {
    gap: 0.15,
    pitchSpread: 0.12,
    voices: [
      { wave: 'sine', freq: [300, 620], time: 0.25, gain: 0.05, attack: 0.06 },
      { wave: 'noise', time: 0.2, gain: 0.04, attack: 0.05, filter: { type: 'lowpass', freq: [400, 1200] } },
    ],
  },
  poisonSplash: {
    gap: 0.12,
    pitchSpread: 0.15,
    voices: [
      { wave: 'sine', freq: [300, 140], time: 0.12, gain: 0.08 },
      { wave: 'sine', freq: [420, 200], time: 0.1, gain: 0.06, delay: 0.08 },
      { wave: 'noise', time: 0.22, gain: 0.06, filter: { type: 'lowpass', freq: 700 } },
    ],
  },
  freeze: {
    gap: 0.1,
    pitchSpread: 0.1,
    voices: [
      { wave: 'triangle', freq: [2400, 3200], time: 0.12, gain: 0.05 },
      { wave: 'noise', time: 0.15, gain: 0.07, filter: { type: 'highpass', freq: 5000 } },
    ],
  },

  // ─── Reactions ───
  thermalShock: {
    gap: 0.12,
    voices: [
      { wave: 'noise', time: 0.4, gain: 0.14, attack: 0.01, filter: { type: 'highpass', freq: [6000, 1500] } },
      { wave: 'square', freq: [800, 200], time: 0.12, gain: 0.07, filter: { type: 'lowpass', freq: 2500 } },
      { wave: 'sine', freq: [180, 60], time: 0.2, gain: 0.14 },
    ],
  },
  conduction: {
    gap: 0.12,
    voices: [
      { wave: 'square', freq: 660, time: 0.06, gain: 0.05, filter: { type: 'lowpass', freq: 3000 } },
      { wave: 'square', freq: 990, time: 0.06, gain: 0.05, delay: 0.05, filter: { type: 'lowpass', freq: 3000 } },
      { wave: 'square', freq: 1320, time: 0.08, gain: 0.05, delay: 0.1, filter: { type: 'lowpass', freq: 3000 } },
      { wave: 'noise', time: 0.2, gain: 0.07, filter: { type: 'highpass', freq: 3000 } },
    ],
  },
  toxicExplosion: {
    gap: 0.12,
    voices: [
      { wave: 'noise', time: 0.4, gain: 0.16, filter: { type: 'lowpass', freq: [1000, 150] } },
      { wave: 'sine', freq: [110, 40], time: 0.35, gain: 0.22 },
      { wave: 'sine', freq: [600, 250], time: 0.1, gain: 0.06, delay: 0.12 },
      { wave: 'sine', freq: [500, 200], time: 0.1, gain: 0.05, delay: 0.2 },
    ],
  },

  // ─── Version 1.5 enemies ───
  split: {
    gap: 0.06,
    pitchSpread: 0.15,
    voices: [
      { wave: 'noise', time: 0.12, gain: 0.1, filter: { type: 'lowpass', freq: [900, 250] } },
      { wave: 'sine', freq: [320, 120], time: 0.12, gain: 0.08 },
    ],
  },
  // Stone grinding, then a low growl.
  gargoyleWake: {
    gap: 0.2,
    voices: [
      { wave: 'noise', time: 0.35, gain: 0.1, filter: { type: 'bandpass', freq: [300, 900], q: 2 } },
      { wave: 'sawtooth', freq: [90, 140], time: 0.4, gain: 0.05, delay: 0.1, filter: { type: 'lowpass', freq: 500 } },
    ],
  },
  raise: {
    gap: 0.12,
    pitchSpread: 0.1,
    voices: [
      { wave: 'sine', freq: [180, 360], time: 0.5, gain: 0.06, attack: 0.15 },
      { wave: 'noise', time: 0.4, gain: 0.05, attack: 0.1, filter: { type: 'lowpass', freq: [200, 800] } },
    ],
  },
  necroCast: {
    gap: 0.3,
    voices: [
      { wave: 'triangle', freq: 220, time: 0.6, gain: 0.05, attack: 0.1 },
      { wave: 'triangle', freq: 233, time: 0.6, gain: 0.05, attack: 0.1 },
      { wave: 'sine', freq: [440, 330], time: 0.5, gain: 0.03, delay: 0.1 },
    ],
  },
  // The trap springs: a wooden creak and a snap of teeth.
  mimicWake: {
    gap: 0.3,
    voices: [
      { wave: 'sawtooth', freq: [120, 70], time: 0.25, gain: 0.06, filter: { type: 'lowpass', freq: 700 } },
      { wave: 'noise', time: 0.06, gain: 0.14, delay: 0.22, filter: { type: 'highpass', freq: 1800 } },
      { wave: 'noise', time: 0.06, gain: 0.12, delay: 0.32, filter: { type: 'highpass', freq: 1800 } },
    ],
  },
  spectreStrike: {
    gap: 0.2,
    pitchSpread: 0.08,
    voices: [
      { wave: 'sine', freq: [700, 1100], time: 0.4, gain: 0.04, attack: 0.1 },
      { wave: 'sine', freq: [705, 1080], time: 0.4, gain: 0.04, attack: 0.1 },
      { wave: 'noise', time: 0.35, gain: 0.03, attack: 0.1, filter: { type: 'highpass', freq: 2500 } },
    ],
  },
  // A blade glancing off plate.
  clang: {
    gap: 0.07,
    pitchSpread: 0.06,
    voices: [
      { wave: 'triangle', freq: 1560, time: 0.25, gain: 0.05, attack: 0.002 },
      { wave: 'triangle', freq: 2340, time: 0.18, gain: 0.04, attack: 0.002 },
      { wave: 'noise', time: 0.04, gain: 0.08, filter: { type: 'highpass', freq: 4000 } },
    ],
  },

  // ─── Progression ───
  gem: {
    gap: 0.03,
    pitchSpread: 0.04,
    voices: [{ wave: 'sine', freq: [1480, 1980], time: 0.07, gain: 0.07 }],
  },
  heal: {
    gap: 0.3,
    voices: [
      { wave: 'sine', freq: 880, time: 0.12, gain: 0.06 },
      { wave: 'sine', freq: 1320, time: 0.16, gain: 0.05, delay: 0.06 },
    ],
  },
  // Items dropped by enemies, the bubble shield, broken bolts
  shieldUp: {
    voices: [
      { wave: 'sine', freq: [440, 990], time: 0.3, gain: 0.07 },
      { wave: 'triangle', freq: 1320, time: 0.25, gain: 0.04, delay: 0.12 },
    ],
  },
  shieldHit: {
    gap: 0.12,
    voices: [{ wave: 'sine', freq: [1200, 700], time: 0.1, gain: 0.05 }],
  },
  shieldBreak: {
    voices: [
      { wave: 'noise', time: 0.25, gain: 0.05, filter: { type: 'highpass', freq: 3000 } },
      { wave: 'sine', freq: [900, 300], time: 0.25, gain: 0.05 },
    ],
  },
  magnet: {
    voices: [
      { wave: 'triangle', freq: [330, 1320], time: 0.6, gain: 0.07 },
      { wave: 'sine', freq: [660, 1760], time: 0.6, gain: 0.04, delay: 0.05 },
    ],
  },
  shotBreak: {
    gap: 0.06,
    voices: [
      { wave: 'square', freq: [1800, 900], time: 0.06, gain: 0.03 },
      { wave: 'noise', time: 0.06, gain: 0.03, filter: { type: 'highpass', freq: 5000 } },
    ],
  },
  levelUp: {
    voices: [
      { wave: 'triangle', freq: 523, time: 0.12, gain: 0.12 },
      { wave: 'triangle', freq: 659, time: 0.12, gain: 0.12, delay: 0.07 },
      { wave: 'triangle', freq: 784, time: 0.12, gain: 0.12, delay: 0.14 },
      { wave: 'triangle', freq: 1047, time: 0.35, gain: 0.12, delay: 0.21 },
      { wave: 'sine', freq: 2093, time: 0.4, gain: 0.04, delay: 0.21 },
    ],
  },
  pick: {
    voices: [
      { wave: 'triangle', freq: 784, time: 0.08, gain: 0.1 },
      { wave: 'triangle', freq: 1175, time: 0.2, gain: 0.1, delay: 0.05 },
    ],
  },
  chestOpen: {
    voices: [
      { wave: 'triangle', freq: 659, time: 0.15, gain: 0.1 },
      { wave: 'triangle', freq: 880, time: 0.15, gain: 0.1, delay: 0.08 },
      { wave: 'triangle', freq: 1109, time: 0.15, gain: 0.1, delay: 0.16 },
      { wave: 'triangle', freq: 1319, time: 0.5, gain: 0.1, delay: 0.24 },
      { wave: 'noise', time: 0.5, gain: 0.03, delay: 0.24, filter: { type: 'highpass', freq: 6000 } },
    ],
  },

  // ─── The night ───
  toll: {
    voices: [
      { wave: 'sine', freq: 196, time: 2.4, gain: 0.22, attack: 0.01 },
      { wave: 'sine', freq: 392, time: 1.8, gain: 0.1, attack: 0.01 },
      { wave: 'sine', freq: 587, time: 1.2, gain: 0.06, attack: 0.01 },
    ],
  },
  eliteSpawn: {
    voices: [
      { wave: 'sawtooth', freq: [98, 110], time: 0.9, gain: 0.1, attack: 0.08, filter: { type: 'lowpass', freq: 700 } },
      { wave: 'sawtooth', freq: [147, 165], time: 0.9, gain: 0.07, attack: 0.08, filter: { type: 'lowpass', freq: 900 } },
    ],
  },
  charge: {
    gap: 0.2,
    voices: [{ wave: 'sawtooth', freq: [90, 220], time: 0.3, gain: 0.07, filter: { type: 'lowpass', freq: 900 } }],
  },

  // ─── Vorgath ───
  // A long howl: a wavering tone that rises, then falls away.
  vorgathSpawn: {
    voices: [
      { wave: 'sawtooth', freq: [180, 420], time: 1.8, gain: 0.09, attack: 0.3, filter: { type: 'lowpass', freq: 1400 } },
      { wave: 'triangle', freq: [360, 840], time: 1.8, gain: 0.06, attack: 0.3 },
      { wave: 'sine', freq: 55, time: 2.2, gain: 0.25, attack: 0.05 },
    ],
  },
  vorgathHowl: {
    gap: 1,
    voices: [
      { wave: 'sawtooth', freq: [220, 480], time: 1.1, gain: 0.07, attack: 0.2, filter: { type: 'lowpass', freq: 1400 } },
      { wave: 'triangle', freq: [440, 960], time: 1.1, gain: 0.05, attack: 0.2 },
    ],
  },
  vorgathLeap: {
    gap: 0.3,
    voices: [{ wave: 'noise', time: 0.3, gain: 0.1, attack: 0.05, filter: { type: 'bandpass', freq: [300, 1200], q: 2 } }],
  },
  vorgathQuake: {
    gap: 0.3,
    voices: [
      { wave: 'sine', freq: [120, 35], time: 0.6, gain: 0.35 },
      { wave: 'noise', time: 0.5, gain: 0.16, filter: { type: 'lowpass', freq: [1600, 120] } },
    ],
  },
  vorgathChains: {
    gap: 0.4,
    voices: [
      { wave: 'triangle', freq: 1240, time: 0.3, gain: 0.04, attack: 0.002 },
      { wave: 'triangle', freq: 1860, time: 0.22, gain: 0.03, attack: 0.002 },
      { wave: 'noise', time: 0.6, gain: 0.06, attack: 0.1, filter: { type: 'bandpass', freq: [2400, 4200], q: 4 } },
    ],
  },
  vorgathWarn: {
    voices: [
      { wave: 'triangle', freq: 1320, time: 0.9, gain: 0.05, attack: 0.002 },
      { wave: 'triangle', freq: 1980, time: 0.7, gain: 0.03, attack: 0.002 },
    ],
  },
  vorgathLeave: {
    voices: [
      { wave: 'sawtooth', freq: [420, 160], time: 2, gain: 0.05, attack: 0.3, filter: { type: 'lowpass', freq: 900 } },
      { wave: 'noise', time: 1.8, gain: 0.07, attack: 0.6, filter: { type: 'bandpass', freq: [1200, 400], q: 2 } },
    ],
  },
  vorgathVanish: {
    gap: 0.5,
    voices: [{ wave: 'noise', time: 0.6, gain: 0.06, attack: 0.2, filter: { type: 'bandpass', freq: [1400, 500], q: 2 } }],
  },
  vorgathDefeated: {
    voices: [
      { wave: 'sawtooth', freq: [400, 90], time: 1.4, gain: 0.08, filter: { type: 'lowpass', freq: 1400 } },
      { wave: 'sine', freq: [160, 30], time: 1.5, gain: 0.35 },
      { wave: 'noise', time: 1.2, gain: 0.18, filter: { type: 'lowpass', freq: [2600, 100] } },
    ],
  },

  // ─── The Countess ───
  bossSpawn: {
    voices: [
      { wave: 'sine', freq: 110, time: 3, gain: 0.3, attack: 0.01 },
      { wave: 'sine', freq: 165, time: 2.4, gain: 0.12, attack: 0.01 },
      { wave: 'noise', time: 1.2, gain: 0.08, attack: 0.4, filter: { type: 'bandpass', freq: [400, 2400], q: 2 } },
    ],
  },
  bossAttack: {
    gap: 0.3,
    voices: [
      { wave: 'noise', time: 0.4, gain: 0.1, attack: 0.15, filter: { type: 'bandpass', freq: [600, 2600], q: 3 } },
      { wave: 'sawtooth', freq: [220, 233], time: 0.4, gain: 0.04, filter: { type: 'lowpass', freq: 1200 } },
    ],
  },
  swarm: {
    gap: 0.3,
    voices: [{ wave: 'noise', time: 0.7, gain: 0.12, attack: 0.1, filter: { type: 'bandpass', freq: [900, 2200], q: 6 } }],
  },
  bossDefeated: {
    voices: [
      { wave: 'sine', freq: [180, 30], time: 1.6, gain: 0.4 },
      { wave: 'noise', time: 1.4, gain: 0.22, filter: { type: 'lowpass', freq: [3000, 100] } },
      { wave: 'sawtooth', freq: [880, 110], time: 1.2, gain: 0.06, filter: { type: 'lowpass', freq: 2000 } },
    ],
  },
  sunrise: {
    voices: [
      { wave: 'triangle', freq: 440, time: 2.2, gain: 0.1, attack: 0.6 },
      { wave: 'triangle', freq: 554, time: 2.2, gain: 0.08, attack: 0.7 },
      { wave: 'triangle', freq: 659, time: 2.2, gain: 0.08, attack: 0.8 },
      { wave: 'sine', freq: 1760, time: 2, gain: 0.03, attack: 1 },
    ],
  },

  // ─── Menus ───
  uiMove: { gap: 0.04, voices: [{ wave: 'square', freq: 660, time: 0.03, gain: 0.03, filter: { type: 'lowpass', freq: 2000 } }] },
  uiConfirm: {
    voices: [
      { wave: 'triangle', freq: 523, time: 0.08, gain: 0.08 },
      { wave: 'triangle', freq: 784, time: 0.16, gain: 0.08, delay: 0.06 },
    ],
  },
  uiBack: { voices: [{ wave: 'triangle', freq: [520, 330], time: 0.1, gain: 0.06 }] },

  // Shrines (version 1.5)
  // Stone grinding as a statue wakes up.
  knightWake: {
    gap: 0.15,
    pitchSpread: 0.1,
    voices: [
      { wave: 'noise', time: 0.45, gain: 0.12, attack: 0.05, filter: { type: 'lowpass', freq: 500 } },
      { wave: 'sawtooth', freq: [70, 55], time: 0.4, gain: 0.04, filter: { type: 'lowpass', freq: 300 } },
    ],
  },
  // A low choir chord as the circle lights up.
  ritualStart: {
    voices: [
      { wave: 'sine', freq: 147, time: 1.6, gain: 0.12, attack: 0.25 },
      { wave: 'triangle', freq: 220, time: 1.6, gain: 0.06, attack: 0.3 },
      { wave: 'triangle', freq: 294, time: 1.4, gain: 0.05, attack: 0.4, delay: 0.1 },
    ],
  },
  // A low pulse repeated while the ritual lasts (app/sounds.js).
  ritualHum: {
    voices: [
      { wave: 'sine', freq: 73, time: 1.4, gain: 0.08, attack: 0.5 },
      { wave: 'triangle', freq: 110, time: 1.2, gain: 0.03, attack: 0.6 },
    ],
  },
  // The chord resolves upward.
  ritualDone: {
    voices: [
      { wave: 'triangle', freq: 392, time: 0.5, gain: 0.08 },
      { wave: 'triangle', freq: 494, time: 0.5, gain: 0.07, delay: 0.1 },
      { wave: 'triangle', freq: 587, time: 0.9, gain: 0.07, delay: 0.2 },
      { wave: 'noise', time: 0.6, gain: 0.025, delay: 0.2, filter: { type: 'highpass', freq: 6000 } },
    ],
  },
  // A bright chime with a long tail: the boon is yours.
  boonTaken: {
    voices: [
      { wave: 'sine', freq: 784, time: 1.2, gain: 0.1, attack: 0.005 },
      { wave: 'sine', freq: 1175, time: 1, gain: 0.06, attack: 0.005, delay: 0.05 },
      { wave: 'sine', freq: 1568, time: 0.8, gain: 0.04, attack: 0.005, delay: 0.12 },
    ],
  },
  // A dark heartbeat and a falling growl.
  pactSealed: {
    voices: [
      { wave: 'sine', freq: [90, 50], time: 0.25, gain: 0.25 },
      { wave: 'sine', freq: [90, 50], time: 0.25, gain: 0.22, delay: 0.3 },
      { wave: 'sawtooth', freq: [220, 110], time: 1, gain: 0.05, delay: 0.3, filter: { type: 'lowpass', freq: 900 } },
    ],
  },
  // Earth heaving: the altar comes up.
  altarRise: {
    voices: [
      { wave: 'noise', time: 1.2, gain: 0.12, attack: 0.3, filter: { type: 'lowpass', freq: 400 } },
      { wave: 'sine', freq: [55, 82], time: 1.2, gain: 0.15, attack: 0.3 },
    ],
  },
  // A rising shimmer: back on her feet.
  revive: {
    voices: [
      { wave: 'triangle', freq: [330, 990], time: 0.7, gain: 0.08, attack: 0.05 },
      { wave: 'sine', freq: [660, 1320], time: 0.8, gain: 0.05, attack: 0.05, delay: 0.1 },
      { wave: 'noise', time: 0.6, gain: 0.03, delay: 0.1, filter: { type: 'highpass', freq: 5000 } },
    ],
  },
};
