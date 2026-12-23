// The night (GAME_DESIGN.md §2): the clock, the Blood Moon and the respite
// after it. Everything is derived from game.time each step, so jumping in
// time (debug) lands in a consistent state.

/**
 * Night clock for a game time.
 * @returns {{hours: number, minutes: number, progress: number}} progress: 0 at midnight, 1 at dawn
 */
export function clockAt(clock, minutes, out = { hours: 0, minutes: 0, progress: 0 }) {
  const progress = Math.min(1, Math.max(0, minutes / clock.duration));
  // The epsilon keeps 4 h 12 from showing as 4 h 11 through float error.
  const total = (clock.startHour + progress * (clock.endHour - clock.startHour)) * 60 + 1e-6;
  out.hours = Math.floor(total / 60);
  out.minutes = Math.floor(total % 60);
  out.progress = progress;
  return out;
}

/** Blood Moon phase at a given time: none, warning, active or respite. */
export function moonPhase(night, minutes) {
  const { bloodMoon, respite } = night;
  if (minutes >= bloodMoon.from - bloodMoon.warning && minutes < bloodMoon.from) return 'warning';
  if (minutes >= bloodMoon.from && minutes < bloodMoon.to) return 'active';
  if (minutes >= bloodMoon.to && minutes < bloodMoon.to + respite.duration) return 'respite';
  return 'none';
}

export function createNightState() {
  return {
    phase: 'none',
    // 0 → 1 strength of the red light: rises during the warning, fades
    // during the respite. For the renderer.
    moonLight: 0,
    enemySpeed: 1,
    targetMultiplier: 1,
    spawning: true, // false during the respite
    clock: { hours: 0, minutes: 0, progress: 0 },
  };
}

const EVENTS = { warning: 'bloodMoonWarning', active: 'bloodMoonRise', respite: 'bloodMoonSet', none: null };

/** Updates the night state and the multipliers it imposes on the run. */
export function updateNight(game) {
  const rules = game.rules.night;
  const state = game.night;
  const minutes = game.time / 60;
  const phase = moonPhase(rules, minutes);
  if (phase !== state.phase) {
    const event = EVENTS[phase];
    // The respite ending is not announced; a jump back in time is not either.
    if (event) game.events.push({ type: event });
    state.phase = phase;
  }

  const { bloodMoon, respite } = rules;
  const active = phase === 'active';
  state.enemySpeed = active ? bloodMoon.enemySpeed : 1;
  state.targetMultiplier = active ? bloodMoon.targetMultiplier : 1;
  state.spawning = phase !== 'respite';
  game.xpMultiplier = active ? bloodMoon.xp : 1;

  if (phase === 'warning') state.moonLight = (minutes - (bloodMoon.from - bloodMoon.warning)) / bloodMoon.warning;
  else if (active) state.moonLight = 1;
  else if (phase === 'respite') state.moonLight = 1 - (minutes - bloodMoon.to) / respite.duration;
  else state.moonLight = 0;

  clockAt(rules.clock, minutes, state.clock);
}
