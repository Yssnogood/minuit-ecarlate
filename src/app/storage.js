// Versioned local save: player options and one record per hero.
// A full, disabled (private browsing) or corrupted localStorage must never
// prevent the game from starting: every failure falls back to defaults.
//
// Saved shape: { version, settings: {...}, records: { [heroId]: record } }

/**
 * @param {{key: string, version: number}} storage config/engine.js → storage
 * @param {object} defaults default settings (config/options.js)
 * @returns {{settings: object, records: object}}
 */
export function loadSave({ key, version }, defaults) {
  const fresh = () => ({ settings: { ...defaults }, records: {} });
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fresh();
    const saved = JSON.parse(raw);
    // Older saves only held the sprite style, which no longer exists.
    if (saved?.version !== version) return fresh();
    return {
      settings: { ...defaults, ...saved.settings },
      records: saved.records && typeof saved.records === 'object' ? saved.records : {},
    };
  } catch {
    return fresh();
  }
}

/** @returns {boolean} false if the browser refused to save */
export function writeSave({ key, version }, save) {
  try {
    window.localStorage.setItem(key, JSON.stringify({ version, settings: save.settings, records: save.records }));
    return true;
  } catch {
    return false;
  }
}
