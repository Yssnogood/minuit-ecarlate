// Clavier : on lit la touche physique (event.code), donc ZQSD sur AZERTY
// et WASD sur QWERTY tombent au même endroit sans réglage.

const isTyping = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));

/**
 * @param {string[]} capturedCodes touches dont on bloque l'action par défaut (défilement…)
 */
export function createKeyboard(capturedCodes) {
  const down = new Set();
  const listeners = [];
  const captured = new Set(capturedCodes);

  window.addEventListener('keydown', (event) => {
    if (isTyping(event.target)) return;
    if (captured.has(event.code)) event.preventDefault();
    if (!event.repeat) for (const listener of listeners) listener(event.code, event);
    down.add(event.code);
  });
  window.addEventListener('keyup', (event) => down.delete(event.code));
  // Touche relâchée hors de la fenêtre : on oublie tout pour éviter un perso qui file seul.
  window.addEventListener('blur', () => down.clear());

  return {
    isDown: (code) => down.has(code),
    anyDown: (codes) => codes.some((code) => down.has(code)),
    get active() {
      return down.size > 0;
    },
    /** Appelle `listener(code, event)` à chaque nouvel appui. */
    onPress(listener) {
      listeners.push(listener);
    },
  };
}
