// Character select: one card per hero with an animated portrait, health and
// speed, starting weapon, trait and record. Keyboard (arrows, 1/2/3, Enter,
// Escape), mouse and touch (tap to pick, tap again or Start to play).

import { onMenuKeys, pixelCanvas } from './keys.js';

const PORTRAIT = 32; // px, drawn by the scene every frame
const ICON_SCALE = 2;

/**
 * @param {HTMLElement} root
 * @param {object} texts data/texts.js
 * @param {object} keys  { choose, left, right, confirm, back: string[] }
 */
export function createSelectScreen(root, texts, keys) {
  const screen = root.querySelector('#select');
  const list = screen.querySelector('.heroes');
  const details = screen.querySelector('.details');
  const start = screen.querySelector('#start');
  const back = screen.querySelector('#back');
  const help = screen.querySelector('.help');
  const t = texts.select;
  screen.querySelector('h2').textContent = t.title;
  start.textContent = t.start;
  back.textContent = t.back;

  let handlers = null;
  let heroes = [];
  let cards = [];
  let selected = 0;

  function select(index, focus = true) {
    selected = (index + cards.length) % cards.length;
    cards.forEach((c, i) => {
      c.classList.toggle('selected', i === selected);
      c.setAttribute('aria-pressed', String(i === selected));
    });
    if (focus) cards[selected]?.focus({ preventScroll: true });
    const hero = heroes[selected];
    details.replaceChildren();
    const strong = document.createElement('strong');
    strong.textContent = `${hero.weaponName} · `;
    details.append(strong, hero.trait);
    if (hero.record) {
      const record = document.createElement('small');
      record.textContent = hero.record;
      details.append(document.createElement('br'), record);
    }
    handlers?.onSelect(selected);
  }

  function startRun() {
    const callback = handlers?.onStart;
    if (!callback) return;
    handlers = null; // one start per opening
    callback(selected);
  }

  function bar(ratio, kind) {
    const el = document.createElement('span');
    el.className = `bar ${kind}`;
    const fill = document.createElement('i');
    fill.style.width = `${Math.round(Math.min(1, ratio) * 100)}%`;
    el.append(fill);
    return el;
  }

  function stat(dl, label, ...content) {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.append(...content);
    dl.append(dt, dd);
    return dd;
  }

  function renderCards() {
    list.replaceChildren();
    cards = heroes.map((hero, i) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'hero-card';

      const portrait = document.createElement('canvas');
      portrait.width = portrait.height = PORTRAIT;
      hero.portrait = portrait;

      const name = document.createElement('h3');
      name.textContent = hero.name;
      const role = document.createElement('p');
      role.className = 'role';
      role.textContent = hero.role;

      const dl = document.createElement('dl');
      stat(dl, t.hp, bar(hero.hpRatio, 'hp'), String(hero.hp));
      stat(dl, t.speed, bar(hero.speedRatio, 'speed'), String(hero.speed));
      const weapon = stat(dl, t.weapon, pixelCanvas(hero.weaponIcon, ICON_SCALE), hero.weaponName);
      weapon.classList.add('weapon');

      const trait = document.createElement('p');
      trait.className = 'trait';
      trait.textContent = hero.trait;
      const record = document.createElement('p');
      record.className = hero.record ? 'record' : 'record none';
      record.textContent = hero.record ?? t.noRecord;

      card.append(portrait, name, role, dl, trait, record);
      card.addEventListener('click', () => {
        if (selected === i && cards[i].classList.contains('selected')) startRun();
        else select(i);
      });
      list.append(card);
      return card;
    });
  }

  start.addEventListener('click', startRun);
  back.addEventListener('click', () => handlers?.onBack());
  onMenuKeys(
    () => !!handlers && !screen.hidden && !screen.inert,
    (code) => {
      const number = keys.choose.indexOf(code);
      if (number >= 0) select(number % 3);
      else if (keys.left.includes(code)) select(selected - 1);
      else if (keys.right.includes(code)) select(selected + 1);
      else if (keys.confirm.includes(code) && document.activeElement !== back) startRun();
      else if (keys.back.includes(code)) handlers.onBack();
      else return false;
      return true;
    },
  );

  return {
    /**
     * @param {object} view { heroes: [{ id, name, role, hp, hpRatio, speed, speedRatio,
     *                        weaponName, weaponIcon, trait, record }], selected, touch }
     * @param {object} events { onSelect(i), onStart(i), onBack() }
     * @returns {HTMLCanvasElement[]} one 32 × 32 portrait per hero, to draw into
     */
    show(view, events) {
      handlers = events;
      heroes = view.heroes;
      help.textContent = view.touch ? t.helpTouch : t.help;
      renderCards();
      screen.hidden = false;
      select(view.selected);
      return heroes.map((h) => h.portrait);
    },
    hide() {
      handlers = null;
      screen.hidden = true;
    },
  };
}
