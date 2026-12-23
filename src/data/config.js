// Réglages techniques et de ressenti. Aucun chiffre de gameplay ailleurs que dans data/.

export const CONFIG = {
  // Logique à pas fixe
  tickRate: 60,
  maxFrameTime: 0.1, // s : au-delà (onglet gelé, débogueur), on ne rattrape pas
  maxTicksPerFrame: 240, // garde-fou, utile avec l'accélération du temps

  // Affichage : le petit côté de l'écran vise ~270 pixels de jeu, zoom entier
  view: {
    targetShortSide: 270,
    minShortSide: 220,
    maxZoom: 12,
  },

  camera: {
    // Vitesse de rattrapage (1/s). Plus c'est haut, plus la caméra colle au perso.
    followRate: 9,
  },

  animation: {
    walkFps: 8,
    idleFps: 2,
  },

  // Seuil sous lequel une direction horizontale ne retourne pas le sprite
  facingThreshold: 0.2,

  world: {
    chunkSize: 256, // px
    chunkCacheSize: 48, // morceaux de sol gardés en mémoire
  },

  touch: {
    joystickRadius: 44, // px CSS
    deadZone: 0.15,
  },

  controls: {
    // event.code = touche physique : KeyW est le Z d'un clavier AZERTY
    up: ['KeyW', 'ArrowUp'],
    down: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    pause: ['Escape', 'KeyP'],
  },

  hint: {
    duration: 6, // s d'affichage de l'aide au démarrage
    fadeAfterMove: 2.5, // s après le premier mouvement
  },

  debug: {
    timeScales: [1, 2, 4, 8],
    speedMultipliers: [0.8, 1, 1.2, 1.4, 1.6],
    controls: {
      hitbox: 'KeyH',
      timeScale: 'KeyT',
      variant: 'KeyV',
      panel: 'Backquote',
    },
  },

  storage: {
    key: 'minuit-ecarlate',
    version: 1,
  },
};
