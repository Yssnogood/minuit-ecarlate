// Boons from shrines and the Blood Altar (EXTENSION_V1-5.md §5). A boon is
// a list of effects (see data/shrines.js); they last until the end of the
// run. Weapon effects also reach a weapon picked up later.

import { refreshHeroStats } from '../player/stats.js';
import { refreshPowerStats } from '../powers/powers.js';

/** Applies one boon's effects to the run. */
export function applyBoon(game, boon) {
  const { player } = game;
  let heroChanged = false;
  for (const effect of boon.effects) {
    switch (effect.type) {
      case 'weapon':
        game.weaponBoons.push(effect);
        for (const power of game.powers) if (power.def.id === effect.weapon) applyWeaponBoon(game, power, effect);
        break;
      case 'hero':
        player.boons.push(effect);
        heroChanged = true;
        break;
      case 'trait':
        if (game.trait) game.trait = { ...game.trait, ...effect.set };
        break;
      case 'revive':
        player.revives++;
        player.reviveHeal = effect.heal;
        break;
      case 'countess':
        game.countessHp *= effect.hp;
        break;
      default:
        throw new Error(`Unknown boon effect "${effect.type}"`);
    }
  }
  if (heroChanged) refreshHeroStats(player, game.passives);
  game.boons.push(boon.id);
}

/** Gives a weapon the boons it is owed (when it is picked up after them). */
export function applyWeaponBoons(game, power) {
  for (const effect of game.weaponBoons) if (effect.weapon === power.def.id) applyWeaponBoon(game, power, effect);
}

function applyWeaponBoon(game, power, effect) {
  if (effect.element && !power.elements.includes(effect.element)) power.elements.push(effect.element);
  if (effect.modifier && !power.modifiers.includes(effect.modifier)) {
    power.modifiers.push(effect.modifier);
    if (effect.modifier === 'candles') power.candle = candlePower(game, power);
  }
  if (effect.add || effect.mul || effect.set) {
    power.boosts.push(effect);
    refreshPowerStats(power);
  }
}

/**
 * The pool of light a fireball leaves with Mira's Candles boon: a zone that
 * counts as the fireball (same slot, same damage line on the end screen).
 */
function candlePower(game, power) {
  const candles = game.rules.shrines.candles;
  return {
    def: { id: power.def.id, look: 'candle', modifiers: [] },
    elements: ['light'],
    modifiers: [],
    slot: power.slot,
    level: 1,
    stats: { ...candles },
    boosts: [],
  };
}
