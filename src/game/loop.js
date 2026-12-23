// Boucle à pas fixe : la logique avance toujours par pas de 1/tickRate seconde,
// quelle que soit la fréquence de l'écran. Le rendu interpole entre deux pas.

/**
 * @param {object} options
 * @param {number} options.tickRate     pas par seconde
 * @param {number} options.maxFrameTime temps réel maximal pris en compte par image (s)
 * @param {number} options.maxTicks     nombre maximal de pas par image
 */
export function createFixedStep({ tickRate, maxFrameTime, maxTicks }) {
  const dt = 1 / tickRate;
  let accumulator = 0;

  return {
    dt,

    /**
     * Avance la simulation du temps écoulé et renvoie le facteur d'interpolation
     * (entre 0 et 1) pour le rendu.
     * @param {number} frameTime temps réel écoulé depuis l'image précédente (s)
     * @param {(dt: number) => void} step fonction appelée à chaque pas
     * @param {number} [timeScale=1] accélération du temps (mode debug)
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
      // Trop de retard : on abandonne le reste plutôt que de s'emballer.
      if (ticks >= maxTicks) accumulator = 0;

      return accumulator / dt;
    },

    /** À appeler à la reprise après une pause, pour ne rien rattraper. */
    reset() {
      accumulator = 0;
    },
  };
}
