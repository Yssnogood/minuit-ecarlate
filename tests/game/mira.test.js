import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { CHARACTERS } from '../../src/data/characters.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { updateGame } from '../../src/game/game.js';
import { addPower } from '../../src/game/powers/powers.js';
import { rollChoices, upgradeCandidates } from '../../src/game/progression/upgrades.js';

const run = (game, seconds) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateGame(game, STILL, DT);
};

/** A run with no weapon, no crit, no waves, an invincible hero. */
function quiet(character = CHARACTERS.lys) {
  const game = newGame({ spawning: false, character });
  game.powers.length = 0;
  game.player.critChance = 0;
  game.player.invincible = true;
  return game;
}

/** A sturdy enemy that does not move. */
function dummy(game, x, y, overrides = {}) {
  const e = spawnEnemy(game, { ...RULES.enemies.ghoul, speed: 0, knockbackResist: 1, ...overrides }, x, y);
  e.hp = e.maxHp = 10000;
  return e;
}

const hurt = (e) => 10000 - e.hp;

test('the Blizzard freezes those who stay 2 s inside; a frozen enemy cannot move nor hurt', () => {
  const game = quiet();
  addPower(game, RULES.weapons.blizzard);
  const e = spawnEnemy(game, RULES.enemies.ghoul, 0, 40);
  e.hp = e.maxHp = 10000;
  e.def = { ...e.def, speed: 0 };
  // Keep the enemy inside the storm: drop it right on top of the enemy.
  run(game, 0.6);
  const z = game.zones.active[0];
  assert.ok(z, 'a storm landed');
  z.x = e.x;
  z.y = e.y;
  z.life = 5;
  run(game, 2.2);
  assert.ok(e.freezeTimer > 0, 'frozen');

  const ghoul = spawnEnemy(game, RULES.enemies.ghoul, 0, -1);
  ghoul.freezeTimer = 5;
  game.player.invincible = false;
  const hp = game.player.hp;
  const x = ghoul.x;
  run(game, 0.5);
  assert.equal(game.player.hp, hp, 'a frozen ghoul on the hero does not hurt her');
  assert.equal(ghoul.x, x, 'and does not move');
});

test('elites and bosses are slowed instead of frozen', () => {
  const game = quiet();
  addPower(game, RULES.weapons.blizzard);
  const elite = spawnEnemy(game, { ...RULES.enemies.ghoul, speed: 0 }, 0, 40, true);
  elite.hp = elite.maxHp = 100000;
  run(game, 0.6);
  const z = game.zones.active[0];
  z.x = elite.x;
  z.y = elite.y;
  z.life = 5;
  run(game, 2.2);
  assert.equal(elite.freezeTimer, 0);
  assert.ok(elite.slowTimer > 0);
});

test('exclusive weapons are only offered to their hero', () => {
  const lys = newGame({ spawning: false });
  const offered = upgradeCandidates(lys).map((c) => c.id);
  for (const def of Object.values(RULES.weapons)) {
    if (def.owner && def.owner !== 'lys') assert.ok(!offered.includes(def.id), `${def.id} is not for Lys`);
  }
  assert.ok(offered.includes('foxBlade') && offered.includes('fireball'), 'the other starting weapons stay shared');
});

test('Mira is offered one of her own weapons until she has one', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const mira = newGame({ spawning: false, character: CHARACTERS.mira, seed });
    const cards = rollChoices(mira);
    assert.ok(
      cards.some((c) => RULES.weapons[c.id]?.owner === 'mira'),
      `seed ${seed}: ${cards.map((c) => c.id).join(', ')}`,
    );
  }
  const mira = newGame({ spawning: false, character: CHARACTERS.mira });
  addPower(mira, RULES.weapons.blizzard);
  let forced = 0;
  for (let i = 0; i < 30; i++) if (rollChoices(mira).some((c) => RULES.weapons[c.id]?.owner === 'mira' && c.level === 1)) forced++;
  assert.ok(forced < 30, 'no longer forced once she owns one');
});

test('the grumpy cloud strikes enemies around the hero, never far ones', () => {
  const game = quiet();
  addPower(game, RULES.weapons.grumpyCloud);
  const near = dummy(game, 60, 20);
  const far = dummy(game, 400, 0);
  run(game, 3);
  assert.ok(hurt(near) > 0);
  assert.equal(hurt(far), 0);
});

test('the botched potion throws every element', () => {
  const game = quiet();
  addPower(game, RULES.weapons.botchedPotion);
  dummy(game, 80, 0);
  const seen = new Set();
  for (let i = 0; i < 60 * 40 && seen.size < 4; i++) {
    updateGame(game, STILL, DT);
    for (const p of game.projectiles.active) seen.add(p.elements[0]);
  }
  assert.deepEqual([...seen].sort(), ['fire', 'ice', 'lightning', 'poison']);
});
