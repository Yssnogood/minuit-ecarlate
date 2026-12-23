// End of run screen, for a defeat or a victory at sunrise: run summary and a
// one-click restart.

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

/**
 * @param {HTMLElement} root
 * @param {object} texts data/texts.js
 */
export function createGameOverScreen(root, texts) {
  const screen = root.querySelector('#gameover');
  const summary = screen.querySelector('.summary');
  const button = screen.querySelector('#restart');
  const t = texts.gameOver;

  const title = screen.querySelector('h2');
  const subtitle = screen.querySelector('.subtitle');
  screen.querySelector('.help').textContent = t.help;
  button.textContent = t.restart;

  let onRestart = null;
  // Enter on the focused button fires both the key handler and a click:
  // whichever comes first wins, the other finds nothing to do.
  function restart() {
    const callback = onRestart;
    onRestart = null;
    callback?.();
  }
  button.addEventListener('click', restart);

  function row(label, value) {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    summary.append(dt, dd);
  }

  return {
    get visible() {
      return !screen.hidden;
    },

    /** Restarts if the screen is showing (keyboard shortcut). */
    restart,

    /**
     * @param {object} result { won, bossTime, time, clock: {hours, minutes}, level, kills, damageByPower }
     * @param {() => void} restart
     */
    show(result, restart) {
      onRestart = restart;
      const v = texts.victory;
      title.textContent = result.won ? v.title : t.title;
      subtitle.textContent = result.won ? v.subtitle : t.subtitle;
      screen.classList.toggle('victory', !!result.won);
      summary.replaceChildren();
      row(t.time, formatTime(result.time));
      if (result.clock) row(t.clock, `${result.clock.hours} h ${String(result.clock.minutes).padStart(2, '0')}`);
      row(t.level, result.level);
      row(t.kills, result.kills.toLocaleString('fr-FR'));
      if (result.won) row(v.boss, formatTime(result.bossTime));
      const weapons = Object.entries(result.damageByPower);
      if (weapons.length) {
        const heading = document.createElement('dt');
        heading.className = 'weapons';
        heading.textContent = t.damage;
        summary.append(heading);
        for (const [id, amount] of weapons) row(texts.weapons[id]?.name ?? id, Math.round(amount).toLocaleString('fr-FR'));
      }
      screen.hidden = false;
      // Next frame, so the opacity transition runs.
      requestAnimationFrame(() => screen.classList.add('visible'));
      button.focus({ preventScroll: true });
    },

    hide() {
      onRestart = null;
      screen.classList.remove('visible');
      screen.hidden = true;
    },
  };
}
