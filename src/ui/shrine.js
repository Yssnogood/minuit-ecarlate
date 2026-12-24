// Shrine offer screen: the shrine's name, the boon and its drawback shown up
// front, then Accept or Refuse. Keyboard (1 / Enter to accept, 2 / Escape
// to refuse, arrows to move), mouse and touch.

// Ignore input for a moment after opening, so a key held to walk into the
// circle does not answer by accident.
const INPUT_GUARD_MS = 450;

/**
 * @param {HTMLElement} root
 * @param {object} texts data/texts.js
 * @param {object} keys  { confirm: string[], back: string[], left: string[], right: string[] }
 */
export function createShrineScreen(root, texts, keys) {
  const screen = root.querySelector('#shrine');
  const title = screen.querySelector('h2');
  const subtitle = screen.querySelector('.subtitle');
  const name = screen.querySelector('.offer h3');
  const boonLabel = screen.querySelector('dt.boon');
  const boonText = screen.querySelector('dd.boon');
  const drawbackLabel = screen.querySelector('dt.drawback');
  const drawbackText = screen.querySelector('dd.drawback');
  const accept = screen.querySelector('.accept');
  const refuse = screen.querySelector('.refuse');
  const help = screen.querySelector('.help');
  const T = texts.shrines;
  boonLabel.textContent = T.boon;
  drawbackLabel.textContent = T.drawback;
  refuse.textContent = T.refuse;

  const buttons = [accept, refuse];
  let handlers = null;
  let selected = 0;
  let openedAt = 0;
  const ready = () => performance.now() - openedAt > INPUT_GUARD_MS;

  function select(index) {
    selected = (index + buttons.length) % buttons.length;
    buttons.forEach((b, i) => b.classList.toggle('selected', i === selected));
    buttons[selected].focus({ preventScroll: true });
  }

  function answer(yes) {
    if (!handlers || !ready()) return;
    const { onAccept, onRefuse } = handlers;
    handlers = null; // one answer per opening
    if (yes) onAccept();
    else onRefuse();
  }

  accept.addEventListener('click', () => answer(true));
  refuse.addEventListener('click', () => answer(false));
  buttons.forEach((b, i) => b.addEventListener('pointerenter', () => select(i)));

  window.addEventListener('keydown', (event) => {
    if (!handlers || event.repeat) return;
    const code = event.code;
    if (code === 'Digit1' || code === 'Numpad1') answer(true);
    else if (code === 'Digit2' || code === 'Numpad2' || keys.back.includes(code)) answer(false);
    else if (keys.left.includes(code)) select(selected - 1);
    else if (keys.right.includes(code)) select(selected + 1);
    else if (keys.confirm.includes(code)) answer(selected === 0);
    else return;
    event.preventDefault();
  });

  return {
    get visible() {
      return !screen.hidden;
    },

    /**
     * @param {object} view  { kind, color, boon: id, touch }
     * @param {object} events  { onAccept(), onRefuse() }
     */
    show(view, events) {
      handlers = events;
      openedAt = performance.now();
      const boon = T.boons[view.boon];
      screen.style.setProperty('--shrine', view.color);
      title.textContent = T.names[view.kind];
      subtitle.textContent = T.lore[view.kind];
      name.textContent = boon.name;
      boonText.textContent = boon.boon;
      drawbackText.textContent = boon.drawback ?? T.noDrawback;
      drawbackText.classList.toggle('none', !boon.drawback);
      accept.textContent = view.kind === 'altar' ? T.acceptPact : T.accept;
      help.textContent = view.touch ? T.helpTouch : T.help;
      screen.hidden = false;
      select(0);
    },

    hide() {
      handlers = null;
      screen.hidden = true;
    },
  };
}
