// Helpers shared by the shapes.

/** Seconds until the next cast, with the hero's cooldown bonus. */
export function cooldownOf(power, player) {
  return power.stats.cooldown * player.cooldownMultiplier;
}

/** Where the hero's attacks start from: her body, not her feet. */
export function heroBody(player, out) {
  out.x = player.x;
  out.y = player.y + player.hitbox.offsetY;
  return out;
}
