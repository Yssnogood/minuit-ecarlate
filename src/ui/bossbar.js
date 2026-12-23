// A boss's health bar along the bottom of the screen: the Countess, or
// Vorgath with the time left before he leaves with the Blood Moon.

/**
 * @param {HTMLElement} root
 */
export function createBossBar(root) {
  const element = root.querySelector('#bossbar');
  const fill = element.querySelector('.fill');
  const name = element.querySelector('.name');
  const timer = element.querySelector('.timer');
  let shown = false;
  let lastRatio = -1;
  let lastName = '';
  let lastTimer = '';

  return {
    /**
     * Shows the bar, or hides it with null.
     * @param {object|null} state
     * @param {string} state.name
     * @param {number} state.ratio      0 → 1 of health left
     * @param {boolean} [state.enraged]
     * @param {string} [state.timer]    text under the bar ('' for none)
     * @param {boolean} [state.urgent]  the timer blinks
     */
    update(state) {
      if (!state) {
        if (shown) element.classList.remove('visible');
        shown = false;
        return;
      }
      if (!shown) element.classList.add('visible');
      shown = true;
      if (state.name !== lastName) name.textContent = lastName = state.name;
      const text = state.timer ?? '';
      if (text !== lastTimer) timer.textContent = lastTimer = text;
      element.classList.toggle('enraged', !!state.enraged);
      element.classList.toggle('urgent', !!state.urgent);
      const rounded = Math.round(state.ratio * 400) / 4; // a quarter of a percent
      if (rounded !== lastRatio) fill.style.width = `${rounded}%`;
      lastRatio = rounded;
    },
  };
}
