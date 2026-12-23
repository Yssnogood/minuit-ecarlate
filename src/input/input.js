// Regroupe clavier et tactile en une seule direction de déplacement.

import { directionFromKeys } from '../game/movement.js';
import { createKeyboard } from './keyboard.js';
import { createJoystick } from './touch.js';

export function createInput({ element, config, allowMouseJoystick = false }) {
  const controls = config.controls;
  const keyboard = createKeyboard([
    ...controls.up,
    ...controls.down,
    ...controls.left,
    ...controls.right,
    'Space',
  ]);
  const joystick = createJoystick(element, {
    radius: config.touch.joystickRadius,
    deadZone: config.touch.deadZone,
    allowMouse: allowMouseJoystick,
  });
  const direction = { x: 0, y: 0 };

  return {
    keyboard,
    joystick,

    /** Direction voulue (longueur ≤ 1). Le joystick a la priorité s'il est tenu. */
    direction() {
      if (joystick.state.active) return joystick.direction(direction);
      return directionFromKeys(
        keyboard.anyDown(controls.up),
        keyboard.anyDown(controls.down),
        keyboard.anyDown(controls.left),
        keyboard.anyDown(controls.right),
        direction,
      );
    },

    reset() {
      joystick.reset();
    },
  };
}
