import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analogDirection, directionFromKeys } from '../src/game/movement.js';
import { createFixedStep } from '../src/game/loop.js';
import { createPlayer, updatePlayer } from '../src/game/player.js';
import { CHARACTERS } from '../src/data/characters.js';
import { CONFIG } from '../src/data/config.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('no key, no movement', () => {
  assert.deepEqual(directionFromKeys(false, false, false, false), { x: 0, y: 0 });
});

test('straight directions have length 1', () => {
  assert.deepEqual(directionFromKeys(false, false, false, true), { x: 1, y: 0 });
  assert.deepEqual(directionFromKeys(true, false, false, false), { x: 0, y: -1 });
});

test('diagonals are not faster', () => {
  const d = directionFromKeys(false, true, false, true);
  assert.ok(close(Math.hypot(d.x, d.y), 1));
  assert.ok(d.x > 0 && d.y > 0);
});

test('opposite keys cancel out', () => {
  assert.deepEqual(directionFromKeys(true, true, true, true), { x: 0, y: 0 });
  const d = directionFromKeys(true, true, false, true);
  assert.deepEqual(d, { x: 1, y: 0 });
});

test('analog: dead zone, clamping and rescaling', () => {
  assert.deepEqual(analogDirection(0.1, 0, 0.15), { x: 0, y: 0 });
  const full = analogDirection(3, 4, 0.15);
  assert.ok(close(Math.hypot(full.x, full.y), 1));
  const half = analogDirection(0.575, 0, 0.15);
  assert.ok(close(half.x, 0.5));
});

test('player moves at its speed in px/s', () => {
  const player = createPlayer(CHARACTERS.lys);
  for (let i = 0; i < 60; i++) updatePlayer(player, { x: 1, y: 0 }, 1 / 60, CONFIG);
  assert.ok(close(player.x, CHARACTERS.lys.speed, 1e-6));
  assert.equal(player.y, 0);
  assert.ok(player.moving);
});

test('player faces the way it walks, and keeps facing when going vertical', () => {
  const player = createPlayer(CHARACTERS.lys);
  updatePlayer(player, { x: -1, y: 0 }, 1 / 60, CONFIG);
  assert.equal(player.facing, -1);
  updatePlayer(player, { x: 0, y: 1 }, 1 / 60, CONFIG);
  assert.equal(player.facing, -1);
  updatePlayer(player, { x: 1, y: 0 }, 1 / 60, CONFIG);
  assert.equal(player.facing, 1);
});

test('distance travelled does not depend on the frame rate', () => {
  const positions = [30, 60, 144].map((hz) => {
    const loop = createFixedStep({ tickRate: 60, maxFrameTime: 0.1, maxTicks: 240 });
    const player = createPlayer(CHARACTERS.lys);
    for (let i = 0; i < hz * 2; i++) {
      loop.advance(1 / hz + 1e-7, (dt) => updatePlayer(player, { x: 1, y: 0 }, dt, CONFIG));
    }
    return player.x;
  });
  assert.ok(close(positions[0], positions[1], 1e-6));
  assert.ok(close(positions[1], positions[2], 1e-6));
});

test('speed multiplier (debug) scales movement', () => {
  const player = createPlayer(CHARACTERS.lys);
  player.speedMultiplier = 1.5;
  updatePlayer(player, { x: 1, y: 0 }, 1, CONFIG);
  assert.ok(close(player.x, CHARACTERS.lys.speed * 1.5));
});
