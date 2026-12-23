// Power modifiers (GAME_DESIGN.md §4): pierce, bounce, explosion, chain.
//
// A modifier reacts to events in a power's life. Shapes call `runModifiers`
// at the right moments, so adding a modifier never means editing a shape.
// None is needed by the Light Orbs; the others arrive with their weapons in
// milestone 3.
//
// Hooks:
//   onHit(game, power, enemy)   after a hit landed

export const MODIFIERS = {};

/** Runs one hook of every modifier listed by the power. */
export function runModifiers(hook, game, power, ...args) {
  for (const id of power.def.modifiers) {
    const modifier = MODIFIERS[id];
    if (!modifier) throw new Error(`Unknown modifier "${id}"`);
    modifier[hook]?.(game, power, ...args);
  }
}
