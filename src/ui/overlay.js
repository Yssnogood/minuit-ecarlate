// Pause screen (resume, options, quit), pause button (touch) and hints.

export function createOverlay(root, texts) {
  const pauseScreen = root.querySelector('#pause');
  const pauseButton = root.querySelector('#pause-button');
  const resumeButton = root.querySelector('#resume');
  const optionsButton = root.querySelector('#pause-options');
  const quitButton = root.querySelector('#quit');
  const hint = root.querySelector('#hint');

  pauseScreen.querySelector('h2').textContent = texts.pause.title;
  pauseScreen.querySelector('.help').textContent = texts.pause.help;
  resumeButton.textContent = texts.pause.resume;
  optionsButton.textContent = texts.pause.options;
  quitButton.textContent = texts.pause.quit;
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

    onOptions(listener) {
      optionsButton.addEventListener('click', listener);
    },

    onQuit(listener) {
      quitButton.addEventListener('click', listener);
    },

    /** The pause screen ignores input while the options are on top. */
    setActive(active) {
      pauseScreen.inert = !active;
      if (active && !pauseScreen.hidden) optionsButton.focus({ preventScroll: true });
    },

    /** No pause button outside a run (title, character select). */
    setPauseButtonAllowed(allowed) {
      pauseButton.dataset.allowed = allowed ? '1' : '';
      pauseButton.hidden = !allowed || !pauseScreen.hidden || !pauseButton.dataset.enabled;
    },

    setPaused(paused) {
      pauseScreen.hidden = !paused;
      pauseButton.hidden = paused || !pauseButton.dataset.enabled || !pauseButton.dataset.allowed;
      if (paused) resumeButton.focus({ preventScroll: true });
    },

    /** The pause button only shows on touch screens. */
    enableTouchControls() {
      pauseButton.dataset.enabled = '1';
      if (pauseScreen.hidden && pauseButton.dataset.allowed) pauseButton.hidden = false;
    },

    showHint(text, seconds) {
      hint.textContent = text;
      hint.classList.add('visible');
      this.hideHintIn(seconds);
    },

    get hintVisible() {
      return hint.classList.contains('visible');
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
