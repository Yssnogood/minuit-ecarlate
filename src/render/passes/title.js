// Backdrop of the title and character select screens: the Countess's castle
// on its hill under a pale moon, stars, rolling hills, a strip of the plain
// with its graves and dead trees, drifting mist and a few bats.

import { context2d, createCanvas, toCanvas } from '../images.js';
import { enemySprite, worldSprite } from '../../sprites/index.js';
import { PROPS } from '../../sprites/world/props.js';
import { frameIndex } from '../../sprites/lib/character.js';

// Sky in flat bands, darkest at the top, for a pixel-art gradient.
const SKY = ['#0d0b1f', '#110f28', '#151431', '#1b1a3a', '#222349', '#2a2d58'];
const FAR_HILLS = '#1d1d40';
const NEAR_HILLS = '#15142f';
const CASTLE_HILL = '#100e24';
const GROUND = ['#132826', '#16302f', '#1a3836'];
const STAR_COLORS = ['#fff3c4', '#c9c3e6', '#8f88bd'];

/** Cheap deterministic hash in [0, 1). */
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createTitlePass() {
  const castle = toCanvas(worldSprite('castle'));
  const moon = toCanvas(worldSprite('moon'));
  const bat = enemySprite('bat');
  const batFrames = bat.animations.walk.map(toCanvas);
  const props = ['tree', 'tomb', 'cross', 'tombCracked', 'treeSmall'].map((id) => toCanvas(PROPS[id].image));
  // The static part is drawn once per size, then copied every frame.
  let backdrop = null;
  let size = { width: 0, height: 0 };

  function hills(ctx, width, base, amplitude, color, seed) {
    ctx.fillStyle = color;
    for (let x = 0; x < width; x++) {
      const h = Math.sin(x * 0.021 + seed) * amplitude + Math.sin(x * 0.057 + seed * 2) * amplitude * 0.4;
      const top = Math.round(base - amplitude - h);
      ctx.fillRect(x, top, 1, base - top + 1);
    }
  }

  function buildBackdrop(width, height) {
    const canvas = createCanvas(width, height);
    const ctx = context2d(canvas);
    const horizon = Math.round(height * 0.64);

    // Sky bands.
    const band = Math.ceil(horizon / SKY.length);
    SKY.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, i * band, width, band + 1);
    });

    // Moon, high on the right, with a soft halo.
    const mx = Math.round(width * 0.78);
    const my = Math.round(height * 0.2);
    const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 70);
    halo.addColorStop(0, 'rgba(255, 233, 200, 0.22)');
    halo.addColorStop(1, 'rgba(255, 233, 200, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(mx - 70, my - 70, 140, 140);
    ctx.drawImage(moon, mx - (moon.width >> 1), my - (moon.height >> 1));

    hills(ctx, width, horizon, 10, FAR_HILLS, 1.7);

    // The castle on its hill, in the middle.
    const cx = Math.round(width / 2);
    const hillTop = horizon - 14;
    ctx.fillStyle = CASTLE_HILL;
    for (let x = 0; x < width; x++) {
      const d = Math.abs(x - cx) / (castle.width * 0.75);
      if (d > 1) continue;
      const top = Math.round(hillTop + d * d * 18);
      ctx.fillRect(x, top, 1, horizon - top + 1);
    }
    ctx.drawImage(castle, cx - (castle.width >> 1), hillTop - castle.height + 3);

    hills(ctx, width, horizon + 2, 5, NEAR_HILLS, 4.2);

    // The plain, in three bands of grass.
    const groundBand = Math.ceil((height - horizon) / GROUND.length);
    GROUND.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, horizon + 2 + i * groundBand, width, groundBand + 1);
    });
    // Graves and dead trees along the bottom, away from the centre.
    const slots = Math.max(4, Math.floor(width / 70));
    for (let i = 0; i < slots; i++) {
      const prop = props[i % props.length];
      const t = (i + 0.5) / slots;
      if (Math.abs(t - 0.5) < 0.16) continue; // keep the middle clear for the menu
      const x = Math.round(t * width + (hash(i) - 0.5) * 24);
      const y = Math.round(horizon + 10 + hash(i + 9) * (height - horizon - 24));
      ctx.drawImage(prop, x - (prop.width >> 1), y - prop.height);
    }
    return canvas;
  }

  return {
    /**
     * @param {CanvasRenderingContext2D} ctx buffer
     * @param {number} width
     * @param {number} height
     * @param {number} time s since the screen opened
     */
    draw(ctx, width, height, time) {
      if (!backdrop || size.width !== width || size.height !== height) {
        backdrop = buildBackdrop(width, height);
        size = { width, height };
      }
      ctx.drawImage(backdrop, 0, 0);
      const horizon = Math.round(height * 0.64);

      // Twinkling stars, never over the moon.
      const count = Math.round((width * horizon) / 900);
      for (let i = 0; i < count; i++) {
        const x = Math.floor(hash(i) * width);
        const y = Math.floor(hash(i + 500) * (horizon - 20));
        const twinkle = Math.sin(time * (1 + hash(i + 900) * 2) + i) > -0.3;
        if (!twinkle) continue;
        ctx.fillStyle = STAR_COLORS[i % STAR_COLORS.length];
        ctx.fillRect(x, y, 1, 1);
      }

      // A few bats crossing the sky, slowly.
      for (let i = 0; i < 3; i++) {
        const speed = 14 + i * 5;
        const span = width + 80;
        const x = Math.round(((time * speed + i * 160) % span) - 40);
        const y = Math.round(height * (0.16 + i * 0.09) + Math.sin(time * 2 + i) * 4);
        const frame = batFrames[frameIndex(batFrames, time + i, 8)];
        ctx.drawImage(frame, x - (frame.width >> 1), y - (frame.height >> 1));
      }

      // Mist drifting over the plain.
      ctx.fillStyle = 'rgba(201, 195, 230, 0.05)';
      for (let i = 0; i < 4; i++) {
        const y = horizon - 6 + i * 9;
        const offset = Math.round(Math.sin(time * 0.2 + i * 1.7) * 30);
        ctx.fillRect(offset - 40, y, width + 80, 5 + (i % 2) * 3);
      }
    },
  };
}
