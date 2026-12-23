// Vorgath, the Moon Beast (EXTENSION_V1-5.md §4): arrives with the Blood
// Moon at 5:00 and leaves with it at 7:00. He chases without rest and
// attacks with a leap, whirling chains and, under half health, a howl that
// calls werewolves. Every attack is announced. Beaten before he leaves, he
// gives a 5th weapon slot and a choice of 3 new weapons; if he leaves, the
// run goes on without the reward.

import { damagePlayer } from '../combat/damage.js';
import { registerBehavior } from '../enemies/behaviors.js';
import { spawnEnemy } from '../enemies/enemies.js';
import { pointOutsideView } from '../enemies/spawner.js';

const spawnPoint = { x: 0, y: 0 };

function toChase(e, game) {
  const [min, max] = e.def.pause;
  e.state = 'chase';
  e.pose = null;
  e.warning = false;
  e.harmless = false;
  e.stateTimer = game.rng.range(min, max);
}

/** Is the shockwave or the chain circle on the hero? */
function reaches(game, x, y, radius) {
  const { player } = game;
  const dx = player.x - x;
  const dy = player.y + player.hitbox.offsetY - y;
  const reach = radius + player.hitbox.radius;
  return dx * dx + dy * dy < reach * reach;
}

/** The attack that fits the distance to the hero, or null to keep chasing. */
function pickAttack(e, game, distance) {
  const { leap, chains, howl } = e.def.attacks;
  if (e.hp < e.maxHp * howl.threshold && e.cooldown <= 0) return 'howl';
  const canLeap = distance >= leap.range[0] && distance <= leap.range[1];
  const canWhirl = distance <= chains.range;
  if (canLeap && canWhirl) return game.rng.next() * (leap.weight + chains.weight) < leap.weight ? 'leap' : 'chains';
  if (canLeap) return 'leap';
  if (canWhirl) return 'chains';
  return null;
}

function startAttack(e, game, name) {
  const attack = e.def.attacks[name];
  e.state = `${name}Windup`;
  e.stateTimer = attack.windup;
  if (name === 'leap') {
    e.pose = 'crouch';
    // The landing spot is locked now and marked on the ground.
    e.originX = e.x;
    e.originY = e.y;
    e.targetX = game.player.x;
    e.targetY = game.player.y;
  } else if (name === 'chains') {
    e.pose = 'chains';
    e.warning = true;
  } else {
    e.pose = 'howl';
    e.cooldown = attack.cooldown;
  }
  game.events.push({ type: 'vorgathAttack', attack: name, x: e.x, y: e.y });
}

/** Smooth take-off and landing. */
const ease = (t) => t * t * (3 - 2 * t);

export const VORGATH_BEHAVIOR = {
  init(e) {
    e.state = 'enter';
    e.stateTimer = e.def.enterTime;
    e.pose = 'howl';
    e.cooldown = 0; // the howl is ready as soon as he is hurt enough
  },

  update(e, game, dt, distance, move) {
    const { attacks } = e.def;
    e.stateTimer -= dt;
    if (e.cooldown > 0) e.cooldown -= dt;

    switch (e.state) {
      case 'enter':
        move.speed = 0;
        if (e.stateTimer <= 0) toChase(e, game);
        break;

      case 'chase':
        if (e.stateTimer <= 0 && game.player.alive) {
          const name = pickAttack(e, game, distance);
          if (name) startAttack(e, game, name);
        }
        break;

      case 'leapWindup':
        move.speed = 0;
        if (e.stateTimer <= 0) {
          e.state = 'leap';
          e.stateTimer = attacks.leap.flight;
          e.pose = 'leap';
          e.harmless = true; // in the air, over the horde
          game.events.push({ type: 'vorgathLeap', x: e.x, y: e.y });
        }
        break;

      case 'leap': {
        move.speed = 0;
        e.kbx = e.kby = 0;
        const leap = attacks.leap;
        const t = ease(1 - Math.max(0, e.stateTimer) / leap.flight);
        e.x = e.originX + (e.targetX - e.originX) * t;
        e.y = e.originY + (e.targetY - e.originY) * t;
        if (e.stateTimer <= 0) {
          e.x = e.targetX;
          e.y = e.targetY;
          e.harmless = false;
          if (reaches(game, e.x, e.y, leap.radius)) damagePlayer(game, leap.damage);
          e.state = 'rest';
          e.stateTimer = leap.rest;
          e.pose = 'rest';
          game.events.push({ type: 'vorgathQuake', x: e.x, y: e.y, radius: leap.radius });
        }
        break;
      }

      case 'rest':
        move.speed = 0;
        if (e.stateTimer <= 0) toChase(e, game);
        break;

      case 'chainsWindup':
        move.speed = 0;
        if (e.stateTimer <= 0) {
          e.state = 'chains';
          e.stateTimer = attacks.chains.duration;
          e.warning = false;
          game.events.push({ type: 'vorgathChains', x: e.x, y: e.y });
        }
        break;

      case 'chains': {
        const chains = attacks.chains;
        move.speed = chains.speed;
        move.keepAway = false;
        if (reaches(game, e.x, e.y - 6, chains.radius)) damagePlayer(game, chains.damage);
        if (e.stateTimer <= 0) {
          e.state = 'recover';
          e.stateTimer = chains.recover;
          e.pose = null;
        }
        break;
      }

      case 'howlWindup':
        move.speed = 0;
        if (e.stateTimer <= 0) {
          e.summon = attacks.howl.count;
          e.state = 'recover';
          e.stateTimer = attacks.howl.recover;
          game.events.push({ type: 'vorgathHowl', x: e.x, y: e.y - 30 });
        }
        break;

      case 'recover':
        move.speed = 0.3;
        if (e.stateTimer <= 0) toChase(e, game);
        break;
    }
  },
};

registerBehavior('vorgath', VORGATH_BEHAVIOR);

/** Brings Vorgath in, just off screen, howling. */
export function spawnVorgath(game) {
  pointOutsideView(game, undefined, spawnPoint);
  const beast = spawnEnemy(game, game.rules.vorgath, spawnPoint.x, spawnPoint.y);
  game.vorgath = beast;
  game.vorgathSpawned = true;
  game.vorgathSpawnTime = game.time;
  game.events.push({ type: 'vorgathSpawn', x: beast.x, y: beast.y });
  return beast;
}

/** Seconds left before Vorgath leaves with the moon. */
export function vorgathTimeLeft(game) {
  return Math.max(0, game.rules.night.bloodMoon.to * 60 - game.time);
}

/** Vorgath's reward: one more weapon slot and a choice among new weapons. */
function grantTrophy(game, beast) {
  const { reward } = game.rules.vorgath;
  // Once per run, even if the debug mode brings him back.
  if (game.stats.vorgath !== 'defeated') {
    game.maxWeapons += reward.weaponSlots;
    game.progress.weaponPicks += reward.weaponPicks;
  }
  game.stats.vorgath = 'defeated';
  game.stats.vorgathTime = game.time - game.vorgathSpawnTime;
  game.events.push({ type: 'vorgathDefeated', x: beast.x, y: beast.y });
}

/**
 * His arrival with the moon, his chains glowing near the end, his return
 * when left far behind, the werewolves he calls, his departure and his death.
 * Runs after combat, before dead enemies are recycled.
 */
export function updateVorgath(game) {
  const rules = game.rules.vorgath;
  if (!rules) return;
  const active = game.night.phase === 'active';
  if (!game.vorgathSpawned && active && game.spawning && !game.ending) spawnVorgath(game);

  const beast = game.vorgath;
  if (!beast) return;

  if (beast.dead) {
    game.vorgath = null;
    grantTrophy(game, beast);
    return;
  }

  // The moon sets: he leaves into the mist, without a reward.
  if (!active) {
    game.vorgath = null;
    game.stats.vorgath = 'escaped';
    game.events.push({ type: 'vorgathLeave', x: beast.x, y: beast.y });
    game.enemies.release(beast);
    return;
  }

  if (!beast.glowing && game.time / 60 >= rules.warnAt) {
    beast.glowing = true;
    game.events.push({ type: 'vorgathWarn', x: beast.x, y: beast.y });
  }

  // Left far behind (or lost off screen): he comes back, just out of sight.
  const { player, view } = game;
  const far =
    Math.abs(beast.x - player.x) > view.halfWidth + rules.leash || Math.abs(beast.y - player.y) > view.halfHeight + rules.leash;
  if (far && (beast.state === 'chase' || beast.state === 'recover')) {
    game.events.push({ type: 'vorgathVanish', x: beast.x, y: beast.y });
    pointOutsideView(game, undefined, spawnPoint);
    beast.x = beast.prevX = spawnPoint.x;
    beast.y = beast.prevY = spawnPoint.y;
  }

  if (beast.summon > 0) {
    const def = game.rules.enemies[rules.attacks.howl.enemy];
    for (let i = 0; i < beast.summon; i++) {
      const angle = (i / beast.summon) * Math.PI * 2 + Math.PI / 4;
      spawnEnemy(game, def, beast.x + Math.cos(angle) * 30, beast.y + Math.sin(angle) * 22);
    }
    beast.summon = 0;
  }
}
