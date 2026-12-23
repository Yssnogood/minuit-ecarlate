// Lasting effects on enemies: burning and slowed. Set by powers/elements.js.

import { hurtEnemy } from './damage.js';

export function updateStatus(game, dt) {
  for (const e of game.enemies.active) {
    if (e.dead) continue;
    if (e.slowTimer > 0) e.slowTimer -= dt;
    if (e.burnTimer > 0) {
      e.burnTimer -= dt;
      e.burnTick -= dt;
      if (e.burnTick <= 0) {
        e.burnTick += e.burnInterval;
        hurtEnemy(game, e, e.burnDamage, e.burnSource, false, false);
      }
    }
  }
}
