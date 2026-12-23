// Assemble les images d'animation d'un perso à partir de calques.
//
// Un perso est décrit par :
// - size        : taille du sprite (carré)
// - palette     : clé → couleur
// - outline     : options de contour (voir pixelart.rasterize)
// - layers      : calques empilés dans l'ordre ; `bob: true` = suit le rebond du corps,
//                 `feet: true` = remplacé par les pieds de l'image en cours
// - feet        : jeux de pieds nommés
// - animations  : pour chaque animation, liste d'images { bob, feet }
// - anchor      : point du sprite posé sur la position du perso (sous les pieds)
// - light       : point d'où part la lumière du perso (facultatif)

import { compose, rasterize } from './pixelart.js';

export function buildCharacter(spec) {
  const animations = {};
  for (const [name, frames] of Object.entries(spec.animations)) {
    animations[name] = frames.map((frame) => {
      const parts = [];
      for (const layer of spec.layers) {
        if (layer.feet) {
          const feet = spec.feet[frame.feet];
          if (!feet) throw new Error(`Pieds inconnus « ${frame.feet} »`);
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
  return {
    id: spec.id,
    size: spec.size,
    anchor: spec.anchor,
    light: spec.light ?? null,
    animations,
  };
}

/** Image à afficher selon l'état du perso. */
export function frameIndex(animation, time, fps) {
  const n = Math.floor(time * fps) % animation.length;
  return n < 0 ? n + animation.length : n;
}
