// Mixing and scheduling of the sound engine (src/audio/audio.js).

export const AUDIO = {
  sfx: 0.9, // bus gain at full volume
  music: 0.55,
  maxVoices: 24, // sound effects playing at once
  lookahead: 0.12, // s of music scheduled ahead
  tickMs: 25, // how often the music scheduler wakes up
};
