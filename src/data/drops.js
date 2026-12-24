// Items dropped on the ground by slain enemies (EXTENSION_V1-5.md §6):
// heals, the bubble shield and the rare gem magnet.
//
// Drops are not rolled on each kill: each schedule runs a timer, and when
// it rings (and its chance roll succeeds), the next enemy slain drops the
// item. The rate then stays steady whatever the size of the horde.

export const DROPS = {
  lifetime: 45, // s an item stays on the ground
  blinkAt: 8, // s left when it starts blinking
  pickupRadius: 14, // px between the hero's feet and the item

  items: {
    healSmall: { kind: 'heal', amount: 15, sprite: 'healSmall' },
    healLarge: { kind: 'heal', amount: 40, sprite: 'healLarge' },
    // Absorbs up to `absorb` damage for `duration` s, then fades
    bubble: { kind: 'shield', absorb: 40, duration: 20, sprite: 'bubble' },
    // Every gem on the ground flies to the hero
    magnet: { kind: 'magnet', sprite: 'moonMagnet' },
  },

  schedules: [
    // About 1.5 heals a minute (every 30 to 50 s), one in four a large one.
    { every: [30, 50], chance: 1, pick: [['healSmall', 3], ['healLarge', 1]] },
    // About three bubbles in a full night.
    { every: [150, 210], chance: 1, pick: [['bubble', 1]] },
    // Rolled once a minute: about one magnet every three nights.
    { every: [60, 60], chance: 1 / 30, pick: [['magnet', 1]] },
  ],
};
