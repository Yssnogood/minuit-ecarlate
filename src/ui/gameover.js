// End of run screen, for a defeat or a victory at sunrise: run summary
// (with the reactions triggered, Vorgath's fate and the shrine boons
// taken), a new record if there is one, what joined the grimoire, a
// one-click restart or a change of hero.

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
  const change = screen.querySelector('#change-hero');
  const record = screen.querySelector('.record');
  const discovered = screen.querySelector('.discovered');
  const t = texts.gameOver;

  const title = screen.querySelector('h2');
  const subtitle = screen.querySelector('.subtitle');
  screen.querySelector('.help').textContent = t.help;
  button.textContent = t.restart;
  change.textContent = t.change;
  record.textContent = t.record;

  let handlers = null;
  // Enter on the focused button fires both the key handler and a click:
  // whichever comes first wins, the other finds nothing to do.
  function answer(name) {
    const callback = handlers?.[name];
    handlers = null;
    callback?.();
  }
  const restart = () => answer('onRestart');
  const changeHero = () => answer('onChange');
  button.addEventListener('click', restart);
  change.addEventListener('click', changeHero);

  function row(label, value) {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    summary.append(dt, dd);
  }

  function heading(text) {
    const dt = document.createElement('dt');
    dt.className = 'weapons';
    dt.textContent = text;
    summary.append(dt);
  }

  return {
    get visible() {
      return !screen.hidden;
    },

    /** Keyboard shortcuts while the screen is showing. */
    restart() {
      if (document.activeElement === change) changeHero();
      else restart();
    },
    changeHero,

    /**
     * @param {object} result { heroName, won, bossTime, time, clock: {hours, minutes}, level, kills,
     *                          damageByPower, newRecord, reactions: {id: count},
     *                          vorgath: {result, time} | null, boons: string[], discovered: string[] }
     * @param {{onRestart: () => void, onChange: () => void}} events
     */
    show(result, events) {
      handlers = events;
      const v = texts.victory;
      title.textContent = result.won ? v.title : t.title;
      subtitle.textContent = (result.won ? v.subtitle : t.subtitle).replace('{name}', result.heroName);
      record.hidden = !result.newRecord;
      screen.classList.toggle('victory', !!result.won);
      summary.replaceChildren();
      row(t.time, formatTime(result.time));
      if (result.clock) row(t.clock, `${result.clock.hours} h ${String(result.clock.minutes).padStart(2, '0')}`);
      row(t.level, result.level);
      row(t.kills, result.kills.toLocaleString('fr-FR'));
      if (result.won) row(v.boss, formatTime(result.bossTime));
      if (result.vorgath) {
        const fate = t.vorgathResult[result.vorgath.result] ?? t.vorgathResult.none;
        row(t.vorgath, fate.replace('{time}', formatTime(result.vorgath.time)));
      }
      if (result.boons) row(t.shrines, result.boons.length ? result.boons.join(' · ') : t.noShrine);
      if (result.reactions) {
        const fired = Object.entries(result.reactions).filter(([, n]) => n > 0);
        heading(t.reactions);
        if (!fired.length) row(t.noReaction, '');
        for (const [id, n] of fired) row(texts.reactions[id]?.title ?? id, n.toLocaleString('fr-FR'));
      }
      const weapons = Object.entries(result.damageByPower);
      if (weapons.length) {
        heading(t.damage);
        for (const [id, amount] of weapons) row(texts.weapons[id]?.name ?? id, Math.round(amount).toLocaleString('fr-FR'));
      }
      discovered.hidden = !result.discovered?.length;
      if (result.discovered?.length) discovered.textContent = t.discovered.replace('{list}', result.discovered.join(', '));
      screen.hidden = false;
      // Next frame, so the opacity transition runs.
      requestAnimationFrame(() => screen.classList.add('visible'));
      button.focus({ preventScroll: true });
    },

    hide() {
      handlers = null;
      screen.classList.remove('visible');
      screen.hidden = true;
    },
  };
}
