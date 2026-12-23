import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { loadSave, writeSave } from '../../src/app/storage.js';

const CONFIG = { key: 'test', version: 2 };
const DEFAULTS = { musicVolume: 0.5, shake: true };

function fakeStorage(initial = {}, { failWrites = false } = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      if (failWrites) throw new Error('QuotaExceededError');
      data[k] = v;
    },
  };
}

afterEach(() => {
  delete globalThis.window;
});

test('a save round-trips settings and records', () => {
  globalThis.window = { localStorage: fakeStorage() };
  assert.equal(writeSave(CONFIG, { settings: { musicVolume: 0.2, shake: false }, records: { lys: { time: 90 } } }), true);
  const save = loadSave(CONFIG, DEFAULTS);
  assert.deepEqual(save.settings, { musicVolume: 0.2, shake: false });
  assert.deepEqual(save.records, { lys: { time: 90 } });
});

test('missing, old or corrupted saves fall back to defaults', () => {
  globalThis.window = { localStorage: fakeStorage() };
  assert.deepEqual(loadSave(CONFIG, DEFAULTS), { settings: DEFAULTS, records: {} });
  globalThis.window = { localStorage: fakeStorage({ test: JSON.stringify({ version: 1, settings: { lysStyle: 'B' } }) }) };
  assert.deepEqual(loadSave(CONFIG, DEFAULTS), { settings: DEFAULTS, records: {} });
  globalThis.window = { localStorage: fakeStorage({ test: '{not json' }) };
  assert.deepEqual(loadSave(CONFIG, DEFAULTS), { settings: DEFAULTS, records: {} });
});

test('new settings get their default on an existing save', () => {
  globalThis.window = { localStorage: fakeStorage({ test: JSON.stringify({ version: 2, settings: { shake: false }, records: {} }) }) };
  assert.deepEqual(loadSave(CONFIG, DEFAULTS).settings, { musicVolume: 0.5, shake: false });
});

test('a browser that refuses to save does not throw', () => {
  globalThis.window = { localStorage: fakeStorage({}, { failWrites: true }) };
  assert.equal(writeSave(CONFIG, { settings: {}, records: {} }), false);
  globalThis.window = {}; // no localStorage at all
  assert.deepEqual(loadSave(CONFIG, DEFAULTS).records, {});
});
