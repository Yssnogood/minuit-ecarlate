// What the grimoire remembers between runs: the reactions triggered and the
// enemies met. Pure: no DOM, no save.

/**
 * Adds a finished (or abandoned) run's discoveries to the saved ones.
 * @param {{reactions: string[], enemies: string[]}} saved  changed in place
 * @param {object} stats  game.stats (reactions: counts by id, met: by id)
 * @returns {string[]} ids discovered for the first time ("reaction:x", "enemy:y")
 */
export function mergeDiscoveries(saved, stats) {
  const fresh = [];
  for (const [id, count] of Object.entries(stats.reactions ?? {})) {
    if (count > 0 && !saved.reactions.includes(id)) {
      saved.reactions.push(id);
      fresh.push(`reaction:${id}`);
    }
  }
  for (const id of Object.keys(stats.met ?? {})) {
    if (!saved.enemies.includes(id)) {
      saved.enemies.push(id);
      fresh.push(`enemy:${id}`);
    }
  }
  return fresh;
}
