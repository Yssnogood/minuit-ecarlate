import { test } from 'node:test';
import assert from 'node:assert/strict';
import { updateRecord } from '../../src/app/records.js';

test('the first run is always a record', () => {
  const { record, isNew } = updateRecord(undefined, { won: false, time: 125, bossTime: 0 });
  assert.equal(isNew, true);
  assert.deepEqual(record, { time: 125, won: false, bossTime: 0, vorgath: false });
});

test('before any victory, surviving longer is a record', () => {
  const start = { time: 300, won: false, bossTime: 0 };
  assert.equal(updateRecord(start, { won: false, time: 250, bossTime: 0 }).isNew, false);
  const { record, isNew } = updateRecord(start, { won: false, time: 420, bossTime: 0 });
  assert.equal(isNew, true);
  assert.equal(record.time, 420);
});

test('the first victory beats any defeat, then only a faster Countess counts', () => {
  const first = updateRecord({ time: 500, won: false, bossTime: 0 }, { won: true, time: 600, bossTime: 70 });
  assert.equal(first.isNew, true);
  assert.deepEqual(first.record, { time: 600, won: true, bossTime: 70, vorgath: false });

  const slower = updateRecord(first.record, { won: true, time: 590, bossTime: 80 });
  assert.equal(slower.isNew, false);
  assert.equal(slower.record.bossTime, 70);

  const faster = updateRecord(first.record, { won: true, time: 590, bossTime: 45 });
  assert.equal(faster.isNew, true);
  assert.equal(faster.record.bossTime, 45);
});

test('a defeat after a victory is never a record and keeps the victory', () => {
  const { record, isNew } = updateRecord({ time: 600, won: true, bossTime: 50 }, { won: false, time: 700, bossTime: 0 });
  assert.equal(isNew, false);
  assert.deepEqual(record, { time: 700, won: true, bossTime: 50, vorgath: false });
});

test('beating Vorgath once marks the record for good, even on an older record', () => {
  const beaten = updateRecord({ time: 300, won: false, bossTime: 0 }, { won: false, time: 280, bossTime: 0, vorgath: true });
  assert.equal(beaten.record.vorgath, true);
  const later = updateRecord(beaten.record, { won: false, time: 100, bossTime: 0, vorgath: false });
  assert.equal(later.record.vorgath, true);
});
