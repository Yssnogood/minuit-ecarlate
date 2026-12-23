// Enemy state and movement. Enemies live in a pool and are recycled.

import { createPool } from '../../core/pool.js';

const MAX_WEAPON_SLOTS = 8;

function createEnemy() {
  return {
    poolIndex: -1,
    gridStamp: 0,
    uid: 0, // unique per spawn (pooled objects are reused)
    def: null,
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    vx: 0,
    vy: 0,
    kbx: 0, // knockback velocity
    kby: 0,
    hp: 0,
    maxHp: 0,
    radius: 0,
    facing: 1,
    moving: true,
    animTime: 0,
    flash: 0,
    weavePhase: 0,
    weaveFrequency: 0,
    dead: false,
    // Status effects (combat/status.js)
    burnTimer: 0,
    burnTick: 0,
    burnInterval: 0.5,
    burnDamage: 0,
    burnSource: '',
    slowTimer: 0,
    slowAmount: 0,
    // Per weapon slot: seconds before that weapon may hit this enemy again.
    hitCooldowns: new Float32Array(MAX_WEAPON_SLOTS),
  };
}

function resetEnemy(enemy) {
  enemy.def = null;
  enemy.kbx = enemy.kby = 0;
  enemy.vx = enemy.vy = 0;
  enemy.flash = 0;
  enemy.animTime = 0;
  enemy.dead = false;
  enemy.burnTimer = 0;
  enemy.slowTimer = 0;
  enemy.hitCooldowns.fill(0);
}

export function createEnemyPool() {
  return createPool(createEnemy, resetEnemy);
}

/** Enemy health at a given time: base × (1 + growth × minutes). */
export function scaledHp(def, minutes, growthPerMinute) {
  return def.hp * (1 + growthPerMinute * minutes);
}

/**
 * Adds an enemy to the run.
 * @returns {object} the enemy
 */
export function spawnEnemy(game, def, x, y) {
  const enemy = game.enemies.acquire();
  enemy.uid = ++game.nextUid;
  enemy.def = def;
  enemy.x = enemy.prevX = x;
  enemy.y = enemy.prevY = y;
  enemy.radius = def.radius;
  enemy.maxHp = enemy.hp = scaledHp(def, game.time / 60, game.rules.combat.hpGrowthPerMinute);
  enemy.animTime = game.rng.next(); // so a swarm does not flap in sync
  if (def.weave) {
    enemy.weavePhase = game.rng.range(0, Math.PI * 2);
    enemy.weaveFrequency = game.rng.range(def.weave.frequency[0], def.weave.frequency[1]);
  }
  return enemy;
}

/** Moves every enemy one step: behaviour, then knockback, then timers. */
export function updateEnemies(game, dt) {
  const { player } = game;
  const { knockback, separation } = game.rules.combat;
  const decay = Math.exp(-knockback.decay * dt);
  const list = game.enemies.active;

  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    e.prevX = e.x;
    e.prevY = e.y;

    let dx = player.x - e.x;
    let dy = player.y - e.y;
    const distance = Math.hypot(dx, dy) || 1;
    dx /= distance;
    dy /= distance;

    let mx = dx;
    let my = dy;
    if (e.def.behavior === 'flutter') {
      // Weave sideways around the straight line to the hero.
      const w = Math.sin(game.time * e.weaveFrequency * Math.PI * 2 + e.weavePhase) * e.def.weave.amplitude;
      mx = dx - dy * w;
      my = dy + dx * w;
      const length = Math.hypot(mx, my) || 1;
      mx /= length;
      my /= length;
    }

    // Ease to a halt just inside contact range, back off if pushed closer.
    const stop = (player.hitbox.radius + e.radius) * separation.heroSpace;
    const approach = Math.max(-0.5, Math.min(1, (distance - stop) / separation.heroSpaceEase));
    const speed = e.def.speed * (e.slowTimer > 0 ? 1 - e.slowAmount : 1) * approach;
    e.vx = mx * speed;
    e.vy = my * speed;
    e.x += (e.vx + e.kbx) * dt;
    e.y += (e.vy + e.kby) * dt;
    e.kbx *= decay;
    e.kby *= decay;

    // Face where they are heading for, even while backing off.
    if (mx > 0.05) e.facing = 1;
    else if (mx < -0.05) e.facing = -1;
    e.animTime += dt;
    if (e.flash > 0) e.flash -= dt;
    for (let s = 0; s < e.hitCooldowns.length; s++) {
      if (e.hitCooldowns[s] > 0) e.hitCooldowns[s] -= dt;
    }
  }
}

/** Pushes overlapping enemies apart so the horde does not collapse into one blob. */
export function separateEnemies(game, dt) {
  const { strength, flyingFactor } = game.rules.combat.separation;
  const list = game.enemies.active;
  const near = game.scratch.near;

  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    game.grid.query(a.x, a.y, a.radius * 2, near);
    let px = 0;
    let py = 0;
    for (let j = 0; j < near.length; j++) {
      const b = near[j];
      if (b === a) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const min = a.radius + b.radius;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2);
      if (d === 0) {
        // Exactly on top of each other: nudge along a stable direction.
        px += a.poolIndex % 2 ? 1 : -1;
        continue;
      }
      const overlap = 1 - d / min;
      px += (dx / d) * overlap;
      py += (dy / d) * overlap;
    }
    const factor = strength * (a.def.tags.includes('flying') ? flyingFactor : 1) * dt;
    a.x += px * factor;
    a.y += py * factor;
  }
}
