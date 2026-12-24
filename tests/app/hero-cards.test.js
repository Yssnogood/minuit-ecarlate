import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordText } from '../../src/app/hero-cards.js';
import { NIGHT } from '../../src/data/night.js';
import { TEXTS } from '../../src/data/texts.js';

test('a hero who beat Vorgath wears the mark next to the record', () => {
  const clock = NIGHT.clock;
  assert.equal(recordText(undefined, TEXTS, clock), null);
  const plain = recordText({ time: 300, won: false, bossTime: 0 }, TEXTS, clock);
  assert.ok(!plain.includes(TEXTS.select.vorgath));
  const marked = recordText({ time: 300, won: false, bossTime: 0, vorgath: true }, TEXTS, clock);
  assert.equal(marked, `${plain} · ${TEXTS.select.vorgath}`);
  assert.ok(recordText({ time: 700, won: true, bossTime: 42, vorgath: true }, TEXTS, clock).endsWith(TEXTS.select.vorgath));
});
