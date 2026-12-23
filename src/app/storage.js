// Versioned local save. A full, disabled (private browsing) or corrupted
// localStorage must never prevent the game from starting.

const DEFAULT_SETTINGS = {
  lysStyle: 'A',
};

export function loadSettings({ key, version }) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const saved = JSON.parse(raw);
    if (saved?.version !== version) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...saved.settings };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings({ key, version }, settings) {
  try {
    window.localStorage.setItem(key, JSON.stringify({ version, settings }));
    return true;
  } catch {
    return false;
  }
}
