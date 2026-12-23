import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { updateGame } from '../../src/game/game.js';
import { dropGem } from '../../src/game/progression/gems.js';
import { applyChoice, rerollChoices, rollChoices, upgradeCandidates } from '../../src/game/progression/upgrades.js';
import { addXp, xpToNext } from '../../src/game/progression/xp.js';

const run = (game, seconds, direction = STILL) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateGame(game, direction, DT);
};
const curve = RULES.progression.xpCurve;

test('XP curve follows the design document', () => {
  assert.equal(xpToNext(curve, 1), 5);
  assert.equal(xpToNext(curve, 2), 9);
  assert.equal(xpToNext(curve, 19), 77);
  assert.equal(xpToNext(curve, 20), 81);
  assert.equal(xpToNext(curve, 21), 89);
});

test('reaching enough XP queues level-ups, leftovers carry over', () => {
  const game = newGame({ spawning: false });
  addXp(game, 5 + 9 + 2);
  assert.equal(game.progress.level, 3);
  assert.equal(game.progress.pending, 2);
  assert.equal(game.progress.xp, 2);
});

test('killed enemies drop gems that the hero pulls in and collects', () => {
  const game = newGame({ spawning: false });
  game.player.critChance = 0;
  spawnEnemy(game, RULES.enemies.bat, 80, 0);
  run(game, 4);
  assert.equal(game.stats.kills, 1);
  // The gem fell where the orbs hit the bat, about 30 px away: walk over it.
  run(game, 3, { x: 1, y: 0 });
  assert.equal(game.gems.size, 0);
  assert.equal(game.progress.xp, 1);
  assert.equal(game.progress.gems, 1);
});

test('a gem out of reach stays on the ground', () => {
  const game = newGame({ spawning: false });
  dropGem(game, 200, 0, 1);
  run(game, 1);
  assert.equal(game.gems.size, 1);
});

test('the Magnet widens the pickup range', () => {
  const game = newGame({ spawning: false });
  dropGem(game, 45, -6, 1);
  run(game, 1);
  assert.equal(game.gems.size, 1, 'out of the base 32 px range');
  applyChoice(game, { kind: 'passive', id: 'magnet', level: 1 });
  applyChoice(game, { kind: 'passive', id: 'magnet', level: 2 });
  run(game, 1);
  assert.equal(game.gems.size, 0, 'within 48 px with Magnet level 2');
});

test('past 300 gems, the farthest ones merge and no XP is lost', () => {
  const game = newGame({ spawning: false });
  for (let i = 0; i < 320; i++) dropGem(game, 500 + i, 500, 1);
  assert.equal(game.gems.size, 300);
  let total = 0;
  for (const g of game.gems.active) total += g.value;
  assert.equal(total, 320);
});

test('Lys heals 1 HP every 12 gems', () => {
  const game = newGame({ spawning: false });
  game.player.hp = 50;
  for (let i = 0; i < 24; i++) dropGem(game, 0, -6, 1);
  run(game, 0.5);
  assert.equal(game.progress.gems, 24);
  assert.equal(game.player.hp, 52);
});

test('level-up cards are distinct and respect the weapon and passive limits', () => {
  const game = newGame({ spawning: false });
  for (let i = 0; i < 60; i++) {
    const available = upgradeCandidates(game).length;
    const cards = rollChoices(game);
    if (available === 0) {
      assert.deepEqual(cards.map((c) => c.kind), ['heal']);
      continue;
    }
    assert.equal(cards.length, Math.min(3, available));
    assert.equal(new Set(cards.map((c) => c.kind + c.id)).size, cards.length);
    applyChoice(game, cards[0]);
    assert.ok(game.powers.length <= 4);
    assert.ok(game.passives.length <= 4);
  }
});

test('once everything owned is maxed, the only card is a heal', () => {
  const game = newGame({ spawning: false });
  for (const id of ['foxBlade', 'fireball', 'frostDagger']) applyChoice(game, { kind: 'weapon', id, level: 1 });
  for (const id of ['rosary', 'boots', 'heart', 'cape']) applyChoice(game, { kind: 'passive', id, level: 1 });
  let guard = 0;
  while (upgradeCandidates(game).length && guard++ < 100) applyChoice(game, upgradeCandidates(game)[0]);
  assert.ok(game.powers.every((p) => p.level === 5));
  assert.ok(game.passives.every((p) => p.level === 5));
  game.player.hp = 10;
  const cards = rollChoices(game);
  assert.deepEqual(cards.map((c) => c.kind), ['heal']);
  applyChoice(game, cards[0]);
  assert.equal(game.player.hp, 40);
});

test('one free reroll per run, with new cards when possible', () => {
  const game = newGame({ spawning: false });
  const first = rollChoices(game);
  const second = rerollChoices(game, first);
  assert.ok(second);
  for (const card of second) assert.ok(!first.some((c) => c.kind === card.kind && c.id === card.id));
  assert.equal(rerollChoices(game, second), null);
});

test('passives change the hero stats', () => {
  const game = newGame({ spawning: false });
  const p = game.player;
  applyChoice(game, { kind: 'passive', id: 'rosary' });
  applyChoice(game, { kind: 'passive', id: 'hourglass' });
  applyChoice(game, { kind: 'passive', id: 'boots' });
  applyChoice(game, { kind: 'passive', id: 'heart' });
  applyChoice(game, { kind: 'passive', id: 'rosary' });
  assert.ok(Math.abs(p.damageMultiplier - 1.16) < 1e-9);
  assert.ok(Math.abs(p.cooldownMultiplier - 0.94) < 1e-9);
  assert.ok(Math.abs(p.moveMultiplier - 1.06) < 1e-9);
  assert.equal(p.maxHp, 115);
  assert.equal(p.hp, 115, 'the extra max HP comes healed');
  const cape = newGame({ spawning: false });
  applyChoice(cape, { kind: 'passive', id: 'cape' });
  assert.equal(cape.player.armor, 1);
});

test('the same seed and the same picks replay the same run', () => {
  const play = () => {
    const game = newGame({ seed: 77 });
    const dir = { x: 0, y: 0 };
    for (let i = 0; i < 60 * 60; i++) {
      dir.x = Math.cos(i / 90);
      dir.y = Math.sin(i / 90);
      updateGame(game, dir, DT);
      game.events.length = 0;
      while (game.progress.pending > 0) applyChoice(game, rollChoices(game)[0]);
    }
    return JSON.stringify([game.stats, game.progress, game.player.hp, game.powers.map((p) => p.def.id + p.level)]);
  };
  assert.equal(play(), play());
});
