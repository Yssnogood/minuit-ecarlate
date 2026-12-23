// Sauvegarde locale versionnée. Un localStorage plein, désactivé (navigation
// privée) ou corrompu ne doit jamais empêcher le jeu de démarrer.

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
