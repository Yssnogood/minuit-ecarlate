// Browser shell: owns the fixed-step loop, pause and focus handling, resizing,
// and the current scene. Scenes (title, character select, play, game over…)
// share one interface and never deal with the browser frame loop themselves.
//
// Scene interface:
//   canPause?                 false to ignore pause requests (default true)
//   enter?()                  called when the scene becomes current
//   exit?()                   called when it is replaced
//   update(dt)                one fixed simulation step
//   render(alpha, options)    draws the current state, alpha = interpolation

import { createFixedStep } from '../core/loop.js';

/**
 * @param {object} options
 * @param {object} options.engine    config/engine.js
 * @param {object} options.renderer
 * @param {object} options.input
 * @param {object} options.overlay   pause screen and button
 * @param {string[]} options.pauseKeys
 */
export function createApp({ engine, renderer, input, overlay, pauseKeys }) {
  const loop = createFixedStep({
    tickRate: engine.tickRate,
    maxFrameTime: engine.maxFrameTime,
    maxTicks: engine.maxTicksPerFrame,
  });
  // frameTime: real seconds since the last frame, scaled, 0 while paused
  // (drives purely visual effects that live outside the simulation).
  const renderOptions = { hitbox: false, joystick: input.joystick.state, frameTime: 0 };
  const frameListeners = [];
  const pauseListeners = [];
  let scene = null;
  let paused = false;
  let timeScale = 1;
  let alpha = 0;
  let dirty = true;
  let last = 0;

  function setPaused(value) {
    if (paused === value) return;
    paused = value;
    overlay.setPaused(value);
    input.reset();
    loop.reset();
    dirty = true;
    for (const listener of pauseListeners) listener(value);
  }

  // A scene can refuse the pause (e.g. once the run is over).
  const canPause = () => scene?.canPause !== false;
  input.onKeys(pauseKeys, () => {
    if (paused || canPause()) setPaused(!paused);
  });
  overlay.onPauseButton(() => canPause() && setPaused(true));
  overlay.onResume(() => setPaused(false));
  // Auto-pause as soon as the player looks elsewhere.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && canPause()) setPaused(true);
  });
  window.addEventListener('blur', () => canPause() && setPaused(true));

  function resize() {
    renderer.resize();
    dirty = true;
  }
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);

  const step = (dt) => scene.update(dt);

  function frame(now) {
    const frameTime = (now - last) / 1000;
    last = now;

    renderOptions.frameTime = paused ? 0 : Math.min(frameTime, engine.maxFrameTime) * timeScale;
    if (scene && !paused) {
      alpha = loop.advance(frameTime, step, timeScale);
      dirty = true;
    }
    if (scene && dirty) {
      scene.render(alpha, renderOptions);
      dirty = false;
    }
    for (const listener of frameListeners) listener(frameTime);
    requestAnimationFrame(frame);
  }

  const app = {
    renderOptions,

    /** Switches to another scene. */
    setScene(next) {
      scene?.exit?.();
      scene = next;
      loop.reset();
      scene.enter?.();
      dirty = true;
    },

    /** Starts the browser frame loop, with a first scene if given. */
    start(firstScene) {
      resize();
      if (firstScene) app.setScene(firstScene);
      requestAnimationFrame((now) => {
        last = now;
        frame(now);
      });
    },

    get scene() {
      return scene;
    },

    get paused() {
      return paused;
    },
    setPaused,

    get timeScale() {
      return timeScale;
    },
    set timeScale(value) {
      timeScale = value;
    },

    /** Asks for a redraw on the next frame (useful while paused). */
    requestRender() {
      dirty = true;
    },

    /** Calls `listener(frameTime)` after every browser frame. */
    onFrame(listener) {
      frameListeners.push(listener);
    },

    /** Calls `listener(paused)` whenever the game pauses or resumes. */
    onPauseChange(listener) {
      pauseListeners.push(listener);
    },
  };
  return app;
}
