import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, newGame, RULES, STILL } from '../helpers.js';
import { currentWave, pointOutsideView, waveTarget } from '../../src/game/enemies/spawner.js';
import { spawnAround, updateGame } from '../../src/game/game.js';

test('wave table: first minute is bats only, then ghouls, acolytes and werewolves join', () => {
  const ids = (minutes) => currentWave(RULES.waves, minutes).enemies.map(([id]) => id);
  assert.deepEqual(ids(0.5), ['bat']);
  assert.ok(ids(1.5).includes('ghoul'));
  assert.ok(ids(3).includes('acolyte') && !ids(3).includes('werewolf'));
  assert.ok(ids(4.5).includes('werewolf'));
  assert.equal(waveTarget(RULES.waves, 0.2, RULES.waveRamp), 20);
});

test('entering a new wave, the target slides from the previous one', () => {
  const ramp = RULES.waveRamp; // seconds
  const at = (minutes) => waveTarget(RULES.waves, minutes, ramp);
  assert.equal(at(0.99), 20);
  assert.equal(at(1), 20); // no jump at the border
  assert.equal(at(1 + ramp / 120), Math.round((20 + 45) / 2));
  assert.equal(at(1.9), 45);
  // The difficulty never drops while the waves climb (before the Blood Moon ends).
  let last = 0;
  for (let m = 0; m < 7; m += 1 / 60) {
    const t = at(m);
    assert.ok(t >= last, `target drops at ${m.toFixed(2)} min`);
    last = t;
  }
});

test('spawn points are always just outside the screen', () => {
  const game = newGame({ spawning: false });
  game.player.x = 1000;
  game.player.y = -500;
  const { halfWidth, halfHeight } = game.view;
  for (let i = 0; i < 500; i++) {
    const p = pointOutsideView(game, i % 2 ? undefined : i);
    const dx = Math.abs(p.x - game.player.x);
    const dy = Math.abs(p.y - game.player.y);
    assert.ok(dx > halfWidth || dy > halfHeight, `(${p.x}, ${p.y}) is on screen`);
  }
});

test('the spawner fills the screen up to the wave target, never on the hero', () => {
  const game = newGame();
  for (let i = 0; i < 120; i++) updateGame(game, STILL, DT);
  const size = game.enemies.size;
  assert.ok(size >= 20 && size <= 27, `${size} enemies`); // a swarm may overshoot a little
});

test('enemies left far behind come back in front of the hero', () => {
  const game = newGame({ spawning: false });
  game.powers.length = 0;
  spawnAround(game, 'ghoul', 10);
  for (const e of game.enemies.active) e.x -= 3000; // far behind
  updateGame(game, { x: 1, y: 0 }, DT); // walking right
  assert.equal(game.enemies.size, 10);
  for (const e of game.enemies.active) {
    assert.ok(e.x > game.player.x, `ghoul at x=${e.x.toFixed(0)} is not ahead`);
    assert.ok(e.x - game.player.x > game.view.halfWidth * 0.5, 'should reappear near the screen edge');
  }
});

test('same seed and same inputs replay the exact same run', () => {
  const play = () => {
    const game = newGame({ seed: 77 });
    for (let i = 0; i < 60 * 90; i++) {
      const t = i / 60;
      updateGame(game, { x: Math.cos(t * 0.7), y: Math.sin(t * 0.4) }, DT);
    }
    return { hp: game.player.hp, kills: game.stats.kills, x: game.player.x, n: game.enemies.size, rng: game.rng.state };
  };
  assert.deepEqual(play(), play());
});
