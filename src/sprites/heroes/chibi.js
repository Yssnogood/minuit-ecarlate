// Shared chibi base for every hero (GAME_DESIGN.md §7): the same head, feet
// and walk rhythm, so the three heroes have the same proportions and move
// alike. Each hero adds its own hair colour, outfit and props on top.
//
// Grid legend used by the shared shapes:
//   a b c d  hair (light, mid, shadow, highlight)
//   s t r z  skin, skin shadow, cheeks, mouth
//   e f l    eyes (lashes, iris, shine)
//   u v      boots

/** 16 × 14 head with long side locks, placed at (7, 4). */
export const CHIBI_HEAD = {
  name: 'head',
  x: 7,
  y: 4,
  rows: [
    '.....cbbbbbc....',
    '...cbbaaaaabbc..',
    '..cbaaaddaaaabc.',
    '.cbaaaddaaaaaabc',
    '.cbaaaaaaaaaaabb',
    'cbbaaaaaaaaaaaab',
    'cbbbbaaacaaaacab',
    'cbbbbaacsaacsaab',
    'cbbcbacssscsssab',
    'cbbcbcseessseesb',
    'cbbcbsslfssslfsb',
    'ccbcbssffsssffss',
    '.ccbbssrsszssrs.',
    '..ccbtsssssssst.',
  ],
};

/** Feet for idle and the four walk frames, under a body placed at x = 8. */
export const CHIBI_FEET = {
  idle: { x: 8, y: 28, rows: ['....uv....uuv...', '...vvvv...vvvvv.'] },
  spreadA: { x: 8, y: 28, rows: ['................', '..uv.......uuv..', '.vvvv......vvvvv'] },
  passA: { x: 8, y: 28, rows: ['....uv..uuv.....', '........vvvvv...'] },
  spreadB: { x: 8, y: 28, rows: ['................', '..uuv......uv...', '.vvvvv.....vvvv.'] },
  passB: { x: 8, y: 28, rows: ['....uuv..uv.....', '...vvvvv........'] },
};

/**
 * Idle (2 frames) and walk (4 frames) with the shared bounce and steps.
 * @param {object[]} [walkReplace] for each walk frame, the layers it swaps
 *        (a swinging hem, a trailing tail…), see lib/character.js
 */
export function chibiAnimations(walkReplace = []) {
  const steps = ['spreadA', 'passA', 'spreadB', 'passB'];
  return {
    idle: [
      { bob: 0, feet: 'idle' },
      { bob: 1, feet: 'idle' },
    ],
    walk: steps.map((feet, i) => ({ bob: i % 2 === 0 ? 1 : 0, feet, replace: walkReplace[i] })),
  };
}

/** The hem of a body swings `shift` pixels sideways, from row `from` down. */
export function swayRows(layer, shift, from) {
  return {
    ...layer,
    rows: layer.rows.map((row, i) => {
      if (i < from) return row;
      return shift < 0 ? row.slice(-shift) + '.'.repeat(-shift) : '.'.repeat(shift) + row.slice(0, -shift);
    }),
  };
}
