// Reproducible randomness. The same seed always yields the same sequence.

/** 32-bit finalizer (from murmur3): turns an integer into a well-spread one. */
export function mix32(h) {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Hashes a seed and integer coordinates into an unsigned 32-bit integer. */
export function hash2(seed, x, y) {
  let h = mix32(seed >>> 0);
  h = mix32(h ^ Math.imul(x | 0, 0x27d4eb2d));
  h = mix32(h ^ Math.imul(y | 0, 0x165667b1));
  return h;
}

/** Same as hash2, as a float in [0, 1). */
export function hash2Float(seed, x, y) {
  return hash2(seed, x, y) / 4294967296;
}

/** Turns a string (e.g. a seed from the URL) into a 32-bit integer (FNV-1a). */
export function seedFromString(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  }
  return mix32(h);
}

/**
 * mulberry32 generator: fast, 32 bits of state, plenty for a game.
 * The state is exposed so a run can be saved and resumed.
 */
export function createRng(seed) {
  const rng = {
    state: seed >>> 0,

    /** Float in [0, 1). */
    next() {
      rng.state = (rng.state + 0x6d2b79f5) >>> 0;
      let t = rng.state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },

    /** Float in [min, max). */
    range(min, max) {
      return min + (max - min) * rng.next();
    },

    /** Integer in [min, max], both inclusive. */
    int(min, max) {
      return min + Math.floor(rng.next() * (max - min + 1));
    },

    /** True with probability p. */
    chance(p) {
      return rng.next() < p;
    },

    /** Random element of an array. */
    pick(list) {
      return list[Math.floor(rng.next() * list.length)];
    },
  };
  return rng;
}
