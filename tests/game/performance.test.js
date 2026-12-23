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

test('400 enemies against four maxed weapons still fit in a frame', async () => {
  const { applyChoice } = await import('../../src/game/progression/upgrades.js');
  const game = newGame({ spawning: false });
  game.player.invincible = true;
  for (const id of ['fireball', 'holyWater', 'lightning']) applyChoice(game, { kind: 'weapon', id });
  for (const power of game.powers) while (power.level < 5) applyChoice(game, { kind: 'weapon', id: power.def.id });
  game.events.length = 0;
  const keepUp = () => {
    if (game.enemies.size < 400) spawnAround(game, 'ghoul', 400 - game.enemies.size);
  };
  keepUp();
  for (let i = 0; i < 60; i++) updateGame(game, { x: 1, y: 0 }, DT);
  const steps = 600;
  const start = performance.now();
  for (let i = 0; i < steps; i++) {
    keepUp();
    updateGame(game, { x: Math.cos(i / 90), y: Math.sin(i / 70) }, DT);
    game.events.length = 0;
  }
  const perStep = (performance.now() - start) / steps;
  console.log(`  maxed build: ${perStep.toFixed(2)} ms per step, ${game.gems.size} gems`);
  assert.ok(perStep < 5, `${perStep.toFixed(2)} ms per step`);
});

test('the Blood Moon horde, acolyte bolts and werewolf charges included, fits in a frame', async () => {
  const { jumpToMinute } = await import('../../src/game/game.js');
  const game = newGame();
  game.player.invincible = true;
  game.powers.length = 0; // nobody thins the horde: worst case
  jumpToMinute(game, 5.2);
  for (let i = 0; i < 60 * 25; i++) {
    updateGame(game, { x: Math.cos(i / 90), y: Math.sin(i / 70) }, DT); // fill up + warm-up
    game.events.length = 0;
  }
  const steps = 600;
  const start = performance.now();
  for (let i = 0; i < steps; i++) {
    updateGame(game, { x: Math.cos(i / 90), y: Math.sin(i / 70) }, DT);
    game.events.length = 0;
  }
  const perStep = (performance.now() - start) / steps;
  console.log(`  Blood Moon: ${perStep.toFixed(2)} ms per step, ${game.enemies.size} enemies, ${game.shots.size} bolts`);
  assert.ok(game.enemies.size > 300);
  assert.ok(perStep < 5, `${perStep.toFixed(2)} ms per step`);
});
