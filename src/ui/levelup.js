// Level-up screen: up to 3 cards to pick from, and the run's free reroll.
// Keyboard (1/2/3, arrows + Enter, R), mouse and touch.

const ICON_SCALE = 4;
// Ignore input for a moment after opening, so a key or tap meant for the
// game does not pick a card by accident.
const INPUT_GUARD_MS = 350;

/**
 * @param {HTMLElement} root
 * @param {object} texts data/texts.js
 * @param {object} keys  { choose: string[], left: string[], right: string[], confirm: string[], reroll: string[] }
 */
export function createLevelUpScreen(root, texts, keys) {
  const screen = root.querySelector('#levelup');
  const title = screen.querySelector('h2');
  const subtitle = screen.querySelector('.subtitle');
  const list = screen.querySelector('.cards');
  const rerollButton = screen.querySelector('.reroll');
  const help = screen.querySelector('.help');
  const L = texts.levelUp;
  subtitle.textContent = L.subtitle;

  let handlers = null;
  let buttons = [];
  let selected = 0;
  let openedAt = 0;
  const ready = () => performance.now() - openedAt > INPUT_GUARD_MS;

  function select(index) {
    selected = (index + buttons.length) % buttons.length;
    buttons.forEach((b, i) => b.classList.toggle('selected', i === selected));
    buttons[selected]?.focus({ preventScroll: true });
  }

  function pick(index) {
    if (!handlers || !ready() || index >= buttons.length) return;
    const { onPick } = handlers;
    handlers = null; // one pick per opening
    onPick(index);
  }

  function renderCards(cards) {
    list.replaceChildren();
    buttons = cards.map((card, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'upgrade';

      const icon = document.createElement('canvas');
      icon.width = card.icon.width * ICON_SCALE;
      icon.height = card.icon.height * ICON_SCALE;
      const ctx = icon.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(card.icon, 0, 0, icon.width, icon.height);

      const key = document.createElement('kbd');
      key.textContent = String(i + 1);
      const tag = document.createElement('span');
      tag.className = card.isNew ? 'tag new' : 'tag';
      tag.textContent = card.tag;
      const name = document.createElement('h3');
      name.textContent = card.name;
      const lines = document.createElement('ul');
      for (const text of card.lines) {
        const li = document.createElement('li');
        li.textContent = text;
        lines.append(li);
      }
      button.append(icon, tag, name, lines, key);
      button.addEventListener('click', () => pick(i));
      button.addEventListener('pointerenter', () => select(i));
      list.append(button);
      return button;
    });
    select(0);
  }

  function renderReroll(rerolls) {
    rerollButton.disabled = rerolls <= 0;
    rerollButton.textContent = rerolls > 0 ? `${L.reroll} · ${L.rerollsLeft.replace('{n}', rerolls)}` : L.noReroll;
  }

  rerollButton.addEventListener('click', () => {
    if (handlers && ready()) handlers.onReroll();
  });

  window.addEventListener('keydown', (event) => {
    if (!handlers || event.repeat) return;
    const code = event.code;
    const number = keys.choose.indexOf(code);
    if (number >= 0) pick(number % 3);
    else if (keys.left.includes(code)) select(selected - 1);
    else if (keys.right.includes(code)) select(selected + 1);
    else if (keys.confirm.includes(code)) pick(selected);
    else if (keys.reroll.includes(code) && ready()) handlers.onReroll();
    else return;
    event.preventDefault();
  });

  return {
    get visible() {
      return !screen.hidden;
    },

    /**
     * @param {object} view    { level, cards, rerolls, touch, title?, subtitle? }
     * @param {object} events  { onPick(index), onReroll() }
     */
    show(view, events) {
      handlers = events;
      openedAt = performance.now();
      // A trophy choice has its own title (Vorgath's new weapon).
      title.textContent = view.title ?? L.title.replace('{n}', view.level);
      subtitle.textContent = view.subtitle ?? L.subtitle;
      help.textContent = view.touch ? L.helpTouch : L.help;
      renderCards(view.cards);
      renderReroll(view.rerolls);
      screen.hidden = false;
    },

    /** New cards after a reroll, same opening. */
    update(view, events) {
      handlers = events;
      renderCards(view.cards);
      renderReroll(view.rerolls);
    },

    hide() {
      handlers = null;
      screen.hidden = true;
    },
  };
}
