// Options screen, over the title or the pause screen: music and effects
// volume, screen shake, damage numbers. Every change applies at once.

import { onMenuKeys } from './keys.js';

const ROWS = [
  { key: 'musicVolume', kind: 'volume' },
  { key: 'sfxVolume', kind: 'volume' },
  { key: 'shake', kind: 'toggle' },
  { key: 'damageNumbers', kind: 'toggle' },
];
const LABELS = { musicVolume: 'music', sfxVolume: 'sfx', shake: 'shake', damageNumbers: 'damageNumbers' };

/**
 * @param {HTMLElement} root
 * @param {object} texts data/texts.js
 * @param {object} keys  { up, down, left, right, confirm, back: string[] }
 * @param {number} volumeStep
 */
export function createOptionsScreen(root, texts, keys, volumeStep) {
  const screen = root.querySelector('#options');
  const rows = screen.querySelector('.rows');
  const close = screen.querySelector('#options-close');
  const t = texts.options;
  screen.querySelector('h2').textContent = t.title;
  screen.querySelector('.help').textContent = t.help;
  close.textContent = t.close;

  let handlers = null;
  let values = {};
  let selected = 0;
  const controls = [];

  function set(key, value) {
    values[key] = value;
    render();
    handlers?.onChange(key, value);
  }

  function adjust(index, direction) {
    const { key, kind } = ROWS[index];
    if (kind === 'toggle') set(key, !values[key]);
    else set(key, Math.round(Math.min(1, Math.max(0, values[key] + direction * volumeStep)) * 100) / 100);
  }

  function select(index) {
    selected = (index + ROWS.length) % ROWS.length;
    controls.forEach((c, i) => c.row.classList.toggle('selected', i === selected));
    controls[selected].input.focus({ preventScroll: true });
  }

  function render() {
    ROWS.forEach(({ key, kind }, i) => {
      const { input } = controls[i];
      if (kind === 'volume') {
        input.value = String(Math.round(values[key] * 100));
        input.setAttribute('aria-valuetext', `${input.value} %`);
      } else {
        input.textContent = values[key] ? t.on : t.off;
        input.setAttribute('aria-pressed', String(!!values[key]));
      }
    });
  }

  ROWS.forEach(({ key, kind }, i) => {
    const row = document.createElement('label');
    row.className = 'row';
    const label = document.createElement('span');
    label.textContent = t[LABELS[key]];
    let input;
    if (kind === 'volume') {
      input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '100';
      input.step = String(Math.round(volumeStep * 100));
      input.addEventListener('input', () => set(key, Number(input.value) / 100));
    } else {
      input = document.createElement('button');
      input.type = 'button';
      input.className = 'toggle';
      input.addEventListener('click', (event) => {
        event.preventDefault(); // the label would click it a second time
        set(key, !values[key]);
      });
    }
    input.addEventListener('focus', () => {
      selected = i;
      controls.forEach((c, j) => c.row.classList.toggle('selected', j === i));
    });
    row.append(label, input);
    rows.append(row);
    controls.push({ row, input });
  });

  function hide() {
    const callback = handlers?.onClose;
    handlers = null;
    screen.hidden = true;
    callback?.();
  }

  close.addEventListener('click', hide);
  onMenuKeys(
    () => !!handlers && !screen.hidden,
    (code) => {
      if (keys.back.includes(code)) hide();
      else if (keys.up.includes(code)) select(selected - 1);
      else if (keys.down.includes(code)) select(selected + 1);
      // Arrows are handled here for every row, sliders included.
      else if (keys.left.includes(code)) adjust(selected, -1);
      else if (keys.right.includes(code)) adjust(selected, 1);
      else if (keys.confirm.includes(code) && document.activeElement === close) hide();
      else if (keys.confirm.includes(code) && ROWS[selected].kind === 'toggle') adjust(selected, 1);
      // Keep every other key from reaching the game (P would resume it), but Tab.
      else return code !== 'Tab';
      return true;
    },
  );

  return {
    get visible() {
      return !screen.hidden;
    },

    /**
     * @param {object} settings current values (copied)
     * @param {object} events { onChange(key, value), onClose() }
     */
    show(settings, events) {
      handlers = events;
      values = { ...settings };
      render();
      screen.hidden = false;
      select(0);
    },

    hide,
  };
}
