import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { clockAt, moonPhase } from '../../src/game/night/night.js';
import { jumpToMinute, updateGame } from '../../src/game/game.js';

const run = (game, seconds, direction = STILL) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateGame(game, direction, DT);
};
const time = (clock) => `${clock.hours}:${String(clock.minutes).padStart(2, '0')}`;

test('the clock runs from midnight to 6 AM over ten minutes, then stops', () => {
  const { clock } = RULES.night;
  assert.equal(time(clockAt(clock, 0)), '0:00');
  assert.equal(time(clockAt(clock, 5)), '3:00');
  assert.equal(time(clockAt(clock, 7)), '4:12');
  assert.equal(time(clockAt(clock, 9)), '5:24');
  assert.equal(time(clockAt(clock, 10)), '6:00');
  assert.equal(time(clockAt(clock, 14)), '6:00'); // locked at dawn
});

test('Blood Moon: warned 5 s before, from 5:00 to 7:00, then a 10 s respite', () => {
  const night = RULES.night;
  assert.equal(moonPhase(night, 4.9), 'none');
  assert.equal(moonPhase(night, 4.95), 'warning');
  assert.equal(moonPhase(night, 5), 'active');
  assert.equal(moonPhase(night, 6.99), 'active');
  assert.equal(moonPhase(night, 7.1), 'respite');
  assert.equal(moonPhase(night, 7.2), 'none');
});

test('during the Blood Moon enemies are faster, more numerous and give double XP', () => {
  const game = newGame();
  jumpToMinute(game, 5.5);
  assert.equal(game.night.enemySpeed, 1.2);
  assert.equal(game.night.targetMultiplier, 1.5);
  assert.equal(game.xpMultiplier, 2);
  assert.equal(game.night.moonLight, 1);
  jumpToMinute(game, 8);
  assert.equal(game.night.enemySpeed, 1);
  assert.equal(game.xpMultiplier, 1);
  assert.equal(game.night.moonLight, 0);
});

test('the Blood Moon horde fills up to 375 enemies, and the respite brings none', () => {
  const game = newGame();
  game.player.invincible = true;
  game.powers.length = 0; // nobody thins the horde
  game.vorgathSpawned = true; // without Vorgath, who thins it too (vorgath.test.js)
  jumpToMinute(game, 5.5);
  run(game, 20);
  assert.ok(game.enemies.size >= 360 && game.enemies.size <= 400, `${game.enemies.size} enemies`);

  game.enemies.releaseAll();
  jumpToMinute(game, 7.01);
  run(game, 4);
  assert.equal(game.night.phase, 'respite');
  assert.equal(game.enemies.size, 0);
});

test('the night announces itself through events, once each', () => {
  const game = newGame({ spawning: false });
  jumpToMinute(game, 4.9);
  game.events.length = 0;
  const seen = [];
  for (let i = 0; i < 60 * 140; i++) {
    updateGame(game, STILL, DT);
    for (const e of game.events) if (e.type.startsWith('bloodMoon')) seen.push(e.type);
    game.events.length = 0;
    game.player.hp = game.player.maxHp;
  }
  assert.deepEqual(seen, ['bloodMoonWarning', 'bloodMoonRise', 'bloodMoonSet']);
});
