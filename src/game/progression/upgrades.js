// The level-up choice (GAME_DESIGN.md §5): 3 cards among new weapons, new
// passives and upgrades of owned ones, within 4 weapons and 4 passives.

import { healPlayer } from '../combat/damage.js';
import { refreshHeroStats } from '../player/stats.js';
import { addPower, levelUpPower } from '../powers/powers.js';

/**
 * @typedef {object} Choice
 * @property {'weapon'|'passive'|'heal'} kind
 * @property {string} id      weapon or passive id ('heal' for healing)
 * @property {number} level   level it will have once picked (1 = new)
 */

/** Every upgrade currently possible, in a stable order. */
export function upgradeCandidates(game) {
  const { weapons, passives, progression } = game.rules;
  const list = [];
  for (const power of game.powers) {
    if (power.level < progression.maxWeaponLevel) list.push({ kind: 'weapon', id: power.def.id, level: power.level + 1 });
  }
  if (game.powers.length < progression.maxWeapons) {
    for (const id of Object.keys(weapons)) {
      if (!game.powers.some((p) => p.def.id === id)) list.push({ kind: 'weapon', id, level: 1 });
    }
  }
  for (const owned of game.passives) {
    if (owned.level < owned.def.maxLevel) list.push({ kind: 'passive', id: owned.def.id, level: owned.level + 1 });
  }
  if (game.passives.length < progression.maxPassives) {
    for (const id of Object.keys(passives)) {
      if (!game.passives.some((p) => p.def.id === id)) list.push({ kind: 'passive', id, level: 1 });
    }
  }
  return list;
}

/**
 * Draws the cards for one level-up: distinct, random, at most `choices`.
 * When nothing can be upgraded any more, a single healing card.
 * @returns {Choice[]}
 */
export function rollChoices(game) {
  const candidates = upgradeCandidates(game);
  if (candidates.length === 0) return [{ kind: 'heal', id: 'heal', level: 0 }];
  const count = Math.min(game.rules.progression.choices, candidates.length);
  // Partial Fisher-Yates shuffle with the run's seeded generator.
  for (let i = 0; i < count; i++) {
    const j = game.rng.int(i, candidates.length - 1);
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, count);
}

/** Uses the run's free reroll. @returns {Choice[]|null} new cards, or null if none left */
export function rerollChoices(game) {
  if (game.progress.rerolls <= 0) return null;
  game.progress.rerolls--;
  return rollChoices(game);
}

/** Applies a picked card and consumes one pending level-up. */
export function applyChoice(game, choice) {
  const { weapons, passives, progression } = game.rules;
  if (choice.kind === 'weapon') {
    const owned = game.powers.find((p) => p.def.id === choice.id);
    if (owned) levelUpPower(owned);
    else addPower(game, weapons[choice.id]);
  } else if (choice.kind === 'passive') {
    const owned = game.passives.find((p) => p.def.id === choice.id);
    if (owned) owned.level = Math.min(owned.def.maxLevel, owned.level + 1);
    else game.passives.push({ def: passives[choice.id], level: 1 });
    refreshHeroStats(game.player, game.passives);
  } else {
    healPlayer(game, progression.healWhenMaxed);
  }
  if (game.progress.pending > 0) game.progress.pending--;
}
