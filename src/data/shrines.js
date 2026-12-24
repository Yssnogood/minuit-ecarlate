// Shrines to explore (EXTENSION_V1-5.md §5): three ruins guarded by stone
// knights, each with a boon (and maybe a drawback) that depends on the
// hero, plus the Blood Altar that rises only during the Blood Moon.
//
// A boon is a list of effects, applied by game/progression/boons.js:
//   { type: 'weapon', weapon, add?, mul?, set?, element?, modifier? }
//            changes a weapon's stats, now or once it is picked up
//   { type: 'hero', add?, mul? }   hero stats: damage, cooldown, speed,
//            armor (damage removed from each hit), maxHp; mul: maxHp
//   { type: 'trait', set }         tweaks the hero's trait (Lys's healing)
//   { type: 'revive', heal }       comes back once, at `heal` × max HP
//   { type: 'countess', hp }       the Countess's HP factor

const DOSES = ['fire', 'ice', 'lightning', 'poison'];

export const SHRINES = {
  count: 3,
  distance: [900, 1300], // px from the start
  spread: 0.5, // rad of jitter around three evenly spaced directions
  revealAt: 1, // minute their arrows appear at the screen edge
  radius: 44, // px, the ritual circle around a shrine
  ritual: { time: 6, guards: 4, guardDistance: 62 }, // s in the circle, knights
  kinds: ['church', 'forge', 'alchemy'],

  church: {
    affinity: 'lys',
    light: '#ffd166',
    boons: {
      lys: {
        id: 'grace',
        effects: [
          { type: 'weapon', weapon: 'lightOrbs', add: { count: 2 } },
          { type: 'trait', set: { gems: 8 } },
        ],
      },
      kaen: {
        id: 'blessedBlade',
        effects: [
          { type: 'weapon', weapon: 'foxBlade', element: 'light' },
          { type: 'hero', add: { maxHp: -15 } },
        ],
      },
      mira: {
        id: 'candles',
        effects: [
          // Each fireball that hits leaves a pool of light behind.
          { type: 'weapon', weapon: 'fireball', modifier: 'candles' },
          { type: 'hero', add: { speed: -0.08 } },
        ],
      },
    },
  },

  forge: {
    affinity: 'kaen',
    light: '#ff8a3d',
    boons: {
      kaen: {
        id: 'twinBlade',
        effects: [{ type: 'weapon', weapon: 'foxBlade', mul: { damage: 1.2 }, set: { cross: true } }],
      },
      lys: {
        id: 'steelOrbs',
        effects: [
          { type: 'weapon', weapon: 'lightOrbs', mul: { damage: 1.4 }, set: { knockback: 2.5 } },
          { type: 'hero', add: { speed: -0.08 } },
        ],
      },
      mira: {
        id: 'ironCauldron',
        effects: [{ type: 'hero', add: { armor: 3, cooldown: 0.1 } }],
      },
    },
  },

  alchemy: {
    affinity: 'mira',
    light: '#7ee05a',
    boons: {
      mira: {
        id: 'doubleDose',
        effects: [{ type: 'weapon', weapon: 'fireball', set: { doubleDose: DOSES } }],
      },
      lys: {
        id: 'youth',
        effects: [
          { type: 'revive', heal: 0.3 },
          { type: 'hero', add: { damage: -0.1 } },
        ],
      },
      kaen: {
        id: 'flameOil',
        effects: [
          { type: 'weapon', weapon: 'foxBlade', element: 'fire' },
          { type: 'hero', add: { armor: -2 } },
        ],
      },
    },
  },

  // The pool of light left by Mira's Candles boon.
  candles: { damage: 4, tickInterval: 0.5, duration: 2, radius: 16 },

  // The Blood Altar: rises near the hero during the Blood Moon, no ritual.
  altar: {
    at: 5.25, // minute (15 s after Vorgath arrives, so the banners don't overlap)
    distance: 220, // px ahead of the hero
    light: '#ff2e4c',
    boon: {
      id: 'pact',
      effects: [
        { type: 'hero', add: { damage: 0.3 }, mul: { maxHp: 0.7 } },
        { type: 'countess', hp: 1.2 },
      ],
    },
  },
};
