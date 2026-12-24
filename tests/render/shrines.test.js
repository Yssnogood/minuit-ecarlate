import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SHRINES } from '../../src/data/shrines.js';
import { buriedRows, shrineColor } from '../../src/render/passes/shrines.js';
import { SHRINE_SIZE } from '../../src/sprites/world/shrines.js';

test('each shrine glows in its own light, the altar in red', () => {
  assert.equal(shrineColor(SHRINES, 'church'), '#ffd166');
  assert.equal(shrineColor(SHRINES, 'forge'), '#ff8a3d');
  assert.equal(shrineColor(SHRINES, 'alchemy'), '#7ee05a');
  assert.equal(shrineColor(SHRINES, 'altar'), '#ff2e4c');
});

test('the altar rises out of the ground, then sinks back; ruins always stand', () => {
  const altar = { kind: 'altar', state: 'ready', since: 10 };
  assert.equal(buriedRows(altar, 10), SHRINE_SIZE);
  assert.ok(buriedRows(altar, 10.6) > 0 && buriedRows(altar, 10.6) < SHRINE_SIZE);
  assert.equal(buriedRows(altar, 20), 0);
  altar.state = 'gone';
  altar.since = 30;
  assert.equal(buriedRows(altar, 30), 0);
  assert.equal(buriedRows(altar, 40), SHRINE_SIZE);
  assert.equal(buriedRows({ kind: 'church', state: 'dormant', since: 0 }, 0), 0);
});
