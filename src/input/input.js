// Merges keyboard and touch into a single movement direction.

import { directionFromKeys } from '../core/direction.js';
import { createKeyboard } from './keyboard.js';
import { createJoystick } from './touch.js';

/**
 * @param {object} options
 * @param {HTMLElement} options.element touch-sensitive area (the whole stage)
 * @param {object} options.controls     config/controls.js
 * @param {boolean} [options.allowMouseJoystick] lets the mouse drive the joystick (debug)
 */
export function createInput({ element, controls, allowMouseJoystick = false }) {
  const { keys, touch } = controls;
  const keyboard = createKeyboard([...keys.up, ...keys.down, ...keys.left, ...keys.right, 'Space']);
  const joystick = createJoystick(element, {
    radius: touch.joystickRadius,
    deadZone: touch.deadZone,
    allowMouse: allowMouseJoystick,
  });
  const direction = { x: 0, y: 0 };

  return {
    keyboard,
    joystick,

    /** Desired direction (length ≤ 1). The joystick wins while it is held. */
    direction() {
      if (joystick.state.active) return joystick.direction(direction);
      return directionFromKeys(
        keyboard.anyDown(keys.up),
        keyboard.anyDown(keys.down),
        keyboard.anyDown(keys.left),
        keyboard.anyDown(keys.right),
        direction,
      );
    },

    /** Subscribes to presses of one of the given keys. */
    onKeys(codes, listener) {
      keyboard.onPress((code) => {
        if (codes.includes(code)) listener(code);
      });
    },

    reset() {
      joystick.reset();
    },
  };
}
