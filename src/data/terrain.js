// Plain generation. Counts are averages per 256 × 256 px chunk.

export const TERRAIN = {
  ground: {
    colors: ['#16302f', '#24494a', '#2c5552'],
    largeScale: 110, // px between two points of the coarse noise (large patches)
    smallScale: 23, // px between two points of the fine noise (texture)
    largeWeight: 0.75,
    thresholds: [0.52, 0.8],
    dither: 0.07,
  },

  details: {
    tuftA: 16,
    tuftB: 8,
    tuftC: 16,
    flowerA: 2.5,
    flowerB: 2.5,
    pebbles: 5,
    skull: 0.35,
  },

  scattered: {
    count: [2, 5],
    kinds: [
      ['tomb', 3],
      ['tombCracked', 2],
      ['cross', 3],
      ['tree', 2],
      ['treeSmall', 3],
      ['gargoyleStatue', 1.2], // the same as a sleeping gargoyle (V1.5)
    ],
  },

  graveyard: {
    chance: 0.28,
    cols: [3, 5],
    rows: [2, 3],
    spacingX: 22,
    spacingY: 26,
    jitter: 2,
    missingChance: 0.2,
    kinds: [
      ['tomb', 3],
      ['tombCracked', 2],
      ['cross', 3],
    ],
    fenceSegment: 16,
    fenceMargin: 14,
    gateWidth: 2, // segments removed in the middle of the front fence
  },

  minSpacing: 22, // px between two large props
  edgeMargin: 24, // px left empty along each chunk's border
  detailMargin: 6,
  spawnClearRadius: 64, // no large prop around the starting point
};
