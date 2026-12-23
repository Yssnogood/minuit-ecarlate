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

  /** Creeps at the hero in little hops (blood slime). */
  hop: {
    init(e, game) {
      e.weavePhase = game.rng.next();
    },
    update(e, game, dt, distance, move) {
      const { frequency, low } = e.def.hop;
      const t = (game.time * frequency + e.weavePhase) % 1;
      // A quick leap over the first 40 % of each hop, then a slow creep.
      move.speed = t < 0.4 ? 1.8 : low;
      e.pose = t < 0.4 ? 'hop' : null;
    },
  },

  /**
   * A stone statue waiting on the hero's path; it wakes with a warning when
   * she comes close or strikes it, then flies at her (gargoyle).
   */
  gargoyle: {
    init(e, game) {
      const { frequency } = e.def.gargoyle.weave;
      e.state = 'stone';
      e.pose = 'stone';
      e.harmless = true;
      e.flying = false;
      e.weavePhase = game.rng.range(0, Math.PI * 2);
      e.weaveFrequency = game.rng.range(frequency[0], frequency[1]);
    },
    update(e, game, dt, distance, move) {
      const g = e.def.gargoyle;
      if (e.state === 'stone') {
        move.speed = 0;
        e.kbx = e.kby = 0; // a statue does not budge
        if (distance < g.wakeRange || e.struck) {
          e.state = 'waking';
          e.stateTimer = g.wakeTime;
          e.pose = 'waking';
          e.warning = true;
          game.events.push({ type: 'gargoyleWake', x: e.x, y: e.y });
        }
        return;
      }
      if (e.state === 'waking') {
        move.speed = 0;
        if ((e.stateTimer -= dt) > 0) return;
        e.state = 'fly';
        e.pose = null;
        e.warning = false;
        e.harmless = false;
        e.flying = true;
      }
      const w = Math.sin(game.time * e.weaveFrequency * Math.PI * 2 + e.weavePhase) * g.weave.amplitude;
      const mx = move.x - move.y * w;
      const my = move.y + move.x * w;
      const length = Math.hypot(mx, my) || 1;
      move.x = mx / length;
      move.y = my / length;
    },
  },

  /**
   * A chest that waits and blinks now and then; when the hero comes close or
   * strikes it, it bounds at her in leaps (biting chest).
   */
  mimic: {
    init(e, game) {
      e.state = 'wait';
      e.pose = 'closed';
      e.cooldown = game.rng.range(...e.def.mimic.blinkEvery);
    },
    update(e, game, dt, distance, move) {
      const m = e.def.mimic;
      switch (e.state) {
        case 'wait':
          move.speed = 0;
          e.kbx = e.kby = 0;
          // Its only tell: it blinks.
          e.cooldown -= dt;
          if (e.cooldown <= 0) {
            e.pose = e.pose === 'blink' ? 'closed' : 'blink';
            e.cooldown = e.pose === 'blink' ? 0.18 : game.rng.range(m.blinkEvery[0], m.blinkEvery[1]);
          }
          if (distance < m.wakeRange || e.struck) {
            e.state = 'rest';
            e.stateTimer = 0.25;
            e.pose = 'bite';
            game.events.push({ type: 'mimicWake', x: e.x, y: e.y });
          }
          break;
        case 'rest':
          move.speed = 0;
          if ((e.stateTimer -= dt) <= 0) {
            e.state = 'leap';
            e.stateTimer = m.leap;
            e.dirX = move.x;
            e.dirY = move.y;
            e.pose = 'leap';
          }
          break;
        case 'leap':
          move.x = e.dirX;
          move.y = e.dirY;
          move.speed = m.leapSpeed;
          move.keepAway = false;
          if ((e.stateTimer -= dt) <= 0) {
            e.state = 'rest';
            e.stateTimer = m.rest;
            e.pose = 'bite';
          }
          break;
      }
    },
  },

  /**
   * Drifts through everything, out of reach; close to the hero it takes
   * shape, lunges for a moment, then fades away again (spectre).
   */
  spectre: {
    init(e) {
      e.state = 'drift';
      e.intangible = true;
      e.cooldown = 0;
    },
    update(e, game, dt, distance, move) {
      const s = e.def.spectre;
      if (e.state === 'drift') {
        if (e.cooldown > 0) {
          e.cooldown -= dt;
          move.speed = 0.6;
        }
        if (e.cooldown <= 0 && distance < s.strikeRange && game.player.alive) {
          e.state = 'strike';
          e.stateTimer = s.solid;
          e.intangible = false;
          e.harmless = true; // not until it has fully taken shape
          e.warning = true;
          e.pose = 'strike';
          game.events.push({ type: 'spectreStrike', x: e.x, y: e.y });
        }
        return;
      }
      e.stateTimer -= dt;
      if (e.harmless) {
        move.speed = 0.3;
        if (s.solid - e.stateTimer >= s.warn) {
          e.harmless = false;
          e.warning = false;
        }
      } else {
        move.speed = s.lunge;
        move.keepAway = false;
      }
      if (e.stateTimer <= 0) {
        e.state = 'drift';
        e.intangible = true;
        e.harmless = false;
        e.warning = false;
        e.pose = null;
        e.cooldown = s.rest;
      }
    },
  },

  /**
   * Walks where it faces and turns slowly towards the hero; its shield
   * takes most of what hits it from the front (haunted armour).
   */
  armor: {
    init(e, game) {
      e.dirX = game.player.x - e.x;
      e.dirY = game.player.y - e.y;
      const length = Math.hypot(e.dirX, e.dirY) || 1;
      e.dirX /= length;
      e.dirY /= length;
    },
    update(e, game, dt, distance, move) {
      const current = Math.atan2(e.dirY, e.dirX);
      let turn = Math.atan2(move.y, move.x) - current;
      if (turn > Math.PI) turn -= Math.PI * 2;
      else if (turn < -Math.PI) turn += Math.PI * 2;
      const step = e.def.armor.turnSpeed * dt;
      const angle = current + Math.max(-step, Math.min(step, turn));
      e.dirX = Math.cos(angle);
      e.dirY = Math.sin(angle);
      move.x = e.dirX;
      move.y = e.dirY;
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
