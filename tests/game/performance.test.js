// Budget check for the "400 enemies at 60 FPS" rule. A frame lasts 16.7 ms;
// the simulation must leave most of it to rendering. Generous margin so a
// slow CI machine does not fail it, while an O(n²) regression would.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame } from '../helpers.js';
import { spawnAround, updateGame } from '../../src/game/game.js';

test('simulating 400 enemies costs well under a frame', () => {
  const game = newGame({ spawning: false });
  game.player.invincible = true;
  spawnAround(game, 'bat', 250);
  spawnAround(game, 'ghoul', 150);
  const keepUp = () => {
    if (game.enemies.size < 400) spawnAround(game, 'ghoul', 400 - game.enemies.size);
  };

  for (let i = 0; i < 60; i++) updateGame(game, { x: 1, y: 0 }, DT); // warm-up (JIT)
  const steps = 600;
  const start = performance.now();
  for (let i = 0; i < steps; i++) {
    keepUp();
    updateGame(game, { x: Math.cos(i / 90), y: Math.sin(i / 70) }, DT);
  }
  const perStep = (performance.now() - start) / steps;
  assert.ok(perStep < 4, `${perStep.toFixed(2)} ms per step with ${game.enemies.size} enemies`);
});
