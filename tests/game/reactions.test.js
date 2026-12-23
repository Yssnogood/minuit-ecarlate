import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, RULES } from '../helpers.js';
import { CHARACTERS } from '../../src/data/characters.js';
import { damageEnemy, HIT } from '../../src/game/combat/damage.js';
import { updateStatus } from '../../src/game/combat/status.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { updateNight } from '../../src/game/night/night.js';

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

/** A bare power hitting for `damage` with these elements. */
const power = (elements, damage = 10) => ({ def: { id: 'test', elements }, stats: { damage }, elements });

/** Rebuilds the spatial grid, as a game step does before weapons act. */
function grid(game) {
  game.grid.clear();
  for (const e of game.enemies.active) game.grid.insert(e);
}

test('a weapon with several elements applies each of them', () => {
  const game = quiet();
  const e = dummy(game, 50, 0);
  damageEnemy(game, e, power(['fire', 'ice']), 1, 0);
  assert.ok(e.burnTimer > 0, 'burning');
  assert.ok(e.slowTimer > 0, 'slowed');
});

test('poison stacks up to 5 and hurts more with every stack', () => {
  const game = quiet();
  const e = dummy(game, 50, 0);
  const flask = power(['poison'], 1);
  for (let i = 0; i < 7; i++) damageEnemy(game, e, flask, 0, 0, 1, HIT.tick);
  assert.equal(e.poisonStacks, 5);
  const before = e.hp;
  updateStatus(game, 0.5);
  assert.equal(before - e.hp, 5, '1 per stack per tick');
  for (let t = 0; t < 10; t++) updateStatus(game, 0.5);
  assert.equal(e.poisonStacks, 0, 'wears off');
});

test('thermal shock: fire on a slowed enemy deals ×2 and clears both statuses', () => {
  const game = quiet();
  const plain = dummy(game, 50, 0);
  const chilled = dummy(game, -50, 0);
  damageEnemy(game, chilled, power(['ice'], 1), 0, 0);
  const before = hurt(chilled);
  damageEnemy(game, plain, power(['fire']), 0, 0);
  damageEnemy(game, chilled, power(['fire']), 0, 0);
  assert.equal(hurt(plain), 10);
  assert.equal(hurt(chilled) - before, 20);
  assert.equal(chilled.slowTimer, 0);
  assert.equal(chilled.burnTimer, 0, 'the shock consumed the burn too');
  assert.equal(game.stats.reactions.thermalShock, 1);
  const first = game.events.filter((e) => e.type === 'reaction');
  assert.equal(first.length, 1);
  assert.equal(first[0].first, true);
});

test('thermal shock also works the other way: ice on a burning enemy', () => {
  const game = quiet();
  const e = dummy(game, 50, 0);
  damageEnemy(game, e, power(['fire'], 1), 0, 0);
  const before = hurt(e);
  damageEnemy(game, e, power(['ice']), 0, 0);
  assert.equal(hurt(e) - before, 20);
});

test('zone ticks set statuses up but never trigger a reaction', () => {
  const game = quiet();
  const e = dummy(game, 50, 0);
  damageEnemy(game, e, power(['fire'], 1), 0, 0);
  damageEnemy(game, e, power(['ice'], 4), 0, 0, 1, HIT.tick);
  assert.equal(game.stats.reactions.thermalShock ?? 0, 0);
  assert.ok(e.burnTimer > 0 && e.slowTimer > 0, 'both statuses stay');
});

test('conduction: lightning on a chilled enemy jumps to the chilled ones nearby', () => {
  const game = quiet();
  const target = dummy(game, 50, 0);
  const chilled = [dummy(game, 80, 0), dummy(game, 50, 40), dummy(game, 20, 20)];
  const warm = dummy(game, 70, 20);
  const far = dummy(game, 300, 0);
  for (const e of [target, ...chilled, far]) e.slowTimer = 2;
  grid(game);
  damageEnemy(game, target, power(['lightning'], 10), 0, 0);
  for (const e of chilled) assert.equal(hurt(e), 6, 'chilled neighbours take 60%');
  assert.equal(hurt(warm), 0, 'a warm neighbour is not hit');
  assert.equal(hurt(far), 0, 'too far');
  assert.equal(game.stats.reactions.conduction, 1, 'the jumps do not react again');
});

test('toxic explosion: fire on a poisoned enemy blows the poison up around it', () => {
  const game = quiet();
  const target = dummy(game, 50, 0);
  const neighbour = dummy(game, 70, 0);
  const far = dummy(game, 200, 0);
  target.poisonStacks = 5;
  target.poisonTimer = 4;
  grid(game);
  damageEnemy(game, target, power(['fire'], 10), 0, 0);
  assert.equal(hurt(neighbour), 50, '10 per stack');
  assert.equal(hurt(target), 10 + 50);
  assert.equal(hurt(far), 0);
  assert.equal(target.poisonStacks, 0, 'the poison is used up');
});

test('one reaction per enemy per second', () => {
  const game = quiet();
  const e = dummy(game, 50, 0);
  const fire = power(['fire'], 10);
  e.slowTimer = 10;
  damageEnemy(game, e, fire, 0, 0);
  e.slowTimer = 10;
  damageEnemy(game, e, fire, 0, 0);
  assert.equal(game.stats.reactions.thermalShock, 1);
  updateStatus(game, 1.01);
  e.slowTimer = 10;
  damageEnemy(game, e, fire, 0, 0);
  assert.equal(game.stats.reactions.thermalShock, 2);
  const named = game.events.filter((ev) => ev.type === 'reaction' && ev.first);
  assert.equal(named.length, 1, 'the banner only shows the first time');
});

test('Holy Wrath: light deals +30% during the Blood Moon, on top of its vampire bonus', () => {
  const game = quiet();
  const ghoul = dummy(game, 50, 0);
  const bat = dummy(game, -50, 0, { tags: RULES.enemies.bat.tags });
  const light = power(['light'], 100);
  damageEnemy(game, ghoul, light, 0, 0);
  assert.equal(hurt(ghoul), 100);
  game.time = RULES.night.bloodMoon.from * 60 + 5;
  updateNight(game);
  damageEnemy(game, ghoul, light, 0, 0);
  damageEnemy(game, bat, light, 0, 0);
  assert.equal(hurt(ghoul), 100 + 130);
  assert.equal(hurt(bat), Math.round(100 * 1.25 * 1.3));
});
