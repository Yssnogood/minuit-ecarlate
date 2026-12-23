// Réglages visuels de l'ambiance de nuit.

export const AMBIENCE = {
  background: '#0d0b1f',

  fog: {
    size: 256, // px, texture répétée
    cells: 5, // grain du bruit dans la texture
    color: [138, 156, 200],
    levels: [
      [0.6, 10],
      [0.72, 18],
      [0.84, 28],
    ], // [seuil du bruit, opacité sur 255]
    wind: [5, 1.5], // px/s
  },

  glow: {
    radius: 46,
    color: '255, 209, 102',
    strength: 0.18,
  },

  vignette: {
    color: '13, 11, 31',
    strength: 0.62,
    inner: 0.38, // part du rayon laissée claire
  },

  shadowOffsetY: 1,
};
