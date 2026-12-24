import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leapHeight } from '../../src/render/passes/beast.js';
import { RULES } from '../helpers.js';

test('Vorgath rises in an arc over his leap, highest halfway', () => {
  const flight = RULES.vorgath.attacks.leap.flight;
  const beast = { def: RULES.vorgath, state: 'leap', stateTimer: flight };
  assert.equal(leapHeight(beast, 26), 0);
  beast.stateTimer = flight / 2;
  assert.equal(leapHeight(beast, 26), 26);
  beast.state = 'rest';
  assert.equal(leapHeight(beast, 26), 0);
});

test('other enemies in a state called "leap" stay on the ground (the biting chest used to crash the game)', () => {
  const chest = { def: RULES.enemies.mimic, state: 'leap', stateTimer: 0.2 };
  assert.equal(leapHeight(chest, 26), 0);
});
