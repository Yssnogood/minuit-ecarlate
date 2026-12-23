// Floating virtual joystick: it appears where the finger lands and follows it
// when it drifts too far, so the player never has to come back to the centre.

import { analogDirection } from '../core/direction.js';

/**
 * @param {HTMLElement} element touch-sensitive area (the whole stage)
 * @param {{radius: number, deadZone: number, allowMouse: boolean}} options
 */
export function createJoystick(element, { radius, deadZone, allowMouse }) {
  const state = {
    active: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    knobX: 0,
    knobY: 0,
    radius,
    used: false, // the player has used touch at least once
  };
  const listeners = [];

  function release(event) {
    if (event.pointerId !== state.pointerId) return;
    state.active = false;
    state.pointerId = null;
  }

  element.addEventListener('pointerdown', (event) => {
    if (state.active) return;
    if (event.pointerType === 'mouse' && !allowMouse) return;
    // Buttons and areas marked data-no-joystick keep their own gestures.
    if (event.target.closest('button, input, select, a, [data-no-joystick]')) return;
    event.preventDefault();
    element.setPointerCapture?.(event.pointerId);
    state.active = true;
    state.pointerId = event.pointerId;
    state.originX = state.knobX = event.clientX;
    state.originY = state.knobY = event.clientY;
    if (event.pointerType !== 'mouse') {
      state.used = true;
      for (const listener of listeners) listener();
    }
  });

  element.addEventListener('pointermove', (event) => {
    if (event.pointerId !== state.pointerId) return;
    event.preventDefault();
    let dx = event.clientX - state.originX;
    let dy = event.clientY - state.originY;
    const distance = Math.hypot(dx, dy);
    if (distance > radius) {
      // The base follows the finger.
      const excess = distance - radius;
      state.originX += (dx / distance) * excess;
      state.originY += (dy / distance) * excess;
      dx = event.clientX - state.originX;
      dy = event.clientY - state.originY;
    }
    state.knobX = state.originX + dx;
    state.knobY = state.originY + dy;
  });

  element.addEventListener('pointerup', release);
  element.addEventListener('pointercancel', release);
  element.addEventListener('lostpointercapture', release);

  return {
    state,

    /** Analog direction, or (0, 0) when the joystick is released. */
    direction(out) {
      if (!state.active) {
        out.x = 0;
        out.y = 0;
        return out;
      }
      return analogDirection(
        (state.knobX - state.originX) / radius,
        (state.knobY - state.originY) / radius,
        deadZone,
        out,
      );
    },

    /** Called on the first touch of every gesture. */
    onTouch(listener) {
      listeners.push(listener);
    },

    reset() {
      state.active = false;
      state.pointerId = null;
    },
  };
}
