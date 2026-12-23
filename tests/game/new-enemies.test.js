// The six enemies of version 1.5 (EXTENSION_V1-5.md §3).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { damageEnemy, hurtEnemy } from '../../src/game/combat/damage.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { updateGame } from '../../src/game/game.js';
import { addPower } from '../../src/game/powers/powers.js';

const run = (game, seconds, input = STILL) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) {
    updateGame(game, input, DT);
    game.events.length = 0;
  }
};

/** A run with no weapon, no crit and no waves. */
function quiet() {
  const game = newGame({ spawning: false });
  game.powers.length = 0;
  game.player.critChance = 0;
  return game;
}

const alive = (game, id) => game.enemies.active.filter((e) => e.def.id === id && !e.dead);

test('a blood slime splits into two small ones, which do not split again', () => {
  const game = quiet();
  const slime = spawnEnemy(game, RULES.enemies.slime, 100, 0);
  hurtEnemy(game, slime, 1000, null);
  run(game, DT);
  const small = alive(game, 'slimeSmall');
  assert.equal(small.length, 2);
  for (const s of small) hurtEnemy(game, s, 1000, null);
  run(game, DT);
  assert.equal(game.enemies.size, 0);
});

test('a gargoyle is a harmless statue until the hero comes close, then warns and flies', () => {
  const game = quiet();
  const g = spawnEnemy(game, RULES.enemies.gargoyle, 120, 0);
  run(game, 1);
  assert.equal(g.x, 120, 'a statue does not move');
  assert.ok(g.harmless && !g.flying);

  // Standing right against the statue does not hurt.
  g.x = g.prevX = 4;
  g.y = g.prevY = 4;
  g.state = 'stone';
  const hp = game.player.hp;
  for (let i = 0; i < 6; i++) updateGame(game, STILL, DT);
  assert.equal(g.state, 'waking', 'it wakes when she comes close');
  assert.ok(g.warning);
  assert.equal(game.player.hp, hp, 'no bite while waking');
  run(game, RULES.enemies.gargoyle.gargoyle.wakeTime + 0.1);
  assert.equal(g.state, 'fly');
  assert.ok(!g.harmless && g.flying);
});

test('striking a gargoyle wakes it at once', () => {
  const game = quiet();
  const g = spawnEnemy(game, RULES.enemies.gargoyle, 200, 0);
  hurtEnemy(game, g, 1, null);
  run(game, DT);
  assert.equal(g.state, 'waking');
});

test('a necromancer raises up to 3 fallen ghouls near it, worth no XP', () => {
  const game = quiet();
  game.player.invincible = true;
  for (let i = 0; i < 5; i++) {
    const ghoul = spawnEnemy(game, RULES.enemies.ghoul, 300 + i * 10, 0);
    hurtEnemy(game, ghoul, 1000, null);
  }
  run(game, DT);
  assert.equal(game.graves.length, 5);
  spawnEnemy(game, RULES.enemies.necromancer, 320, 30);
  run(game, RULES.enemies.necromancer.necromancer.every + 0.1);
  const raised = alive(game, 'ghoul');
  assert.equal(raised.length, 3);
  assert.ok(raised.every((g) => g.raised && g.xp === 0));
  assert.equal(game.graves.length, 2);
});

test('old graves are forgotten, and never break the raising', () => {
  const game = quiet();
  game.player.invincible = true;
  for (let i = 0; i < 6; i++) {
    const ghoul = spawnEnemy(game, RULES.enemies.ghoul, 300 + i * 10, 0);
    hurtEnemy(game, ghoul, 1000, null);
    game.time += 10; // each grave 10 s older than the next
  }
  run(game, DT);
  spawnEnemy(game, RULES.enemies.necromancer, 320, 30);
  run(game, RULES.enemies.necromancer.necromancer.every + 0.1);
  const raised = alive(game, 'ghoul');
  assert.ok(raised.length > 0 && raised.length <= 3);
  assert.ok(game.graves.every((g) => game.time - g.time <= 30));
});

test('no more than two necromancers walk the plain at once', () => {
  const game = newGame({ seed: 4 });
  game.player.invincible = true;
  game.time = 3.5 * 60;
  // Only necromancers in the mix, and room for many enemies.
  const wave = RULES.waves.find((w) => w.from === 2);
  const saved = wave.enemies;
  wave.enemies = [['necromancer', 1]];
  try {
    run(game, 4);
    assert.equal(alive(game, 'necromancer').length, 2);
  } finally {
    wave.enemies = saved;
  }
});

test('one biting chest per run, between 3:00 and 4:30; it waits, then bounds at the hero and drops a real chest', () => {
  for (const seed of [1, 2, 3]) {
    const game = newGame({ seed });
    const [ambush] = game.ambushes;
    assert.equal(ambush.enemy, 'mimic');
    assert.ok(ambush.at >= 3 && ambush.at <= 4.5, `${ambush.at}`);
  }
  const game = newGame({ seed: 1 });
  game.player.invincible = true;
  game.time = game.ambushes[0].at * 60 - 0.5;
  run(game, 1);
  const [mimic] = alive(game, 'mimic');
  assert.ok(mimic, 'it came');
  run(game, 60);
  assert.equal(alive(game, 'mimic').length + game.stats.kills >= 1, true);
  assert.ok(game.ambushes[0].done);

  const quietGame = quiet();
  const chest = spawnEnemy(quietGame, RULES.enemies.mimic, 150, 0);
  run(quietGame, 2);
  assert.equal(chest.x, 150, 'it waits while she is far');
  hurtEnemy(quietGame, chest, 10000, null);
  assert.equal(quietGame.chests.size, 1, 'a real chest');
});

test('a spectre cannot be hit while it drifts; it takes shape close to the hero, and hurts after a warning', () => {
  const game = quiet();
  const s = spawnEnemy(game, RULES.enemies.spectre, 150, 0);
  assert.ok(s.intangible);
  hurtEnemy(game, s, 5, null);
  assert.equal(s.hp, s.maxHp, 'out of reach');

  const hp = game.player.hp;
  for (let i = 0; i < 60 * 5 && s.intangible; i++) updateGame(game, STILL, DT);
  assert.ok(!s.intangible, 'it took shape');
  assert.equal(game.player.hp, hp, 'not before the warning');
  hurtEnemy(game, s, 5, null);
  assert.ok(s.hp < s.maxHp, 'it can be hit now');
  run(game, RULES.enemies.spectre.spectre.solid);
  assert.ok(game.player.hp < hp, 'it struck');
});

test('a haunted armour shields against shots from the front, not from behind nor zones', () => {
  const game = quiet();
  addPower(game, RULES.weapons.frostDagger);
  addPower(game, RULES.weapons.holyWater);
  const [dagger, water] = game.powers;
  const armor = spawnEnemy(game, RULES.enemies.armor, 50, 0);
  armor.hp = armor.maxHp = 10000;
  armor.dirX = -1; // facing the hero, on its left
  armor.dirY = 0;
  const front = damageEnemy(game, armor, dagger, 1, 0); // flying right, into its face
  const back = damageEnemy(game, armor, dagger, -1, 0); // flying left, into its back
  const zone = damageEnemy(game, armor, water, 1, 0);
  assert.equal(front, Math.max(1, Math.round(dagger.stats.damage * game.player.damageMultiplier * 0.2)));
  assert.ok(back > front * 3);
  assert.ok(zone >= water.stats.damage, 'zones always pass');
  assert.ok(game.events.some((e) => e.type === 'clang'));
});

test('a haunted armour turns slowly towards the hero', () => {
  const game = quiet();
  const armor = spawnEnemy(game, RULES.enemies.armor, 60, 0);
  armor.dirX = 1; // facing away
  armor.dirY = 0;
  run(game, 1);
  const turned = Math.abs(Math.atan2(armor.dirY, armor.dirX));
  assert.ok(turned > 0.4 && turned < 1.2, `${turned} rad in 1 s`);
});

test('new enemies only join the waves from their minute', () => {
  const at = (minutes) => {
    const game = newGame({ seed: 2 });
    game.powers.length = 0;
    game.player.invincible = true;
    game.time = minutes * 60;
    run(game, 6); // the horde fills up to the wave's target
    return alive(game, 'slime').length;
  };
  assert.equal(at(1.3), 0, 'no slime before 1:30');
  assert.ok(at(1.6) > 0, 'slimes after 1:30');
});
