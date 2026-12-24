// Sprite gallery (sprites.html): judge the art outside the game.

import { AMBIENCE } from '../config/ambience.js';
import { ENGINE } from '../config/engine.js';
import { FEEL } from '../config/feel.js';
import { TERRAIN } from '../data/terrain.js';
import { TEXTS } from '../data/texts.js';
import { context2d, toCanvas, toFlippedCanvas } from '../render/images.js';
import { createAtmosphere } from '../render/passes/atmosphere.js';
import { createGroundPass } from '../render/passes/ground.js';
import {
  animatedEffect,
  digitSprites,
  effectSprite,
  eliteSprite,
  enemySprite,
  enemySpriteIds,
  heroSprite,
  heroSpriteIds,
  iconIds,
  iconSprite,
  projectileSprite,
  tintedSprite,
  worldSprite,
} from '../sprites/index.js';
import { frameIndex } from '../sprites/lib/character.js';
import { DETAILS, PROPS, SHADOW } from '../sprites/world/props.js';
import { SHRINE_KINDS, shrineImage } from '../sprites/world/shrines.js';

const HERO_IDS = heroSpriteIds();

const T = TEXTS.gallery;
const { walkFps, idleFps } = FEEL.animation;
const animated = []; // called every frame with the elapsed time

document.title = `${T.title} · ${TEXTS.title}`;
document.querySelector('[data-text="title"]').textContent = T.title;
document.querySelector('[data-text="intro"]').textContent = T.intro;
document.querySelector('[data-text="background"]').textContent = T.background;
document.querySelector('[data-text="props"]').textContent = T.props;
document.querySelector('[data-text="enemies"]').textContent = T.enemies;
document.querySelector('[data-text="icons"]').textContent = T.icons;
document.querySelector('[data-text="projectiles"]').textContent = T.projectiles;
document.querySelector('[data-text="inContext"]').textContent = T.inContext;

/** Canvas enlarged by an integer factor, without smoothing. */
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

// ─── The heroes ──────────────────────────────────────────────────────────────

const styles = document.getElementById('styles');
for (const id of HERO_IDS) {
  const hero = heroSprite(id);
  const { name, title: description } = TEXTS.characters[id];
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <header>
      <span class="badge">${name[0]}</span>
      <div><h2>${name}</h2><p>${description}</p></div>
    </header>
    <div class="hero"></div>
    <div class="strip"></div>
    <div class="sizes"></div>
    <a class="button" href="./index.html?debug=1&amp;hero=${id}">${T.tryInGame}</a>
  `;
  styles.append(card);

  // Large preview: alternates walking (turning around) and idling.
  const preview = pixelCanvas(32, 32, 8);
  card.querySelector('.hero').append(preview.canvas);
  animated.push((t) => {
    const cycle = t % 6;
    const walking = cycle < 4;
    const anim = walking ? hero.animations.walk : hero.animations.idle;
    const frame = anim[frameIndex(anim, t, walking ? walkFps : idleFps)];
    drawScaled(preview.ctx, frame, 8, walking && cycle >= 2);
  });

  // Every frame, ×4
  const strip = card.querySelector('.strip');
  const frames = [
    ...hero.animations.idle.map((f, i) => [f, `${T.idle} ${i + 1}`]),
    ...hero.animations.walk.map((f, i) => [f, `${T.walk} ${i + 1}`]),
  ];
  for (const [frame, label] of frames) {
    const c = pixelCanvas(32, 32, 4);
    drawScaled(c.ctx, frame, 4);
    strip.append(figure(c.canvas, label));
  }

  // Real sizes: ×1, ×2, ×3 (720p screen), ×4 (1080p screen)
  const sizes = card.querySelector('.sizes');
  for (const scale of [1, 2, 3, 4]) {
    const c = pixelCanvas(32, 32, scale);
    sizes.append(figure(c.canvas, `×${scale}`));
    animated.push((t) => {
      const frame = hero.animations.walk[frameIndex(hero.animations.walk, t, walkFps)];
      drawScaled(c.ctx, frame, scale);
    });
  }
}

// ─── In context: the three heroes on the actual plain ──────────────────────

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
  const actors = HERO_IDS.map((id, i) => ({ hero: heroSprite(id), x: 40 + i * 60, y: 54 + (i % 2) * 22, phase: i * 1.3 }));
  document.getElementById('scene').append(figure(scene.canvas, HERO_IDS.map((id) => TEXTS.characters[id].name).join(' · ')));

  animated.push((t) => {
    terrain.drawGround(bctx, view);
    for (const a of actors) {
      const offset = Math.sin(t * 0.8 + a.phase) * 18;
      const vx = Math.cos(t * 0.8 + a.phase);
      const walking = Math.abs(vx) > 0.15;
      const anim = walking ? a.hero.animations.walk : a.hero.animations.idle;
      const frame = anim[frameIndex(anim, t + a.phase, walking ? walkFps : idleFps)];
      const flip = vx < 0;
      const x = Math.round(a.x + offset);
      bctx.drawImage(shadow, x - (shadow.width >> 1), a.y - 2);
      bctx.drawImage(flip ? toFlippedCanvas(frame) : toCanvas(frame), x - 16, a.y - a.hero.anchor.y);
      if (a.hero.light) {
        const lx = a.hero.light.x - a.hero.anchor.x;
        lighting.drawGlow(bctx, x + (flip ? -lx : lx), a.y + a.hero.light.y - a.hero.anchor.y);
      }
    }
    lighting.drawVignette(bctx);
    scene.ctx.drawImage(buffer, 0, 0, width * scale, height * scale);
  });
}

// ─── Enemies and effects ────────────────────────────────────────────────────

const enemies = document.getElementById('enemies');
const BOSSES = ['countess', 'vorgath', 'vorgathGlow'];
for (const id of enemySpriteIds().filter((id) => !BOSSES.includes(id))) {
  const sprite = enemySprite(id);
  const name = TEXTS.enemies[id] ?? id;
  const scale = sprite.size > 16 ? 4 : 6;
  const live = pixelCanvas(sprite.size, sprite.size, scale);
  enemies.append(figure(live.canvas, name));
  animated.push((t) => {
    const anim = sprite.animations.walk;
    drawScaled(live.ctx, anim[frameIndex(anim, t, walkFps)], scale);
  });
  const hit = pixelCanvas(sprite.size, sprite.size, scale);
  drawScaled(hit.ctx, sprite.flashAnimations.walk[0], scale);
  enemies.append(figure(hit.canvas, `${name} · ${T.hit}`));
  // Special poses (werewolf wind-up and charge, acolyte casting).
  for (const pose of Object.keys(sprite.animations).filter((k) => k !== 'walk' && k !== 'idle')) {
    const c = pixelCanvas(sprite.size, sprite.size, scale);
    enemies.append(figure(c.canvas, `${name} · ${T.poses[pose] ?? pose}`));
    animated.push((t) => {
      const anim = sprite.animations[pose];
      drawScaled(c.ctx, anim[frameIndex(anim, t, walkFps)], scale);
    });
  }
}

// Status tints (EXTENSION_V1-5.md §2), on a ghoul: burning and poison flicker.
{
  const sprite = enemySprite('ghoul');
  const tints = AMBIENCE.statusTints;
  const looks = {
    slowed: () => tintedSprite(sprite, 'slowed', ...tints.slowed),
    frozen: () => tintedSprite(sprite, 'frozen', ...tints.frozen),
    burning: (t) => {
      const strong = Math.floor(t * tints.burnFlicker) % 2 === 0;
      return tintedSprite(sprite, strong ? 'burning' : 'burningLow', ...tints.burning[strong ? 0 : 1]);
    },
    poisoned: (t) => {
      const strong = Math.floor(t * tints.poisonPulse * 2) % 2 === 0;
      return tintedSprite(sprite, strong ? 'poisoned' : 'poisonedLow', ...tints.poisoned[strong ? 0 : 1]);
    },
  };
  for (const [status, look] of Object.entries(looks)) {
    const c = pixelCanvas(sprite.size, sprite.size, 4);
    enemies.append(figure(c.canvas, `${TEXTS.enemies.ghoul} · ${T.statuses[status]}`));
    animated.push((t) => {
      const tinted = look(t);
      const anim = status === 'frozen' ? tinted.animations.idle : tinted.animations.walk;
      drawScaled(c.ctx, anim[status === 'frozen' ? 0 : frameIndex(anim, t, walkFps)], 4);
    });
  }
}

// Vorgath, 64 × 64: every pose, then walking with his chains red-hot.
{
  const sprite = enemySprite('vorgath');
  const glowing = enemySprite('vorgathGlow');
  const poses = ['idle', 'walk', 'crouch', 'leap', 'rest', 'chains', 'howl'];
  for (const name of [...poses, 'glow']) {
    const c = pixelCanvas(sprite.size, sprite.size, 3);
    const label = name === 'idle' ? T.idle : name === 'walk' ? T.walk : name === 'glow' ? T.vorgathGlow : T.poses[name];
    enemies.append(figure(c.canvas, `${TEXTS.vorgath.name} · ${label}`));
    animated.push((t) => {
      const anim = name === 'glow' ? glowing.animations.walk : sprite.animations[name];
      drawScaled(c.ctx, anim[frameIndex(anim, t, name === 'idle' ? 2 : walkFps)], 3);
    });
  }
}

// The Countess, 64 × 64: her four animations.
{
  const sprite = enemySprite('countess');
  for (const name of ['idle', 'walk', 'cast', 'spin']) {
    const c = pixelCanvas(sprite.size, sprite.size, 3);
    const label = name === 'idle' ? T.idle : name === 'walk' ? T.walk : T.poses[name];
    enemies.append(figure(c.canvas, `${TEXTS.boss.name} · ${label}`));
    animated.push((t) => {
      const anim = sprite.animations[name];
      const flip = name === 'spin' && Math.floor(t * 10) % 2 === 1;
      drawScaled(c.ctx, anim[frameIndex(anim, t, name === 'idle' ? 2 : walkFps)], 3, flip);
    });
  }
}

// Elites: ×2 with a gold outline, shown at 2× like the game does.
for (const id of ['ghoul', 'acolyte', 'werewolf']) {
  const sprite = eliteSprite(id);
  const live = pixelCanvas(sprite.size, sprite.size, 2);
  enemies.append(figure(live.canvas, `${TEXTS.enemies[id]} · ${T.elite}`));
  animated.push((t) => {
    const anim = sprite.animations.walk;
    drawScaled(live.ctx, anim[frameIndex(anim, t, walkFps)], 2);
  });
}
{
  const orb = effectSprite('lightOrb');
  const c = pixelCanvas(orb.width, orb.height, 8);
  drawScaled(c.ctx, orb, 8);
  enemies.append(figure(c.canvas, TEXTS.weapons.lightOrbs.name));
  for (const style of ['normal', 'crit', 'hurt', 'heal', 'xp']) {
    const digits = digitSprites(style);
    const text = style === 'xp' ? 'NV 12' : style === 'heal' ? '+30' : '1234567890';
    const c2 = pixelCanvas(text.length * 4 + 1, 7, 5);
    let x = 0;
    for (const ch of text) {
      if (ch !== ' ') c2.ctx.drawImage(toCanvas(digits[ch]), x * 5, 0, digits[ch].width * 5, digits[ch].height * 5);
      x += ch === ' ' ? 3 : digits[ch].width - 1;
    }
    enemies.append(figure(c2.canvas, T.digits[style]));
  }
}

// ─── Icons, projectiles, gems ───────────────────────────────────────────────

{
  const names = { ...TEXTS.weapons, ...TEXTS.passives, heal: TEXTS.levelUp.heal };
  const icons = document.getElementById('icons');
  for (const id of iconIds()) {
    const image = iconSprite(id);
    const c = pixelCanvas(16, 16, 4);
    drawScaled(c.ctx, image, 4);
    icons.append(figure(c.canvas, names[id]?.name ?? id));
  }

  const projectiles = document.getElementById('projectiles');
  const potion = TEXTS.weapons.botchedPotion.name;
  const projectileNames = {
    fireball: TEXTS.weapons.fireball.name,
    frostDagger: TEXTS.weapons.frostDagger.name,
    potionFire: `${potion} · ${T.elements.fire}`,
    potionIce: `${potion} · ${T.elements.ice}`,
    potionLightning: `${potion} · ${T.elements.lightning}`,
    potionPoison: `${potion} · ${T.elements.poison}`,
    kunai: TEXTS.weapons.kunai.name,
    wisp: TEXTS.weapons.wisps.name,
  };
  for (const [id, name] of Object.entries(projectileNames)) {
    const sprite = projectileSprite(id);
    const size = sprite.frames[0][0].width;
    const c = pixelCanvas(size, size, 6);
    projectiles.append(figure(c.canvas, name));
    // Turns slowly through the 16 pre-rotated directions.
    animated.push((t) => {
      const frames = sprite.frames[Math.floor(t * 2) % sprite.steps];
      drawScaled(c.ctx, frames[Math.floor(t * 12) % frames.length], 6);
    });
  }
  // The grumpy cloud, and its flash when it strikes.
  for (const id of ['cloud', 'cloudFlash']) {
    const image = effectSprite(id);
    const c = pixelCanvas(image.width, image.height, 5);
    drawScaled(c.ctx, image, 5);
    projectiles.append(figure(c.canvas, T[id]));
  }
  // Lys's falling star and swinging bell.
  {
    const image = effectSprite('star');
    const c = pixelCanvas(image.width, image.height, 6);
    drawScaled(c.ctx, image, 6);
    projectiles.append(figure(c.canvas, TEXTS.weapons.starfall.name));
    const frames = animatedEffect('bell');
    const b = pixelCanvas(frames[0].width, frames[0].height, 6);
    projectiles.append(figure(b.canvas, TEXTS.weapons.holyBell.name));
    animated.push((t) => drawScaled(b.ctx, frames[Math.floor(t * 6) % frames.length], 6));
  }
  for (const id of ['gemSmall', 'gemMedium', 'gemLarge']) {
    const image = effectSprite(id);
    const c = pixelCanvas(image.width, image.height, 6);
    drawScaled(c.ctx, image, 6);
    projectiles.append(figure(c.canvas, T.gems[id]));
  }
  // Items dropped by enemies, and the bubble shield around the hero.
  for (const id of ['healSmall', 'healLarge', 'bubble', 'moonMagnet', 'shieldBubble']) {
    const image = effectSprite(id);
    const c = pixelCanvas(image.width, image.height, 6);
    drawScaled(c.ctx, image, 6);
    projectiles.append(figure(c.canvas, T.drops[id]));
  }
  // Night: blood bolts, chest, clock icons.
  for (const id of ['bloodShot', 'bloodShotLarge', 'chest']) {
    const frames = animatedEffect(id);
    const c = pixelCanvas(frames[0].width, frames[0].height, 6);
    projectiles.append(figure(c.canvas, T.night[id]));
    animated.push((t) => drawScaled(c.ctx, frames[Math.floor(t * (id === 'chest' ? 1.5 : 8)) % frames.length], 6));
  }
  for (const id of ['moon', 'bloodMoon', 'sun', 'pointer', 'bossPointer']) {
    const image = effectSprite(id);
    const c = pixelCanvas(image.width, image.height, 6);
    drawScaled(c.ctx, image, 6);
    projectiles.append(figure(c.canvas, T.night[id]));
  }
}

// ─── Decor ──────────────────────────────────────────────────────────────────

const props = document.getElementById('props');
for (const [name, def] of [...Object.entries(PROPS), ...Object.entries(DETAILS).map(([k, v]) => [k, { image: v }])]) {
  const c = pixelCanvas(def.image.width, def.image.height, 4);
  drawScaled(c.ctx, def.image, 4);
  props.append(figure(c.canvas, name));
}
// The title screen: the Countess's castle and the moon.
for (const id of ['castle', 'moon']) {
  const image = worldSprite(id);
  const c = pixelCanvas(image.width, image.height, 3);
  drawScaled(c.ctx, image, 3);
  props.append(figure(c.canvas, T.world[id]));
}

// ─── Shrines: lit while they wait, put out once used ─────────────────────────

const shrines = document.getElementById('shrines');
document.querySelector('[data-text="shrines"]').textContent = T.shrines;
for (const kind of SHRINE_KINDS) {
  for (const lit of [true, false]) {
    const image = shrineImage(kind, lit);
    const c = pixelCanvas(image.width, image.height, 3);
    drawScaled(c.ctx, image, 3);
    shrines.append(figure(c.canvas, `${TEXTS.shrines.names[kind]} · ${lit ? T.shrineLit : T.shrineOut}`));
  }
}

// ─── Background ─────────────────────────────────────────────────────────────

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
