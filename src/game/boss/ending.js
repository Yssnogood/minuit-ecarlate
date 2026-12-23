// The end of the night (GAME_DESIGN.md §2): once the Countess falls, the
// clock runs to 6 AM if it is not there yet, then the sun rises and a wave
// of light sweeps the horde away, turning it to ash. Then: victory.
//
// During the ending the world holds its breath: nothing spawns, enemies
// stand still and the hero cannot be hurt.

import { clockAt } from '../night/night.js';

/** Starts the ending (called when the Countess dies). */
export function startEnding(game) {
  const minutes = game.time / 60;
  const before = minutes < game.rules.night.clock.duration;
  game.ending = {
    phase: before ? 'clock' : 'sunrise',
    timer: 0,
    clockFrom: minutes,
    clockMinutes: minutes,
    radius: 0, // px, light wave around the hero
    progress: 0, // 0 → 1 over the whole sunrise, for the renderer
  };
  game.shots.releaseAll();
  // Enemies freeze where they are: no interpolation drift.
  for (const e of game.enemies.active) {
    e.prevX = e.x;
    e.prevY = e.y;
    e.vx = e.vy = 0;
  }
  if (!before) game.events.push({ type: 'sunrise', x: game.player.x, y: game.player.y });
}

/** One step of the ending. */
export function updateEnding(game, dt) {
  const ending = game.ending;
  const { sunrise, night } = game.rules;
  const duration = night.clock.duration;
  ending.timer += dt;

  if (ending.phase === 'clock') {
    const t = Math.min(1, ending.timer / sunrise.fastForward);
    ending.clockMinutes = ending.clockFrom + (duration - ending.clockFrom) * t;
    if (t >= 1) {
      ending.phase = 'sunrise';
      ending.timer = 0;
      game.events.push({ type: 'sunrise', x: game.player.x, y: game.player.y });
    }
  } else if (ending.phase === 'sunrise') {
    const t = Math.min(1, ending.timer / sunrise.wave);
    ending.progress = t;
    const { player, view } = game;
    ending.radius = t * (Math.hypot(view.halfWidth, view.halfHeight) + 48);
    const r2 = ending.radius * ending.radius;
    for (const e of game.enemies.active) {
      if (e.dead) continue;
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      if (dx * dx + dy * dy > r2) continue;
      e.dead = true;
      game.stats.kills++;
      game.events.push({ type: 'ash', x: e.x, y: e.y, enemy: e.def.id, elite: e.elite });
    }
    if (t >= 1) {
      ending.phase = 'morning';
      ending.timer = 0;
      game.enemies.releaseAll(); // the rest, far off screen, is gone too
    }
  } else if (ending.phase === 'morning' && ending.timer >= sunrise.after) {
    game.won = true;
    game.over = true;
    game.events.push({ type: 'victory' });
  }

  game.night.phase = 'none';
  game.night.moonLight = 0;
  clockAt(night.clock, ending.phase === 'clock' ? ending.clockMinutes : duration, game.night.clock);
}
