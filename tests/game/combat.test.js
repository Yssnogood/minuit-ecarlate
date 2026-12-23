import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { damageEnemy, damagePlayer } from '../../src/game/combat/damage.js';
import { updateGame } from '../../src/game/game.js';
import { resolveStats } from '../../src/game/powers/powers.js';

const run = (game, seconds, direction = STILL) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateGame(game, direction, DT);
};

test('Lys starts with the Light Orbs at level 1', () => {
  const game = newGame({ spawning: false });
  assert.equal(game.powers.length, 1);
  assert.equal(game.powers[0].def.id, 'lightOrbs');
  assert.equal(game.powers[0].stats.count, 2);
  assert.equal(game.powers[0].stats.damage, 6);
});

test('weapon levels stack their changes', () => {
  const stats = resolveStats(RULES.weapons.lightOrbs, 5);
  assert.equal(stats.count, 4);
  assert.equal(stats.damage, 10);
  assert.equal(stats.radius, 36);
});

test('orbs kill a bat that flies into them', () => {
  const game = newGame({ spawning: false });
  spawnEnemy(game, RULES.enemies.bat, 80, 0);
  run(game, 4);
  assert.equal(game.stats.kills, 1);
  assert.equal(game.enemies.size, 0);
  assert.ok(game.events.some((e) => e.type === 'kill'));
});

test('light deals +25% to vampires only', () => {
  const game = newGame({ spawning: false });
  game.player.critChance = 0;
  const orbs = game.powers[0];
  const bat = spawnEnemy(game, { ...RULES.enemies.bat, hp: 100 }, 50, 0);
  const ghoul = spawnEnemy(game, { ...RULES.enemies.ghoul, hp: 100 }, -50, 0);
  assert.equal(damageEnemy(game, bat, orbs, 1, 0), Math.round(6 * 1.25));
  assert.equal(damageEnemy(game, ghoul, orbs, 1, 0), 6);
});

test('ghouls are much harder to push back than bats', () => {
  const game = newGame({ spawning: false });
  const orbs = game.powers[0];
  const bat = spawnEnemy(game, { ...RULES.enemies.bat, hp: 100 }, 50, 0);
  const ghoul = spawnEnemy(game, { ...RULES.enemies.ghoul, hp: 100 }, -50, 0);
  damageEnemy(game, bat, orbs, 1, 0);
  damageEnemy(game, ghoul, orbs, 1, 0);
  assert.ok(bat.kbx > ghoul.kbx * 3);
});

test('enemy health grows by 12% per minute', () => {
  const game = newGame({ spawning: false });
  game.time = 5 * 60;
  const ghoul = spawnEnemy(game, RULES.enemies.ghoul, 300, 0);
  assert.ok(Math.abs(ghoul.maxHp - 20 * 1.6) < 1e-9);
});

test('the same enemy cannot be hit twice by the orbs within 0.5 s', () => {
  const game = newGame({ spawning: false });
  const ghoul = spawnEnemy(game, { ...RULES.enemies.ghoul, hp: 1000, speed: 0, knockbackResist: 1 }, 30, -10);
  run(game, 3);
  const hits = game.events.filter((e) => e.type === 'hit').length;
  assert.ok(hits >= 4 && hits <= 7, `${hits} hits in 3 s`);
  assert.ok(ghoul.hp < 1000);
});

test('touching an enemy hurts, then the hero is invulnerable for 0.5 s', () => {
  const game = newGame({ spawning: false });
  game.powers.length = 0; // no weapon: let the ghoul reach her
  spawnEnemy(game, { ...RULES.enemies.ghoul, speed: 0 }, 0, 0);
  run(game, 0.1);
  assert.equal(game.player.hp, 90);
  run(game, 0.3);
  assert.equal(game.player.hp, 90, 'still invulnerable');
  run(game, 0.3);
  assert.equal(game.player.hp, 80);
});

test('the hero dies at 0 HP and the run stops', () => {
  const game = newGame({ spawning: false });
  game.player.hp = 5;
  assert.ok(damagePlayer(game, 10));
  assert.equal(game.player.hp, 0);
  assert.ok(game.over);
  const tick = game.tick;
  run(game, 1);
  assert.equal(game.tick, tick, 'no more simulation after death');
});

test('debug invincibility ignores every hit', () => {
  const game = newGame({ spawning: false });
  game.player.invincible = true;
  assert.equal(damagePlayer(game, 50), false);
  assert.equal(game.player.hp, 100);
});

test('left alone, Lys is eventually overwhelmed', () => {
  const game = newGame();
  run(game, 6 * 60);
  assert.ok(game.over, `still alive after 6 min with ${game.player.hp} HP`);
  assert.ok(game.stats.kills > 10);
});

test('enemies stop at the edge of the hero instead of piling onto her', () => {
  const game = newGame({ spawning: false });
  game.powers.length = 0; // no orbs: let the ghoul reach her
  game.player.invincible = true;
  const ghoul = spawnEnemy(game, RULES.enemies.ghoul, 60, 0);
  run(game, 6);
  const distance = Math.hypot(ghoul.x - game.player.x, ghoul.y - game.player.y);
  const contact = game.player.hitbox.radius + ghoul.radius;
  assert.ok(distance > contact * 0.6, `ghoul at ${distance.toFixed(1)} px`);
  assert.ok(distance < contact, 'still close enough to hurt');
});
