import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { updateGame } from '../../src/game/game.js';

const step = (game, n = 1) => {
  for (let i = 0; i < n; i++) updateGame(game, STILL, DT);
};
const distance = (e, game) => Math.hypot(e.x - game.player.x, e.y - game.player.y);

const quietGame = () => {
  const game = newGame({ spawning: false });
  game.powers.length = 0; // nothing kills the enemy under test
  return game;
};

test('an acolyte stops at a distance, circles and shoots blood bolts that hurt', () => {
  const game = quietGame();
  const acolyte = spawnEnemy(game, RULES.enemies.acolyte, 200, 0);
  let shots = 0;
  let closest = Infinity;
  for (let i = 0; i < 60 * 12; i++) {
    step(game);
    if (i > 60 * 6) closest = Math.min(closest, distance(acolyte, game));
    shots = Math.max(shots, game.shots.size);
  }
  const [near] = RULES.enemies.acolyte.ranged.keepDistance;
  assert.ok(closest > near * 0.8, `came as close as ${closest.toFixed(0)} px`);
  assert.ok(shots > 0, 'never shot');
  assert.ok(game.player.hp < game.player.maxHp, 'the bolts never hit');
});

test('an acolyte backs off when the hero walks up to it', () => {
  const game = quietGame();
  const acolyte = spawnEnemy(game, RULES.enemies.acolyte, 30, 0);
  step(game, 60);
  assert.ok(acolyte.x > 30 + 10, `still at x=${acolyte.x.toFixed(0)}`);
});

test('an elite acolyte fires a fan of three bigger bolts', () => {
  const game = quietGame();
  const acolyte = spawnEnemy(game, RULES.enemies.acolyte, 100, 0, true);
  acolyte.cooldown = 0;
  step(game);
  assert.equal(game.shots.size, 3);
  assert.equal(game.shots.active[0].scale, 1.5);
});

test('a werewolf stops for a visible windup, then charges in a straight line', () => {
  const game = quietGame();
  game.player.invincible = true;
  const { charge, speed } = RULES.enemies.werewolf;
  const wolf = spawnEnemy(game, RULES.enemies.werewolf, 110, 0);
  wolf.cooldown = 0;
  step(game);
  assert.equal(wolf.state, 'windup');
  assert.equal(wolf.pose, 'windup');

  // Frozen during the windup.
  const x = wolf.x;
  step(game, Math.round(charge.windup * 60) - 2);
  assert.ok(Math.abs(wolf.x - x) < 1);
  game.player.y = 40; // the hero steps aside: the aim does not follow

  step(game, 3);
  assert.equal(wolf.state, 'charge');
  const before = wolf.x;
  step(game, 6);
  const moved = before - wolf.x;
  assert.ok(moved > (charge.speed * 0.1) * 0.8, `charged only ${moved.toFixed(1)} px in 0.1 s`);
  assert.ok(moved > speed * 0.1 * 3, 'not faster than a walk');
  assert.ok(Math.abs(wolf.y) < 2, 'the charge bent towards the hero');
});

test('a werewolf rests after a charge before the next one', () => {
  const game = quietGame();
  game.player.invincible = true;
  const { charge } = RULES.enemies.werewolf;
  const wolf = spawnEnemy(game, RULES.enemies.werewolf, 110, 0);
  wolf.cooldown = 0;
  step(game, Math.round((charge.windup + charge.duration) * 60) + 3);
  assert.equal(wolf.state, 'recover');
  step(game, Math.round(charge.recover * 60) + 2);
  assert.equal(wolf.state, 'stalk');
  assert.ok(wolf.cooldown > charge.cooldown - 0.1);
});
