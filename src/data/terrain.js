// Génération de la plaine. Les quantités sont des moyennes par morceau de 256 × 256 px.

export const TERRAIN = {
  ground: {
    colors: ['#16302f', '#24494a', '#2c5552'],
    largeScale: 110, // px entre deux points du bruit large (grandes plaques)
    smallScale: 23, // px entre deux points du bruit fin (texture)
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
    gateWidth: 2, // segments retirés au milieu de la clôture de devant
  },

  minSpacing: 22, // px entre deux grands éléments
  edgeMargin: 24, // px laissés libres au bord de chaque morceau
  detailMargin: 6,
  spawnClearRadius: 64, // aucun grand élément autour du point de départ
};
