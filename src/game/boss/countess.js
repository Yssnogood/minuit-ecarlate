// The Scarlet Countess (GAME_DESIGN.md §6): arrives at 9:00, attacks with a
// blood fan, a bat swarm and a waltz, all announced; calls bats under half
// health and enrages at 11:00. Her death starts the sunrise (ending.js).

import { damagePlayer } from '../combat/damage.js';
import { registerBehavior } from '../enemies/behaviors.js';
import { spawnEnemy } from '../enemies/enemies.js';
import { fireEnemyShot } from '../enemies/shots.js';
import { pointOutsideView } from '../enemies/spawner.js';
import { startEnding } from './ending.js';

const ATTACKS = ['fan', 'swarm', 'waltz'];
const BOLT_HEIGHT = 30; // px above her feet: the tip of the parasol
const spawnPoint = { x: 0, y: 0 };

function damageFactor(e) {
  return e.enraged ? e.def.enrage.damage : 1;
}

function toIdle(e, game) {
  const [min, max] = e.def.pause;
  e.state = 'idle';
  e.pose = null;
  e.stateTimer = game.rng.range(min, max) * (e.phase === 2 ? e.def.phase2.pauseFactor : 1);
}

/** Picks the next attack at random (weighted), never the same one twice in a row. */
function pickAttack(e, game) {
  const attacks = e.def.attacks;
  let total = 0;
  for (const name of ATTACKS) if (name !== e.lastAttack) total += attacks[name].weight;
  let r = game.rng.next() * total;
  for (const name of ATTACKS) {
    if (name === e.lastAttack) continue;
    r -= attacks[name].weight;
    if (r < 0) return name;
  }
  return ATTACKS.find((name) => name !== e.lastAttack);
}

function startAttack(e, game, move) {
  const name = pickAttack(e, game);
  const attack = e.def.attacks[name];
  e.lastAttack = name;
  e.state = `${name}Windup`;
  e.stateTimer = attack.windup;
  // Aim is locked when the wind-up starts, so the warning is honest.
  e.dirX = move.x;
  e.dirY = move.y;
  if (name === 'fan') e.pose = 'cast';
  if (name === 'swarm') {
    e.pose = 'cast';
    // The spot she will reappear at, near the hero, marked from now on.
    const [near, far] = attack.distance;
    const angle = game.rng.range(0, Math.PI * 2);
    const distance = game.rng.range(near, far);
    e.targetX = game.player.x + Math.cos(angle) * distance;
    e.targetY = game.player.y + Math.sin(angle) * distance;
  }
  if (name === 'waltz') {
    e.pose = 'spin';
    e.warning = true;
  }
  game.events.push({ type: 'bossAttack', attack: name, x: e.x, y: e.y });
}

function fireFan(e, game) {
  const fan = e.def.attacks.fan;
  const base = Math.atan2(e.dirY, e.dirX);
  const y = e.y - BOLT_HEIGHT;
  for (let i = 0; i < fan.count; i++) {
    const angle = base + (i / (fan.count - 1) - 0.5) * fan.spread;
    const bolt = fireEnemyShot(game, e.x, y, angle, fan.shot, 1);
    bolt.damage *= damageFactor(e);
  }
}

/** Smooth start and stop along the swarm's flight. */
const ease = (t) => t * t * (3 - 2 * t);

export const COUNTESS_BEHAVIOR = {
  init(e) {
    e.state = 'enter';
    e.stateTimer = e.def.enterTime;
  },

  update(e, game, dt, distance, move) {
    const { attacks } = e.def;
    const pace = e.enraged ? e.def.enrage.speed : 1;
    move.speed = pace;
    e.stateTimer -= dt;

    switch (e.state) {
      case 'enter':
        if (distance < e.def.approach || e.stateTimer <= 0) toIdle(e, game);
        break;

      case 'idle':
        if (e.stateTimer <= 0) startAttack(e, game, move);
        break;

      case 'fanWindup':
        move.speed = 0;
        if (e.stateTimer <= 0) {
          fireFan(e, game);
          e.state = 'recover';
          e.stateTimer = attacks.fan.recover;
        }
        break;

      case 'swarmWindup':
        move.speed = 0;
        if (e.stateTimer <= 0) {
          e.state = 'swarm';
          e.stateTimer = attacks.swarm.duration;
          e.pose = 'swarm';
          e.intangible = true;
          e.originX = e.x;
          e.originY = e.y;
          game.events.push({ type: 'swarmStart', x: e.x, y: e.y - e.radius });
        }
        break;

      case 'swarm': {
        move.speed = 0;
        const swarm = attacks.swarm;
        const t = ease(1 - Math.max(0, e.stateTimer) / swarm.duration);
        e.x = e.originX + (e.targetX - e.originX) * t;
        e.y = e.originY + (e.targetY - e.originY) * t;
        // The cloud hurts on the way.
        const { player } = game;
        const dx = e.x - player.x;
        const dy = e.y - e.radius - (player.y + player.hitbox.offsetY);
        const reach = swarm.radius + player.hitbox.radius;
        if (dx * dx + dy * dy < reach * reach) damagePlayer(game, swarm.damage * damageFactor(e));
        if (e.stateTimer <= 0) {
          e.state = 'reappear';
          e.stateTimer = swarm.reappear;
          e.pose = 'cast';
          e.intangible = false;
          if (e.phase === 2) e.summon += e.def.phase2.summon.onReappear;
          game.events.push({ type: 'swarmEnd', x: e.x, y: e.y - e.radius });
        }
        break;
      }

      case 'reappear':
        move.speed = 0;
        if (e.stateTimer <= 0) toIdle(e, game);
        break;

      case 'waltzWindup':
        move.speed = 0;
        if (e.stateTimer <= 0) {
          e.state = 'waltz';
          e.stateTimer = attacks.waltz.duration;
          e.warning = false;
        }
        break;

      case 'waltz': {
        const waltz = attacks.waltz;
        // Turn towards the hero, but slowly: a step aside dodges her.
        const current = Math.atan2(e.dirY, e.dirX);
        let delta = Math.atan2(move.y, move.x) - current;
        delta = Math.atan2(Math.sin(delta), Math.cos(delta));
        const turn = Math.max(-waltz.turnRate * dt, Math.min(waltz.turnRate * dt, delta));
        e.dirX = Math.cos(current + turn);
        e.dirY = Math.sin(current + turn);
        move.x = e.dirX;
        move.y = e.dirY;
        move.speed = (waltz.speed / e.def.speed) * pace;
        move.keepAway = false;
        // One hit per waltz: touching the hero ends it (the contact itself
        // is dealt by combat/contact.js this same step).
        const reach = game.player.hitbox.radius + e.radius + 2;
        if (e.stateTimer <= 0 || distance < reach) {
          e.state = 'recover';
          e.stateTimer = waltz.recover;
          e.pose = null;
        }
        break;
      }

      case 'recover':
        move.speed = 0.3 * pace;
        if (e.stateTimer <= 0) toIdle(e, game);
        break;
    }
  },
};

registerBehavior('countess', COUNTESS_BEHAVIOR);

/** Brings the Countess in, just off screen. */
export function spawnCountess(game) {
  pointOutsideView(game, undefined, spawnPoint);
  const boss = spawnEnemy(game, game.rules.boss, spawnPoint.x, spawnPoint.y);
  // The Blood Altar's pact makes her tougher.
  boss.maxHp = boss.hp = boss.maxHp * (game.countessHp ?? 1);
  game.boss = boss;
  game.bossSpawned = true;
  game.bossSpawnTime = game.time;
  game.events.push({ type: 'bossSpawn', x: boss.x, y: boss.y });
  return boss;
}

/**
 * Arrival at 9:00, phase 2, enrage, summoned bats, and her death.
 * Runs after combat, before dead enemies are recycled.
 */
export function updateBoss(game) {
  const rules = game.rules.boss;
  const minutes = game.time / 60;
  if (!game.bossSpawned && game.spawning && minutes >= rules.at && !game.ending) spawnCountess(game);

  const boss = game.boss;
  if (!boss) return;

  if (boss.dead) {
    game.boss = null;
    game.stats.bossTime = game.time - game.bossSpawnTime;
    game.events.push({ type: 'bossDefeated', x: boss.x, y: boss.y });
    startEnding(game);
    return;
  }

  if (boss.phase === 1 && boss.hp < boss.maxHp * rules.phase2.threshold) {
    boss.phase = 2;
    boss.summon += rules.phase2.summon.onEnter;
    game.events.push({ type: 'bossPhase', x: boss.x, y: boss.y });
  }
  if (!boss.enraged && minutes >= rules.enrage.at) {
    boss.enraged = true;
    boss.damage *= rules.enrage.damage;
    game.events.push({ type: 'bossEnrage', x: boss.x, y: boss.y });
  }

  if (boss.summon > 0) {
    const def = game.rules.enemies[rules.phase2.summon.enemy];
    for (let i = 0; i < boss.summon; i++) {
      const angle = (i / boss.summon) * Math.PI * 2;
      spawnEnemy(game, def, boss.x + Math.cos(angle) * 24, boss.y - boss.radius + Math.sin(angle) * 16);
    }
    boss.summon = 0;
  }
}
