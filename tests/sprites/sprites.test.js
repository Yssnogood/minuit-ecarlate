import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compose, flipHorizontal, parseColor, rasterize } from '../../src/sprites/lib/pixelart.js';
import { buildLys, LYS_STYLE_IDS, LYS_STYLES } from '../../src/sprites/heroes/lys.js';

test('parseColor handles short, long and alpha forms', () => {
  assert.deepEqual(parseColor('#fff'), [255, 255, 255, 255]);
  assert.deepEqual(parseColor('#ff2e4c'), [255, 46, 76, 255]);
  assert.deepEqual(parseColor('#00000080'), [0, 0, 0, 128]);
});

test('compose stacks layers in order and ignores transparent pixels', () => {
  const grid = compose(3, 1, [{ rows: ['aaa'] }, { rows: ['.b.'] }]);
  assert.deepEqual(grid[0], ['a', 'b', 'a']);
});

test('uniform outline surrounds the shape on 4 sides only', () => {
  const image = rasterize(compose(3, 3, [{ rows: ['', '.a.'] }]), { a: '#ffffff' }, { mode: 'uniform', color: '#000000' });
  const alpha = (x, y) => image.data[(y * 3 + x) * 4 + 3];
  assert.equal(alpha(1, 0), 255); // above
  assert.equal(alpha(0, 1), 255); // left
  assert.equal(alpha(0, 0), 0); // corner: no diagonal outline
});

test('unknown palette keys are reported', () => {
  assert.throws(() => rasterize([['z']], {}, { mode: 'none' }), /Unknown colour/);
});

test('flipHorizontal mirrors pixels', () => {
  const image = rasterize([['a', '.']], { a: '#ffffff' });
  const flipped = flipHorizontal(image);
  assert.equal(flipped.data[3], 0);
  assert.equal(flipped.data[7], 255);
});

test('Lys: three styles, 2 idle frames and 4 walk frames, all 32×32', () => {
  assert.deepEqual(LYS_STYLE_IDS, ['A', 'B', 'C']);
  for (const id of LYS_STYLE_IDS) {
    const lys = buildLys(id);
    assert.equal(lys.animations.idle.length, 2, id);
    assert.equal(lys.animations.walk.length, 4, id);
    for (const frame of [...lys.animations.idle, ...lys.animations.walk]) {
      assert.equal(frame.width, 32);
      assert.equal(frame.height, 32);
      assert.equal(frame.data.length, 32 * 32 * 4);
    }
  }
});

test('Lys: frames of an animation actually differ', () => {
  for (const id of LYS_STYLE_IDS) {
    const { idle, walk } = buildLys(id).animations;
    assert.notDeepEqual(idle[0].data, idle[1].data, `${id} idle`);
    assert.notDeepEqual(walk[0].data, walk[1].data, `${id} walk`);
  }
});

test('Lys: the anchor sits right under the feet', () => {
  for (const id of LYS_STYLE_IDS) {
    const lys = buildLys(id);
    const frame = lys.animations.idle[0];
    let bottom = -1;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) if (frame.data[(y * 32 + x) * 4 + 3] > 0) bottom = y;
    }
    // Last opaque row = outline under the boots, on the anchor row.
    assert.equal(bottom, lys.anchor.y, id);
  }
});

test('icons are 16 × 16 and exist for every weapon and passive', async () => {
  const { iconSprite, iconIds } = await import('../../src/sprites/index.js');
  const { WEAPONS } = await import('../../src/data/weapons.js');
  const { PASSIVES } = await import('../../src/data/passives.js');
  for (const id of iconIds()) {
    const image = iconSprite(id);
    assert.equal(image.width, 16, id);
    assert.equal(image.height, 16, id);
  }
  for (const def of [...Object.values(WEAPONS), ...Object.values(PASSIVES)]) assert.ok(iconSprite(def.icon), def.id);
  assert.ok(iconSprite('heal'));
});

test('projectiles are pre-rotated in 16 directions without new colours', async () => {
  const { projectileSprite } = await import('../../src/sprites/index.js');
  const dagger = projectileSprite('frostDagger');
  assert.equal(dagger.frames.length, 16);
  const colours = (img) => {
    const set = new Set();
    for (let i = 0; i < img.data.length; i += 4) if (img.data[i + 3]) set.add(img.data.slice(i, i + 4).join());
    return set;
  };
  const straight = colours(dagger.frames[0][0]);
  for (const c of colours(dagger.frames[3][0])) assert.ok(straight.has(c));
});
