// How each kind of enemy moves (GAME_DESIGN.md §6). A behaviour receives the
// enemy, its distance to the hero and a `move` object already pointing at
// the hero with full speed; it adjusts the direction (move.x, move.y), the
// speed factor (move.speed) and whether to stop short of the hero
// (move.keepAway).

import { fireEnemyShot } from './shots.js';

/**
 * Adds a behaviour defined elsewhere (the boss lives in game/boss/), so this
 * module does not have to import it.
 */
export function registerBehavior(name, behavior) {
  BEHAVIORS[name] = behavior;
}

export const BEHAVIORS = {
  /** Straight at the hero (ghoul). */
  chase: {
    update() {},
  },

  /** At the hero, weaving side to side (bat). */
  flutter: {
    init(e, game) {
      const { frequency } = e.def.weave;
      e.weavePhase = game.rng.range(0, Math.PI * 2);
      e.weaveFrequency = game.rng.range(frequency[0], frequency[1]);
    },
    update(e, game, dt, distance, move) {
      const w = Math.sin(game.time * e.weaveFrequency * Math.PI * 2 + e.weavePhase) * e.def.weave.amplitude;
      const mx = move.x - move.y * w;
      const my = move.y + move.x * w;
      const length = Math.hypot(mx, my) || 1;
      move.x = mx / length;
      move.y = my / length;
    },
  },

  /** Keeps its distance, circles the hero and shoots slow bolts (acolyte). */
  ranged: {
    init(e, game) {
      e.cooldown = game.rng.range(...e.def.ranged.cooldown);
    },
    update(e, game, dt, distance, move) {
      const { keepDistance, cooldown, range, shot } = e.def.ranged;
      const [near, far] = keepDistance;
      move.keepAway = false;
      if (distance < near) {
        move.x = -move.x; // back off
        move.y = -move.y;
      } else if (distance <= far) {
        // In the comfort zone: circle around the hero, slowly.
        const tx = -move.y * e.side;
        const ty = move.x * e.side;
        move.x = tx;
        move.y = ty;
        move.speed = 0.5;
      }

      e.cooldown -= dt;
      if (e.cooldown <= 0 && distance < range && game.player.alive) {
        e.cooldown = game.rng.range(cooldown[0], cooldown[1]);
        const x = e.x;
        const y = e.y - e.radius * 1.4;
        const tx = game.player.x - x;
        const ty = game.player.y + game.player.hitbox.offsetY - y;
        const angle = Math.atan2(ty, tx);
        // An elite fires a fan of three.
        const spread = e.elite ? [-0.25, 0, 0.25] : [0];
        for (const offset of spread) fireEnemyShot(game, x, y, angle + offset, shot, e.elite ? 1.5 : 1);
        e.pose = 'cast';
        e.stateTimer = 0.25;
      }
      if (e.pose === 'cast' && (e.stateTimer -= dt) <= 0) e.pose = null;
    },
  },

  /** Stalks, stops with a visible warning, then charges in a line (werewolf). */
  charger: {
    init(e) {
      e.state = 'stalk';
      e.cooldown = 1;
    },
    update(e, game, dt, distance, move) {
      const c = e.def.charge;
      switch (e.state) {
        case 'stalk':
          e.cooldown -= dt;
          if (e.cooldown <= 0 && distance < c.trigger && game.player.alive) {
            // Aim is locked now: the warning gives time to step aside.
            e.state = 'windup';
            e.stateTimer = c.windup;
            e.dirX = move.x;
            e.dirY = move.y;
            e.pose = 'windup';
            e.warning = true;
          }
          break;
        case 'windup':
          move.speed = 0;
          if ((e.stateTimer -= dt) <= 0) {
            e.state = 'charge';
            e.stateTimer = c.duration;
            e.pose = 'charge';
            e.warning = false;
            game.events.push({ type: 'charge', x: e.x, y: e.y });
          }
          break;
        case 'charge':
          move.x = e.dirX;
          move.y = e.dirY;
          move.speed = c.speed / e.def.speed;
          move.keepAway = false;
          e.kbx = e.kby = 0; // nothing stops a charging werewolf
          if ((e.stateTimer -= dt) <= 0) {
            e.state = 'recover';
            e.stateTimer = c.recover;
            e.pose = null;
          }
          break;
        case 'recover':
          move.speed = 0.2;
          if ((e.stateTimer -= dt) <= 0) {
            e.state = 'stalk';
            e.cooldown = c.cooldown;
          }
          break;
      }
    },
  },
};
