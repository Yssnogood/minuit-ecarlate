// Shared test fixtures: the real game rules, as main.js assembles them.

import { FEEL } from '../src/config/feel.js';
import { CHARACTERS } from '../src/data/characters.js';
import { COMBAT } from '../src/data/combat.js';
import { ELEMENTS } from '../src/data/elements.js';
import { ENEMIES } from '../src/data/enemies.js';
import { WAVES } from '../src/data/waves.js';
import { WEAPONS } from '../src/data/weapons.js';
import { createGame } from '../src/game/game.js';

export const RULES = { feel: FEEL, combat: COMBAT, enemies: ENEMIES, weapons: WEAPONS, elements: ELEMENTS, waves: WAVES };

export function newGame(options = {}) {
  return createGame({ seed: 1, character: CHARACTERS.lys, rules: RULES, ...options });
}

export const STILL = Object.freeze({ x: 0, y: 0 });
export const DT = 1 / 60;
