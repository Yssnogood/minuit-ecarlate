import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { hurtEnemy } from '../../src/game/combat/damage.js';
import { jumpToMinute, summonBoss, updateGame } from '../../src/game/game.js';

const step = (game, n = 1, direction = STILL) => {
  for (let i = 0; i < n; i++) updateGame(game, direction, DT);
};
const seconds = (s) => Math.round(s * 60);

/** A game with only the Countess, standing `distance` px to the right. */
function duel(distance = 120) {
  const game = newGame({ spawning: false });
  game.powers.length = 0;
  game.player.invincible = true;
  jumpToMinute(game, 9);
  const boss = summonBoss(game);
  boss.x = boss.prevX = distance;
  boss.y = boss.prevY = 0;
  return { game, boss };
}

/** Runs until the boss enters a given state (or fails after `limit` s). */
function until(game, boss, state, limit = 10) {
  for (let i = 0; i < seconds(limit); i++) {
    if (boss.state === state) return;
    step(game);
  }
  assert.fail(`never reached ${state} (stuck in ${boss.state})`);
}

test('the Countess arrives at 9:00, once, with a fixed 3 000 HP', () => {
  const game = newGame();
  game.player.invincible = true;
  jumpToMinute(game, 8.99);
  game.events.length = 0;
  const arrivals = [];
  for (let i = 0; i < seconds(10); i++) {
    step(game);
    for (const e of game.events) if (e.type === 'bossSpawn') arrivals.push(e);
    game.events.length = 0;
  }
  assert.equal(arrivals.length, 1);
  assert.ok(game.boss);
  assert.equal(game.boss.maxHp, 3000);
});

test('she is never teleported back like the other stragglers', () => {
  const { game, boss } = duel();
  boss.x = boss.prevX = 5000;
  step(game);
  assert.ok(boss.x > 4000);
});

test('blood fan: after a visible wind-up, 7 bolts in a cone aimed where the hero was', () => {
  const { game, boss } = duel();
  boss.state = 'idle';
  boss.stateTimer = 0;
  boss.lastAttack = 'waltz';
  game.rng.next = () => 0; // first attack in the list: the fan
  step(game);
  assert.equal(boss.state, 'fanWindup');
  assert.equal(boss.pose, 'cast');
  assert.equal(game.shots.size, 0);
  step(game, seconds(RULES.boss.attacks.fan.windup) + 1);
  assert.equal(game.shots.size, 7);
  // All flying left, towards the hero.
  for (const s of game.shots.active) assert.ok(s.vx < 0);
});

test('swarm: she cannot be hit, flies to the marked spot and hurts on the way', () => {
  const { game, boss } = duel(140);
  boss.state = 'idle';
  boss.stateTimer = 0;
  boss.lastAttack = 'fan';
  game.rng.next = () => 0; // swarm is first once the fan is excluded
  step(game);
  assert.equal(boss.state, 'swarmWindup');
  const target = { x: boss.targetX, y: boss.targetY };
  const d = Math.hypot(target.x - game.player.x, target.y - game.player.y);
  assert.ok(d >= 89 && d <= 131, `marked ${d.toFixed(0)} px from the hero`);

  until(game, boss, 'swarm');
  assert.equal(boss.intangible, true);
  const hp = boss.hp;
  assert.equal(hurtEnemy(game, boss, 100, 'test'), 0);
  assert.equal(boss.hp, hp);

  until(game, boss, 'reappear');
  assert.equal(boss.intangible, false);
  assert.ok(Math.hypot(boss.x - target.x, boss.y - target.y) < 6, 'she reappears on the mark');
});

test('the swarm cloud hurts a hero standing in its path', () => {
  const { game, boss } = duel(100);
  game.player.invincible = false;
  boss.state = 'swarm';
  boss.stateTimer = RULES.boss.attacks.swarm.duration;
  boss.intangible = true;
  boss.originX = 100;
  boss.originY = 0;
  boss.targetX = -100;
  boss.targetY = 0;
  const before = game.player.hp;
  step(game, seconds(2));
  assert.ok(game.player.hp < before);
});

test('waltz: announced with a "!", then she rushes the hero but turns slowly', () => {
  const { game, boss } = duel(150);
  boss.state = 'idle';
  boss.stateTimer = 0;
  boss.lastAttack = 'fan';
  game.rng.next = () => 0.99; // last attack in the list: the waltz
  step(game);
  assert.equal(boss.state, 'waltzWindup');
  assert.equal(boss.warning, true);
  until(game, boss, 'waltz');
  const start = boss.x;
  // The hero steps far aside: the Countess can't follow straight away.
  game.player.y = 120;
  step(game, seconds(0.5));
  assert.ok(start - boss.x > 30, 'she rushes');
  assert.ok(Math.abs(boss.y) < 40, 'she turns slowly');
});

test('under half health she calls bats and attacks more often', () => {
  const { game, boss } = duel();
  const before = game.enemies.size;
  boss.hp = boss.maxHp * 0.49;
  step(game);
  assert.equal(boss.phase, 2);
  assert.equal(game.enemies.size, before + RULES.boss.phase2.summon.onEnter);
});

test('still alive at 11:00, she enrages: faster and harder-hitting', () => {
  const { game, boss } = duel();
  const damage = boss.damage;
  jumpToMinute(game, 11);
  step(game);
  assert.equal(boss.enraged, true);
  assert.equal(boss.damage, damage * 1.5);
});

test('her death starts the ending: clock to 6 AM, the sun turns the horde to ash, victory', () => {
  const { game, boss } = duel();
  game.player.invincible = false;
  const ghouls = [];
  for (let i = 0; i < 30; i++) ghouls.push(spawnEnemy(game, RULES.enemies.ghoul, 40 + i * 5, 30));
  hurtEnemy(game, boss, 1e9, 'test');
  step(game);
  assert.ok(game.ending);
  assert.equal(game.ending.phase, 'clock'); // it was only 9:00
  const kills = game.stats.kills;

  // Nothing hurts the hero any more.
  const hp = game.player.hp;
  for (const g of ghouls) g.damage = 999;
  step(game, seconds(1));
  assert.equal(game.player.hp, hp);

  step(game, seconds(RULES.sunrise.fastForward));
  assert.equal(game.night.clock.hours, 6);
  assert.equal(game.ending.phase, 'sunrise');
  step(game, seconds(RULES.sunrise.wave) + 2);
  assert.equal(game.enemies.size, 0);
  assert.ok(game.stats.kills >= kills + 30);
  step(game, seconds(RULES.sunrise.after) + 2);
  assert.equal(game.won, true);
  assert.equal(game.over, true);
  assert.ok(game.stats.bossTime >= 0);
});

test('after 6 AM, her death raises the sun straight away', () => {
  const { game, boss } = duel();
  jumpToMinute(game, 10.5);
  hurtEnemy(game, boss, 1e9, 'test');
  step(game);
  assert.equal(game.ending.phase, 'sunrise');
});

test('a strong build wins a full night', async () => {
  const { applyChoice } = await import('../../src/game/progression/upgrades.js');
  const game = newGame({ seed: 3 });
  game.player.invincible = true;
  for (const id of ['fireball', 'lightning', 'holyWater']) applyChoice(game, { kind: 'weapon', id });
  for (const power of game.powers) while (power.level < 5) applyChoice(game, { kind: 'weapon', id: power.def.id });
  for (const id of ['rosary', 'hourglass']) for (let l = 0; l < 5; l++) applyChoice(game, { kind: 'passive', id });
  game.progress.next = Infinity; // no level-up screens in this test
  const dir = { x: 0, y: 0 };
  for (let i = 0; i < seconds(13 * 60) && !game.over; i++) {
    dir.x = Math.cos(i / 150);
    dir.y = Math.sin(i / 110);
    updateGame(game, dir, DT);
    game.events.length = 0;
  }
  assert.equal(game.won, true, `not won at ${(game.time / 60).toFixed(1)} min`);
  console.log(`  won at ${(game.time / 60).toFixed(2)} min, Countess down in ${game.stats.bossTime.toFixed(0)} s`);
});
