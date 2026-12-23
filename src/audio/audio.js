// Sound engine: synthesised effects and a step sequencer for the music, all
// with Web Audio. No sound files: every sound is a recipe (data/sounds.js)
// and every tune a score (data/music.js).
//
// Browsers only allow sound after a user gesture: call unlock() from one
// (the first click or key press). Until then, everything is silently ignored.

const FADE = 0.6; // s, crossfade between two tunes

const midiToHz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/**
 * @param {object} options
 * @param {object} options.sounds  data/sounds.js
 * @param {object} options.music   data/music.js
 * @param {object} options.mix     config/audio.js
 */
export function createAudio({ sounds, music, mix }) {
  let ctx = null;
  let sfxBus = null;
  let musicBus = null;
  let noise = null;
  let volumes = { sfx: 0.7, music: 0.5 };
  const lastPlayed = new Map();
  let activeVoices = 0;

  // Music state
  let current = null; // { name, score, gain, step, nextTime }
  let timer = null;

  function ensure() {
    if (ctx) return true;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    ctx = new AudioContextClass();
    const master = ctx.createDynamicsCompressor(); // keeps big fights from clipping
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    musicBus = ctx.createGain();
    sfxBus.connect(master);
    musicBus.connect(master);
    applyVolumes();
    // One second of white noise, reused by every noisy sound.
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return true;
  }

  function applyVolumes() {
    if (!ctx) return;
    // Squared, so the slider feels even to the ear.
    sfxBus.gain.value = volumes.sfx * volumes.sfx * mix.sfx;
    musicBus.gain.value = volumes.music * volumes.music * mix.music;
  }

  const running = () => ctx && ctx.state === 'running';

  /** One voice: an oscillator or noise, through an optional filter, with an envelope. */
  function voice(spec, start, output, pitch = 1, level = 1) {
    const duration = spec.time;
    const end = start + duration;
    let source;
    if (spec.wave === 'noise') {
      source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
    } else {
      source = ctx.createOscillator();
      source.type = spec.wave;
      const [from, to] = Array.isArray(spec.freq) ? spec.freq : [spec.freq, spec.freq];
      source.frequency.setValueAtTime(from * pitch, start);
      if (to !== from) source.frequency.exponentialRampToValueAtTime(Math.max(1, to * pitch), end);
      if (spec.detune) source.detune.value = spec.detune;
    }
    let node = source;
    if (spec.filter) {
      const filter = ctx.createBiquadFilter();
      filter.type = spec.filter.type;
      const [from, to] = Array.isArray(spec.filter.freq) ? spec.filter.freq : [spec.filter.freq, spec.filter.freq];
      filter.frequency.setValueAtTime(from, start);
      if (to !== from) filter.frequency.exponentialRampToValueAtTime(to, end);
      if (spec.filter.q) filter.Q.value = spec.filter.q;
      node.connect(filter);
      node = filter;
    }
    const gain = ctx.createGain();
    const peak = spec.gain * level;
    const attack = spec.attack ?? 0.005;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    node.connect(gain);
    gain.connect(output);
    source.start(start);
    source.stop(end + 0.02);
    return source;
  }

  // ─── Music ────────────────────────────────────────────────────────────────

  function stepDuration(score) {
    return 60 / score.bpm / (score.stepsPerBar / 4);
  }

  function scheduleStep(track, time) {
    const { score } = track;
    const bar = Math.floor(track.step / score.stepsPerBar) % score.chords.length;
    const index = track.step % score.stepsPerBar;
    const chord = music.chords[score.chords[bar]];
    for (const part of score.parts) {
      const hit = part.pattern[index % part.pattern.length];
      if (hit === null || hit === undefined || hit === '.') continue;
      const instrument = music.instruments[part.instrument];
      if (instrument.drum) {
        voice(instrument, time, track.gain);
        continue;
      }
      // A number picks a chord tone (wrapping up an octave), 'c' plays the whole chord.
      const tones = hit === 'c' ? chord : [chord[hit % chord.length] + 12 * Math.floor(hit / chord.length)];
      for (const tone of tones) {
        const midi = score.root + tone + 12 * (part.octave ?? 0);
        voice({ ...instrument, freq: midiToHz(midi), time: instrument.time * (part.length ?? 1) }, time, track.gain);
      }
    }
  }

  function tick() {
    if (!current?.score || current.done || !running()) return;
    const horizon = ctx.currentTime + mix.lookahead;
    while (current.nextTime < horizon) {
      scheduleStep(current, current.nextTime);
      current.nextTime += stepDuration(current.score);
      current.step++;
      if (current.score.once && current.step >= current.score.chords.length * current.score.stepsPerBar) {
        current.done = true; // stays the current tune, so asking for it again does not replay it
        return;
      }
    }
  }

  function fadeOut(track) {
    if (!track) return;
    const now = ctx.currentTime;
    track.gain.gain.cancelScheduledValues(now);
    track.gain.gain.setValueAtTime(track.gain.gain.value, now);
    track.gain.gain.linearRampToValueAtTime(0, now + FADE);
    setTimeout(() => track.gain.disconnect(), (FADE + 0.1) * 1000);
  }

  const api = {
    /** Call from a user gesture: creates or resumes the audio context. */
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (!timer) timer = setInterval(tick, mix.tickMs);
      // The tune asked for before sound was allowed starts now.
      if (current?.pending) {
        const { name } = current;
        current = null;
        api.setMusic(name);
      }
    },

    /** Freezes every sound (pause, hidden tab). */
    setPaused(paused) {
      if (!ctx) return;
      if (paused && ctx.state === 'running') ctx.suspend();
      else if (!paused && ctx.state === 'suspended') ctx.resume();
    },

    /** @param {{sfx: number, music: number}} values 0 to 1 */
    setVolumes(values) {
      volumes = { ...volumes, ...values };
      applyVolumes();
    },

    /**
     * Plays a sound effect.
     * @param {string} id key of data/sounds.js
     * @param {{pitch?: number, volume?: number}} [options]
     */
    play(id, options) {
      if (!running()) return;
      const recipe = sounds[id];
      if (!recipe) return;
      const now = ctx.currentTime;
      // The same sound too often (a hundred hits a second) is just noise.
      if (now - (lastPlayed.get(id) ?? -1) < (recipe.gap ?? 0)) return;
      if (activeVoices >= mix.maxVoices) return;
      lastPlayed.set(id, now);
      const spread = recipe.pitchSpread ?? 0;
      const pitch = (options?.pitch ?? 1) * (1 + (Math.random() * 2 - 1) * spread);
      let longest = 0;
      for (const v of recipe.voices) {
        voice(v, now + (v.delay ?? 0), sfxBus, pitch, options?.volume ?? 1);
        longest = Math.max(longest, (v.delay ?? 0) + v.time);
      }
      activeVoices++;
      setTimeout(() => activeVoices--, longest * 1000 + 30);
    },

    /** Switches to another tune (crossfade), or silence with null. Same tune: nothing happens. */
    setMusic(name) {
      if ((current?.name ?? null) === name) return;
      if (!ctx) {
        current = name ? { name, pending: true } : null;
        return;
      }
      fadeOut(current?.gain ? current : null);
      if (!name || !music.tracks[name]) {
        current = null;
        return;
      }
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE);
      gain.connect(musicBus);
      current = { name, score: music.tracks[name], gain, step: 0, nextTime: ctx.currentTime + 0.05 };
    },

    get musicName() {
      return current?.name ?? null;
    },
  };
  return api;
}
