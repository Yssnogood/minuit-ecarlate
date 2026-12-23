// Input bindings. Keys are matched on event.code (physical position),
// so 'KeyW' is the W of a QWERTY keyboard and the Z of an AZERTY one.

export const CONTROLS = {
  keys: {
    up: ['KeyW', 'ArrowUp'],
    down: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    pause: ['Escape', 'KeyP'],
    restart: ['Enter', 'NumpadEnter', 'Space'], // on the game over screen
  },

  touch: {
    joystickRadius: 44, // CSS px
    deadZone: 0.15, // fraction of the radius
  },
};
