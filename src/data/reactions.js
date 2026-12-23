// Reactions between elements (EXTENSION_V1-5.md §2). Only direct hits
// trigger them: burns, poison and zone ticks only set the statuses up.
// A reaction never triggers another one.

export const REACTIONS = {
  cooldown: 1, // s per enemy between two reactions

  // Fire on a slowed or frozen enemy, or ice on a burning one: this hit
  // deals ×2, and both statuses are gone.
  thermalShock: { multiplier: 2 },

  // Lightning on a slowed or frozen enemy: the bolt jumps to up to `targets`
  // other slowed or frozen enemies within `range` px, at `damage` × the hit.
  conduction: { targets: 6, range: 80, damage: 0.6 },

  // Fire on a poisoned enemy: explosion of `radius` px (grows with the area
  // bonus), `damagePerStack` per poison stack to everyone in it, with the
  // hero's damage bonus. The poison is used up.
  toxicExplosion: { radius: 40, damagePerStack: 10 },
};

// Order in which reactions are looked for: one reaction per hit at most.
export const REACTION_ORDER = ['toxicExplosion', 'thermalShock', 'conduction'];
