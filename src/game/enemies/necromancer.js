// The necromancer (EXTENSION_V1-5.md §3) and the graves it raises. Fallen
// ghouls leave a grave for a while; a necromancer keeps its distance from
// the hero and, every few seconds, raises the graves around it. Raised
// ghouls are worth no XP.
// Lives apart from behaviors.js because it spawns enemies; it registers
// itself, like the Countess.

import { registerBehavior } from './behaviors.js';
import { spawnEnemy } from './enemies.js';

const MAX_GRAVES = 32;
const GRAVE_LIFE = 30; // s before a grave is forgotten

/** Remembers where a raisable enemy fell. */
export function recordGrave(game, enemy) {
  const graves = game.graves;
  if (graves.length >= MAX_GRAVES) graves.shift();
  graves.push({ x: enemy.x, y: enemy.y, time: game.time });
}

/**
 * Raises up to `count` graves within `reach` of (x, y), nearest first.
 * @returns {number} ghouls raised
 */
export function raiseGraves(game, x, y, count, reach) {
  const graves = game.graves;
  // Old graves are forgotten first, so the search below sees stable indices.
  while (graves.length > 0 && game.time - graves[0].time > GRAVE_LIFE) graves.shift();
  const def = game.rules.enemies.ghoul;
  let raised = 0;
  while (raised < count) {
    let best = -1;
    let bestD2 = reach * reach;
    for (let i = 0; i < graves.length; i++) {
      const g = graves[i];
      const dx = g.x - x;
      const dy = g.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = i;
      }
    }
    if (best < 0) break;
    const [grave] = graves.splice(best, 1);
    const ghoul = spawnEnemy(game, def, grave.x, grave.y);
    ghoul.xp = 0;
    ghoul.raised = true;
    game.events.push({ type: 'raise', x: grave.x, y: grave.y });
    raised++;
  }
  return raised;
}

export const NECROMANCER_BEHAVIOR = {
  init(e, game) {
    e.cooldown = e.def.necromancer.every * game.rng.range(0.4, 0.7);
  },
  update(e, game, dt, distance, move) {
    const n = e.def.necromancer;
    const [near, far] = n.keepDistance;
    move.keepAway = false;
    if (distance < near) {
      move.x = -move.x; // back off
      move.y = -move.y;
    } else if (distance <= far) {
      // Far enough: drift sideways, slowly.
      const tx = -move.y * e.side;
      const ty = move.x * e.side;
      move.x = tx;
      move.y = ty;
      move.speed = 0.4;
    }

    if (e.pose === 'cast') {
      move.speed = 0;
      if ((e.stateTimer -= dt) <= 0) e.pose = null;
      return;
    }
    e.cooldown -= dt;
    if (e.cooldown > 0) return;
    if (raiseGraves(game, e.x, e.y, n.raise, n.reach) > 0) {
      e.cooldown = n.every;
      e.pose = 'cast';
      e.stateTimer = n.castTime;
      game.events.push({ type: 'necroCast', x: e.x, y: e.y });
    } else e.cooldown = 1; // nothing to raise yet: look again soon
  },
};

registerBehavior('necromancer', NECROMANCER_BEHAVIOR);
