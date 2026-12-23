// Shared test fixtures: the real game rules, as main.js assembles them.

import { RULES } from '../src/app/rules.js';
import { CHARACTERS } from '../src/data/characters.js';
import { createGame } from '../src/game/game.js';

export { RULES };

export function newGame(options = {}) {
  return createGame({ seed: 1, character: CHARACTERS.lys, rules: RULES, ...options });
}

export const STILL = Object.freeze({ x: 0, y: 0 });
export const DT = 1 / 60;
