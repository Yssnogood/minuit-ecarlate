// Grimoire, opened from the title screen: the elemental reactions and the
// enemies the player has discovered, run after run. What is still unknown
// shows as "???", reactions with a hint. Keyboard (← → between pages,
// Escape to close), mouse and touch.

import { onMenuKeys } from './keys.js';

const PAGES = ['reactions', 'bestiary'];

/**
 * @param {HTMLElement} root
 * @param {object} texts data/texts.js
 * @param {object} keys  { left, right, back, confirm: string[] }
 */
export function createGrimoireScreen(root, texts, keys) {
  const screen = root.querySelector('#grimoire');
  const tabs = screen.querySelector('.tabs');
  const count = screen.querySelector('.count');
  const list = screen.querySelector('.entries');
  const close = screen.querySelector('#grimoire-close');
  const help = screen.querySelector('.help');
  const t = texts.grimoire;
  screen.querySelector('h2').textContent = t.title;
  screen.querySelector('.subtitle').textContent = t.subtitle;
  close.textContent = t.close;

  let handlers = null;
  let view = null;
  let page = 0;

  const tabButtons = PAGES.map((id, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tab';
    button.textContent = t.tabs[id];
    button.addEventListener('click', () => show(i));
    tabs.append(button);
    return button;
  });

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function line(label, text) {
    const p = el('p', 'line');
    p.append(el('b', null, label), document.createTextNode(` ${text}`));
    return p;
  }

  function reactionEntry(r) {
    const li = el('li', r.known ? 'entry reaction' : 'entry reaction unknown');
    li.style.setProperty('--tint', r.color);
    li.append(el('h3', null, r.known ? r.name : t.unknown));
    if (r.known) li.append(line(t.trigger, r.trigger), line(t.effect, r.effect));
    else li.append(line(t.hint, r.hint));
    return li;
  }

  function enemyEntry(e) {
    const li = el('li', e.known ? 'entry enemy' : 'entry enemy unknown');
    const picture = el('div', 'picture');
    picture.append(e.canvas);
    const text = el('div', 'text');
    text.append(el('h3', null, e.known ? e.name : t.unknown), el('p', 'line', e.known ? e.tip : t.notMet));
    li.append(picture, text);
    return li;
  }

  function show(index) {
    page = (index + PAGES.length) % PAGES.length;
    tabButtons.forEach((b, i) => {
      b.classList.toggle('selected', i === page);
      b.setAttribute('aria-pressed', String(i === page));
    });
    const entries = page === 0 ? view.reactions : view.enemies;
    list.className = `entries ${PAGES[page]}`;
    list.replaceChildren(...entries.map(page === 0 ? reactionEntry : enemyEntry));
    count.textContent = t.count.replace('{n}', entries.filter((e) => e.known).length).replace('{total}', entries.length);
    list.scrollTop = 0;
  }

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
      else if (keys.left.includes(code)) show(page - 1);
      else if (keys.right.includes(code)) show(page + 1);
      else if (keys.confirm.includes(code) && document.activeElement === close) hide();
      else return code !== 'Tab' && !keys.confirm.includes(code);
      return true;
    },
  );

  return {
    get visible() {
      return !screen.hidden;
    },

    /**
     * @param {object} pages  { reactions: [{name, known, trigger, effect, hint, color}],
     *                          enemies: [{name, known, tip, canvas}], touch }
     * @param {object} events { onClose() }
     */
    show(pages, events) {
      handlers = events;
      view = pages;
      help.textContent = pages.touch ? t.helpTouch : t.help;
      screen.hidden = false;
      show(0);
      close.focus({ preventScroll: true });
    },

    hide,
  };
}
