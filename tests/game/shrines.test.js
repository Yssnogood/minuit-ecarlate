import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { CHARACTERS } from '../../src/data/characters.js';
import { damagePlayer, hurtEnemy } from '../../src/game/combat/damage.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { jumpToMinute, summonBoss, updateGame } from '../../src/game/game.js';
import { applyBoon } from '../../src/game/progression/boons.js';
import { applyUpgrade } from '../../src/game/progression/upgrades.js';
import { acceptShrine, boonOf, createShrines, refuseShrine } from '../../src/game/world/shrines.js';

const S = RULES.shrines;
const step = (game, n = 1, direction = STILL) => {
  for (let i = 0; i < n; i++) updateGame(game, direction, DT);
};
const seconds = (s) => Math.round(s * 60);

/** A quiet run with one hero, standing on a given shrine. */
function atShrine(hero = 'lys', kind = 'church') {
  const game = newGame({ spawning: false, character: CHARACTERS[hero] });
  game.player.invincible = true;
  const shrine = game.shrines.find((s) => s.kind === kind);
  game.player.x = game.player.prevX = shrine.x;
  game.player.y = game.player.prevY = shrine.y;
  return { game, shrine };
}

const knightsOf = (shrine) => shrine.guards.map((g) => g.enemy);
const killKnights = (game, shrine) => {
  for (const k of knightsOf(shrine)) hurtEnemy(game, k, k.hp + 1, null);
};

test('three shrines, one of each kind, far from the start in three directions', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const shrines = createShrines(seed, S);
    assert.deepEqual(shrines.map((s) => s.kind).sort(), ['alchemy', 'church', 'forge']);
    const angles = shrines.map((s) => Math.atan2(s.y, s.x));
    for (const s of shrines) {
      const d = Math.hypot(s.x, s.y);
      assert.ok(d >= S.distance[0] && d <= S.distance[1], `${d} px`);
      assert.equal(s.posts.length, S.ritual.guards);
    }
    for (let i = 0; i < 3; i++) {
      const a = angles[i];
      const b = angles[(i + 1) % 3];
      const gap = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      assert.ok(gap > Math.PI / 3, `directions too close: ${gap}`);
    }
  }
  assert.deepEqual(createShrines(7, S), createShrines(7, S), 'same seed, same places');
});

test('their arrows show from 1:00', () => {
  const game = newGame({ spawning: false });
  jumpToMinute(game, 0.99);
  step(game, seconds(1));
  assert.ok(game.shrinesRevealed);
});

test('stepping into the circle wakes the four knights; they are never moved back like stragglers', () => {
  const { game, shrine } = atShrine();
  step(game);
  assert.equal(shrine.state, 'ritual');
  assert.equal(game.enemies.size, 4);
  const knight = knightsOf(shrine)[0];
  assert.equal(knight.def.id, 'stoneKnight');
  game.player.x += 5000;
  step(game);
  assert.ok(Math.hypot(knight.x - shrine.x, knight.y - shrine.y) < 200, 'not teleported to the hero');
});

test('the ritual needs both 6 s in the circle and the four knights destroyed', () => {
  const { game, shrine } = atShrine();
  step(game);
  killKnights(game, shrine);
  step(game, seconds(3));
  assert.equal(shrine.state, 'ritual', 'not long enough');
  // Stepping out pauses the count.
  game.player.x += 300;
  step(game, seconds(5));
  assert.equal(shrine.state, 'ritual');
  assert.ok(Math.abs(shrine.progress - 3) < 0.05);
  game.player.x = shrine.x;
  step(game, seconds(3.1));
  assert.equal(shrine.state, 'ready');
  assert.equal(game.shrineOffer, shrine);

  // Time alone is not enough either.
  const { game: g2, shrine: s2 } = atShrine();
  step(g2, seconds(7));
  assert.equal(s2.state, 'ritual');
  assert.equal(s2.guards.length, 4);
});

test('accepting gives the boon and puts the shrine out; Lys gets Grace at the church', () => {
  const { game, shrine } = atShrine('lys', 'church');
  step(game);
  killKnights(game, shrine);
  step(game, seconds(6.1));
  const orbs = game.powers.find((p) => p.def.id === 'lightOrbs');
  const before = orbs.stats.count;
  acceptShrine(game);
  assert.equal(shrine.state, 'used');
  assert.equal(game.shrineOffer, null);
  assert.equal(orbs.stats.count, before + 2);
  assert.equal(game.trait.gems, 8);
  // Still there after a level-up.
  applyUpgrade(game, { kind: 'weapon', id: 'lightOrbs', level: 2 });
  assert.equal(orbs.stats.count, RULES.weapons.lightOrbs.levels[0].count + 2);
  assert.deepEqual(game.boons, ['grace']);
});

test('refusing keeps the shrine lit; the offer comes back after stepping out and in', () => {
  const { game, shrine } = atShrine('kaen', 'church');
  step(game);
  killKnights(game, shrine);
  step(game, seconds(6.1));
  refuseShrine(game);
  step(game, 10);
  assert.equal(game.shrineOffer, null, 'not again while she stays in');
  assert.equal(shrine.state, 'ready');
  game.player.x += 200;
  step(game);
  game.player.x = shrine.x;
  step(game);
  assert.equal(game.shrineOffer, shrine);
});

test('every hero has a boon at every shrine, the affinity one without a drawback', () => {
  for (const kind of S.kinds) {
    for (const hero of Object.keys(CHARACTERS)) {
      const { game, shrine } = atShrine(hero, kind);
      const boon = boonOf(game, shrine);
      assert.ok(boon, `${hero} at ${kind}`);
      const hp = game.player.maxHp;
      const speed = game.player.moveMultiplier;
      applyBoon(game, boon);
      if (S[kind].affinity === hero) {
        assert.equal(game.player.maxHp, hp);
        assert.equal(game.player.moveMultiplier, speed);
        assert.equal(game.player.damageMultiplier, 1);
        assert.equal(game.player.armor, 0);
      }
    }
  }
});

test('Kaen: blessed blade adds light, flame oil adds fire and costs 2 per hit', () => {
  const { game } = atShrine('kaen');
  const blade = game.powers[0];
  applyBoon(game, S.church.boons.kaen);
  assert.ok(blade.elements.includes('light'));
  assert.equal(game.player.maxHp, CHARACTERS.kaen.maxHp - 15);
  applyBoon(game, S.alchemy.boons.kaen);
  assert.ok(blade.elements.includes('fire'));
  game.player.invincible = false;
  const hp = game.player.hp;
  damagePlayer(game, 10);
  assert.equal(hp - game.player.hp, 12);
});

test('Kaen: the twin blade crosses a second slash', () => {
  const { game } = atShrine('kaen', 'forge');
  game.spawning = false;
  applyBoon(game, S.forge.boons.kaen);
  const blade = game.powers[0];
  assert.ok(blade.stats.cross);
  // An enemy straight above the slash's tip is only reached by the cross.
  const def = { ...RULES.enemies.ghoul, hp: 1e6 };
  const reach = blade.stats.range;
  const target = { x: game.player.x + reach * 0.5, y: game.player.y - reach * 0.9 };
  game.player.facing = 1;
  const e = spawnEnemy(game, def, target.x, target.y);
  e.knockbackResist = 1;
  step(game, seconds(0.5));
  assert.ok(e.hp < e.maxHp, 'hit by the crossing slash');
});

test('Mira: candles leave pools of light, double dose fires a second fireball', () => {
  const { game } = atShrine('mira', 'church');
  applyBoon(game, S.church.boons.mira);
  const fireball = game.powers[0];
  assert.ok(fireball.modifiers.includes('candles'));
  assert.equal(fireball.candle.elements[0], 'light');
  applyBoon(game, S.alchemy.boons.mira);
  assert.ok(fireball.stats.doubleDose);
  const def = { ...RULES.enemies.ghoul, hp: 1e6, speed: 0 };
  spawnEnemy(game, def, game.player.x + 60, game.player.y);
  let fired = 0;
  let pools = 0;
  for (let i = 0; i < seconds(1.5); i++) {
    step(game);
    fired = Math.max(fired, game.projectiles.size);
    pools = Math.max(pools, game.zones.active.filter((z) => z.power === fireball.candle).length);
  }
  assert.ok(fired >= 2, `${fired} projectiles at once`);
  assert.ok(pools >= 1, 'a pool of light');
});

test('Lys: the elixir of youth brings her back once at 30 %', () => {
  const { game } = atShrine('lys', 'alchemy');
  applyBoon(game, S.alchemy.boons.lys);
  assert.ok(Math.abs(game.player.damageMultiplier - 0.9) < 1e-9);
  game.player.invincible = false;
  damagePlayer(game, 1000);
  assert.ok(game.player.alive);
  assert.equal(game.player.hp, Math.round(game.player.maxHp * 0.3));
  game.player.hurtTimer = 0;
  damagePlayer(game, 1000);
  assert.ok(!game.player.alive, 'only once');
});

test('Mira: the iron cauldron removes 3 per hit, never below 1', () => {
  const { game } = atShrine('mira', 'forge');
  applyBoon(game, S.forge.boons.mira);
  game.player.invincible = false;
  const hp = game.player.hp;
  damagePlayer(game, 2);
  assert.equal(hp - game.player.hp, 1);
  assert.ok(Math.abs(game.player.cooldownMultiplier - 1.1) < 1e-9);
});

test('a weapon boon reaches a weapon picked up after it', () => {
  const { game } = atShrine('lys');
  applyBoon(game, { id: 'test', effects: [{ type: 'weapon', weapon: 'fireball', modifier: 'candles', set: { doubleDose: ['ice'] } }] });
  applyUpgrade(game, { kind: 'weapon', id: 'fireball', level: 1 });
  const fireball = game.powers.find((p) => p.def.id === 'fireball');
  assert.ok(fireball.modifiers.includes('candles'));
  assert.deepEqual(fireball.stats.doubleDose, ['ice']);
});

test('the Blood Altar rises near the hero at 5:15, without a ritual, and sinks at 7:00', () => {
  const game = newGame({ spawning: false });
  game.player.invincible = true;
  jumpToMinute(game, 5.24);
  step(game, seconds(1));
  const altar = game.altar;
  assert.ok(altar);
  assert.equal(altar.state, 'ready');
  const d = Math.hypot(altar.x - game.player.x, altar.y - game.player.y);
  assert.ok(Math.abs(d - S.altar.distance) < 5, `${d} px`);
  jumpToMinute(game, 7.01);
  step(game);
  assert.equal(altar.state, 'gone');
});

test('the pact: +30 % damage, -30 % max HP, and a tougher Countess', () => {
  const game = newGame({ spawning: false });
  game.player.invincible = true;
  jumpToMinute(game, 5.24);
  step(game, seconds(1));
  game.player.x = game.altar.x;
  game.player.y = game.altar.y;
  step(game);
  assert.equal(game.shrineOffer, game.altar);
  acceptShrine(game);
  assert.ok(Math.abs(game.player.damageMultiplier - 1.3) < 1e-9);
  assert.equal(game.player.maxHp, 70);
  jumpToMinute(game, 9);
  const boss = summonBoss(game);
  assert.equal(boss.maxHp, RULES.boss.hp * 1.2);
});
