// Joystick virtuel flottant : il apparaît là où le doigt se pose et suit le
// doigt s'il s'éloigne trop, pour qu'on n'ait jamais à revenir au centre.

import { analogDirection } from '../core/direction.js';

/**
 * @param {HTMLElement} element zone sensible (toute la scène)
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
    used: false, // le joueur a déjà utilisé le tactile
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
    // Les boutons et zones marquées data-no-joystick gardent leurs propres gestes.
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
      // Le socle suit le doigt.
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

    /** Direction analogique, ou (0, 0) si le joystick est relâché. */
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

    /** Appelé au premier contact tactile de chaque geste. */
    onTouch(listener) {
      listeners.push(listener);
    },

    reset() {
      state.active = false;
      state.pointerId = null;
    },
  };
}
