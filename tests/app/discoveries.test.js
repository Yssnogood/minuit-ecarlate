import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeDiscoveries } from '../../src/app/discoveries.js';

test('a run adds the reactions it triggered and the enemies it met, once each', () => {
  const saved = { reactions: ['thermalShock'], enemies: ['bat'] };
  const fresh = mergeDiscoveries(saved, { reactions: { thermalShock: 4, conduction: 2, toxicExplosion: 0 }, met: { bat: true, ghoul: true } });
  assert.deepEqual(fresh, ['reaction:conduction', 'enemy:ghoul']);
  assert.deepEqual(saved, { reactions: ['thermalShock', 'conduction'], enemies: ['bat', 'ghoul'] });
  assert.deepEqual(mergeDiscoveries(saved, { reactions: { conduction: 1 }, met: { ghoul: true } }), []);
});
