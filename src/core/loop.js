// Fixed-step loop: the simulation always advances by 1/tickRate seconds,
// whatever the screen refresh rate. Rendering interpolates between two steps.

/**
 * @param {object} options
 * @param {number} options.tickRate     steps per second
 * @param {number} options.maxFrameTime longest real time accounted for in one frame (s)
 * @param {number} options.maxTicks     most steps run in one frame
 */
export function createFixedStep({ tickRate, maxFrameTime, maxTicks }) {
  const dt = 1 / tickRate;
  let accumulator = 0;

  return {
    dt,

    /**
     * Advances the simulation by the elapsed time and returns the
     * interpolation factor (0 to 1) for rendering.
     * @param {number} frameTime real time since the previous frame (s)
     * @param {(dt: number) => void} step called once per step
     * @param {number} [timeScale=1] time acceleration (debug mode)
     */
    advance(frameTime, step, timeScale = 1) {
      const clamped = Math.min(Math.max(frameTime, 0), maxFrameTime);
      accumulator += clamped * timeScale;

      let ticks = 0;
      while (accumulator >= dt && ticks < maxTicks) {
        step(dt);
        accumulator -= dt;
        ticks++;
      }
      // Too far behind: drop the backlog instead of spiralling.
      if (ticks >= maxTicks) accumulator = 0;

      return accumulator / dt;
    },

    /** Call when resuming from pause, so nothing is caught up. */
    reset() {
      accumulator = 0;
    },
  };
}
