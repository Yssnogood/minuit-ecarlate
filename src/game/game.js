// État d'une partie et avancée d'un pas de logique. Aucune dépendance au DOM.

import { createRng } from './rng.js';
import { createPlayer, updatePlayer } from './player.js';

/**
 * @param {object} options
 * @param {number} options.seed
 * @param {object} options.character  entrée de data/characters.js
 * @param {object} options.config     data/config.js
 */
export function createGame({ seed, character, config }) {
  return {
    seed,
    rng: createRng(seed),
    config,
    tick: 0,
    time: 0, // secondes de jeu écoulées
    player: createPlayer(character, 0, 0),
  };
}

/**
 * @param {object} game
 * @param {{x: number, y: number}} direction  direction voulue par le joueur
 * @param {number} dt
 */
export function updateGame(game, direction, dt) {
  game.tick++;
  game.time += dt;
  updatePlayer(game.player, direction, dt, game.config);
}

/** Saute à une minute donnée (mode debug). */
export function jumpToMinute(game, minute) {
  game.time = Math.max(0, minute) * 60;
}
