import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFixedStep } from '../../src/core/loop.js';

const options = { tickRate: 60, maxFrameTime: 0.1, maxTicks: 240 };

function run(frameTimes, timeScale = 1) {
  const loop = createFixedStep(options);
  let ticks = 0;
  let alpha = 0;
  for (const t of frameTimes) alpha = loop.advance(t, () => ticks++, timeScale);
  return { ticks, alpha };
}

test('one second of real time is 60 ticks, whatever the refresh rate', () => {
  for (const hz of [30, 60, 75, 120, 144, 240]) {
    // +1 µs par image pour ne pas tomber pile sur une frontière de pas.
    const { ticks } = run(new Array(hz).fill(1 / hz + 1e-6));
    assert.equal(ticks, 60, `${hz} Hz`);
  }
});

test('alpha is always in [0, 1)', () => {
  const loop = createFixedStep(options);
  for (let i = 0; i < 500; i++) {
    const alpha = loop.advance(0.003 + (i % 7) * 0.004, () => {});
    assert.ok(alpha >= 0 && alpha < 1);
  }
});

test('a long freeze does not trigger a catch-up storm', () => {
  const { ticks } = run([5]);
  assert.equal(ticks, 6); // 0.1 s au plus = 6 pas
});

test('negative frame times are ignored', () => {
  assert.equal(run([-1]).ticks, 0);
});

test('time scale multiplies the number of ticks', () => {
  const frames = new Array(60).fill(1 / 60 + 1e-6);
  assert.equal(run(frames, 4).ticks, 240);
});

test('reset drops the pending time', () => {
  const loop = createFixedStep(options);
  let ticks = 0;
  loop.advance(0.015, () => ticks++);
  loop.reset();
  loop.advance(0.005, () => ticks++);
  assert.equal(ticks, 0);
});
