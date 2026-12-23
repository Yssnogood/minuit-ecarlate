import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { damageEnemy } from '../../src/game/combat/damage.js';
import { dropChest } from '../../src/game/progression/chests.js';
import { jumpToMinute, updateGame } from '../../src/game/game.js';
import { addPower } from '../../src/game/powers/powers.js';

const run = (game, seconds, direction = STILL) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateGame(game, direction, DT);
};

test('an elite has 12× the HP, hits harder and is twice as big', () => {
  const game = newGame({ spawning: false });
  const def = RULES.enemies.ghoul;
  const elite = spawnEnemy(game, def, 100, 0, true);
  assert.equal(elite.elite, true);
  assert.equal(elite.maxHp, def.hp * 12);
  assert.equal(elite.damage, def.damage * 1.5);
  assert.equal(elite.radius, def.radius * 2);
});

test('elites arrive at 2:30, 4:30 and 7:30, once each', () => {
  const game = newGame();
  game.player.invincible = true;
  const arrivals = [];
  for (let i = 0; i < 60 * 60 * 8; i++) {
    updateGame(game, STILL, DT);
    for (const e of game.events) if (e.type === 'eliteSpawn') arrivals.push([Math.round(game.time), e.enemy]);
    game.events.length = 0;
    if (i % 600 === 0) game.enemies.releaseAll(); // keep the test fast
  }
  assert.deepEqual(arrivals, [[150, 'ghoul'], [270, 'acolyte'], [450, 'werewolf']]);
});

test('jumping in time skips the elites already past', () => {
  const game = newGame();
  jumpToMinute(game, 5);
  game.events.length = 0;
  updateGame(game, STILL, DT);
  assert.ok(!game.events.some((e) => e.type === 'eliteSpawn'));
  assert.equal(game.nextElite, 2);
});

test('a dead elite drops a chest that upgrades something the hero owns', () => {
  const game = newGame({ spawning: false });
  game.powers.length = 0;
  addPower(game, RULES.weapons.fireball);
  const elite = spawnEnemy(game, RULES.enemies.ghoul, 30, 0, true);
  damageEnemy(game, elite, game.powers[0], 1, 0, 1e6);
  assert.equal(game.chests.size, 1);
  run(game, 0.1);
  const chest = game.chests.active[0];
  game.player.x = chest.x;
  game.player.y = chest.y;
  run(game, 0.1);
  assert.equal(game.chests.size, 0);
  assert.equal(game.powers[0].level, 2);
});

test('with everything maxed or nothing to raise, a chest heals', () => {
  const game = newGame({ spawning: false });
  game.powers.length = 0;
  game.player.hp = 10;
  dropChest(game, 0, 0);
  run(game, 0.1);
  assert.equal(game.chests.size, 0);
  assert.ok(game.player.hp > 10);
});
