// The music, played by the step sequencer of src/audio/audio.js. Original
// tunes in A minor, gothic and simple: a few loops that follow the night.
//
// A track: bpm, steps per 4/4 bar, a chord per bar (looping), and parts.
// A part plays an instrument on a one-bar pattern, one entry per step:
//   '.'      rest
//   0, 1, 2  a tone of the bar's chord (3 and up wrap an octave higher)
//   'c'      the whole chord
//   1        for drums, a hit
// octave shifts the part, length stretches its notes.
// once: plays through a single time instead of looping.

const ROOT = 57; // A3 (MIDI)

// Chords in semitones from A.
export const CHORDS = {
  Am: [0, 3, 7],
  F: [-4, 0, 3],
  G: [-2, 2, 5],
  E: [-5, -1, 2],
  Dm: [-7, -4, 0],
  C: [3, 7, 10],
  Bb: [1, 5, 8],
  A: [0, 4, 7],
  D: [5, 9, 12],
  Ehigh: [7, 11, 14],
};

export const INSTRUMENTS = {
  organ: { wave: 'sawtooth', time: 4.2, gain: 0.035, attack: 0.6, filter: { type: 'lowpass', freq: 800 } },
  pad: { wave: 'triangle', time: 2.9, gain: 0.05, attack: 0.35 },
  harp: { wave: 'square', time: 0.5, gain: 0.03, filter: { type: 'lowpass', freq: 1500 } },
  bell: { wave: 'sine', time: 1.4, gain: 0.06 },
  bass: { wave: 'triangle', time: 0.38, gain: 0.15 },
  lead: { wave: 'sawtooth', time: 0.22, gain: 0.03, filter: { type: 'lowpass', freq: 2000 } },
  kick: { drum: true, wave: 'sine', freq: [150, 45], time: 0.16, gain: 0.28 },
  snare: { drum: true, wave: 'noise', time: 0.12, gain: 0.08, filter: { type: 'bandpass', freq: 1800, q: 0.8 } },
  hat: { drum: true, wave: 'noise', time: 0.04, gain: 0.03, filter: { type: 'highpass', freq: 7000 } },
};

const _ = '.';

export const TRACKS = {
  // Title and character select: slow organ, a music box arpeggio.
  title: {
    root: ROOT,
    bpm: 60,
    stepsPerBar: 8,
    chords: ['Am', 'F', 'Dm', 'E'],
    parts: [
      { instrument: 'organ', pattern: ['c', _, _, _, _, _, _, _] },
      { instrument: 'bell', octave: 1, pattern: [0, _, 2, _, 3, _, 2, _] },
      { instrument: 'bass', octave: -1, pattern: [0, _, _, _, 0, _, _, _], length: 3 },
    ],
  },

  // The night: steady and uneasy.
  night: {
    root: ROOT,
    bpm: 84,
    stepsPerBar: 8,
    chords: ['Am', 'Am', 'F', 'E', 'Am', 'Am', 'Dm', 'E'],
    parts: [
      { instrument: 'pad', pattern: ['c', _, _, _, _, _, _, _] },
      { instrument: 'harp', pattern: [0, 1, 2, 1, 3, 2, 1, 2] },
      { instrument: 'bass', octave: -1, pattern: [0, _, 0, _, 0, _, 0, _] },
    ],
  },

  // Blood Moon: faster, drums, a darker chord.
  bloodMoon: {
    root: ROOT,
    bpm: 116,
    stepsPerBar: 8,
    chords: ['Am', 'Am', 'Bb', 'E'],
    parts: [
      { instrument: 'pad', pattern: ['c', _, _, _, _, _, _, _], length: 0.8 },
      { instrument: 'lead', octave: 1, pattern: [0, 1, 2, 3, 2, 1, 2, 1] },
      { instrument: 'bass', octave: -1, pattern: [0, 0, 0, 0, 0, 0, 0, 0], length: 0.6 },
      { instrument: 'kick', pattern: [1, _, _, _, 1, _, _, _] },
      { instrument: 'hat', pattern: [_, 1, _, 1, _, 1, _, 1] },
    ],
  },

  // The Countess: driving, a waltz-like lead over a march.
  boss: {
    root: ROOT,
    bpm: 132,
    stepsPerBar: 8,
    chords: ['Am', 'F', 'Bb', 'E'],
    parts: [
      { instrument: 'organ', pattern: ['c', _, _, _, _, _, _, _], length: 0.5 },
      { instrument: 'lead', octave: 1, pattern: [3, 2, 0, 2, 3, 4, 3, 2] },
      { instrument: 'bass', octave: -1, pattern: [0, 0, 3, 0, 0, 0, 3, 0], length: 0.6 },
      { instrument: 'kick', pattern: [1, _, 1, _, 1, _, 1, _] },
      { instrument: 'snare', pattern: [_, _, 1, _, _, _, 1, _] },
      { instrument: 'hat', pattern: [_, 1, _, 1, _, 1, _, 1] },
    ],
  },

  // Vorgath: a war drum under the Blood Moon, low and heavy, a howling lead.
  vorgath: {
    root: ROOT,
    bpm: 104,
    stepsPerBar: 8,
    chords: ['Am', 'Am', 'G', 'Bb', 'Am', 'Am', 'Dm', 'E'],
    parts: [
      { instrument: 'organ', octave: -1, pattern: ['c', _, _, _, _, _, _, _], length: 0.6 },
      { instrument: 'lead', pattern: [0, _, _, 1, 2, _, 1, _], length: 1.6 },
      { instrument: 'bass', octave: -1, pattern: [0, _, 0, 0, _, 0, 0, _], length: 0.5 },
      { instrument: 'kick', pattern: [1, _, 1, _, 1, 1, _, _] },
      { instrument: 'snare', pattern: [_, _, _, _, 1, _, _, 1] },
    ],
  },

  // Dawn: the only major key of the night, played once.
  dawn: {
    root: ROOT,
    bpm: 76,
    stepsPerBar: 8,
    once: true,
    chords: ['A', 'D', 'Ehigh', 'A'],
    parts: [
      { instrument: 'pad', pattern: ['c', _, _, _, _, _, _, _], length: 1.2 },
      { instrument: 'bell', octave: 1, pattern: [0, 1, 2, 3, 2, 3, 4, 5] },
      { instrument: 'bass', octave: -1, pattern: [0, _, _, _, 0, _, _, _], length: 2 },
    ],
  },
};

export const MUSIC = { chords: CHORDS, instruments: INSTRUMENTS, tracks: TRACKS };
