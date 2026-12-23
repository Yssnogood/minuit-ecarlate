// Écran de pause, bouton pause (tactile) et aide affichée au démarrage.

export function createOverlay(root, texts) {
  const pauseScreen = root.querySelector('#pause');
  const pauseButton = root.querySelector('#pause-button');
  const resumeButton = root.querySelector('#resume');
  const hint = root.querySelector('#hint');

  pauseScreen.querySelector('h2').textContent = texts.pause.title;
  pauseScreen.querySelector('p').textContent = texts.pause.help;
  resumeButton.textContent = texts.pause.resume;
  pauseButton.setAttribute('aria-label', texts.pause.button);
  pauseButton.title = texts.pause.button;

  let hintTimer = null;

  return {
    onPauseButton(listener) {
      pauseButton.addEventListener('click', listener);
    },

    onResume(listener) {
      resumeButton.addEventListener('click', listener);
    },

    setPaused(paused) {
      pauseScreen.hidden = !paused;
      pauseButton.hidden = paused || !pauseButton.dataset.enabled;
      if (paused) resumeButton.focus({ preventScroll: true });
    },

    /** Le bouton pause n'apparaît que sur les écrans tactiles. */
    enableTouchControls() {
      pauseButton.dataset.enabled = '1';
      if (pauseScreen.hidden) pauseButton.hidden = false;
    },

    showHint(text, seconds) {
      hint.textContent = text;
      hint.classList.add('visible');
      this.hideHintIn(seconds);
    },

    hideHintIn(seconds) {
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => hint.classList.remove('visible'), seconds * 1000);
    },

    setHintText(text) {
      hint.textContent = text;
    },
  };
}
