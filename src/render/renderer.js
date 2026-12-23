// Rendu d'une image : le jeu est dessiné dans un petit tampon (≈ 480 × 270),
// puis agrandi d'un facteur entier sur le canvas de la page, sans lissage.

import { cameraOrigin } from './camera.js';
import { context2d, createCanvas, toCanvas, toFlippedCanvas } from './images.js';
import { createLighting } from './lighting.js';
import { fillCircle, strokeCircle } from './shapes.js';
import { createTerrainRenderer } from './terrain.js';
import { computeViewport } from './viewport.js';
import { frameIndex } from '../sprites/character.js';
import { buildLys } from '../sprites/lys.js';
import { SHADOW } from '../sprites/props.js';

const byDepth = (a, b) => a.y - b.y || a.x - b.x;

export function createRenderer(canvas, { config, ambience, terrain, seed, characterStyle }) {
  const display = context2d(canvas, { alpha: false });
  const terrainRenderer = createTerrainRenderer({
    seed,
    terrain,
    chunkSize: config.world.chunkSize,
    cacheSize: config.world.chunkCacheSize,
  });
  const lighting = createLighting(seed, ambience);
  const shadow = toCanvas(SHADOW);

  let buffer = null;
  let ctx = null;
  let viewport = { zoom: 1, width: 1, height: 1 };
  let dpr = 1;
  let rect = { left: 0, top: 0, width: 1, height: 1 };
  let character = buildLys(characterStyle);

  const origin = { x: 0, y: 0, playerX: 0, playerY: 0 };
  const view = { x: 0, y: 0, width: 0, height: 0 };
  const playerItem = { type: 'player', x: 0, y: 0 };
  const drawList = [];

  function resize() {
    dpr = window.devicePixelRatio || 1;
    const cssWidth = window.innerWidth;
    const cssHeight = window.innerHeight;
    viewport = computeViewport(Math.round(cssWidth * dpr), Math.round(cssHeight * dpr), config.view);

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
    display.imageSmoothingEnabled = false; // remis à zéro quand la taille change
    rect = canvas.getBoundingClientRect();

    lighting.resize(viewport.width, viewport.height);
  }

  function drawPlayer(player, x, y) {
    const animation = player.moving ? character.animations.walk : character.animations.idle;
    const fps = player.moving ? config.animation.walkFps : config.animation.idleFps;
    const image = animation[frameIndex(animation, player.animTime, fps)];
    const right = player.facing >= 0;
    const sprite = right ? toCanvas(image) : toFlippedCanvas(image);
    const anchorX = right ? character.anchor.x : character.size - character.anchor.x;
    ctx.drawImage(sprite, x - anchorX, y - character.anchor.y);
  }

  const lightPoint = { x: 0, y: 0 };
  function lightPosition(player, x, y) {
    const light = character.light;
    if (!light) return null;
    const dx = light.x - character.anchor.x;
    lightPoint.x = x + (player.facing >= 0 ? dx : -dx);
    lightPoint.y = y + light.y - character.anchor.y;
    return lightPoint;
  }

  return {
    resize,

    setCharacterStyle(styleId) {
      character = buildLys(styleId);
    },

    get viewport() {
      return viewport;
    },

    get cachedChunks() {
      return terrainRenderer.cachedChunks;
    },

    /** Convertit une position à l'écran (px CSS) en pixels du tampon de jeu. */
    clientToBuffer(clientX, clientY) {
      return {
        x: ((clientX - rect.left) / rect.width) * viewport.width,
        y: ((clientY - rect.top) / rect.height) * viewport.height,
      };
    },

    /** Taille d'une longueur CSS en pixels du tampon de jeu. */
    cssToBuffer(length) {
      return (length * dpr) / viewport.zoom;
    },

    /**
     * @param {object} game
     * @param {object} camera
     * @param {number} alpha interpolation entre les deux derniers pas
     * @param {object} [overlay] { joystick, hitbox }
     */
    render(game, camera, alpha, overlay = {}) {
      const player = game.player;
      const width = viewport.width;
      const height = viewport.height;
      cameraOrigin(camera, player, alpha, width, height, origin);
      view.x = origin.x;
      view.y = origin.y;
      view.width = width;
      view.height = height;

      ctx.fillStyle = ambience.background;
      ctx.fillRect(0, 0, width, height);
      terrainRenderer.drawGround(ctx, view);

      const px = origin.playerX - origin.x;
      const py = origin.playerY - origin.y;
      ctx.drawImage(shadow, px - (shadow.width >> 1), py - (shadow.height >> 1) + ambience.shadowOffsetY);

      // Tri en profondeur : ce qui est plus bas à l'écran passe devant.
      drawList.length = 0;
      for (const prop of terrainRenderer.collectProps(view)) drawList.push(prop);
      playerItem.x = origin.playerX;
      playerItem.y = origin.playerY;
      drawList.push(playerItem);
      drawList.sort(byDepth);
      for (const item of drawList) {
        if (item === playerItem) drawPlayer(player, px, py);
        else terrainRenderer.drawProp(ctx, item, origin.x, origin.y);
      }

      lighting.drawFog(ctx, origin.x, origin.y, width, height, game.time);
      const light = lightPosition(player, px, py);
      if (light) lighting.drawGlow(ctx, light.x, light.y);
      lighting.drawVignette(ctx);

      if (overlay.hitbox) {
        ctx.fillStyle = '#5ce1e6';
        strokeCircle(ctx, px, py + player.hitbox.offsetY, player.hitbox.radius);
        ctx.fillRect(px, py, 1, 1);
      }

      const stick = overlay.joystick;
      if (stick?.active) {
        const base = this.clientToBuffer(stick.originX, stick.originY);
        const knob = this.clientToBuffer(stick.knobX, stick.knobY);
        const radius = this.cssToBuffer(stick.radius);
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

      display.drawImage(buffer, 0, 0, canvas.width, canvas.height);
    },
  };
}
