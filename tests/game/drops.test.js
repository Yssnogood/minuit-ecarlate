import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { damagePlayer, hurtEnemy } from '../../src/game/combat/damage.js';
import { breakShots } from '../../src/game/combat/parry.js';
import { fireEnemyShot } from '../../src/game/enemies/shots.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { updateGame } from '../../src/game/game.js';
import { dropGem } from '../../src/game/progression/gems.js';
import { dropItem, updateDrops } from '../../src/game/progression/drops.js';
import { addPower } from '../../src/game/powers/powers.js';

const D = RULES.drops;
const BOLT = RULES.enemies.acolyte.ranged.shot;

function quietGame(options) {
  const game = newGame(options);
  game.spawning = false;
  game.powers.length = 0;
  return game;
}

function kill(game, x = 50, y = 0) {
  const e = spawnEnemy(game, RULES.enemies.ghoul, x, y);
  hurtEnemy(game, e, 1e6, null);
}

test('items drop on kills at a steady pace: about 1.5 heals a minute', () => {
  const counts = { healSmall: 0, healLarge: 0, bubble: 0, magnet: 0 };
  const minutes = 10;
  for (const seed of [1, 2, 3, 4]) {
    const game = quietGame({ seed });
    for (let t = 0; t < minutes * 60; t++) {
      updateDrops(game, 1);
      kill(game); // a kill a second, as in a real night
      game.enemies.releaseWhere((e) => e.dead);
      for (const e of game.events) if (e.type === 'itemDrop') counts[e.item]++;
      game.events.length = 0;
    }
  }
  const heals = (counts.healSmall + counts.healLarge) / (4 * minutes);
  assert.ok(heals >= 1 && heals <= 2, `${heals} heals a minute`);
  assert.ok(counts.healSmall > counts.healLarge, 'large heals are the rarer ones');
  assert.ok(counts.bubble >= 4 && counts.bubble <= 20, `${counts.bubble} bubbles in 4 nights`);
});

test('the magnet is rare: about one night in three', () => {
  let nights = 0;
  let withMagnet = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const game = quietGame({ seed });
    for (let t = 0; t < 10 * 60; t++) updateDrops(game, 1);
    nights++;
    if (game.dropState.armed.includes('magnet')) withMagnet++;
  }
  const share = withMagnet / nights;
  assert.ok(share > 0.12 && share < 0.55, `magnet in ${withMagnet}/${nights} nights`);
});

test('a heal is picked up on touch, but waits while the hero is at full health', () => {
  const game = quietGame();
  dropItem(game, 'healLarge', 0, 0);
  updateGame(game, STILL, DT);
  assert.equal(game.drops.size, 1, 'full health: left on the ground');
  game.player.hp = 10;
  updateGame(game, STILL, DT);
  assert.equal(game.drops.size, 0);
  assert.equal(game.player.hp, 10 + D.items.healLarge.amount);
});

test('items vanish after a while', () => {
  const game = quietGame();
  dropItem(game, 'bubble', 300, 0);
  for (let t = 0; t < D.lifetime + 1; t++) updateDrops(game, 1);
  assert.equal(game.drops.size, 0);
});

test('the bubble absorbs damage, then breaks; it also fades with time', () => {
  const game = quietGame();
  dropItem(game, 'bubble', 0, 0);
  updateGame(game, STILL, DT);
  assert.equal(game.player.shieldHp, D.items.bubble.absorb);
  const hp = game.player.hp;
  damagePlayer(game, 25);
  assert.equal(game.player.hp, hp, 'fully absorbed');
  game.player.hurtTimer = 0;
  damagePlayer(game, 25);
  assert.equal(game.player.hp, hp - (25 - (D.items.bubble.absorb - 25)), 'the rest goes through');
  assert.equal(game.player.shieldHp, 0);

  dropItem(game, 'bubble', 0, 0);
  updateGame(game, STILL, DT);
  updateDrops(game, D.items.bubble.duration);
  assert.equal(game.player.shieldHp, 0, 'faded');
});

test('the magnet pulls every gem on the ground, however far', () => {
  const game = quietGame();
  for (let i = 0; i < 20; i++) dropGem(game, 400 + i * 30, -300, 1);
  dropItem(game, 'magnet', 0, 0);
  updateGame(game, STILL, DT);
  assert.ok(game.gems.active.every((g) => g.attracted));
  for (let i = 0; i < 60 * 8; i++) updateGame(game, STILL, DT);
  assert.equal(game.gems.size, 0, 'all collected');
});

test('weapons with breakShots erase enemy bolts, each rolling once per bolt', () => {
  const game = quietGame();
  let broken = 0;
  const tries = 400;
  for (let i = 0; i < tries; i++) {
    const s = fireEnemyShot(game, 100, 0, 0, BOLT);
    const breaker = {};
    broken += breakShots(game, 100, 0, 4, 0.35, breaker);
    // The same weapon touching the same bolt again does not roll again.
    if (game.shots.active.includes(s)) assert.equal(breakShots(game, 100, 0, 4, 1, breaker), 0);
    game.shots.releaseAll();
  }
  assert.ok(broken / tries > 0.25 && broken / tries < 0.45, `${broken}/${tries}`);
});

test('the fox blade can cut an incoming bolt in front of the hero', () => {
  let cut = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const game = quietGame({ seed });
    addPower(game, RULES.weapons.foxBlade);
    game.player.facing = 1;
    fireEnemyShot(game, game.player.x + 20, game.player.y + game.player.hitbox.offsetY, Math.PI, { ...BOLT, speed: 0 });
    updateGame(game, STILL, DT);
    if (game.shots.size === 0) cut++;
  }
  assert.ok(cut > 10 && cut < 32, `${cut}/40`);
});
