// Projectile shape: things fired by the hero that fly straight, hit, and
// usually stop (the pierce modifier lets them go on). Aim, per weapon:
//   nearest   one per enemy, the closest ones first (fireball)
//   movement  fanned out where the hero last walked (frost dagger)
// A power with `randomElements` (botched potion) draws the element of each
// projectile when it is thrown.

import { createPool } from '../../../core/pool.js';
import { damageEnemy, HIT } from '../../combat/damage.js';
import { runModifiers } from '../modifiers.js';
import { nearestEnemies } from '../targeting.js';
import { cooldownOf, heroBody } from './common.js';

const MAX_HITS = 8; // enemies one projectile can remember having hit
const TARGET_RANGE = 220; // px, how far `nearest` looks for a target
const QUERY_MARGIN = 16;

function createProjectile() {
  return {
    poolIndex: -1,
    power: null,
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    elements: null, // elements of this projectile (usually the power's)
    life: 0,
    size: 0,
    pierce: 0,
    hits: new Int32Array(MAX_HITS),
    hitCount: 0,
  };
}

export function createProjectilePool() {
  return createPool(createProjectile, (p) => {
    p.power = null;
    p.elements = null;
    p.hitCount = 0;
    p.pierce = 0;
  });
}

const origin = { x: 0, y: 0 };
const near = [];

function fire(game, power, angle) {
  const { stats } = power;
  const p = game.projectiles.acquire();
  p.power = power;
  p.x = p.prevX = origin.x;
  p.y = p.prevY = origin.y;
  p.angle = angle;
  p.vx = Math.cos(angle) * stats.speed;
  p.vy = Math.sin(angle) * stats.speed;
  p.life = stats.lifetime;
  p.size = stats.size;
  p.elements = power.randomElements ? game.rng.pick(power.randomElements) : power.elements;
  runModifiers('onSpawn', game, power, p);
  p.pierce = Math.min(p.pierce, MAX_HITS - 1);
}

function alreadyHit(p, uid) {
  for (let i = 0; i < p.hitCount; i++) if (p.hits[i] === uid) return true;
  return false;
}

export const projectile = {
  init(power) {
    power.state.timer = 0.3; // short delay so a new weapon is noticed
  },

  update(power, game, dt) {
    const { state, stats } = power;
    const { player } = game;
    state.timer -= dt;
    if (state.timer > 0 || !player.alive) return;
    heroBody(player, origin);

    if (stats.aim === 'nearest') {
      const targets = nearestEnemies(game, origin.x, origin.y, TARGET_RANGE, stats.count);
      if (targets.length === 0) return; // wait for something to shoot at
      for (let i = 0; i < stats.count; i++) {
        const t = targets[i % targets.length];
        fire(game, power, Math.atan2(t.y - t.radius - origin.y, t.x - origin.x));
      }
    } else {
      const base = Math.atan2(player.aimY, player.aimX);
      for (let i = 0; i < stats.count; i++) fire(game, power, base + (i - (stats.count - 1) / 2) * stats.spread);
    }
    game.events.push({ type: 'attack', power: power.def.id });
    state.timer += cooldownOf(power, player);
  },

  /** Moves every projectile and resolves its hits. */
  step(game, dt) {
    const list = game.projectiles.active;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        game.projectiles.release(p);
        continue;
      }

      game.grid.query(p.x, p.y, p.size + QUERY_MARGIN, near);
      let spent = false;
      for (const e of near) {
        if (e.dead || alreadyHit(p, e.uid)) continue;
        const dx = e.x - p.x;
        const dy = e.y - e.radius - p.y;
        const reach = p.size + e.radius;
        if (dx * dx + dy * dy >= reach * reach) continue;
        p.hits[p.hitCount++] = e.uid;
        const speed = Math.hypot(p.vx, p.vy) || 1;
        damageEnemy(game, e, p.power, p.vx / speed, p.vy / speed, 1, HIT.direct, p.elements);
        runModifiers('onImpact', game, p.power, e, p.x, p.y, p.elements);
        if (p.pierce > 0 && p.hitCount < MAX_HITS) p.pierce--;
        else {
          spent = true;
          break;
        }
      }
      if (spent) game.projectiles.release(p);
    }
  },
};
