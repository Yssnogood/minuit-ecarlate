import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { updateGame } from '../../src/game/game.js';
import { applyChoice, rollChoices } from '../../src/game/progression/upgrades.js';
import { addPower, levelUpPower, resolveStats } from '../../src/game/powers/powers.js';

const run = (game, seconds, direction = STILL) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateGame(game, direction, DT);
};

/** A run where the hero only has `weaponId`, no crits, and cannot die. */
function armed(weaponId, level = 1) {
  const game = newGame({ spawning: false });
  game.powers.length = 0;
  game.player.critChance = 0;
  game.player.invincible = true;
  const power = addPower(game, RULES.weapons[weaponId]);
  for (let l = 1; l < level; l++) levelUpPower(power);
  return { game, power };
}

/** A sturdy enemy that does not move (a punching bag). */
function dummy(game, x, y, id = 'ghoul') {
  const e = spawnEnemy(game, { ...RULES.enemies[id], speed: 0, knockbackResist: 1 }, x, y);
  e.hp = e.maxHp = 10000;
  return e;
}

const hurt = (e) => 10000 - e.hp;

test('every weapon has 5 levels and only known stats', () => {
  for (const def of Object.values(RULES.weapons)) {
    assert.equal(def.levels.length, 4, def.id);
    const base = Object.keys(def.base);
    for (const level of def.levels) for (const key of Object.keys(level)) assert.ok(base.includes(key), `${def.id}.${key}`);
    assert.ok(resolveStats(def, 5).damage > def.base.damage, `${def.id} gets stronger`);
  }
});

test('Fox Blade slashes in front of the hero, and behind from level 3', () => {
  const { game } = armed('foxBlade');
  game.player.facing = 1;
  const front = dummy(game, 25, 0);
  const back = dummy(game, -25, 0);
  run(game, 1);
  assert.ok(hurt(front) >= 24, 'two swings in 1 s');
  assert.equal(hurt(back), 0);

  const both = armed('foxBlade', 3).game;
  const a = dummy(both, 25, 0);
  const b = dummy(both, -25, 0);
  run(both, 0.1);
  assert.ok(hurt(a) > 0 && hurt(b) > 0);
});

test('Fireball flies to the nearest enemy, explodes around it and burns', () => {
  const { game } = armed('fireball');
  const target = dummy(game, 60, 0);
  const neighbour = dummy(game, 70, 12);
  const far = dummy(game, -150, 0);
  run(game, 1);
  assert.ok(hurt(target) >= 15, 'direct hit');
  assert.ok(hurt(neighbour) >= 9, 'caught in the explosion');
  assert.equal(hurt(far), 0);
  const afterHit = hurt(target);
  run(game, 0.6);
  assert.ok(hurt(target) > afterHit, 'keeps burning');
});

test('Frost Dagger flies where the hero walks, pierces one enemy and slows', () => {
  const { game } = armed('frostDagger');
  run(game, 0.05, { x: -1, y: 0 }); // face left
  const a = dummy(game, -40, -6);
  const b = dummy(game, -70, -6);
  const c = dummy(game, -100, -6);
  const right = dummy(game, 40, -6);
  run(game, 0.6);
  assert.ok(hurt(a) > 0 && hurt(b) > 0, 'goes through the first enemy');
  assert.equal(hurt(c), 0, 'stops after its pierce');
  assert.equal(hurt(right), 0);
  assert.ok(a.slowTimer > 0, 'ice slows');
});

test('Holy Water lands on an enemy and hurts it several times', () => {
  const { game } = armed('holyWater');
  const e = dummy(game, 50, 10);
  run(game, 3.4);
  assert.equal(game.zones.size, 1);
  assert.ok(hurt(e) >= 5 * 5, `${hurt(e)} damage from ticks`);
});

test('Lightning strikes the nearest enemy and chains to two more', () => {
  const { game } = armed('lightning');
  game.rules = { ...game.rules, elements: { ...RULES.elements, lightning: { knockback: 1 } } }; // no random jumps
  const first = dummy(game, 60, 0);
  const second = dummy(game, 100, 0);
  const third = dummy(game, 140, 0);
  const fourth = dummy(game, 180, 0);
  run(game, 0.5);
  assert.ok(hurt(first) >= 14);
  assert.ok(hurt(second) > 0 && hurt(third) > 0, 'two jumps');
  assert.equal(hurt(fourth), 0);
});

test('lightning hits sometimes jump to a nearby enemy', () => {
  const { game } = armed('lightning');
  game.powers[0].stats.chain = 0;
  const target = dummy(game, 60, 0);
  const neighbour = dummy(game, 60, 30);
  run(game, 40);
  assert.ok(hurt(target) > 0);
  assert.ok(hurt(neighbour) > 0, 'at least one jump in ~20 strikes');
  assert.ok(hurt(neighbour) < hurt(target) / 2, 'only sometimes, at half damage');
});

test('the Hourglass makes weapons cast more often and orbs turn faster', () => {
  const slow = armed('foxBlade').game;
  const fast = armed('foxBlade').game;
  for (let i = 0; i < 5; i++) applyChoice(fast, { kind: 'passive', id: 'hourglass' });
  const a = dummy(slow, 25, 0);
  const b = dummy(fast, 25, 0);
  run(slow, 6);
  run(fast, 6);
  assert.ok(hurt(b) > hurt(a));

  const orbs = newGame({ spawning: false });
  for (let i = 0; i < 5; i++) applyChoice(orbs, { kind: 'passive', id: 'hourglass' });
  run(orbs, 1);
  const turned = orbs.powers[0].state.angle;
  assert.ok(Math.abs(turned - (3.2 / 0.7) % (Math.PI * 2)) < 0.01);
});

test('two runs with different picks play differently', () => {
  const play = (prefer) => {
    const game = newGame({ seed: 5 });
    game.player.invincible = true;
    const dir = { x: 0, y: 0 };
    for (let i = 0; i < 60 * 120; i++) {
      dir.x = Math.cos(i / 120);
      dir.y = Math.sin(i / 120);
      updateGame(game, dir, DT);
      game.events.length = 0;
      while (game.progress.pending > 0) {
        const cards = rollChoices(game);
        applyChoice(game, cards.find((c) => c.id === prefer || c.kind === prefer) ?? cards[0]);
      }
    }
    return game;
  };
  const blades = play('foxBlade');
  const passives = play('passive');
  assert.ok(blades.powers.some((p) => p.def.id === 'foxBlade'));
  assert.ok(passives.passives.length >= 2);
  assert.notDeepEqual(Object.keys(blades.stats.damageByPower).sort(), Object.keys(passives.stats.damageByPower).sort());
});
