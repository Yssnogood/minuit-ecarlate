// Panneau du mode debug (?debug=1). Les commandes appellent des actions fournies
// par main.js : ce module ne touche jamais directement à l'état du jeu.

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

/**
 * @param {HTMLElement} root
 * @param {object} options
 * @param {object} options.texts       TEXTS.debug
 * @param {object} options.styleNames  { A: 'Chibi net', … }
 * @param {number[]} options.timeScales
 * @param {number[]} options.speedMultipliers
 * @param {object} options.initial     { timeScale, speedMultiplier, style, hitbox }
 * @param {object} options.actions     { setTimeScale, jumpToMinute, setSpeed, setStyle, setHitbox }
 */
export function createDebugPanel(root, { texts, styleNames, timeScales, speedMultipliers, baseSpeed, initial, actions }) {
  const panel = document.createElement('aside');
  panel.className = 'panel debug';
  panel.dataset.noJoystick = '';
  panel.innerHTML = `
    <header><strong>${texts.title}</strong><span class="fps">-- ${texts.fps}</span></header>
    <dl class="stats"></dl>
    <label>${texts.timeScale}
      <span class="segmented" data-role="time">
        ${timeScales.map((s) => `<button type="button" data-value="${s}">×${s}</button>`).join('')}
      </span>
    </label>
    <label>${texts.jump}
      <span class="row"><input type="number" min="0" max="15" step="0.5" value="0" data-role="minute">
      <button type="button" data-role="jump">${texts.go}</button></span>
    </label>
    <label>${texts.speed}
      <select data-role="speed">
        ${speedMultipliers.map((m) => `<option value="${m}">${Math.round(baseSpeed * m)} px/s (×${m})</option>`).join('')}
      </select>
    </label>
    <label>${texts.variant}
      <select data-role="style">
        ${Object.entries(styleNames).map(([id, name]) => `<option value="${id}">${id} · ${name}</option>`).join('')}
      </select>
    </label>
    <label class="check"><input type="checkbox" data-role="hitbox"> ${texts.hitbox}</label>
    <small>${texts.shortcuts}</small>
  `;
  root.appendChild(panel);

  // Un tap sur l'en-tête replie le panneau (pas de touche ² sur mobile).
  panel.querySelector('header').addEventListener('click', () => panel.classList.toggle('collapsed'));

  const fpsLabel = panel.querySelector('.fps');
  const stats = panel.querySelector('.stats');
  const timeButtons = [...panel.querySelectorAll('[data-role="time"] button')];
  const speedSelect = panel.querySelector('[data-role="speed"]');
  const styleSelect = panel.querySelector('[data-role="style"]');
  const hitboxBox = panel.querySelector('[data-role="hitbox"]');
  const minuteInput = panel.querySelector('[data-role="minute"]');

  const ui = {
    setTimeScale(value) {
      for (const b of timeButtons) b.classList.toggle('active', Number(b.dataset.value) === value);
    },
    setSpeed(value) {
      speedSelect.value = String(value);
    },
    setStyle(value) {
      styleSelect.value = value;
    },
    setHitbox(value) {
      hitboxBox.checked = value;
    },
  };

  for (const b of timeButtons) b.addEventListener('click', () => actions.setTimeScale(Number(b.dataset.value)));
  speedSelect.addEventListener('change', () => actions.setSpeed(Number(speedSelect.value)));
  styleSelect.addEventListener('change', () => actions.setStyle(styleSelect.value));
  hitboxBox.addEventListener('change', () => actions.setHitbox(hitboxBox.checked));
  panel.querySelector('[data-role="jump"]').addEventListener('click', () => {
    actions.jumpToMinute(Number(minuteInput.value) || 0);
  });
  // Les champs ne doivent pas garder le focus clavier, sinon ZQSD tape dedans.
  for (const el of panel.querySelectorAll('select, input[type="checkbox"], button')) {
    el.addEventListener('change', () => el.blur());
    el.addEventListener('click', () => el.type !== 'number' && el.blur());
  }

  ui.setTimeScale(initial.timeScale);
  ui.setSpeed(initial.speedMultiplier);
  ui.setStyle(initial.style);
  ui.setHitbox(initial.hitbox);

  let frames = 0;
  let elapsed = 0;

  return {
    ...ui,

    toggle() {
      panel.hidden = !panel.hidden;
    },

    /** À appeler à chaque image avec le temps réel écoulé et les infos à afficher. */
    update(frameTime, info) {
      frames++;
      elapsed += frameTime;
      if (elapsed < 0.5) return;
      fpsLabel.textContent = `${Math.round(frames / elapsed)} ${texts.fps}`;
      frames = 0;
      elapsed = 0;
      stats.innerHTML = `
        <dt>${texts.time}</dt><dd>${formatTime(info.time)}</dd>
        <dt>${texts.position}</dt><dd>${Math.round(info.x)}, ${Math.round(info.y)}</dd>
        <dt>${texts.view}</dt><dd>${info.viewWidth}×${info.viewHeight} · zoom ×${info.zoom}</dd>
        <dt>${texts.seed}</dt><dd>${info.seed}</dd>
      `;
    },
  };
}
