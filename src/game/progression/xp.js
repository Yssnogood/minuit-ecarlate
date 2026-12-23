// Experience and levels (GAME_DESIGN.md §5).

/** XP needed to go from `level` to `level + 1`. */
export function xpToNext(curve, level) {
  const { early, late } = curve;
  if (level <= early.until) return early.base + early.step * (level - 1);
  return late.base + late.step * (level - late.from);
}

export function createProgress(curve, rerolls) {
  return {
    level: 1,
    xp: 0, // towards the next level
    next: xpToNext(curve, 1),
    pending: 0, // level-ups waiting for the player to choose
    weaponPicks: 0, // new-weapon choices won from Vorgath, shown before level-ups
    rerolls,
    gems: 0, // gems collected this run
  };
}

/** Adds XP; every level reached queues one upgrade choice. */
export function addXp(game, amount) {
  const progress = game.progress;
  progress.xp += amount * game.xpMultiplier;
  while (progress.xp >= progress.next) {
    progress.xp -= progress.next;
    progress.level++;
    progress.pending++;
    progress.next = xpToNext(game.rules.progression.xpCurve, progress.level);
    game.events.push({ type: 'levelUp', level: progress.level, x: game.player.x, y: game.player.y - 10 });
  }
}
