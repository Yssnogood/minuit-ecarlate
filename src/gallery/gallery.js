// Galerie des sprites (sprites.html) : pour juger les dessins hors du jeu.

import { AMBIENCE } from '../config/ambience.js';
import { ENGINE } from '../config/engine.js';
import { FEEL } from '../config/feel.js';
import { TERRAIN } from '../data/terrain.js';
import { TEXTS } from '../data/texts.js';
import { context2d, toCanvas, toFlippedCanvas } from '../render/images.js';
import { createAtmosphere } from '../render/passes/atmosphere.js';
import { createGroundPass } from '../render/passes/ground.js';
import { heroSprite, heroStyles } from '../sprites/index.js';
import { frameIndex } from '../sprites/lib/character.js';
import { DETAILS, PROPS, SHADOW } from '../sprites/world/props.js';

const LYS_STYLE_IDS = heroStyles('lys');
const buildLys = (style) => heroSprite('lys', style);

const T = TEXTS.gallery;
const { walkFps, idleFps } = FEEL.animation;
const animated = []; // fonctions appelées à chaque image avec le temps écoulé

document.title = `${T.title} · ${TEXTS.title}`;
document.querySelector('[data-text="title"]').textContent = T.title;
document.querySelector('[data-text="intro"]').textContent = T.intro;
document.querySelector('[data-text="choose"]').textContent = T.choose;
document.querySelector('[data-text="background"]').textContent = T.background;
document.querySelector('[data-text="props"]').textContent = T.props;
document.querySelector('[data-text="inContext"]').textContent = T.inContext;

/** Canvas agrandi d'un facteur entier, sans lissage. */
function pixelCanvas(width, height, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = context2d(canvas);
  return { canvas, ctx };
}

function drawScaled(ctx, image, scale, flip = false) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.drawImage(flip ? toFlippedCanvas(image) : toCanvas(image), 0, 0, image.width * scale, image.height * scale);
}

function figure(canvas, caption) {
  const el = document.createElement('figure');
  el.append(canvas);
  if (caption) {
    const cap = document.createElement('figcaption');
    cap.textContent = caption;
    el.append(cap);
  }
  return el;
}

// ─── Les trois styles de Lys ────────────────────────────────────────────────

const styles = document.getElementById('styles');
for (const id of LYS_STYLE_IDS) {
  const lys = buildLys(id);
  const { name, description } = TEXTS.lysStyles[id];
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <header>
      <span class="badge">${id}</span>
      <div><h2>${name}</h2><p>${description}</p></div>
    </header>
    <div class="hero"></div>
    <div class="strip"></div>
    <div class="sizes"></div>
    <a class="button" href="./index.html?debug=1&amp;lys=${id}">${T.tryInGame}</a>
  `;
  styles.append(card);

  // Grand aperçu : alterne marche (avec demi-tours) et repos.
  const hero = pixelCanvas(32, 32, 8);
  card.querySelector('.hero').append(hero.canvas);
  animated.push((t) => {
    const cycle = t % 6;
    const walking = cycle < 4;
    const anim = walking ? lys.animations.walk : lys.animations.idle;
    const frame = anim[frameIndex(anim, t, walking ? walkFps : idleFps)];
    drawScaled(hero.ctx, frame, 8, walking && cycle >= 2);
  });

  // Toutes les images, ×4
  const strip = card.querySelector('.strip');
  const frames = [
    ...lys.animations.idle.map((f, i) => [f, `${T.idle} ${i + 1}`]),
    ...lys.animations.walk.map((f, i) => [f, `${T.walk} ${i + 1}`]),
  ];
  for (const [frame, label] of frames) {
    const c = pixelCanvas(32, 32, 4);
    drawScaled(c.ctx, frame, 4);
    strip.append(figure(c.canvas, label));
  }

  // Tailles réelles : ×1, ×2, ×3 (écran 720p), ×4 (écran 1080p)
  const sizes = card.querySelector('.sizes');
  for (const scale of [1, 2, 3, 4]) {
    const c = pixelCanvas(32, 32, scale);
    sizes.append(figure(c.canvas, `×${scale}`));
    animated.push((t) => {
      const frame = lys.animations.walk[frameIndex(lys.animations.walk, t, walkFps)];
      drawScaled(c.ctx, frame, scale);
    });
  }
}

// ─── En situation : les trois sur la vraie plaine ──────────────────────────

{
  const width = 200;
  const height = 96;
  const scale = 3;
  const seed = 2024;
  const scene = pixelCanvas(width, height, scale);
  const buffer = document.createElement('canvas');
  buffer.width = width;
  buffer.height = height;
  const bctx = context2d(buffer);
  const terrain = createGroundPass({ seed, terrain: TERRAIN, chunkSize: ENGINE.world.chunkSize, cacheSize: 8 });
  const lighting = createAtmosphere(seed, AMBIENCE);
  lighting.resize(width, height);
  const view = { x: 300, y: 120, width, height };
  const shadow = toCanvas(SHADOW);
  const actors = LYS_STYLE_IDS.map((id, i) => ({ lys: buildLys(id), x: 40 + i * 60, y: 54 + (i % 2) * 22, phase: i * 1.3 }));
  document.getElementById('scene').append(figure(scene.canvas, LYS_STYLE_IDS.join(' · ')));

  animated.push((t) => {
    terrain.drawGround(bctx, view);
    for (const a of actors) {
      const offset = Math.sin(t * 0.8 + a.phase) * 18;
      const vx = Math.cos(t * 0.8 + a.phase);
      const walking = Math.abs(vx) > 0.15;
      const anim = walking ? a.lys.animations.walk : a.lys.animations.idle;
      const frame = anim[frameIndex(anim, t + a.phase, walking ? walkFps : idleFps)];
      const flip = vx < 0;
      const x = Math.round(a.x + offset);
      bctx.drawImage(shadow, x - (shadow.width >> 1), a.y - 2);
      bctx.drawImage(flip ? toFlippedCanvas(frame) : toCanvas(frame), x - 16, a.y - a.lys.anchor.y);
      const lx = a.lys.light.x - a.lys.anchor.x;
      lighting.drawGlow(bctx, x + (flip ? -lx : lx), a.y + a.lys.light.y - a.lys.anchor.y);
    }
    lighting.drawVignette(bctx);
    scene.ctx.drawImage(buffer, 0, 0, width * scale, height * scale);
  });
}

// ─── Décor ──────────────────────────────────────────────────────────────────

const props = document.getElementById('props');
for (const [name, def] of [...Object.entries(PROPS), ...Object.entries(DETAILS).map(([k, v]) => [k, { image: v }])]) {
  const c = pixelCanvas(def.image.width, def.image.height, 4);
  drawScaled(c.ctx, def.image, 4);
  props.append(figure(c.canvas, name));
}

// ─── Fond ───────────────────────────────────────────────────────────────────

for (const button of document.querySelectorAll('[data-bg]')) {
  button.addEventListener('click', () => {
    document.body.dataset.bg = button.dataset.bg;
    for (const b of document.querySelectorAll('[data-bg]')) b.classList.toggle('active', b === button);
  });
}

// ─── Animation ──────────────────────────────────────────────────────────────

const start = performance.now();
function tick(now) {
  const t = Math.max(0, now - start) / 1000;
  for (const draw of animated) draw(t);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
