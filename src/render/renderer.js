// Frame orchestration. The scene is drawn into a small buffer (≈ 480 × 270),
// then upscaled onto the page canvas by an integer factor, without smoothing.
// Each visual layer lives in its own pass under render/passes/.

import { heroSprite } from '../sprites/index.js';
import { cameraOrigin } from './camera.js';
import { context2d, createCanvas } from './images.js';
import { createAtmosphere } from './passes/atmosphere.js';
import { createEntityPass } from './passes/entities.js';
import { createGroundPass } from './passes/ground.js';
import { fillCircle, strokeCircle } from './shapes.js';
import { computeViewport } from './viewport.js';

/**
 * @param {HTMLCanvasElement} canvas page canvas
 * @param {object} options
 * @param {object} options.engine   config/engine.js
 * @param {object} options.feel     config/feel.js
 * @param {object} options.ambience config/ambience.js
 * @param {object} options.terrain  data/terrain.js
 * @param {number} options.seed
 * @param {string} options.heroStyle sprite style of the hero
 */
export function createRenderer(canvas, { engine, feel, ambience, terrain, seed, heroStyle }) {
  const display = context2d(canvas, { alpha: false });
  const ground = createGroundPass({
    seed,
    terrain,
    chunkSize: engine.world.chunkSize,
    cacheSize: engine.world.chunkCacheSize,
  });
  const entities = createEntityPass({ ground, feel, shadowOffsetY: ambience.shadowOffsetY });
  const atmosphere = createAtmosphere(seed, ambience);

  let buffer = null;
  let ctx = null;
  let viewport = { zoom: 1, width: 1, height: 1 };
  let dpr = 1;
  let rect = { left: 0, top: 0, width: 1, height: 1 };
  let style = heroStyle;

  const origin = { x: 0, y: 0, playerX: 0, playerY: 0 };
  const view = { x: 0, y: 0, width: 0, height: 0 };
  const lightPoint = { x: 0, y: 0 };

  function clientToBuffer(clientX, clientY) {
    return {
      x: ((clientX - rect.left) / rect.width) * viewport.width,
      y: ((clientY - rect.top) / rect.height) * viewport.height,
    };
  }

  function cssToBuffer(length) {
    return (length * dpr) / viewport.zoom;
  }

  /** Where the hero's light comes from (staff orb), in buffer pixels. */
  function heroLight(player, sprite, x, y) {
    if (!sprite.light) return null;
    const dx = sprite.light.x - sprite.anchor.x;
    lightPoint.x = x + (player.facing >= 0 ? dx : -dx);
    lightPoint.y = y + sprite.light.y - sprite.anchor.y;
    return lightPoint;
  }

  function drawJoystick(stick) {
    const base = clientToBuffer(stick.originX, stick.originY);
    const knob = clientToBuffer(stick.knobX, stick.knobY);
    const radius = cssToBuffer(stick.radius);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#1b1a3a';
    fillCircle(ctx, base.x, base.y, radius);
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#4a5a8c';
    strokeCircle(ctx, base.x, base.y, radius);
    ctx.fillStyle = '#fff3c4';
    fillCircle(ctx, knob.x, knob.y, Math.max(3, radius * 0.38));
    ctx.globalAlpha = 1;
  }

  return {
    resize() {
      dpr = window.devicePixelRatio || 1;
      const cssWidth = window.innerWidth;
      const cssHeight = window.innerHeight;
      viewport = computeViewport(Math.round(cssWidth * dpr), Math.round(cssHeight * dpr), engine.view);

      buffer = createCanvas(viewport.width, viewport.height);
      ctx = context2d(buffer, { alpha: false });

      canvas.width = viewport.width * viewport.zoom;
      canvas.height = viewport.height * viewport.zoom;
      const cssCanvasWidth = canvas.width / dpr;
      const cssCanvasHeight = canvas.height / dpr;
      canvas.style.width = `${cssCanvasWidth}px`;
      canvas.style.height = `${cssCanvasHeight}px`;
      canvas.style.left = `${Math.floor((cssWidth - cssCanvasWidth) / 2)}px`;
      canvas.style.top = `${Math.floor((cssHeight - cssCanvasHeight) / 2)}px`;
      display.imageSmoothingEnabled = false; // reset whenever the size changes
      rect = canvas.getBoundingClientRect();

      atmosphere.resize(viewport.width, viewport.height);
    },

    setHeroStyle(value) {
      style = value;
    },

    get viewport() {
      return viewport;
    },

    clientToBuffer,
    cssToBuffer,

    /**
     * @param {object} game
     * @param {object} camera
     * @param {number} alpha interpolation between the last two steps
     * @param {object} [overlay] { joystick, hitbox }
     */
    render(game, camera, alpha, overlay = {}) {
      const player = game.player;
      cameraOrigin(camera, player, alpha, viewport.width, viewport.height, origin);
      view.x = origin.x;
      view.y = origin.y;
      view.width = viewport.width;
      view.height = viewport.height;

      ctx.fillStyle = ambience.background;
      ctx.fillRect(0, 0, view.width, view.height);
      ground.drawGround(ctx, view);

      const sprite = heroSprite(player.spriteId, style);
      entities.begin();
      entities.addActor(player, sprite, origin.playerX, origin.playerY);
      entities.draw(ctx, view);

      const px = origin.playerX - view.x;
      const py = origin.playerY - view.y;
      atmosphere.drawFog(ctx, view.x, view.y, view.width, view.height, game.time);
      const light = heroLight(player, sprite, px, py);
      if (light) atmosphere.drawGlow(ctx, light.x, light.y);
      atmosphere.drawVignette(ctx);

      if (overlay.hitbox) {
        ctx.fillStyle = '#5ce1e6';
        strokeCircle(ctx, px, py + player.hitbox.offsetY, player.hitbox.radius);
        ctx.fillRect(px, py, 1, 1);
      }
      if (overlay.joystick?.active) drawJoystick(overlay.joystick);

      display.drawImage(buffer, 0, 0, canvas.width, canvas.height);
    },
  };
}
