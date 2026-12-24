// The shrines of the plain: the building standing behind its circle, sorted
// with the characters; the circle on the ground (dotted while it sleeps,
// filling up during the ritual, pulsing once the offer waits); the stone
// knights standing guard until the ritual wakes them; and the shrine's
// coloured light, put out once its boon is taken. The Blood Altar rises out
// of the ground and sinks back into it.

import { enemySprite } from '../../sprites/index.js';
import { SHRINE_SIZE, shrineImage } from '../../sprites/world/shrines.js';
import { context2d, createCanvas, toCanvas } from '../images.js';

const SQUASH = 0.6; // must match the circle of game/world/shrines.js
const BACK = 24; // px behind the circle's centre: where the building stands
const RISE_TIME = 1.2; // s for the altar to rise out of (or sink into) the ground
const GLOW_RADIUS = 60;
const CULL = SHRINE_SIZE + GLOW_RADIUS;
// Where each building's light comes from, from the middle of its base.
const LIGHT_SPOTS = { church: [3, -40], forge: [-2, -18], alchemy: [0, -38], altar: [0, -34] };

/** The light colour of a shrine (data/shrines.js). */
export function shrineColor(rules, kind) {
  return kind === 'altar' ? rules.altar.light : rules[kind].light;
}

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

/** Rows of a building still under the ground (rising or sinking altar). */
export function buriedRows(shrine, time) {
  if (shrine.kind !== 'altar') return 0;
  const t = Math.min(1, Math.max(0, (time - shrine.since) / RISE_TIME));
  const shown = shrine.state === 'gone' ? 1 - t : t;
  return Math.round((1 - shown) * SHRINE_SIZE);
}

export function createShrinePass() {
  const glows = new Map();
  const buildings = new Map();
  let statue = null;
  let statueDrop = 0;

  function glowFor(hex) {
    if (!glows.has(hex)) {
      const size = GLOW_RADIUS * 2;
      const canvas = createCanvas(size, size);
      const g = context2d(canvas);
      const gradient = g.createRadialGradient(GLOW_RADIUS, GLOW_RADIUS, 0, GLOW_RADIUS, GLOW_RADIUS, GLOW_RADIUS);
      gradient.addColorStop(0, `rgba(${rgb(hex)}, 0.5)`);
      gradient.addColorStop(0.4, `rgba(${rgb(hex)}, 0.18)`);
      gradient.addColorStop(1, `rgba(${rgb(hex)}, 0)`);
      g.fillStyle = gradient;
      g.fillRect(0, 0, size, size);
      glows.set(hex, canvas);
    }
    return glows.get(hex);
  }

  function buildingFor(kind, lit) {
    const key = `${kind}:${lit}`;
    if (!buildings.has(key)) buildings.set(key, toCanvas(shrineImage(kind, lit)));
    return buildings.get(key);
  }

  function statueImage() {
    if (!statue) {
      const sprite = enemySprite('stoneKnight');
      statue = toCanvas(sprite.animations.stone[0]);
      statueDrop = sprite.size - 1 - sprite.anchor.y; // base row below the feet
    }
    return statue;
  }

  const visible = (shrine, view) =>
    shrine.x > view.x - CULL && shrine.x < view.x + view.width + CULL && shrine.y > view.y - CULL && shrine.y < view.y + view.height + CULL;

  /** Dotted ring; `from`–`to` (0 → 1, clockwise from the top) drawn bright. */
  function ring(ctx, x, y, r, dim, bright, filled = 0, dots = 64) {
    for (let i = 0; i < dots; i++) {
      const a = -Math.PI / 2 + (i / dots) * Math.PI * 2;
      ctx.fillStyle = i / dots < filled ? bright : dim;
      ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * SQUASH), 2, 1);
    }
  }

  return {
    /** Circles on the ground, under everything that stands. */
    drawGround(ctx, game, view, time) {
      const rules = game.rules.shrines;
      if (!rules) return;
      for (const shrine of game.shrines) {
        if (shrine.state === 'used' || !visible(shrine, view)) continue;
        if (shrine.state === 'gone' && buriedRows(shrine, time) >= SHRINE_SIZE) continue;
        const x = Math.round(shrine.x) - view.x;
        const y = Math.round(shrine.y) - view.y;
        const hex = shrineColor(rules, shrine.kind);
        const r = rules.radius;
        const pulse = 0.5 + 0.5 * Math.sin(time * 4);
        if (shrine.state === 'ritual' || shrine.state === 'ready') {
          ctx.globalAlpha = shrine.state === 'ready' ? 0.12 + pulse * 0.12 : 0.14;
          ctx.fillStyle = hex;
          ctx.beginPath();
          ctx.ellipse(x, y, r, r * SQUASH, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        if (shrine.state === 'dormant') {
          ctx.globalAlpha = 0.55;
          ring(ctx, x, y, r, hex, hex, 0, 32);
          ctx.globalAlpha = 1;
        } else if (shrine.state === 'ritual') {
          // The ring fills up with time in the circle; it blinks once the
          // time is done but knights still stand.
          const done = shrine.progress / rules.ritual.time;
          const waiting = done >= 1 && Math.floor(time * 6) % 2 === 1;
          ring(ctx, x, y, r, 'rgba(26, 22, 38, 0.8)', waiting ? '#ffffff' : hex, done);
          ring(ctx, x, y, r - 4, 'rgba(0, 0, 0, 0)', hex, done, 48);
        } else {
          ring(ctx, x, y, r, hex, hex, 0, 64);
          ctx.globalAlpha = pulse;
          ring(ctx, x, y, r + 3, hex, hex, 0, 48);
          ctx.globalAlpha = 1;
        }
      }
    },

    /** Buildings and sleeping statues, to be sorted with the characters. */
    queue(entities, game, view, time) {
      for (const shrine of game.shrines) {
        if (!visible(shrine, view)) continue;
        const cut = buriedRows(shrine, time);
        if (cut >= SHRINE_SIZE) continue;
        const lit = shrine.state !== 'used';
        entities.addImage(buildingFor(shrine.kind, lit), Math.round(shrine.x), Math.round(shrine.y) - BACK, cut);
        if (shrine.state !== 'dormant') continue;
        const image = statueImage();
        for (const post of shrine.posts) entities.addImage(image, Math.round(post.x), Math.round(post.y) + statueDrop);
      }
    },

    /** Each lit shrine's light, over the night tint. */
    drawLights(ctx, game, view, time) {
      const rules = game.rules.shrines;
      if (!rules) return;
      const previous = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      for (const shrine of game.shrines) {
        if (shrine.state === 'used' || !visible(shrine, view)) continue;
        const cut = buriedRows(shrine, time);
        if (cut >= SHRINE_SIZE) continue;
        const glow = glowFor(shrineColor(rules, shrine.kind));
        const [dx, dy] = LIGHT_SPOTS[shrine.kind];
        const flicker = shrine.state === 'dormant' ? 0.55 : 0.8 + 0.2 * Math.sin(time * 5 + shrine.x);
        ctx.globalAlpha = flicker * (1 - cut / SHRINE_SIZE);
        const x = Math.round(shrine.x) + dx - view.x;
        const y = Math.round(shrine.y) - BACK + dy + cut - view.y;
        ctx.drawImage(glow, x - GLOW_RADIUS, y - GLOW_RADIUS);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = previous;
    },
  };
}
