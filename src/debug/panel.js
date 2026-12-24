// Debug panel UI (?debug=1). Controls call actions provided by debug.js:
// this module never touches game state directly.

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
 * @param {object} options.enemyNames  { bat: 'Chauve-souris', … }
 * @param {Array<{kind: string, id: string, name: string}>} options.items weapons and passives
 * @param {number[]} options.spawnCounts
 * @param {number} options.stressCount
 * @param {object} options.initial     { timeScale, speedMultiplier, hitbox, invincible, spawning }
 * @param {object} options.actions     see debug.js
 */
export function createDebugPanel(root, options) {
  const { texts, enemyNames, items, spawnCounts, timeScales, speedMultipliers, stressCount, initial, actions } =
    options;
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
        ${speedMultipliers.map((m) => `<option value="${m}">×${m}</option>`).join('')}
      </select>
    </label>
    <label>${texts.spawn}
      <span class="row">
        <select data-role="enemy">
          ${Object.entries(enemyNames).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}
        </select>
        <select data-role="count">${spawnCounts.map((n) => `<option value="${n}">×${n}</option>`).join('')}</select>
        <button type="button" data-role="spawn">${texts.spawnButton}</button>
        <button type="button" data-role="spawn-elite">${texts.elite}</button>
      </span>
    </label>
    <label>${texts.give}
      <span class="row">
        <select data-role="item">
          ${items.map((it) => `<option value="${it.kind}:${it.id}">${it.name}</option>`).join('')}
        </select>
        <button type="button" data-role="give">${texts.giveButton}</button>
        <button type="button" data-role="level-up">${texts.levelUp}</button>
      </span>
    </label>
    <label>${texts.status}
      <span class="row">
        <select data-role="status">
          ${Object.entries(texts.statuses).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}
        </select>
        <button type="button" data-role="apply-status">${texts.giveButton}</button>
      </span>
    </label>
    <span class="row actions">
      <button type="button" data-role="stress">${texts.stress.replace('{n}', stressCount)}</button>
      <button type="button" data-role="kill-all">${texts.killAll}</button>
    </span>
    <span class="row actions">
      <button type="button" data-role="vorgath">${texts.vorgath}</button>
      <button type="button" data-role="boss">${texts.boss}</button>
      <button type="button" data-role="win">${texts.win}</button>
    </span>
    <span class="row actions">
      <button type="button" data-role="shrine">${texts.shrine}</button>
      <button type="button" data-role="ritual">${texts.ritual}</button>
    </span>
    <span class="row checks">
      <label class="check"><input type="checkbox" data-role="invincible"> ${texts.invincible}</label>
      <label class="check"><input type="checkbox" data-role="spawning"> ${texts.waves}</label>
      <label class="check"><input type="checkbox" data-role="hitbox"> ${texts.hitbox}</label>
    </span>
    <small>${texts.shortcuts}</small>
  `;
  root.appendChild(panel);

  // Tapping the header collapses the panel (no ² key on mobile).
  panel.querySelector('header').addEventListener('click', () => panel.classList.toggle('collapsed'));

  const fpsLabel = panel.querySelector('.fps');
  const stats = panel.querySelector('.stats');
  const timeButtons = [...panel.querySelectorAll('[data-role="time"] button')];
  const speedSelect = panel.querySelector('[data-role="speed"]');
  const hitboxBox = panel.querySelector('[data-role="hitbox"]');
  const minuteInput = panel.querySelector('[data-role="minute"]');
  const invincibleBox = panel.querySelector('[data-role="invincible"]');
  const spawningBox = panel.querySelector('[data-role="spawning"]');
  const enemySelect = panel.querySelector('[data-role="enemy"]');
  const countSelect = panel.querySelector('[data-role="count"]');

  const ui = {
    setTimeScale(value) {
      for (const b of timeButtons) b.classList.toggle('active', Number(b.dataset.value) === value);
    },
    setSpeed(value) {
      speedSelect.value = String(value);
    },
    setHitbox(value) {
      hitboxBox.checked = value;
    },
    setInvincible(value) {
      invincibleBox.checked = value;
    },
    setSpawning(value) {
      spawningBox.checked = value;
    },
  };

  for (const b of timeButtons) b.addEventListener('click', () => actions.setTimeScale(Number(b.dataset.value)));
  speedSelect.addEventListener('change', () => actions.setSpeed(Number(speedSelect.value)));
  hitboxBox.addEventListener('change', () => actions.setHitbox(hitboxBox.checked));
  invincibleBox.addEventListener('change', () => actions.setInvincible(invincibleBox.checked));
  spawningBox.addEventListener('change', () => actions.setSpawning(spawningBox.checked));
  panel.querySelector('[data-role="spawn"]').addEventListener('click', () => {
    actions.spawn(enemySelect.value, Number(countSelect.value));
  });
  panel.querySelector('[data-role="spawn-elite"]').addEventListener('click', () => actions.spawn(enemySelect.value, 1, true));
  panel.querySelector('[data-role="stress"]').addEventListener('click', () => actions.stress());
  panel.querySelector('[data-role="level-up"]').addEventListener('click', () => actions.levelUp());
  const itemSelect = panel.querySelector('[data-role="item"]');
  panel.querySelector('[data-role="give"]').addEventListener('click', () => {
    const [kind, id] = itemSelect.value.split(':');
    actions.give(kind, id);
  });
  panel.querySelector('[data-role="kill-all"]').addEventListener('click', () => actions.killAll());
  const statusSelect = panel.querySelector('[data-role="status"]');
  panel.querySelector('[data-role="apply-status"]').addEventListener('click', () => actions.applyStatus(statusSelect.value));
  panel.querySelector('[data-role="vorgath"]').addEventListener('click', () => actions.summonVorgath());
  panel.querySelector('[data-role="boss"]').addEventListener('click', () => actions.summonBoss());
  panel.querySelector('[data-role="win"]').addEventListener('click', () => actions.defeatBoss());
  panel.querySelector('[data-role="shrine"]').addEventListener('click', () => actions.goToShrine());
  panel.querySelector('[data-role="ritual"]').addEventListener('click', () => actions.finishRitual());
  panel.querySelector('[data-role="jump"]').addEventListener('click', () => {
    actions.jumpToMinute(Number(minuteInput.value) || 0);
  });
  // Fields must not keep keyboard focus, or WASD would type into them.
  for (const el of panel.querySelectorAll('select, input[type="checkbox"], button')) {
    el.addEventListener('change', () => el.blur());
    el.addEventListener('click', () => el.type !== 'number' && el.blur());
  }

  ui.setTimeScale(initial.timeScale);
  ui.setSpeed(initial.speedMultiplier);
  ui.setHitbox(initial.hitbox);
  ui.setInvincible(initial.invincible);
  ui.setSpawning(initial.spawning);

  let frames = 0;
  let elapsed = 0;

  return {
    ...ui,

    toggle() {
      panel.hidden = !panel.hidden;
    },

    /** Call every frame with the real elapsed time and the values to display. */
    update(frameTime, info) {
      frames++;
      elapsed += frameTime;
      if (elapsed < 0.5) return;
      fpsLabel.textContent = `${Math.round(frames / elapsed)} ${texts.fps}`;
      frames = 0;
      elapsed = 0;
      stats.innerHTML = `
        <dt>${texts.time}</dt><dd>${formatTime(info.time)}</dd>
        <dt>${texts.hp}</dt><dd>${Math.ceil(info.hp)} / ${info.maxHp}</dd>
        <dt>${texts.enemies}</dt><dd>${info.enemies}</dd>
        <dt>${texts.kills}</dt><dd>${info.kills}</dd>
        <dt>${texts.position}</dt><dd>${Math.round(info.x)}, ${Math.round(info.y)}</dd>
        <dt>${texts.view}</dt><dd>${info.viewWidth}×${info.viewHeight} · zoom ×${info.zoom}</dd>
        <dt>${texts.seed}</dt><dd>${info.seed}</dd>
      `;
    },
  };
}
