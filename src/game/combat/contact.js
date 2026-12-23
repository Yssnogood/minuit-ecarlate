// Enemies hurt the hero by touching her.

import { damagePlayer } from './damage.js';

/** Largest enemy radius we expect; only used to size the grid query. */
const QUERY_MARGIN = 16;

export function updateContacts(game) {
  const { player } = game;
  if (!player.alive || player.hurtTimer > 0) return;
  const cx = player.x;
  const cy = player.y + player.hitbox.offsetY;
  const near = game.scratch.near;
  game.grid.query(cx, cy, player.hitbox.radius + QUERY_MARGIN, near);

  for (const e of near) {
    if (e.dead || e.freezeTimer > 0) continue; // a frozen enemy is harmless
    // Enemy body centre sits one radius above its feet.
    const dx = e.x - cx;
    const dy = e.y - e.radius - cy;
    const reach = player.hitbox.radius + e.radius;
    if (dx * dx + dy * dy < reach * reach) {
      damagePlayer(game, e.damage);
      return; // one hit, then invulnerability
    }
  }
}
