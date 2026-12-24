import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { hurtEnemy } from '../../src/game/combat/damage.js';
import { jumpToMinute, summonVorgath, updateGame } from '../../src/game/game.js';
import { applyChoice, pendingChoices, rollChoices, upgradeCandidates } from '../../src/game/progression/upgrades.js';
import { vorgathTimeLeft } from '../../src/game/boss/vorgath.js';
import { addPower } from '../../src/game/powers/powers.js';

const step = (game, n = 1, direction = STILL) => {
  for (let i = 0; i < n; i++) updateGame(game, direction, DT);
};
const seconds = (s) => Math.round(s * 60);
const V = RULES.vorgath;

/** A game with only Vorgath, standing `distance` px to the right, ready to act. */
function duel(distance = 120) {
  const game = newGame({ spawning: false });
  game.powers.length = 0;
  game.player.invincible = true;
  const beast = summonVorgath(game);
  beast.x = beast.prevX = distance;
  beast.y = beast.prevY = 0;
  return { game, beast };
}

function until(game, beast, state, limit = 10) {
  for (let i = 0; i < seconds(limit); i++) {
    if (beast.state === state) return;
    step(game);
  }
  assert.fail(`never reached ${state} (stuck in ${beast.state})`);
}

function collect(game, type, s) {
  const found = [];
  for (let i = 0; i < seconds(s); i++) {
    step(game);
    for (const e of game.events) if (e.type === type) found.push(e);
    game.events.length = 0;
  }
  return found;
}

test('Vorgath arrives with the Blood Moon, once, with fixed HP', () => {
  const game = newGame();
  game.player.invincible = true;
  jumpToMinute(game, 4.99);
  game.events.length = 0;
  const arrivals = collect(game, 'vorgathSpawn', 3);
  assert.equal(arrivals.length, 1);
  assert.ok(game.vorgath);
  assert.equal(game.vorgath.maxHp, V.hp);
  assert.ok(game.vorgath.boss, 'weapons aim at him first, like the Countess');
});

test('he leaves with the moon at 7:00, without a reward', () => {
  const game = newGame({ spawning: false });
  game.player.invincible = true;
  const beast = summonVorgath(game);
  jumpToMinute(game, 6.99);
  game.events.length = 0;
  const leaves = collect(game, 'vorgathLeave', 2);
  assert.equal(leaves.length, 1);
  assert.equal(game.vorgath, null);
  assert.ok(!game.enemies.active.includes(beast));
  assert.equal(game.stats.vorgath, 'escaped');
  assert.equal(game.maxWeapons, RULES.progression.maxWeapons);
  assert.equal(game.progress.weaponPicks, 0);
});

test('his chains glow at 6:45 and the countdown reaches zero at 7:00', () => {
  const game = newGame({ spawning: false });
  game.player.invincible = true;
  summonVorgath(game);
  jumpToMinute(game, 6.7);
  assert.ok(Math.abs(vorgathTimeLeft(game) - 18) < 0.01);
  const warnings = collect(game, 'vorgathWarn', 4);
  assert.equal(warnings.length, 1);
  assert.ok(game.vorgath.glowing);
});

test('the horde is thinned while he hunts, and the moon does not speed him up', () => {
  const game = newGame();
  game.player.invincible = true;
  jumpToMinute(game, 5.5);
  step(game, seconds(20));
  assert.ok(game.vorgath);
  const withBeast = game.enemies.size;
  // Bat swarms arrive in bursts, so the count can overshoot the target a bit.
  assert.ok(withBeast <= Math.round(250 * 1.5 * V.crowdFactor) * 1.05, `${withBeast} enemies`);

  const { game: g2, beast } = duel(200);
  beast.state = 'chase';
  beast.stateTimer = 10; // no attack: just walking
  const x = beast.x;
  step(g2, 30);
  const speed = (x - beast.x) / (30 * DT);
  assert.ok(Math.abs(speed - V.speed) < 3, `speed ${speed}`);
});

test('leap: the landing spot is marked, then a shockwave, then he stays down', () => {
  const { game, beast } = duel(150);
  game.player.invincible = false;
  beast.state = 'chase';
  beast.stateTimer = 0;
  step(game);
  assert.equal(beast.state, 'leapWindup');
  assert.equal(beast.targetX, game.player.x);
  const hp = game.player.hp;
  until(game, beast, 'rest', 2);
  assert.ok(Math.hypot(beast.x - game.player.x, beast.y - game.player.y) < 2, 'lands where the hero stood');
  assert.ok(game.player.hp < hp, 'the shockwave hurts a hero who did not move');
  const x = beast.x;
  step(game, seconds(V.attacks.leap.rest - 0.1));
  assert.equal(beast.state, 'rest');
  assert.ok(Math.abs(beast.x - x) < 1, 'still while resting');
});

test('a hero who steps out of the marked circle takes no shockwave', () => {
  const { game, beast } = duel(150);
  game.player.invincible = false;
  beast.state = 'chase';
  beast.stateTimer = 0;
  step(game);
  game.player.x = -80; // she walked away during the crouch
  const hp = game.player.hp;
  until(game, beast, 'rest', 2);
  assert.equal(game.player.hp, hp);
});

test('chains: announced with a "!", then hurt the hero within their circle', () => {
  const { game, beast } = duel(30);
  game.player.invincible = false;
  beast.state = 'chase';
  beast.stateTimer = 0;
  // Close enough for chains only (below the leap's minimum range).
  step(game);
  assert.equal(beast.state, 'chainsWindup');
  assert.ok(beast.warning);
  const hp = game.player.hp;
  until(game, beast, 'chains', 2);
  step(game, seconds(0.5));
  assert.ok(game.player.hp < hp);
});

test('howl: only under half health, at most every 20 s, calls 4 werewolves', () => {
  const { game, beast } = duel(400);
  beast.state = 'chase';
  beast.stateTimer = 0;
  step(game);
  assert.notEqual(beast.state, 'howlWindup', 'no howl at full health');

  beast.hp = beast.maxHp * 0.45;
  beast.state = 'chase';
  beast.stateTimer = 0;
  step(game);
  assert.equal(beast.state, 'howlWindup');
  const before = game.enemies.size;
  until(game, beast, 'recover', 2);
  step(game);
  const wolves = game.enemies.active.filter((e) => e.def.id === 'werewolf');
  assert.equal(wolves.length, V.attacks.howl.count);
  assert.equal(game.enemies.size, before + V.attacks.howl.count);

  // Not again before the cooldown.
  beast.state = 'chase';
  beast.stateTimer = 0;
  beast.x = beast.prevX = 400;
  step(game);
  assert.notEqual(beast.state, 'howlWindup');
});

test('left far behind, he comes back just off screen', () => {
  const { game, beast } = duel(120);
  beast.state = 'chase';
  beast.stateTimer = 5;
  beast.x = beast.prevX = 3000;
  step(game);
  const { halfWidth, halfHeight } = game.view;
  assert.ok(Math.abs(beast.x - game.player.x) <= halfWidth + RULES.combat.spawn.margin + 2);
  assert.ok(Math.abs(beast.y - game.player.y) <= halfHeight + RULES.combat.spawn.margin + 2);
});

test('he never heals', () => {
  const { game, beast } = duel(400);
  beast.hp = 500;
  beast.state = 'chase';
  beast.stateTimer = 5;
  step(game, seconds(4));
  assert.equal(beast.hp, 500);
});

test('beating him opens a 5th weapon slot and a choice of 3 new weapons', () => {
  const { game, beast } = duel(120);
  const weapons = Object.values(RULES.weapons).filter((w) => !w.owner || w.owner === game.characterId);
  for (const def of weapons.slice(0, 4)) addPower(game, def);
  assert.ok(!upgradeCandidates(game).some((c) => c.kind === 'weapon' && c.level === 1), 'full before');

  hurtEnemy(game, beast, beast.hp + 1, null);
  step(game);
  assert.equal(game.vorgath, null);
  assert.equal(game.stats.vorgath, 'defeated');
  assert.equal(game.maxWeapons, 5);
  assert.equal(pendingChoices(game), 1);

  const cards = rollChoices(game);
  assert.equal(cards.length, 3);
  for (const card of cards) {
    assert.equal(card.kind, 'weapon');
    assert.equal(card.level, 1);
  }
  game.progress.pending = 2; // level-ups also waiting: the trophy goes first
  applyChoice(game, cards[0]);
  assert.equal(game.powers.length, 5);
  assert.equal(game.progress.weaponPicks, 0);
  assert.equal(game.progress.pending, 2);
  assert.ok(!upgradeCandidates(game).some((c) => c.kind === 'weapon' && c.level === 1), 'full again at 5');
});

test('he is summoned only once per run', () => {
  const game = newGame();
  game.player.invincible = true;
  jumpToMinute(game, 5);
  step(game);
  const beast = game.vorgath;
  hurtEnemy(game, beast, beast.hp + 1, null);
  step(game, seconds(5));
  assert.equal(game.vorgath, null);
});
