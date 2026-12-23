// Lys's and Kaen's exclusive weapons (milestone 8) and the shapes behind
// them: strike, pulse, sweep, plus homing projectiles and trail zones.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { CHARACTERS } from '../../src/data/characters.js';
import { spawnEnemy } from '../../src/game/enemies/enemies.js';
import { updateGame } from '../../src/game/game.js';
import { addPower } from '../../src/game/powers/powers.js';
import { rollChoices, upgradeCandidates } from '../../src/game/progression/upgrades.js';

const run = (game, seconds, input = STILL) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) {
    updateGame(game, input, DT);
    game.events.length = 0;
  }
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
const owned = (hero) => Object.values(RULES.weapons).filter((w) => w.owner === hero);

test('Lys and Kaen each have three weapons of their own, offered to no one else', () => {
  for (const hero of ['lys', 'kaen', 'mira']) {
    assert.equal(owned(hero).length, hero === 'mira' ? 4 : 3, hero);
    const game = newGame({ spawning: false, character: CHARACTERS[hero] });
    const offered = upgradeCandidates(game).map((c) => c.id);
    for (const def of Object.values(RULES.weapons)) {
      if (def.owner && def.owner !== hero) assert.ok(!offered.includes(def.id), `${def.id} is not for ${hero}`);
    }
  }
});

test('Lys and Kaen are offered one of their own weapons until they have one', () => {
  for (const hero of ['lys', 'kaen']) {
    for (let seed = 1; seed <= 15; seed++) {
      const game = newGame({ spawning: false, character: CHARACTERS[hero], seed });
      const cards = rollChoices(game);
      assert.ok(
        cards.some((c) => RULES.weapons[c.id]?.owner === hero),
        `${hero}, seed ${seed}: ${cards.map((c) => c.id).join(', ')}`,
      );
    }
  }
});

test('stars fall on the crowd, not on the lone enemy', () => {
  const game = quiet();
  addPower(game, RULES.weapons.starfall);
  game.powers[0].stats.count = 1;
  const lone = dummy(game, -120, 0);
  const crowd = [];
  for (let i = 0; i < 6; i++) crowd.push(dummy(game, 100 + (i % 3) * 6, 30 + Math.floor(i / 3) * 6));
  run(game, 0.65);
  assert.equal(game.strikes.active.length, 1, 'a star is falling');
  assert.equal(crowd.reduce((sum, e) => sum + hurt(e), 0), 0, 'nothing is hit before it lands');
  run(game, 0.6);
  assert.ok(crowd.every((e) => hurt(e) > 0), 'the whole crowd is hit');
  assert.equal(hurt(lone), 0);
});

test('the holy bell hits each enemy once per ring and pushes it far', () => {
  const game = quiet();
  addPower(game, RULES.weapons.holyBell);
  const bell = dummy(game, 40, 0, { knockbackResist: 0 });
  // The same enemy without the bell's knockback, for comparison.
  const other = quiet();
  addPower(other, { ...RULES.weapons.holyBell, base: { ...RULES.weapons.holyBell.base, knockback: 1 } });
  const plain = dummy(other, 40, 0, { knockbackResist: 0 });
  run(game, 0.85 + 0.5);
  run(other, 0.85 + 0.5);
  assert.equal(hurt(bell), RULES.weapons.holyBell.base.damage, 'one hit for one ring');
  assert.ok(bell.x - 40 > (plain.x - 40) * 2, `pushed ${bell.x - 40} px against ${plain.x - 40}`);
});

test('the dawn ray sweeps half a turn and hits every 0.25 s', () => {
  const game = quiet();
  addPower(game, RULES.weapons.dawnRay);
  const ahead = dummy(game, 80, 0);
  const behind = dummy(game, -80, 0);
  run(game, 0.5 + 2.1);
  const { damage, hitInterval, sweepTime } = RULES.weapons.dawnRay.base;
  assert.ok(hurt(ahead) >= damage, 'the enemy it was aimed at is swept');
  assert.ok(hurt(ahead) <= damage * Math.ceil(sweepTime / hitInterval), 'no more than one hit per interval');
  assert.equal(hurt(behind), 0, 'half a turn never reaches behind');
});

test('kunai fly in a fan and crit more often', () => {
  const game = quiet(CHARACTERS.kaen);
  addPower(game, RULES.weapons.kunai);
  // A wall of targets across the fan, within reach (230 px/s for 0.7 s).
  for (let y = -36; y <= 36; y += 12) dummy(game, 70, y);
  for (let i = 0; i < 40 && game.projectiles.active.length === 0; i++) updateGame(game, STILL, DT);
  const angles = game.projectiles.active.map((p) => Math.atan2(p.vy, p.vx));
  assert.equal(angles.length, RULES.weapons.kunai.base.count);
  assert.ok(Math.max(...angles) - Math.min(...angles) > 0.3, 'spread out');

  // With no crit chance of her own, Kaen still crits about 10 % of the time.
  let hits = 0;
  let crits = 0;
  for (let i = 0; i < 60 * 60; i++) {
    updateGame(game, STILL, DT);
    for (const e of game.events) {
      if (e.type !== 'hit') continue;
      hits++;
      if (e.crit) crits++;
    }
    game.events.length = 0;
  }
  assert.ok(hits > 150, `${hits} hits`);
  assert.ok(crits / hits > 0.05 && crits / hits < 0.17, `${crits} crits out of ${hits}`);
});

test('shadow step leaves slashes only while walking, each hits once', () => {
  const game = quiet(CHARACTERS.kaen);
  addPower(game, RULES.weapons.shadowStep);
  run(game, 1);
  assert.equal(game.zones.active.length, 0, 'standing still leaves nothing');

  run(game, 1, { x: 1, y: 0 });
  const slashes = game.zones.active.length;
  const walked = game.player.x;
  const every = RULES.weapons.shadowStep.base.stepDistance;
  assert.ok(slashes >= Math.floor(walked / every) - 1 && slashes > 0, `${slashes} slashes over ${walked} px`);

  // An enemy standing on a slash for its whole life is cut once.
  const z = game.zones.active[game.zones.active.length - 1];
  const e = dummy(game, z.x, z.y + 4);
  run(game, 1.1);
  assert.equal(hurt(e) % RULES.weapons.shadowStep.base.damage, 0);
  assert.ok(hurt(e) >= RULES.weapons.shadowStep.base.damage);
});

test('wisps turn to chase their target', () => {
  const game = quiet(CHARACTERS.kaen);
  addPower(game, RULES.weapons.wisps);
  const target = dummy(game, 120, 0);
  for (let i = 0; i < 120 && game.projectiles.active.length === 0; i++) updateGame(game, STILL, DT);
  // Move the target once the wisps are on their way: they must follow it.
  target.x = 0;
  target.y = 100;
  run(game, 2.5);
  assert.ok(hurt(target) > 0, 'the wisps found it anyway');
});
