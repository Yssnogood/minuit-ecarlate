// Enemy state and movement. Enemies live in a pool and are recycled.
// How each kind moves is in behaviors.js.

import { createPool } from '../../core/pool.js';
import { BEHAVIORS } from './behaviors.js';

const MAX_WEAPON_SLOTS = 8;

function createEnemy() {
  return {
    poolIndex: -1,
    gridStamp: 0,
    uid: 0, // unique per spawn (pooled objects are reused)
    def: null,
    elite: false,
    boss: false,
    flying: false,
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
    damage: 0, // contact damage (elites hit harder)
    xp: 0,
    knockbackResist: 0,
    facing: 1,
    moving: true,
    pose: null, // special animation (werewolf wind-up, charge…), or null
    warning: false, // about to strike: the renderer shows a red "!"
    intangible: false, // cannot be hit nor touched (the Countess as a swarm, a spectre)
    harmless: false, // touching it does not hurt (a gargoyle still made of stone)
    struck: false, // was hit at least once (wakes gargoyles and biting chests)
    raised: false, // raised by a necromancer: worth no XP
    animTime: 0,
    flash: 0,
    weavePhase: 0,
    weaveFrequency: 0,
    // Behaviour state (behaviors.js)
    state: 'move',
    stateTimer: 0,
    cooldown: 0,
    dirX: 0,
    dirY: 0,
    side: 1,
    targetX: 0, // where a move ends (the Countess's swarm)
    targetY: 0,
    originX: 0,
    originY: 0,
    phase: 1, // boss phase
    enraged: false,
    glowing: false, // Vorgath's chains, near the end of the moon
    lastAttack: '',
    summon: 0, // bats the boss asks for this step
    dead: false,
    // Status effects (combat/status.js)
    burnTimer: 0,
    burnTick: 0,
    burnInterval: 0.5,
    burnDamage: 0,
    burnSource: '',
    slowTimer: 0,
    slowAmount: 0,
    freezeTimer: 0, // frozen solid: no move, no attack, no contact
    chill: 0, // s spent in a freezing zone (Blizzard)
    chillTime: -1, // game time of the last freezing tick
    poisonTimer: 0,
    poisonTick: 0,
    poisonInterval: 0.5,
    poisonStacks: 0,
    poisonDamage: 0, // per stack and per tick
    poisonSource: '',
    reactionCooldown: 0, // s before another reaction may happen on it
    reactionFlash: 0, // s left blinking in the colour of `reaction`
    reaction: '',
    // Per weapon slot: seconds before that weapon may hit this enemy again.
    crowdScore: 0, // scratch value for starfall aiming (shapes/strike.js)
    hitCooldowns: new Float32Array(MAX_WEAPON_SLOTS),
  };
}

function resetEnemy(enemy) {
  enemy.def = null;
  enemy.elite = false;
  enemy.boss = false;
  enemy.warning = false;
  enemy.intangible = false;
  enemy.harmless = false;
  enemy.struck = false;
  enemy.raised = false;
  enemy.phase = 1;
  enemy.enraged = false;
  enemy.glowing = false;
  enemy.lastAttack = '';
  enemy.summon = 0;
  enemy.kbx = enemy.kby = 0;
  enemy.vx = enemy.vy = 0;
  enemy.flash = 0;
  enemy.animTime = 0;
  enemy.pose = null;
  enemy.state = 'move';
  enemy.stateTimer = 0;
  enemy.cooldown = 0;
  enemy.dead = false;
  enemy.burnTimer = 0;
  enemy.slowTimer = 0;
  enemy.freezeTimer = 0;
  enemy.chill = 0;
  enemy.chillTime = -1;
  enemy.poisonTimer = 0;
  enemy.poisonStacks = 0;
  enemy.reactionCooldown = 0;
  enemy.reactionFlash = 0;
  enemy.reaction = '';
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
 * @param {boolean} [elite=false] giant version (GAME_DESIGN.md §6, Élites)
 * @returns {object} the enemy
 */
export function spawnEnemy(game, def, x, y, elite = false) {
  const enemy = game.enemies.acquire();
  const boost = game.rules.elites;
  enemy.uid = ++game.nextUid;
  enemy.def = def;
  game.stats.met[def.id] = true; // for the grimoire's bestiary
  enemy.elite = elite;
  enemy.flying = def.tags.includes('flying');
  enemy.boss = def.tags.includes('boss');
  enemy.x = enemy.prevX = x;
  enemy.y = enemy.prevY = y;
  enemy.radius = def.radius * (elite ? boost.scale : 1);
  const growth = def.fixedHp ? 0 : game.rules.combat.hpGrowthPerMinute;
  enemy.maxHp = enemy.hp = scaledHp(def, game.time / 60, growth) * (elite ? boost.hp : 1);
  enemy.damage = def.damage * (elite ? boost.damage : 1);
  enemy.xp = def.xp * (elite ? boost.xp : 1);
  enemy.knockbackResist = elite ? Math.max(def.knockbackResist, boost.knockbackResist) : def.knockbackResist;
  enemy.animTime = game.rng.next(); // so a swarm does not flap in sync
  enemy.side = game.rng.chance(0.5) ? 1 : -1;
  BEHAVIORS[def.behavior].init?.(enemy, game);
  return enemy;
}

const move = { x: 0, y: 0, speed: 1, keepAway: false };

/** Moves every enemy one step: behaviour, then knockback, then timers. */
export function updateEnemies(game, dt) {
  const { player } = game;
  const { knockback, separation } = game.rules.combat;
  const decay = Math.exp(-knockback.decay * dt);
  const nightSpeed = game.night.enemySpeed;
  const list = game.enemies.active;

  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    e.prevX = e.x;
    e.prevY = e.y;

    const toX = player.x - e.x;
    const toY = player.y - e.y;
    const distance = Math.hypot(toX, toY) || 1;

    // Frozen solid: no behaviour, no animation, only what pushed it.
    if (e.freezeTimer > 0) {
      e.vx = e.vy = 0;
      e.x += e.kbx * dt;
      e.y += e.kby * dt;
      e.kbx *= decay;
      e.kby *= decay;
      if (e.flash > 0) e.flash -= dt;
      for (let s = 0; s < e.hitCooldowns.length; s++) {
        if (e.hitCooldowns[s] > 0) e.hitCooldowns[s] -= dt;
      }
      continue;
    }

    // The behaviour picks a direction and a speed factor.
    move.x = toX / distance;
    move.y = toY / distance;
    move.speed = 1;
    move.keepAway = true; // stop short of the hero (unless charging)
    BEHAVIORS[e.def.behavior].update(e, game, dt, distance, move);

    // Ease to a halt just inside contact range, back off if pushed closer.
    let approach = 1;
    if (move.keepAway) {
      const stop = (player.hitbox.radius + e.radius) * separation.heroSpace;
      approach = Math.max(-0.5, Math.min(1, (distance - stop) / separation.heroSpaceEase));
    }
    const night = e.def.ignoresNightSpeed ? 1 : nightSpeed;
    const speed = e.def.speed * move.speed * night * (e.slowTimer > 0 ? 1 - e.slowAmount : 1) * approach;
    e.vx = move.x * speed;
    e.vy = move.y * speed;
    e.x += (e.vx + e.kbx) * dt;
    e.y += (e.vy + e.kby) * dt;
    e.kbx *= decay;
    e.kby *= decay;

    // Face the hero, even while backing off or standing still; a haunted
    // armour faces where its shield points.
    if (e.def.armor) e.facing = e.dirX >= 0 ? 1 : -1;
    else if (toX > 1) e.facing = 1;
    else if (toX < -1) e.facing = -1;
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
  // Query reach: the largest radius on the field. Only an elite makes it
  // big, so the common case stays cheap in a dense horde.
  let largest = 0;
  for (let i = 0; i < list.length; i++) if (list[i].radius > largest) largest = list[i].radius;

  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.intangible) continue; // a spectre drifts through the crowd
    game.grid.query(a.x, a.y, a.radius + largest, near);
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
      // Bigger neighbours push harder (an elite shoves the small fry aside).
      const weight = (2 * b.radius) / min;
      if (d === 0) {
        // Exactly on top of each other: nudge along a stable direction.
        px += a.poolIndex % 2 ? weight : -weight;
        continue;
      }
      const overlap = (1 - d / min) * weight;
      px += (dx / d) * overlap;
      py += (dy / d) * overlap;
    }
    const factor = strength * (a.flying ? flyingFactor : 1) * dt;
    a.x += px * factor;
    a.y += py * factor;
  }
}
