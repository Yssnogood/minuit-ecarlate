// The Countess's health bar along the bottom of the screen.

/**
 * @param {HTMLElement} root
 * @param {object} texts data/texts.js
 */
export function createBossBar(root, texts) {
  const element = root.querySelector('#bossbar');
  const fill = element.querySelector('.fill');
  element.querySelector('.name').textContent = texts.boss.name;
  let shown = false;
  let lastRatio = -1;

  return {
    /** Shows the bar (ratio 0 → 1 of health left), or hides it with null. */
    update(ratio, enraged = false) {
      if (ratio === null) {
        if (shown) element.classList.remove('visible');
        shown = false;
        return;
      }
      if (!shown) element.classList.add('visible');
      shown = true;
      element.classList.toggle('enraged', enraged);
      const rounded = Math.round(ratio * 400) / 4; // a quarter of a percent
      if (rounded !== lastRatio) fill.style.width = `${rounded}%`;
      lastRatio = rounded;
    },
  };
}
