// State of one run and the order in which a simulation step updates it.
// No DOM access: everything here runs under node --test.

import { createRng } from '../core/rng.js';
import { createPlayer, updatePlayer } from './player/player.js';

/**
 * @param {object} options
 * @param {number} options.seed
 * @param {object} options.character entry from data/characters.js
 * @param {object} options.feel      config/feel.js
 */
export function createGame({ seed, character, feel }) {
  return {
    seed,
    rng: createRng(seed),
    feel,
    tick: 0,
    time: 0, // seconds of game time elapsed
    player: createPlayer(character, 0, 0),
  };
}

/**
 * @param {object} game
 * @param {{x: number, y: number}} direction where the player wants to go
 * @param {number} dt
 */
export function updateGame(game, direction, dt) {
  game.tick++;
  game.time += dt;
  updatePlayer(game.player, direction, dt, game.feel);
}

/** Jumps to a given minute (debug mode). */
export function jumpToMinute(game, minute) {
  game.time = Math.max(0, minute) * 60;
}
