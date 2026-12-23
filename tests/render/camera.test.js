import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cameraOrigin, createCamera, updateCamera } from '../../src/render/camera.js';
import { computeViewport } from '../../src/render/viewport.js';
import { ENGINE } from '../../src/config/engine.js';
import { FEEL } from '../../src/config/feel.js';

test('camera converges to its target without overshooting', () => {
  const camera = createCamera(0, 0);
  let previous = 0;
  for (let i = 0; i < 120; i++) {
    updateCamera(camera, 100, 0, FEEL.camera.followRate, 1 / 60);
    assert.ok(camera.x >= previous && camera.x <= 100);
    previous = camera.x;
  }
  assert.ok(100 - camera.x < 0.01);
});

test('player screen position is stable while walking at constant speed', () => {
  const camera = createCamera(0, 0);
  const player = { x: 0, y: 0, prevX: 0, prevY: 0 };
  const speed = 60;
  const screenXs = new Set();
  for (let i = 0; i < 600; i++) {
    player.prevX = player.x;
    player.x += speed / 60;
    updateCamera(camera, player.x, player.y, FEEL.camera.followRate, 1 / 60);
    if (i < 240) continue; // la caméra a eu le temps de prendre son rythme
    for (const alpha of [0, 0.3, 0.7]) {
      const o = cameraOrigin(camera, player, alpha, 480, 270);
      screenXs.add(o.playerX - o.x);
    }
  }
  assert.equal(screenXs.size, 1, `positions à l'écran : ${[...screenXs]}`);
});

test('origin is in whole pixels', () => {
  const camera = createCamera(10.37, -4.81);
  const player = { x: 12.2, y: -3.3, prevX: 11.9, prevY: -3.1 };
  const o = cameraOrigin(camera, player, 0.42, 427, 240);
  assert.ok(Number.isInteger(o.x) && Number.isInteger(o.y));
});

test('viewport: integer zoom, about 270 px on the short side', () => {
  const cases = [
    [1920, 1080, 4, 480, 270],
    [3840, 2160, 8, 480, 270],
    [1366, 768, 3, 456, 256],
    [2560, 1440, 5, 512, 288],
    [1170, 2532, 4, 293, 633], // téléphone en portrait
    [800, 600, 2, 400, 300],
  ];
  for (const [w, h, zoom, vw, vh] of cases) {
    assert.deepEqual(computeViewport(w, h, ENGINE.view), { zoom, width: vw, height: vh }, `${w}×${h}`);
  }
});

test('viewport: never zooms below 1, even on tiny screens', () => {
  const v = computeViewport(200, 150, ENGINE.view);
  assert.equal(v.zoom, 1);
});
