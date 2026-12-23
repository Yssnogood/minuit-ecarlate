// Hasard reproductible. Une même graine redonne exactement la même suite.

/** Mélange 32 bits (dérivé de murmur3) : transforme un entier en entier bien réparti. */
export function mix32(h) {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Hache une graine et des coordonnées entières vers un entier 32 bits non signé. */
export function hash2(seed, x, y) {
  let h = mix32(seed >>> 0);
  h = mix32(h ^ Math.imul(x | 0, 0x27d4eb2d));
  h = mix32(h ^ Math.imul(y | 0, 0x165667b1));
  return h;
}

/** Comme hash2, mais renvoie un flottant dans [0, 1). */
export function hash2Float(seed, x, y) {
  return hash2(seed, x, y) / 4294967296;
}

/** Transforme un texte (ex. graine dans l'URL) en entier 32 bits. */
export function seedFromString(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  }
  return mix32(h);
}

/**
 * Générateur mulberry32 : rapide, 32 bits d'état, suffisant pour un jeu.
 * L'état est exposé pour pouvoir sauvegarder et reprendre une partie.
 */
export function createRng(seed) {
  const rng = {
    state: seed >>> 0,

    /** Flottant dans [0, 1). */
    next() {
      rng.state = (rng.state + 0x6d2b79f5) >>> 0;
      let t = rng.state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },

    /** Flottant dans [min, max). */
    range(min, max) {
      return min + (max - min) * rng.next();
    },

    /** Entier dans [min, max] inclus. */
    int(min, max) {
      return min + Math.floor(rng.next() * (max - min + 1));
    },

    /** Vrai avec la probabilité p. */
    chance(p) {
      return rng.next() < p;
    },

    /** Élément au hasard d'un tableau. */
    pick(list) {
      return list[Math.floor(rng.next() * list.length)];
    },
  };
  return rng;
}
