import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPool } from '../../src/core/pool.js';
import { createSpatialGrid } from '../../src/core/spatial-grid.js';

test('pool recycles released objects instead of creating new ones', () => {
  let created = 0;
  const pool = createPool(() => ({ id: ++created }));
  const a = pool.acquire();
  pool.acquire();
  pool.release(a);
  const c = pool.acquire();
  assert.equal(c, a);
  assert.equal(created, 2);
  assert.equal(pool.size, 2);
});

test('pool release keeps the active list consistent', () => {
  const pool = createPool(() => ({}));
  const items = Array.from({ length: 10 }, () => pool.acquire());
  pool.releaseWhere((item) => items.indexOf(item) % 2 === 0);
  assert.equal(pool.size, 5);
  pool.active.forEach((item, i) => assert.equal(item.poolIndex, i));
  pool.release(items[0]); // already released: ignored
  assert.equal(pool.size, 5);
});

test('grid finds nearby objects and only those', () => {
  const grid = createSpatialGrid(32);
  const near = { x: 10, y: 10 };
  const far = { x: 500, y: -300 };
  grid.insert(near);
  grid.insert(far);
  const out = grid.query(0, 0, 20, []);
  assert.ok(out.includes(near));
  assert.ok(!out.includes(far));
});

test('grid never returns an object twice, even across many cells', () => {
  const grid = createSpatialGrid(8, 16); // tiny bucket count: lots of hash collisions
  const items = Array.from({ length: 200 }, (_, i) => ({ x: (i % 20) * 5, y: Math.floor(i / 20) * 5 }));
  for (const item of items) grid.insert(item);
  const out = grid.query(50, 25, 100, []);
  assert.equal(new Set(out).size, out.length);
  assert.equal(out.length, 200);
});

test('grid clear empties every bucket', () => {
  const grid = createSpatialGrid(32);
  grid.insert({ x: 1, y: 1 });
  grid.clear();
  assert.equal(grid.query(0, 0, 50, []).length, 0);
});
