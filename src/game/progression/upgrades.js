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

function shuffle(rng, list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const sameCard = (a, b) => a.kind === b.kind && a.id === b.id;

/**
 * Draws the cards for one level-up: distinct, random, at most `choices`.
 * Cards listed in `avoid` only come back if there are not enough others.
 * When nothing can be upgraded any more, a single healing card.
 * @param {Choice[]} [avoid]
 * @returns {Choice[]}
 */
export function rollChoices(game, avoid = []) {
  const candidates = upgradeCandidates(game);
  if (candidates.length === 0) return [{ kind: 'heal', id: 'heal', level: 0 }];
  const fresh = candidates.filter((c) => !avoid.some((a) => sameCard(a, c)));
  const stale = candidates.filter((c) => avoid.some((a) => sameCard(a, c)));
  const ordered = [...shuffle(game.rng, fresh), ...shuffle(game.rng, stale)];
  return ordered.slice(0, Math.min(game.rules.progression.choices, candidates.length));
}

/**
 * Uses the run's free reroll: new cards, different from `current` when possible.
 * @returns {Choice[]|null} the new cards, or null if no reroll is left
 */
export function rerollChoices(game, current = []) {
  if (game.progress.rerolls <= 0) return null;
  game.progress.rerolls--;
  return rollChoices(game, current);
}

/** Applies a picked card and consumes one pending level-up. */
export function applyChoice(game, choice) {
  applyUpgrade(game, choice);
  if (game.progress.pending > 0) game.progress.pending--;
}

/** Applies an upgrade (card, chest…) without touching pending level-ups. */
export function applyUpgrade(game, choice) {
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
}
