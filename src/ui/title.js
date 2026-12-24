// Title screen: the game's name over the castle, what to do in four words,
// Play, the Grimoire and Options.

import { onMenuKeys } from './keys.js';

/**
 * @param {HTMLElement} root
 * @param {object} texts data/texts.js
 * @param {object} keys  { confirm: string[] }
 */
export function createTitleScreen(root, texts, keys) {
  const screen = root.querySelector('#title');
  const t = texts.menu;
  const [first, ...rest] = texts.title.split(' ');
  const heading = screen.querySelector('h1');
  heading.textContent = first;
  const second = document.createElement('em');
  second.textContent = rest.join(' ');
  heading.append(second);
  screen.querySelector('.tagline').textContent = t.tagline;
  screen.querySelector('.goal').textContent = t.goal;
  const steps = screen.querySelector('.steps');
  t.steps.forEach((text, i) => {
    const li = document.createElement('li');
    const n = document.createElement('b');
    n.textContent = String(i + 1);
    li.append(n, text);
    steps.append(li);
  });
  const play = screen.querySelector('#play');
  const options = screen.querySelector('#title-options');
  const grimoire = screen.querySelector('#title-grimoire');
  const help = screen.querySelector('.help');
  play.textContent = t.play;
  options.textContent = t.options;
  grimoire.textContent = t.grimoire;

  let handlers = null;
  play.addEventListener('click', () => handlers?.onPlay());
  options.addEventListener('click', () => handlers?.onOptions());
  grimoire.addEventListener('click', () => handlers?.onGrimoire());
  onMenuKeys(
    () => !!handlers && !screen.hidden && !screen.inert,
    (code) => {
      if (!keys.confirm.includes(code) || document.activeElement === options || document.activeElement === grimoire) return false;
      handlers.onPlay();
      return true;
    },
  );

  return {
    /** @param {{touch: boolean}} view  @param {{onPlay, onOptions, onGrimoire}} events */
    show(view, events) {
      handlers = events;
      help.textContent = view.touch ? t.helpTouch : t.help;
      screen.hidden = false;
      play.focus({ preventScroll: true });
    },
    /** Stops reacting while another screen (options, grimoire) is on top. */
    setActive(active) {
      if (active) play.focus({ preventScroll: true });
      screen.inert = !active;
    },
    hide() {
      handlers = null;
      screen.inert = false;
      screen.hidden = true;
    },
  };
}
