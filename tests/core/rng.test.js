import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng, hash2, hash2Float, seedFromString } from '../../src/core/rng.js';

test('same seed gives the same sequence', () => {
  const a = createRng(1234);
  const b = createRng(1234);
  for (let i = 0; i < 1000; i++) assert.equal(a.next(), b.next());
});

test('different seeds give different sequences', () => {
  const a = createRng(1);
  const b = createRng(2);
  const same = Array.from({ length: 50 }, () => a.next() === b.next()).filter(Boolean).length;
  assert.ok(same < 2);
});

test('next() stays in [0, 1) and is roughly uniform', () => {
  const rng = createRng(42);
  const buckets = new Array(10).fill(0);
  for (let i = 0; i < 20000; i++) {
    const v = rng.next();
    assert.ok(v >= 0 && v < 1);
    buckets[Math.floor(v * 10)]++;
  }
  for (const count of buckets) assert.ok(count > 1700 && count < 2300, `bucket ${count}`);
});

test('int() is inclusive on both ends', () => {
  const rng = createRng(7);
  const seen = new Set();
  for (let i = 0; i < 500; i++) seen.add(rng.int(2, 5));
  assert.deepEqual([...seen].sort(), [2, 3, 4, 5]);
});

test('state can be saved and restored', () => {
  const rng = createRng(99);
  rng.next();
  const saved = rng.state;
  const expected = [rng.next(), rng.next()];
  const restored = createRng(saved);
  assert.deepEqual([restored.next(), restored.next()], expected);
});

test('hash2 is stable and sensitive to every input', () => {
  assert.equal(hash2(5, 10, -3), hash2(5, 10, -3));
  assert.notEqual(hash2(5, 10, -3), hash2(6, 10, -3));
  assert.notEqual(hash2(5, 10, -3), hash2(5, 11, -3));
  assert.notEqual(hash2(5, 10, -3), hash2(5, 10, -4));
  const f = hash2Float(1, 2, 3);
  assert.ok(f >= 0 && f < 1);
});

test('seedFromString is deterministic', () => {
  assert.equal(seedFromString('minuit'), seedFromString('minuit'));
  assert.notEqual(seedFromString('minuit'), seedFromString('aube'));
});
