import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compose, flipHorizontal, parseColor, rasterize } from '../../src/sprites/lib/pixelart.js';
import { heroSprite, heroSpriteIds } from '../../src/sprites/index.js';
import { CHARACTERS } from '../../src/data/characters.js';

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

test('every playable character has a registered sprite', () => {
  for (const character of Object.values(CHARACTERS)) assert.ok(heroSpriteIds().includes(character.sprite), character.id);
});

test('heroes: 2 idle frames and 4 walk frames, all 32×32', () => {
  for (const id of heroSpriteIds()) {
    const hero = heroSprite(id);
    assert.equal(hero.animations.idle.length, 2, id);
    assert.equal(hero.animations.walk.length, 4, id);
    for (const frame of [...hero.animations.idle, ...hero.animations.walk]) {
      assert.equal(frame.width, 32);
      assert.equal(frame.height, 32);
      assert.equal(frame.data.length, 32 * 32 * 4);
    }
  }
});

test('heroes: frames of an animation actually differ', () => {
  for (const id of heroSpriteIds()) {
    const { idle, walk } = heroSprite(id).animations;
    assert.notDeepEqual(idle[0].data, idle[1].data, `${id} idle`);
    assert.notDeepEqual(walk[0].data, walk[1].data, `${id} walk`);
  }
});

test('heroes: the anchor sits right under the feet', () => {
  for (const id of heroSpriteIds()) {
    const hero = heroSprite(id);
    const frame = hero.animations.idle[0];
    let bottom = -1;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) if (frame.data[(y * 32 + x) * 4 + 3] > 0) bottom = y;
    }
    // Last opaque row = outline under the boots, on the anchor row.
    assert.equal(bottom, hero.anchor.y, id);
  }
});

test('heroes: three distinct silhouettes', () => {
  const [a, b, c] = heroSpriteIds().map((id) => heroSprite(id).animations.idle[0].data);
  assert.notDeepEqual(a, b);
  assert.notDeepEqual(b, c);
  assert.notDeepEqual(a, c);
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

test('scale doubles every pixel into a square', async () => {
  const { scale } = await import('../../src/sprites/lib/pixelart.js');
  const image = { width: 2, height: 1, data: new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255]) };
  const big = scale(image, 2);
  assert.equal(big.width, 4);
  assert.equal(big.height, 2);
  const red = (x, y) => big.data[(y * 4 + x) * 4] === 255;
  assert.ok(red(0, 0) && red(1, 0) && red(0, 1) && red(1, 1));
  assert.ok(!red(2, 0) && !red(3, 1));
});

test('outline adds a 1 px ring around opaque pixels', async () => {
  const { outline } = await import('../../src/sprites/lib/pixelart.js');
  const dot = { width: 1, height: 1, data: new Uint8ClampedArray([255, 255, 255, 255]) };
  const ringed = outline(dot, '#ffd166');
  assert.equal(ringed.width, 3);
  const alpha = (x, y) => ringed.data[(y * 3 + x) * 4 + 3];
  assert.equal(alpha(1, 1), 255); // the dot
  assert.equal(alpha(1, 0), 255); // its 4 neighbours
  assert.equal(alpha(0, 0), 0); // not the corners
  assert.equal(ringed.data[(0 * 3 + 1) * 4], 0xff);
});

test('acolyte and werewolf have their pose animations, elites are ×2 with a gold rim', async () => {
  const { enemySprite, eliteSprite } = await import('../../src/sprites/index.js');
  assert.ok(enemySprite('acolyte').animations.cast.length > 0);
  const wolf = enemySprite('werewolf');
  assert.ok(wolf.animations.windup.length > 0 && wolf.animations.charge.length > 0);
  // A pose really changes the drawing.
  assert.notDeepEqual(wolf.animations.windup[0].data, wolf.animations.idle[0].data);

  const elite = eliteSprite('ghoul');
  const base = enemySprite('ghoul');
  assert.equal(elite.size, base.size * 2 + 2);
  assert.equal(elite.animations.walk[0].width, base.size * 2 + 2);
  assert.equal(elite.flashAnimations.walk.length, base.animations.walk.length);
  const gold = [0xff, 0xd1, 0x66];
  const { data } = elite.animations.walk[0];
  let rim = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i] === gold[0] && data[i + 1] === gold[1] && data[i + 2] === gold[2]) rim++;
  assert.ok(rim > 50, `only ${rim} gold pixels`);
});

test('the Countess is a 64 px boss with her attack poses and a hit flash', async () => {
  const { enemySprite, effectSprite } = await import('../../src/sprites/index.js');
  const countess = enemySprite('countess');
  assert.equal(countess.size, 64);
  for (const pose of ['idle', 'walk', 'cast', 'spin']) {
    assert.ok(countess.animations[pose].length > 0, `missing pose ${pose}`);
    assert.equal(countess.flashAnimations[pose].length, countess.animations[pose].length);
  }
  assert.notDeepEqual(countess.animations.cast[0].data, countess.animations.idle[0].data);
  assert.notDeepEqual(countess.animations.spin[0].data, countess.animations.idle[0].data);
  assert.ok(effectSprite('bossPointer'), 'off-screen pointer');
});
