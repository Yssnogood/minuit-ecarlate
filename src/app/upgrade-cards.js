// Turns level-up choices into what a card shows: icon, name, tag and a few
// lines. Upgrade lines are worked out by comparing the stats before and
// after, so weapon data never needs matching text.

import { resolveStats } from '../game/powers/powers.js';
import { toCanvas } from '../render/images.js';
import { iconSprite } from '../sprites/index.js';

const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key]);
const number = (value) => String(Math.round(value * 100) / 100).replace('.', ',');

// How each stat is shown on a card: absolute values, seconds, or % change.
const ABSOLUTE = ['damage', 'count', 'pierce', 'chain', 'stepDistance'];
const SECONDS = ['cooldown', 'duration', 'freezeAfter'];
const PERCENT = ['radius', 'range', 'explosionRadius', 'angularSpeed', 'knockback', 'length', 'width', 'speed'];

function weaponLines(def, level, texts) {
  const t = texts.weapons[def.id];
  if (level === 1) return [t.description];
  const before = resolveStats(def, level - 1);
  const after = resolveStats(def, level);
  const lines = [];
  for (const key of Object.keys(after)) {
    if (after[key] === before[key]) continue;
    const label = key === 'count' ? t.count : texts.stats[key];
    if (!label) continue;
    if (ABSOLUTE.includes(key)) lines.push(`${label} : ${number(before[key])} → ${number(after[key])}`);
    else if (SECONDS.includes(key)) {
      const s = (v) => fill(texts.stats.seconds, { v: number(v) });
      lines.push(`${label} : ${s(before[key])} → ${s(after[key])}`);
    } else if (PERCENT.includes(key)) {
      const change = Math.round((after[key] / before[key] - 1) * 100);
      lines.push(`${label} : ${change > 0 ? '+' : ''}${change} %`);
    }
  }
  return lines;
}

function passiveLines(def, level, texts) {
  const t = texts.passives[def.id];
  const total = def.perLevel * level;
  const percent = ['damage', 'cooldown', 'speed', 'pickup'].includes(def.stat);
  const v = percent ? Math.round(Math.abs(total) * 100) : Math.abs(total);
  return level === 1 ? [t.effect] : [t.effect, fill(t.total, { v })];
}

/**
 * @param {object} game
 * @param {object[]} choices from game/progression/upgrades.js
 * @param {object} texts     data/texts.js
 * @returns {Array<{icon: HTMLCanvasElement, name: string, tag: string, isNew: boolean, lines: string[]}>}
 */
export function buildCards(game, choices, texts) {
  const { weapons, passives, progression } = game.rules;
  const L = texts.levelUp;
  return choices.map((choice) => {
    if (choice.kind === 'heal') {
      return {
        icon: toCanvas(iconSprite('heal')),
        name: L.heal.name,
        tag: '',
        isNew: false,
        lines: [fill(L.heal.description, { v: progression.healWhenMaxed })],
      };
    }
    const isWeapon = choice.kind === 'weapon';
    const def = isWeapon ? weapons[choice.id] : passives[choice.id];
    const maxLevel = isWeapon ? progression.maxWeaponLevel : def.maxLevel;
    const tag = choice.level === 1 ? L.new : choice.level >= maxLevel ? L.max : fill(L.level, { n: choice.level });
    return {
      icon: toCanvas(iconSprite(def.icon)),
      name: (isWeapon ? texts.weapons : texts.passives)[def.id].name,
      tag,
      isNew: choice.level === 1,
      lines: isWeapon ? weaponLines(def, choice.level, texts) : passiveLines(def, choice.level, texts),
    };
  });
}
