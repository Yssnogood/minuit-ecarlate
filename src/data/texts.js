// Every piece of text shown to the player (in French).

export const TEXTS = {
  title: 'Minuit Écarlate',

  characters: {
    lys: { name: 'Lys', title: 'apprentie prêtresse' },
  },

  lysStyles: {
    A: {
      name: 'Chibi net',
      description:
        'Contour sombre coloré, trois tons par couleur, grands yeux. Le plus lisible au milieu de la horde.',
    },
    B: {
      name: 'Doux et lumineux',
      description:
        "Contour seulement là où l'ombre tombe, couleurs pastel, reflets et halo doré autour de l'orbe.",
    },
    C: {
      name: 'Rétro compact',
      description:
        'Silhouette plus petite et ramassée, palette réduite, contour uniforme violet-noir. Esprit 16 bits.',
    },
  },

  hint: {
    keyboard: 'ZQSD, WASD ou flèches pour bouger · Échap pour la pause',
    touch: 'Glissez le doigt pour bouger',
  },

  pause: {
    title: 'Pause',
    resume: 'Reprendre',
    help: 'Échap ou P pour reprendre',
    button: 'Pause',
  },

  gameOver: {
    title: "L'aube attendra",
    subtitle: 'La nuit a eu raison de Lys.',
    time: 'Temps tenu',
    kills: 'Ennemis vaincus',
    damage: 'Dégâts par arme',
    restart: 'Rejouer',
    help: 'Entrée ou Espace pour rejouer',
  },

  weapons: {
    lightOrbs: 'Orbes de lumière',
  },

  enemies: {
    bat: 'Chauve-souris',
    ghoul: 'Goule',
  },

  debug: {
    title: 'Debug',
    fps: 'FPS',
    time: 'Temps',
    position: 'Position',
    view: 'Vue',
    seed: 'Graine',
    timeScale: 'Vitesse du temps',
    jump: 'Aller à la minute',
    go: 'Aller',
    speed: 'Vitesse de Lys',
    variant: 'Sprite de Lys',
    hitbox: 'Hitbox',
    invincible: 'Invincible',
    hp: 'PV',
    enemies: 'Ennemis',
    kills: 'Tués',
    spawn: 'Faire apparaître',
    spawnButton: 'Go',
    stress: '{n} ennemis',
    killAll: 'Tout tuer',
    waves: 'Vagues',
    shortcuts: 'H hitbox · I invincible · T temps · V sprite · ² panneau',
  },

  gallery: {
    title: 'Galerie des sprites',
    intro: 'Tous les sprites du jeu, dessinés en code, à leur taille réelle et agrandis.',
    inContext: 'En situation',
    tryInGame: 'Essayer en jeu',
    idle: 'Repos',
    walk: 'Marche',
    props: 'Décor',
    enemies: 'Ennemis et effets',
    hit: 'Touché',
    digits: { normal: 'Dégâts', crit: 'Critique', hurt: 'Dégâts reçus' },
    background: 'Fond',
    choose: 'Choisis le style de Lys avant la suite.',
  },
};
