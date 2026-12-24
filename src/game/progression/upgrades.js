// The level-up choice (GAME_DESIGN.md §5): 3 cards among new weapons, new
// passives and upgrades of owned ones, within 4 weapons and 4 passives.
// A hero is only offered shared weapons and her own exclusive ones
// (EXTENSION_V1-5.md §1), and is guaranteed one of hers until she has one.

import { healPlayer } from '../combat/damage.js';
import { refreshHeroStats } from '../player/stats.js';
import { applyWeaponBoons } from './boons.js';
import { addPower, levelUpPower } from '../powers/powers.js';

/**
 * @typedef {object} Choice
 * @property {'weapon'|'passive'|'heal'} kind
 * @property {string} id      weapon or passive id ('heal' for healing)
 * @property {number} level   level it will have once picked (1 = new)
 */

/** Can this hero ever get this weapon? Shared, or exclusive to her. */
export function canUseWeapon(game, def) {
  return !def.owner || def.owner === game.characterId;
}

/** How many of her exclusive weapons the hero owns. */
function ownedExclusives(game) {
  let count = 0;
  for (const power of game.powers) if (power.def.owner === game.characterId) count++;
  return count;
}

/** Every upgrade currently possible, in a stable order. */
export function upgradeCandidates(game) {
  const { weapons, passives, progression } = game.rules;
  const list = [];
  for (const power of game.powers) {
    if (power.level < progression.maxWeaponLevel) list.push({ kind: 'weapon', id: power.def.id, level: power.level + 1 });
  }
  if (game.powers.length < game.maxWeapons) {
    for (const id of Object.keys(weapons)) {
      if (!canUseWeapon(game, weapons[id])) continue;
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
  let candidates = upgradeCandidates(game);
  // Vorgath's trophy: a choice among new weapons only (if any is left).
  if (game.progress.weaponPicks > 0) {
    const fresh = candidates.filter((c) => c.kind === 'weapon' && c.level === 1);
    if (fresh.length > 0) candidates = fresh;
  }
  if (candidates.length === 0) return [{ kind: 'heal', id: 'heal', level: 0 }];
  const fresh = candidates.filter((c) => !avoid.some((a) => sameCard(a, c)));
  const stale = candidates.filter((c) => avoid.some((a) => sameCard(a, c)));
  const ordered = [...shuffle(game.rng, fresh), ...shuffle(game.rng, stale)];
  const cards = ordered.slice(0, Math.min(game.rules.progression.choices, candidates.length));
  guaranteeExclusive(game, cards, ordered);
  return cards;
}

/**
 * While the hero owns too few of her exclusive weapons, one card offers one
 * (the last card is swapped for it if none of them does).
 */
function guaranteeExclusive(game, cards, ordered) {
  const { weapons, progression } = game.rules;
  if (ownedExclusives(game) >= progression.exclusiveGuarantee) return;
  const isExclusive = (c) => c.kind === 'weapon' && c.level === 1 && weapons[c.id].owner === game.characterId;
  if (cards.some(isExclusive)) return;
  const offer = ordered.find(isExclusive);
  if (offer) cards[cards.length - 1] = offer;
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

/** Applies a picked card and consumes one pending choice (a trophy first). */
export function applyChoice(game, choice) {
  applyUpgrade(game, choice);
  if (game.progress.weaponPicks > 0) game.progress.weaponPicks--;
  else if (game.progress.pending > 0) game.progress.pending--;
}

/** Choices waiting for the player: level-ups plus trophy weapon picks. */
export function pendingChoices(game) {
  return game.progress.pending + (game.progress.weaponPicks ?? 0);
}

/** Applies an upgrade (card, chest…) without touching pending level-ups. */
export function applyUpgrade(game, choice) {
  const { weapons, passives, progression } = game.rules;
  if (choice.kind === 'weapon') {
    const owned = game.powers.find((p) => p.def.id === choice.id);
    if (owned) levelUpPower(owned);
    else applyWeaponBoons(game, addPower(game, weapons[choice.id]));
  } else if (choice.kind === 'passive') {
    const owned = game.passives.find((p) => p.def.id === choice.id);
    if (owned) owned.level = Math.min(owned.def.maxLevel, owned.level + 1);
    else game.passives.push({ def: passives[choice.id], level: 1 });
    refreshHeroStats(game.player, game.passives);
  } else {
    healPlayer(game, progression.healWhenMaxed);
  }
}
