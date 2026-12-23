// Keyboard: keys are read by physical position (event.code), so ZQSD on AZERTY
// and WASD on QWERTY land on the same keys with no setting.

const isTyping = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));

/**
 * @param {string[]} capturedCodes keys whose default action (scrolling…) is blocked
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
  // A key released outside the window: forget everything so the hero does not run off alone.
  window.addEventListener('blur', () => down.clear());

  return {
    isDown: (code) => down.has(code),
    anyDown: (codes) => codes.some((code) => down.has(code)),
    get active() {
      return down.size > 0;
    },
    /** Calls `listener(code, event)` on every new key press. */
    onPress(listener) {
      listeners.push(listener);
    },
  };
}
