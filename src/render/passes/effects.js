// Short-lived visual feedback driven by game events: death particles, hit
// sparks and floating damage numbers. Pure decoration, owned by the renderer,
// so it never affects the simulation.

import { createPool } from '../../core/pool.js';
import { digitSprites } from '../../sprites/index.js';
import { toCanvas } from '../images.js';

const DEATH_COLORS = {
  bat: ['#54204a', '#7d2f4f', '#2a1430', '#ff8fb0'],
  ghoul: ['#78728f', '#a39db5', '#54204a', '#c6ff5a'],
};
const SPARK_COLORS = ['#fff3c4', '#ffd166'];
const HERO_DEATH_COLORS = ['#fff3c4', '#ffd166', '#b3122f', '#e0405e'];

/**
 * @param {object} settings config/ambience.js → effects
 */
export function createEffects(settings) {
  const particles = createPool(() => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, color: '#fff', size: 1 }));
  const numbers = createPool(() => ({ x: 0, y: 0, life: 0, value: 0, style: 'normal' }));
  const digitCanvases = {};
  for (const style of ['normal', 'crit', 'hurt']) {
    const set = digitSprites(style);
    digitCanvases[style] = Object.fromEntries(Object.entries(set).map(([d, img]) => [d, toCanvas(img)]));
  }

  // Effects are not part of the replayable simulation: a tiny local generator
  // is enough and keeps the game's seeded RNG untouched.
  let seed = 0x2f6b9a1d;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  function burst(x, y, count, colors, speed, life) {
    for (let i = 0; i < count; i++) {
      const p = particles.acquire();
      const angle = random() * Math.PI * 2;
      const v = speed * (0.4 + random() * 0.8);
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * v;
      p.vy = Math.sin(angle) * v - speed * 0.4;
      p.maxLife = p.life = life * (0.6 + random() * 0.6);
      p.color = colors[Math.floor(random() * colors.length)];
      p.size = random() < 0.3 ? 2 : 1;
    }
  }

  function addNumber(x, y, value, style) {
    if (numbers.size >= settings.maxNumbers) return;
    const n = numbers.acquire();
    n.x = x + (random() - 0.5) * 6;
    n.y = y;
    n.value = value;
    n.style = style;
    n.life = settings.numberLife;
  }

  function drawNumber(ctx, n, x, y) {
    const glyphs = digitCanvases[n.style];
    const text = String(n.value);
    const w = text.length * 4 + 1; // 3 px digits, 1 px apart, plus outline
    let cx = Math.round(x - w / 2);
    for (const ch of text) {
      ctx.drawImage(glyphs[ch], cx, Math.round(y));
      cx += 4;
    }
  }

  return {
    /** Turns new game events into effects. */
    consume(events) {
      for (const e of events) {
        if (e.type === 'hit') {
          burst(e.x, e.y, 2, SPARK_COLORS, 40, 0.25);
          if (settings.damageNumbers) addNumber(e.x, e.y - 4, e.value, e.crit ? 'crit' : 'normal');
        } else if (e.type === 'kill') {
          burst(e.x, e.y - 6, 9, DEATH_COLORS[e.enemy] ?? DEATH_COLORS.ghoul, 55, 0.5);
        } else if (e.type === 'hurt') {
          addNumber(e.x, e.y, e.value, 'hurt');
        } else if (e.type === 'death') {
          burst(e.x, e.y - 10, 28, HERO_DEATH_COLORS, 70, 1.1);
        }
      }
    },

    update(dt) {
      const list = particles.active;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.release(p);
          continue;
        }
        p.vy += settings.gravity * dt;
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
    },

    draw(ctx, view) {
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
    },
  };
}
