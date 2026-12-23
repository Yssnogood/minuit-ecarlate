// Builds a character's animation frames from layers.
//
// A character is described by:
// - size        sprite size (square)
// - palette     key → colour
// - outline     outline options (see pixelart.rasterize)
// - layers      layers stacked in order; `bob: true` follows the body bounce,
//               `feet: true` is replaced by the current frame's feet
// - feet        named sets of feet
// - animations  for each animation, a list of frames { bob, feet }
// - anchor      sprite point placed on the character's position (under the feet)
// - light       point the character's light comes from (optional)
// - flash       also build white copies of the frames, for hit flashes

import { compose, rasterize, silhouette } from './pixelart.js';

export function buildCharacter(spec) {
  const animations = {};
  for (const [name, frames] of Object.entries(spec.animations)) {
    animations[name] = frames.map((frame) => {
      const parts = [];
      for (const layer of spec.layers) {
        if (layer.feet) {
          const feet = spec.feet[frame.feet];
          if (!feet) throw new Error(`Unknown feet "${frame.feet}"`);
          parts.push({ rows: feet.rows, x: feet.x, y: feet.y });
          continue;
        }
        const dy = layer.bob ? frame.bob : 0;
        parts.push({ rows: layer.rows, x: layer.x, y: layer.y + dy });
      }
      const grid = compose(spec.size, spec.size, parts);
      return rasterize(grid, spec.palette, spec.outline);
    });
  }
  // White copies of every frame, for the hit flash (`flash: true` in the spec).
  const flashAnimations = spec.flash
    ? Object.fromEntries(Object.entries(animations).map(([name, frames]) => [name, frames.map((f) => silhouette(f))]))
    : null;
  return {
    id: spec.id,
    size: spec.size,
    anchor: spec.anchor,
    light: spec.light ?? null,
    animations,
    flashAnimations,
  };
}

/** Frame to display for a given animation time. */
export function frameIndex(animation, time, fps) {
  const n = Math.floor(time * fps) % animation.length;
  return n < 0 ? n + animation.length : n;
}
