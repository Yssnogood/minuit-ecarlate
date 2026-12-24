// What the character select shows for each hero: stats, starting weapon,
// trait and record, worked out from the data so no text repeats a number.

import { clockAt } from '../game/night/night.js';
import { toCanvas } from '../render/images.js';
import { iconSprite } from '../sprites/index.js';

const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const formatClock = ({ hours, minutes }) => `${hours} h ${String(minutes).padStart(2, '0')}`;

/** Text of a hero's record, or null when there is none yet. */
export function recordText(record, texts, nightClock) {
  if (!record) return null;
  const t = texts.select;
  const text = record.won
    ? t.recordWin.replace('{time}', formatTime(record.bossTime))
    : t.recordTime.replace('{clock}', formatClock(clockAt(nightClock, record.time / 60)));
  return record.vorgath ? `${text} · ${t.vorgath}` : text;
}

/**
 * @param {object} characters data/characters.js
 * @param {object} rules      app/rules.js
 * @param {object} texts      data/texts.js
 * @param {object} records    saved records by hero id
 */
export function buildHeroCards(characters, rules, texts, records) {
  const list = Object.values(characters);
  const maxHp = Math.max(...list.map((c) => c.maxHp));
  const maxSpeed = Math.max(...list.map((c) => c.speed));
  return list.map((c) => {
    const t = texts.characters[c.id];
    const weapon = rules.weapons[c.startWeapon];
    return {
      id: c.id,
      name: t.name,
      role: t.title,
      hp: c.maxHp,
      hpRatio: c.maxHp / maxHp,
      speed: c.speed,
      speedRatio: c.speed / maxSpeed,
      weaponName: texts.weapons[c.startWeapon].name,
      weaponIcon: toCanvas(iconSprite(weapon.icon)),
      trait: t.trait,
      record: recordText(records[c.id], texts, rules.night.clock),
    };
  });
}
