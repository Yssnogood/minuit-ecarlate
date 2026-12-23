import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fillGroundTones, generateChunk, groundToneAt } from '../../src/game/world/terrain.js';
import { TERRAIN } from '../../src/data/terrain.js';
import { PROPS, DETAILS } from '../../src/sprites/world/props.js';

const SIZE = 256;

test('same seed and chunk give the same decor', () => {
  assert.deepEqual(generateChunk(7, 3, -2, TERRAIN, SIZE), generateChunk(7, 3, -2, TERRAIN, SIZE));
});

test('different chunks or seeds give different decor', () => {
  const a = JSON.stringify(generateChunk(7, 0, 1, TERRAIN, SIZE).details);
  assert.notEqual(a, JSON.stringify(generateChunk(7, 1, 1, TERRAIN, SIZE).details));
  assert.notEqual(a, JSON.stringify(generateChunk(8, 0, 1, TERRAIN, SIZE).details));
});

test('every element stays inside its chunk and uses a known sprite', () => {
  for (let cy = -3; cy <= 3; cy++) {
    for (let cx = -3; cx <= 3; cx++) {
      const chunk = generateChunk(123, cx, cy, TERRAIN, SIZE);
      for (const p of chunk.props) {
        assert.ok(PROPS[p.kind], p.kind);
        assert.ok(p.x >= cx * SIZE && p.x < (cx + 1) * SIZE, `x ${p.x} hors du morceau ${cx}`);
        assert.ok(p.y >= cy * SIZE && p.y < (cy + 1) * SIZE, `y ${p.y} hors du morceau ${cy}`);
      }
      for (const d of chunk.details) assert.ok(DETAILS[d.kind], d.kind);
    }
  }
});

test('the starting area is clear of large props', () => {
  for (let seed = 0; seed < 40; seed++) {
    for (const [cx, cy] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) {
      for (const p of generateChunk(seed, cx, cy, TERRAIN, SIZE).props) {
        assert.ok(Math.hypot(p.x, p.y) >= TERRAIN.spawnClearRadius - 30, `${p.kind} en ${p.x},${p.y}`);
      }
    }
  }
});

test('ground tones are seamless across chunk borders', () => {
  const big = fillGroundTones(5, -40, -40, 80, 80, TERRAIN.ground);
  for (const [x, y] of [[-40, -40], [-1, -1], [0, 0], [17, -23], [39, 39]]) {
    assert.equal(big[(y + 40) * 80 + (x + 40)], groundToneAt(5, x, y, TERRAIN.ground), `${x},${y}`);
  }
});

test('ground uses all its tones, mostly the dark one', () => {
  const tones = fillGroundTones(11, 0, 0, 1024, 1024, TERRAIN.ground);
  const counts = [0, 0, 0];
  for (const t of tones) counts[t]++;
  assert.ok(counts.every((c) => c > 0), String(counts));
  assert.ok(counts[0] > counts[2], String(counts));
});
