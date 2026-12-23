import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analogDirection, directionFromKeys } from '../../src/core/direction.js';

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
  assert.deepEqual(directionFromKeys(true, true, false, true), { x: 1, y: 0 });
});

test('analog: dead zone, clamping and rescaling', () => {
  assert.deepEqual(analogDirection(0.1, 0, 0.15), { x: 0, y: 0 });
  const full = analogDirection(3, 4, 0.15);
  assert.ok(close(Math.hypot(full.x, full.y), 1));
  const half = analogDirection(0.575, 0, 0.15);
  assert.ok(close(half.x, 0.5));
});
