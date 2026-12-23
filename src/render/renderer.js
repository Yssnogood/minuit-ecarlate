// Frame orchestration. The scene is drawn into a small buffer (≈ 480 × 270),
// then upscaled onto the page canvas by an integer factor, without smoothing.
// Each visual layer lives in its own pass under render/passes/.

import { enemySprite, heroSprite } from '../sprites/index.js';
import { cameraOrigin } from './camera.js';
import { context2d, createCanvas } from './images.js';
import { createAtmosphere } from './passes/atmosphere.js';
import { createEffects } from './passes/effects.js';
import { createEntityPass } from './passes/entities.js';
import { createGroundPass } from './passes/ground.js';
import { createHud } from './passes/hud.js';
import { createPickupPass } from './passes/pickups.js';
import { createPowerPass } from './passes/powers.js';
import { fillCircle, strokeCircle } from './shapes.js';
import { computeViewport } from './viewport.js';

/**
 * @param {HTMLCanvasElement} canvas page canvas
 * @param {object} options
 * @param {object} options.engine   config/engine.js
 * @param {object} options.feel     config/feel.js
 * @param {object} options.ambience config/ambience.js
 * @param {object} options.terrain  data/terrain.js
 * @param {Array}  options.gemTiers data/progression.js → gems.tiers
 * @param {number} options.seed
 * @param {string} options.heroStyle sprite style of the hero
 */
export function createRenderer(canvas, { engine, feel, ambience, terrain, gemTiers, seed, heroStyle }) {
  const display = context2d(canvas, { alpha: false });
  const effects = createEffects(ambience.effects);
  const powers = createPowerPass(ambience.orbGlow);
  const pickups = createPickupPass(gemTiers);
  const hud = createHud();
  // Seed-dependent passes, rebuilt for each new run by setSeed().
  let ground = null;
  let entities = null;
  let atmosphere = null;

  function build(runSeed) {
    ground = createGroundPass({
      seed: runSeed,
      terrain,
      chunkSize: engine.world.chunkSize,
      cacheSize: engine.world.chunkCacheSize,
    });
    entities = createEntityPass({ ground, feel, shadowOffsetY: ambience.shadowOffsetY });
    atmosphere = createAtmosphere(runSeed, ambience);
  }
  build(seed);

  let buffer = null;
  let ctx = null;
  let viewport = { zoom: 1, width: 1, height: 1 };
  let dpr = 1;
  let rect = { left: 0, top: 0, width: 1, height: 1 };
  let style = heroStyle;

  const origin = { x: 0, y: 0, playerX: 0, playerY: 0 };
  const view = { x: 0, y: 0, width: 0, height: 0 };
  const lightPoint = { x: 0, y: 0 };
  const actorOptions = { flash: false, shadow: 'normal', hidden: false };
  // Enemies are drawn if their feet are within the view plus this margin.
  const CULL_MARGIN = 40;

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

  function queueEnemies(game, alpha, frameTime) {
    const left = view.x - CULL_MARGIN;
    const right = view.x + view.width + CULL_MARGIN;
    const top = view.y - CULL_MARGIN;
    const bottom = view.y + view.height + CULL_MARGIN;
    for (const e of game.enemies.active) {
      const x = Math.round(e.prevX + (e.x - e.prevX) * alpha);
      const y = Math.round(e.prevY + (e.y - e.prevY) * alpha);
      if (x < left || x > right || y < top || y > bottom) continue;
      actorOptions.flash = e.flash > 0;
      actorOptions.shadow = e.def.tags.includes('flying') ? 'small' : 'normal';
      actorOptions.hidden = false;
      entities.addActor(e, enemySprite(e.def.sprite), x, y, actorOptions);
      // Burning enemies give off embers, frozen ones frost.
      if (e.burnTimer > 0 && effects.random() < frameTime * 10) effects.status(x, y - e.radius * 2, 'burn');
      if (e.slowTimer > 0 && effects.random() < frameTime * 5) effects.status(x, y - e.radius * 2 - 2, 'frost');
    }
  }

  /** Small health bar under the hero's feet. */
  function drawHealthBar(player, x, y) {
    const bar = ambience.healthBar;
    const ratio = Math.max(0, player.hp / player.maxHp);
    const left = x - (bar.width >> 1);
    const top = y + bar.offsetY;
    ctx.fillStyle = bar.back;
    ctx.fillRect(left - 1, top - 1, bar.width + 2, 4);
    ctx.fillStyle = ratio <= bar.lowThreshold ? bar.low : bar.fill;
    ctx.fillRect(left, top, Math.ceil(bar.width * ratio), 2);
  }

  function drawHitboxes(game, alpha) {
    ctx.fillStyle = '#ff6b8a';
    for (const e of game.enemies.active) {
      const x = Math.round(e.prevX + (e.x - e.prevX) * alpha) - view.x;
      const y = Math.round(e.prevY + (e.y - e.prevY) * alpha) - view.y;
      if (x < -CULL_MARGIN || x > view.width + CULL_MARGIN || y < -CULL_MARGIN || y > view.height + CULL_MARGIN) continue;
      strokeCircle(ctx, x, y - e.radius, e.radius);
    }
    ctx.fillStyle = '#5ce1e6';
    const player = game.player;
    const px = origin.playerX - view.x;
    const py = origin.playerY - view.y;
    strokeCircle(ctx, px, py + player.hitbox.offsetY, player.hitbox.radius);
    ctx.fillRect(px, py, 1, 1);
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

    /** New run: new plain, new fog, no leftover effects. */
    setSeed(runSeed) {
      build(runSeed);
      atmosphere.resize(viewport.width, viewport.height);
      effects.clear();
    },

    /** Feeds game events (hits, kills…) to the visual effects. */
    consume(events) {
      effects.consume(events);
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
     * @param {object} [overlay] { joystick, hitbox, frameTime }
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
      powers.drawGround(ctx, game, view, game.time);
      pickups.draw(ctx, game, view, alpha, game.time);

      const frameTime = overlay.frameTime ?? 0;
      effects.update(frameTime);

      const sprite = heroSprite(player.spriteId, style);
      entities.begin();
      // While invulnerable after a hit, the hero blinks.
      actorOptions.flash = false;
      actorOptions.shadow = player.alive ? 'normal' : 'none';
      actorOptions.hidden = !player.alive || (player.hurtTimer > 0 && Math.floor(player.hurtTimer * 15) % 2 === 1);
      entities.addActor(player, sprite, origin.playerX, origin.playerY, actorOptions);
      queueEnemies(game, alpha, frameTime);
      entities.draw(ctx, view);

      const px = origin.playerX - view.x;
      const py = origin.playerY - view.y;
      atmosphere.drawFog(ctx, view.x, view.y, view.width, view.height, game.time);
      if (player.alive) {
        const light = heroLight(player, sprite, px, py);
        if (light) atmosphere.drawGlow(ctx, light.x, light.y);
        powers.drawAir(ctx, game, origin.playerX, origin.playerY, view, alpha, game.time);
      }
      effects.draw(ctx, view);
      atmosphere.drawVignette(ctx);
      atmosphere.drawHurt(ctx, player.alive ? player.hurtTimer / game.rules.combat.invulnerability : 1);
      if (player.alive) drawHealthBar(player, px, py);
      hud.draw(ctx, game, view);

      if (overlay.hitbox) drawHitboxes(game, alpha);
      if (overlay.joystick?.active) drawJoystick(overlay.joystick);

      display.drawImage(buffer, 0, 0, canvas.width, canvas.height);
    },
  };
}
