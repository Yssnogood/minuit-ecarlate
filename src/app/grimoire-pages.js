// What the grimoire shows, built from the data and the saved discoveries:
// the reactions (known or "???" with a hint) and the bestiary (each enemy's
// sprite, or its dark outline while it has not been met).

import { toCanvas } from '../render/images.js';
import { enemySprite } from '../sprites/index.js';
import { silhouette } from '../sprites/lib/pixelart.js';

// Reaction colours, as in the banners (the tints of index.html).
const REACTION_COLORS = { thermalShock: '#ff8a3d', conduction: '#9be7ff', toxicExplosion: '#7ee05a' };
const UNKNOWN_SHADE = '#2a2640';
const BOSSES = ['countess', 'vorgath'];

/** A sprite drawn at twice its size (bosses, already large, at their size). */
function picture(image, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(toCanvas(image), 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * @param {object} rules        app/rules.js (reaction order, enemies)
 * @param {object} texts        data/texts.js
 * @param {{reactions: string[], enemies: string[]}} discoveries
 * @param {boolean} touch
 */
export function buildGrimoirePages(rules, texts, discoveries, touch) {
  const g = texts.grimoire;
  const reactions = rules.reactionOrder.map((id) => ({
    id,
    known: discoveries.reactions.includes(id),
    name: texts.reactions[id].title,
    color: REACTION_COLORS[id],
    ...g.reactions[id],
  }));
  const ids = [...Object.keys(rules.enemies), ...BOSSES];
  const enemies = ids.map((id) => {
    const sprite = enemySprite(id);
    const frame = sprite.animations.idle[0];
    const known = discoveries.enemies.includes(id);
    const scale = sprite.size > 32 ? 1 : 2;
    return {
      id,
      known,
      name: texts.enemies[id] ?? g.boss[id],
      tip: g.tips[id],
      canvas: picture(known ? frame : silhouette(frame, UNKNOWN_SHADE), scale),
    };
  });
  return { reactions, enemies, touch };
}
