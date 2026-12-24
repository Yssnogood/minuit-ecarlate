// Short-lived visual feedback driven by game events: death particles, hit
// sparks, floating numbers, lightning bolts, explosions, splashes, charge
// dust, chests. Pure
// decoration, owned by the renderer, so it never affects the simulation.

import { createPool } from '../../core/pool.js';
import { digitSprites } from '../../sprites/index.js';
import { toCanvas } from '../images.js';

const DEATH_COLORS = {
  bat: ['#54204a', '#7d2f4f', '#2a1430', '#ff8fb0'],
  ghoul: ['#78728f', '#a39db5', '#54204a', '#c6ff5a'],
  acolyte: ['#4a0d22', '#7a1832', '#eadcef', '#ff4d6a'],
  werewolf: ['#251c2e', '#463a52', '#6b5c78', '#ffd23f'],
  slime: ['#4a0a1c', '#8a1430', '#d0405a', '#ffc2cc'],
  slimeSmall: ['#4a0a1c', '#8a1430', '#d0405a'],
  gargoyle: ['#9a94ab', '#6c6782', '#45405c', '#ff4d6a'],
  necromancer: ['#231c30', '#433a58', '#e8e0d0', '#c08cff'],
  mimic: ['#d9a84e', '#8a4a2e', '#5a2e22', '#fff3c4'],
  spectre: ['#e4ecff', '#a8b8e0', '#9ff0ff'],
  armor: ['#d4d6ea', '#8e92ad', '#5a5f7e', '#7ad8ff'],
  stoneKnight: ['#cfc6b4', '#9c9384', '#6b6457', '#6e8a4a', '#ffb347'],
  vorgath: ['#2e2638', '#4a3f58', '#a597ad', '#ff2e4c'],
};
const BEAST_COLORS = ['#2e2638', '#4a3f58', '#a597ad', '#ff2e4c', '#a9b4c6'];
const MIST_COLORS = ['#8a8399', '#c9c2e0', '#5a5470'];
const STEEL_COLORS = ['#ffffff', '#d4d6ea', '#7ad8ff'];
const RAISE_COLORS = ['#c08cff', '#d6b8ff', '#433a58', '#e8e0d0'];
const GHOST_COLORS = ['#e4ecff', '#9ff0ff', '#a8b8e0'];
const ELITE_COLORS = ['#ffd166', '#fff3c4', '#d9a84e', '#ffffff'];
const DUST_COLORS = ['#5a5470', '#3d3852', '#8a8399'];
const CHEST_COLORS = ['#ffd166', '#fff3c4', '#d9a84e', '#5ce1e6'];
const ASH_COLORS = ['#5a5470', '#8a8399', '#ffb46a', '#3d3852'];
const BOSS_COLORS = ['#ff2e4c', '#b3122f', '#f4f0ff', '#ffd166', '#1c0d22'];
const SWARM_COLORS = ['#54204a', '#7d2f4f', '#2a1430'];
const SPARK_COLORS = ['#fff3c4', '#ffd166'];
const HERO_DEATH_COLORS = ['#fff3c4', '#ffd166', '#b3122f', '#e0405e'];
const FIRE_COLORS = ['#ff8a3d', '#ffd166', '#c2410c', '#fff3c4'];
const WATER_COLORS = ['#c8e6ff', '#5ca8e6', '#fff3c4'];
const EMBER_COLORS = ['#ff8a3d', '#ffd166'];
const FROST_COLORS = ['#c8e6ff', '#9be7ff'];
// Shrine lights (data/shrines.js): bright, pale.
const SHRINE_COLORS = {
  church: ['#ffd166', '#fff3c4', '#c9963e'],
  forge: ['#ff8a3d', '#ffd166', '#c2410c'],
  alchemy: ['#7ee05a', '#e8ffd0', '#2e7a2a'],
  altar: ['#ff2e4c', '#ffc2cc', '#7a1020'],
};
const STONE_DUST = ['#cfc6b4', '#9c9384', '#6b6457'];
const REVIVE_COLORS = ['#fff3c4', '#7ee05a', '#e8ffd0', '#ffd166'];
// Items dropped by enemies, by kind (heal, shield, magnet)
const ITEM_COLORS = {
  heal: ['#ff7aa8', '#fff0f6', '#ffd166'],
  shield: ['#9be7ff', '#ffffff', '#5fb8e8'],
  magnet: ['#a985ff', '#5ce1e6', '#ffffff'],
};
const SHOT_BREAK_COLORS = ['#ffe3e8', '#ffffff', '#ff8fa3'];
const POISON_COLORS = ['#7ee05a', '#c6ff5a'];
// Explosions and splashes by element or zone look.
const EXPLOSION = {
  fire: { ring: '#ffd166', colors: FIRE_COLORS },
  light: { ring: '#fff3c4', colors: ['#fff3c4', '#ffd166', '#ffffff', '#ffe9a8'] },
  ice: { ring: '#c8f0ff', colors: ['#e8fbff', '#9be7ff', '#5ca8e6', '#ffffff'] },
  lightning: { ring: '#d8ccff', colors: ['#f4f0ff', '#a48cff', '#d9ceff', '#ffd166'] },
  poison: { ring: '#c6ff5a', colors: ['#4fae3f', '#7ee05a', '#c6ff5a', '#2e5e2a'] },
};
const SPLASH = {
  holy: { ring: '#c8e6ff', colors: WATER_COLORS },
  blizzard: { ring: '#e8fbff', colors: ['#ffffff', '#e8fbff', '#9be7ff'] },
  poison: { ring: '#7ee05a', colors: ['#4fae3f', '#7ee05a', '#c6ff5a'] },
};
// Reactions: a ring and a burst in the reaction's colours.
const REACTION_FX = {
  thermalShock: { ring: '#fff0d8', colors: ['#ffffff', '#e8e4f0', '#ffb46a', '#9be7ff'], gravity: -0.6 },
  conduction: { ring: '#d8ccff', colors: ['#f4f0ff', '#a48cff', '#9be7ff'], gravity: 0 },
  toxicExplosion: { ring: '#c6ff5a', colors: POISON_COLORS, gravity: 0.3 },
};
const LEVEL_COLORS = ['#c8fbff', '#5ce1e6', '#ffd166', '#fff3c4'];
const BOLT_LIFE = 0.16;
const RING_LIFE = 0.28;
const BOLT_POINTS = 7; // points along a bolt, jagged in between

/**
 * @param {object} settings config/ambience.js → effects
 */
export function createEffects(settings) {
  let showNumbers = settings.damageNumbers; // player option
  const particles = createPool(() => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, color: '#fff', size: 1, gravity: 1 }));
  const numbers = createPool(() => ({ x: 0, y: 0, life: 0, text: '', style: 'normal' }));
  const bolts = createPool(() => ({ points: new Float32Array(BOLT_POINTS * 2), life: 0, small: false, conduction: false }));
  const rings = createPool(() => ({ x: 0, y: 0, radius: 0, life: 0, color: '#fff' }));
  const glyphCanvases = {};
  for (const style of ['normal', 'crit', 'hurt', 'heal']) {
    glyphCanvases[style] = Object.fromEntries(Object.entries(digitSprites(style)).map(([d, img]) => [d, toCanvas(img)]));
  }

  // Effects are not part of the replayable simulation: a tiny local generator
  // is enough and keeps the game's seeded RNG untouched.
  let seed = 0x2f6b9a1d;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  function particle(x, y, vx, vy, life, color, size = 1, gravity = 1) {
    const p = particles.acquire();
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.maxLife = p.life = life;
    p.color = color;
    p.size = size;
    p.gravity = gravity;
  }

  function burst(x, y, count, colors, speed, life, gravity = 1) {
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const v = speed * (0.4 + random() * 0.8);
      particle(
        x,
        y,
        Math.cos(angle) * v,
        Math.sin(angle) * v - speed * 0.4,
        life * (0.6 + random() * 0.6),
        colors[Math.floor(random() * colors.length)],
        random() < 0.3 ? 2 : 1,
        gravity,
      );
    }
  }

  function addNumber(x, y, text, style) {
    if (numbers.size >= settings.maxNumbers) return;
    const n = numbers.acquire();
    n.x = x + (random() - 0.5) * 6;
    n.y = y;
    n.text = text;
    n.style = style;
    n.life = settings.numberLife;
  }

  function addBolt(e) {
    const b = bolts.acquire();
    b.life = BOLT_LIFE;
    b.small = !!e.small;
    b.conduction = !!e.conduction;
    const dx = e.x2 - e.x1;
    const dy = e.y2 - e.y1;
    const length = Math.hypot(dx, dy) || 1;
    // Jagged path: points along the line, pushed sideways at random.
    const jitter = Math.min(6, length * 0.12);
    for (let i = 0; i < BOLT_POINTS; i++) {
      const t = i / (BOLT_POINTS - 1);
      const side = i === 0 || i === BOLT_POINTS - 1 ? 0 : (random() - 0.5) * 2 * jitter;
      b.points[i * 2] = e.x1 + dx * t + (-dy / length) * side;
      b.points[i * 2 + 1] = e.y1 + dy * t + (dx / length) * side;
    }
  }

  function addRing(x, y, radius, color) {
    const r = rings.acquire();
    r.x = x;
    r.y = y;
    r.radius = radius;
    r.life = RING_LIFE;
    r.color = color;
  }

  /** Pixel line (Bresenham), so bolts stay crisp. */
  function line(ctx, x0, y0, x1, y1) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      ctx.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  function drawBolt(ctx, b, view) {
    const fade = b.life / BOLT_LIFE;
    const p = b.points;
    // Lavender glow (offset copies), then a white core.
    ctx.globalAlpha = fade * 0.6;
    ctx.fillStyle = b.conduction ? '#6fd8ff' : '#a48cff';
    for (const [ox, oy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      for (let i = 0; i < BOLT_POINTS - 1; i++) {
        line(ctx, p[i * 2] - view.x + ox, p[i * 2 + 1] - view.y + oy, p[i * 2 + 2] - view.x + ox, p[i * 2 + 3] - view.y + oy);
      }
    }
    ctx.globalAlpha = fade;
    ctx.fillStyle = b.small ? '#d9ceff' : '#ffffff';
    for (let i = 0; i < BOLT_POINTS - 1; i++) {
      line(ctx, p[i * 2] - view.x, p[i * 2 + 1] - view.y, p[i * 2 + 2] - view.x, p[i * 2 + 3] - view.y);
    }
  }

  function drawRing(ctx, r, view) {
    const t = 1 - r.life / RING_LIFE;
    const radius = r.radius * (0.4 + 0.6 * t);
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = r.color;
    // Squashed circle of pixels (the ground is seen at an angle).
    const steps = Math.max(12, Math.round(radius * 3));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      ctx.fillRect(Math.round(r.x + Math.cos(a) * radius - view.x), Math.round(r.y + Math.sin(a) * radius * 0.7 - view.y), 1, 1);
    }
  }

  function drawNumber(ctx, n, x, y) {
    const glyphs = glyphCanvases[n.style];
    const w = n.text.length * 4 + 1; // 3 px glyphs, 1 px apart, plus outline
    let cx = Math.round(x - w / 2);
    for (const ch of n.text) {
      ctx.drawImage(glyphs[ch], cx, Math.round(y));
      cx += 4;
    }
  }

  return {
    /** Player option: damage numbers on hits (damage taken and heals always show). */
    setDamageNumbers(value) {
      showNumbers = value;
    },

    /** Turns new game events into effects. */
    consume(events) {
      for (const e of events) {
        switch (e.type) {
          case 'hit':
            burst(e.x, e.y, 2, SPARK_COLORS, 40, 0.25);
            if (showNumbers) addNumber(e.x, e.y - 4, String(e.value), e.crit ? 'crit' : 'normal');
            break;
          case 'kill':
            if (e.elite) {
              burst(e.x, e.y - 16, 30, DEATH_COLORS[e.enemy] ?? DEATH_COLORS.ghoul, 90, 0.8);
              burst(e.x, e.y - 16, 20, ELITE_COLORS, 70, 0.9, 0.3);
              addRing(e.x, e.y - 8, 34, '#ffd166');
            } else burst(e.x, e.y - 6, 9, DEATH_COLORS[e.enemy] ?? DEATH_COLORS.ghoul, 55, 0.5);
            break;
          case 'ash':
            // Turned to ash by the sunrise: grey flakes and a few embers, drifting up.
            burst(e.x, e.y - 8, e.elite ? 16 : 6, ASH_COLORS, 30, 0.9, -0.25);
            break;
          case 'swarmStart':
          case 'swarmEnd':
            burst(e.x, e.y, 18, SWARM_COLORS, 70, 0.5, 0.2);
            break;
          case 'bossSpawn':
            addRing(e.x, e.y - 14, 30, '#ff2e4c');
            break;
          case 'bossPhase':
            addRing(e.x, e.y - 20, 40, '#ff2e4c');
            burst(e.x, e.y - 24, 20, BOSS_COLORS, 60, 0.6, 0.3);
            break;
          case 'bossEnrage':
            addRing(e.x, e.y - 20, 48, '#ff2e4c');
            addRing(e.x, e.y - 20, 30, '#ffd166');
            break;
          case 'bossDefeated':
            burst(e.x, e.y - 28, 60, BOSS_COLORS, 110, 1.2, 0.4);
            addRing(e.x, e.y - 20, 50, '#ffd166');
            addRing(e.x, e.y - 20, 30, '#ff2e4c');
            break;
          case 'sunrise':
            addRing(e.x, e.y - 10, 26, '#fff3c4');
            break;
          case 'charge':
            burst(e.x, e.y, 10, DUST_COLORS, 45, 0.45, 0.2);
            break;
          // Version 1.5 enemies
          case 'split':
            burst(e.x, e.y - 4, 12, DEATH_COLORS.slime, 60, 0.5);
            break;
          case 'gargoyleWake':
            burst(e.x, e.y - 8, 14, DUST_COLORS, 50, 0.6, 0.3);
            break;
          case 'raise':
            burst(e.x, e.y - 2, 14, RAISE_COLORS, 40, 0.8, -0.4);
            addRing(e.x, e.y - 2, 10, '#c08cff');
            break;
          case 'necroCast':
            addRing(e.x, e.y - 20, 12, '#c08cff');
            break;
          case 'mimicWake':
            burst(e.x, e.y - 6, 12, CHEST_COLORS, 60, 0.5, 0.4);
            break;
          case 'spectreStrike':
            burst(e.x, e.y - 12, 10, GHOST_COLORS, 35, 0.5, -0.2);
            break;
          case 'clang':
            burst(e.x, e.y, 6, STEEL_COLORS, 70, 0.25, 0.6);
            break;
          // Vorgath, the Moon Beast
          case 'vorgathSpawn':
            addRing(e.x, e.y - 20, 36, '#ff2e4c');
            burst(e.x, e.y - 10, 16, MIST_COLORS, 40, 0.8, -0.2);
            break;
          case 'vorgathLeap':
            burst(e.x, e.y, 12, DUST_COLORS, 50, 0.45, 0.3);
            break;
          case 'vorgathQuake':
            addRing(e.x, e.y, e.radius, '#ff8a9a');
            addRing(e.x, e.y, Math.round(e.radius * 0.6), '#ffd166');
            burst(e.x, e.y, 22, DUST_COLORS, 80, 0.6, 0.4);
            break;
          case 'vorgathChains':
            burst(e.x, e.y - 20, 8, STEEL_COLORS, 60, 0.3, 0.5);
            break;
          case 'vorgathHowl':
            addRing(e.x, e.y, 18, '#ff2e4c');
            addRing(e.x, e.y, 32, '#ff8a9a');
            break;
          case 'vorgathWarn':
            addRing(e.x, e.y - 20, 30, '#ffd166');
            break;
          case 'vorgathVanish':
          case 'vorgathLeave':
            burst(e.x, e.y - 20, 30, MIST_COLORS, 35, 1.1, -0.3);
            break;
          case 'vorgathDefeated':
            burst(e.x, e.y - 28, 50, BEAST_COLORS, 100, 1.1, 0.4);
            addRing(e.x, e.y - 20, 46, '#ff2e4c');
            addRing(e.x, e.y - 20, 28, '#ffd166');
            break;
          // Shrines (version 1.5)
          case 'knightWake':
            burst(e.x, e.y - 12, 14, STONE_DUST, 45, 0.6, 0.3);
            addRing(e.x, e.y - 8, 10, '#ffb347');
            break;
          case 'ritualStart':
            addRing(e.x, e.y, 30, SHRINE_COLORS[e.kind][0]);
            addRing(e.x, e.y, 44, SHRINE_COLORS[e.kind][1]);
            break;
          case 'ritualDone':
            burst(e.x, e.y - 10, 24, SHRINE_COLORS[e.kind], 50, 0.9, -0.3);
            addRing(e.x, e.y, 44, SHRINE_COLORS[e.kind][1]);
            break;
          case 'boonTaken':
          case 'pactSealed':
            burst(e.x, e.y - 30, 40, SHRINE_COLORS[e.kind], 70, 1.1, -0.2);
            addRing(e.x, e.y, 24, SHRINE_COLORS[e.kind][0]);
            addRing(e.x, e.y, 48, SHRINE_COLORS[e.kind][1]);
            break;
          case 'altarRise':
            burst(e.x, e.y - 20, 24, DUST_COLORS, 60, 0.8, 0.3);
            addRing(e.x, e.y, 40, '#ff2e4c');
            break;
          case 'altarSink':
            burst(e.x, e.y - 20, 20, DUST_COLORS, 50, 0.8, 0.3);
            break;
          case 'revive':
            burst(e.x, e.y - 10, 30, REVIVE_COLORS, 60, 1, -0.4);
            addRing(e.x, e.y - 8, 20, '#7ee05a');
            addRing(e.x, e.y - 8, 34, '#fff3c4');
            break;
          case 'chestDrop':
            addRing(e.x, e.y - 4, 14, '#ffd166');
            break;
          // Dropped items, the bubble shield, broken bolts
          case 'itemDrop':
            if (e.item === 'magnet' || e.item === 'bubble') addRing(e.x, e.y - 6, 14, e.item === 'magnet' ? '#a985ff' : '#9be7ff');
            break;
          case 'itemPickup':
            burst(e.x, e.y - 6, 14, ITEM_COLORS[e.kind], 55, 0.6, -0.2);
            if (e.kind !== 'heal') addRing(e.x, e.y - 6, 30, ITEM_COLORS[e.kind][0]);
            break;
          case 'shieldHit':
            addRing(e.x, e.y - 10, 16, '#9be7ff');
            break;
          case 'shieldBreak':
          case 'shieldEnd':
            burst(e.x, e.y - 10, 16, ITEM_COLORS.shield, 60, 0.5, 0);
            break;
          case 'shotBreak':
            burst(e.x, e.y, 6, SHOT_BREAK_COLORS, 50, 0.3, 0);
            break;
          case 'chestOpen':
            burst(e.x, e.y - 6, 26, CHEST_COLORS, 75, 0.9, 0.3);
            addRing(e.x, e.y - 4, 24, '#ffd166');
            break;
          case 'hurt':
            addNumber(e.x, e.y, String(e.value), 'hurt');
            break;
          case 'heal':
            addNumber(e.x, e.y - 4, `+${e.value}`, 'heal');
            break;
          case 'death':
            burst(e.x, e.y - 10, 28, HERO_DEATH_COLORS, 70, 1.1);
            break;
          case 'bolt':
            addBolt(e);
            break;
          case 'explosion': {
            const look = EXPLOSION[e.element] ?? EXPLOSION.fire;
            addRing(e.x, e.y, e.radius, look.ring);
            burst(e.x, e.y, 14, look.colors, 70, 0.45, 0.4);
            break;
          }
          case 'splash': {
            const look = SPLASH[e.look] ?? SPLASH.holy;
            addRing(e.x, e.y, e.radius, look.ring);
            burst(e.x, e.y - 2, 8, look.colors, 45, 0.4);
            break;
          }
          case 'reaction': {
            const look = REACTION_FX[e.id];
            if (!look) break;
            addRing(e.x, e.y, 14, look.ring);
            burst(e.x, e.y, 12, look.colors, 60, 0.55, look.gravity);
            break;
          }
          case 'freeze':
            burst(e.x, e.y, 6, FROST_COLORS, 30, 0.4, 0.5);
            break;
          case 'levelUp':
            burst(e.x, e.y, 24, LEVEL_COLORS, 60, 0.8, 0.2);
            addRing(e.x, e.y + 10, 22, '#5ce1e6');
            break;
        }
      }
    },

    /** A small particle above a burning, chilled or poisoned enemy (called by the renderer). */
    status(x, y, kind) {
      const colors = kind === 'burn' ? EMBER_COLORS : kind === 'poison' ? POISON_COLORS : FROST_COLORS;
      const vy = kind === 'burn' ? -22 : kind === 'poison' ? -10 : 6;
      particle(x + (random() - 0.5) * 8, y, (random() - 0.5) * 6, vy, 0.45, colors[Math.floor(random() * 2)], 1, 0);
    },

    random,

    update(dt) {
      const list = particles.active;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.release(p);
          continue;
        }
        p.vy += settings.gravity * p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      const nums = numbers.active;
      for (let i = nums.length - 1; i >= 0; i--) {
        const n = nums[i];
        n.life -= dt;
        n.y -= settings.numberRise * dt;
        if (n.life <= 0) numbers.release(n);
      }
      bolts.releaseWhere((b) => (b.life -= dt) <= 0);
      rings.releaseWhere((r) => (r.life -= dt) <= 0);
    },

    draw(ctx, view) {
      for (const r of rings.active) drawRing(ctx, r, view);
      for (const b of bolts.active) drawBolt(ctx, b, view);
      for (const p of particles.active) {
        ctx.globalAlpha = Math.min(1, (p.life / p.maxLife) * 2);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - view.x), Math.round(p.y - view.y), p.size, p.size);
      }
      for (const n of numbers.active) {
        ctx.globalAlpha = Math.min(1, (n.life / settings.numberLife) * 3);
        drawNumber(ctx, n, n.x - view.x, n.y - view.y);
      }
      ctx.globalAlpha = 1;
    },

    clear() {
      particles.releaseAll();
      numbers.releaseAll();
      bolts.releaseAll();
      rings.releaseAll();
    },
  };
}
