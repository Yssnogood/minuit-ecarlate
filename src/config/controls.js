// Input bindings. Keys are matched on event.code (physical position),
// so 'KeyW' is the W of a QWERTY keyboard and the Z of an AZERTY one.

export const CONTROLS = {
  keys: {
    up: ['KeyW', 'ArrowUp'],
    down: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    pause: ['Escape', 'KeyP'],
    back: ['Escape'], // menus; on the game over screen, change hero
    restart: ['Enter', 'NumpadEnter', 'Space'], // on the game over screen
    // Level-up screen
    choose: ['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'],
    confirm: ['Enter', 'NumpadEnter', 'Space'],
    reroll: ['KeyR'],
  },

  touch: {
    joystickRadius: 44, // CSS px
    deadZone: 0.15, // fraction of the radius
  },
};
