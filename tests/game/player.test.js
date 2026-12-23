import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFixedStep } from '../../src/core/loop.js';
import { createPlayer, updatePlayer } from '../../src/game/player/player.js';
import { createGame, jumpToMinute, updateGame } from '../../src/game/game.js';
import { CHARACTERS } from '../../src/data/characters.js';
import { FEEL } from '../../src/config/feel.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('player moves at its speed in px/s', () => {
  const player = createPlayer(CHARACTERS.lys);
  for (let i = 0; i < 60; i++) updatePlayer(player, { x: 1, y: 0 }, 1 / 60, FEEL);
  assert.ok(close(player.x, CHARACTERS.lys.speed, 1e-6));
  assert.equal(player.y, 0);
  assert.ok(player.moving);
});

test('player faces the way it walks, and keeps facing when going vertical', () => {
  const player = createPlayer(CHARACTERS.lys);
  updatePlayer(player, { x: -1, y: 0 }, 1 / 60, FEEL);
  assert.equal(player.facing, -1);
  updatePlayer(player, { x: 0, y: 1 }, 1 / 60, FEEL);
  assert.equal(player.facing, -1);
  updatePlayer(player, { x: 1, y: 0 }, 1 / 60, FEEL);
  assert.equal(player.facing, 1);
});

test('distance travelled does not depend on the frame rate', () => {
  const positions = [30, 60, 144].map((hz) => {
    const loop = createFixedStep({ tickRate: 60, maxFrameTime: 0.1, maxTicks: 240 });
    const player = createPlayer(CHARACTERS.lys);
    for (let i = 0; i < hz * 2; i++) {
      loop.advance(1 / hz + 1e-7, (dt) => updatePlayer(player, { x: 1, y: 0 }, dt, FEEL));
    }
    return player.x;
  });
  assert.ok(close(positions[0], positions[1], 1e-6));
  assert.ok(close(positions[1], positions[2], 1e-6));
});

test('speed multiplier (debug) scales movement', () => {
  const player = createPlayer(CHARACTERS.lys);
  player.speedMultiplier = 1.5;
  updatePlayer(player, { x: 1, y: 0 }, 1, FEEL);
  assert.ok(close(player.x, CHARACTERS.lys.speed * 1.5));
});

test('a game step advances time, ticks and the hero', () => {
  const game = createGame({ seed: 1, character: CHARACTERS.lys, feel: FEEL });
  for (let i = 0; i < 120; i++) updateGame(game, { x: 0, y: 1 }, 1 / 60);
  assert.equal(game.tick, 120);
  assert.ok(close(game.time, 2));
  assert.ok(close(game.player.y, CHARACTERS.lys.speed * 2, 1e-6));
});

test('jumpToMinute sets the clock and never goes negative', () => {
  const game = createGame({ seed: 1, character: CHARACTERS.lys, feel: FEEL });
  jumpToMinute(game, 4.5);
  assert.equal(game.time, 270);
  jumpToMinute(game, -3);
  assert.equal(game.time, 0);
});
