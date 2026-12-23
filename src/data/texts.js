// Every piece of text shown to the player (in French).

export const TEXTS = {
  title: 'Minuit Écarlate',

  characters: {
    lys: { name: 'Lys', title: 'apprentie prêtresse', trait: 'Récupère 1 PV toutes les 12 gemmes ramassées' },
    kaen: { name: 'Kaen', title: 'épéiste renarde', trait: '15 % de coups critiques, contre 5 % pour les autres' },
    mira: { name: 'Mira', title: 'sorcière de minuit', trait: '+20 % de taille pour toutes les zones d’effet' },
  },

  // First run only, one after the other.
  hint: {
    keyboard: 'ZQSD, WASD ou flèches pour bouger · Échap pour la pause',
    touch: 'Glisse le doigt pour bouger',
    weapons: 'Tes armes frappent toutes seules : concentre-toi sur l’esquive',
    gems: 'Ramasse les gemmes bleues pour monter de niveau',
  },

  menu: {
    tagline: 'Une nuit, une plaine, une horde de vampires.',
    goal: 'Tiens de minuit jusqu’à l’aube.',
    play: 'Jouer',
    options: 'Options',
    help: 'Entrée pour jouer',
    helpTouch: 'Touche Jouer pour commencer',
    steps: ['Bouge et esquive', 'Tes armes frappent seules', 'Ramasse les gemmes', 'Tiens jusqu’à 6 h'],
  },

  select: {
    title: 'Choisis ton héros',
    hp: 'PV',
    speed: 'Vitesse',
    weapon: 'Arme de départ',
    record: 'Record',
    noRecord: 'Pas encore de record',
    recordTime: 'Tenu jusqu’à {clock}',
    recordWin: 'Aube atteinte · Comtesse vaincue en {time}',
    start: 'Commencer',
    back: 'Retour',
    help: '← → ou 1, 2, 3 pour choisir · Entrée pour commencer · Échap pour revenir',
    helpTouch: 'Touche un héros pour le choisir',
  },

  options: {
    title: 'Options',
    music: 'Musique',
    sfx: 'Effets sonores',
    shake: 'Tremblement de l’écran',
    damageNumbers: 'Chiffres de dégâts',
    on: 'Oui',
    off: 'Non',
    close: 'Fermer',
    help: '↑ ↓ pour choisir · ← → pour régler · Échap pour fermer',
  },

  start: { title: 'Minuit', subtitle: 'Tiens jusqu’à l’aube' },

  pause: {
    title: 'Pause',
    resume: 'Reprendre',
    options: 'Options',
    quit: 'Quitter la partie',
    help: 'Échap ou P pour reprendre',
    button: 'Pause',
  },

  victory: {
    title: "L'aube s'est levée",
    subtitle: '{name} a tenu jusqu’au matin.',
    boss: 'Comtesse vaincue en',
  },

  boss: {
    name: 'La Comtesse Écarlate',
    spawn: { title: 'La Comtesse Écarlate', subtitle: 'Tiens bon jusqu’à l’aube' },
    phase: { title: 'La Comtesse appelle ses enfants' },
    enrage: { title: 'La Comtesse s’enrage', subtitle: 'Plus vive, plus cruelle' },
    defeated: { title: 'La Comtesse est vaincue' },
    sunrise: { title: 'Le soleil se lève' },
  },

  gameOver: {
    title: "L'aube attendra",
    subtitle: 'La nuit a eu raison de {name}.',
    time: 'Temps tenu',
    clock: 'Heure atteinte',
    level: 'Niveau atteint',
    kills: 'Ennemis vaincus',
    damage: 'Dégâts par arme',
    restart: 'Rejouer',
    change: 'Changer de héros',
    record: 'Nouveau record !',
    help: 'Entrée pour rejouer · Échap pour changer de héros',
  },

  // `count` names what the weapon's count stat counts, for upgrade cards.
  weapons: {
    lightOrbs: {
      name: 'Orbes de lumière',
      description: 'Des orbes tournent autour de toi et brûlent ce qu’elles touchent. +25 % contre les vampires.',
      count: 'Orbes',
    },
    foxBlade: {
      name: 'Lame du renard',
      description: 'Un coup de katana devant toi, qui repousse fort.',
      count: 'Côtés',
    },
    fireball: {
      name: 'Boule de feu',
      description: 'Vise l’ennemi le plus proche, explose et enflamme ceux qui sont autour.',
      count: 'Boules',
    },
    frostDagger: {
      name: 'Dague de givre',
      description: 'Part là où tu marches, transperce et ralentit.',
      count: 'Dagues',
    },
    holyWater: {
      name: 'Eau bénite',
      description: 'Une flaque sacrée tombe sur un ennemi et blesse tout ce qui la traverse.',
      count: 'Flaques',
    },
    lightning: {
      name: 'Éclair',
      description: 'Frappe l’ennemi le plus proche et rebondit sur ses voisins.',
      count: 'Éclairs',
    },
    starfall: {
      name: 'Pluie d’étoiles',
      description: 'Des étoiles tombent du ciel sur les groupes d’ennemis les plus serrés.',
      count: 'Étoiles',
    },
    holyBell: {
      name: 'Cloche sacrée',
      description: 'Une onde sonne autour de toi et repousse très fort tout ce qu’elle touche.',
      count: 'Ondes',
    },
    dawnRay: {
      name: 'Rayon d’aube',
      description: 'Un rayon de lumière balaie un demi-tour autour de toi et brûle ce qu’il croise.',
      count: 'Rayons',
    },
    kunai: {
      name: 'Kunaïs',
      description: 'Un éventail de kunaïs vers l’ennemi le plus proche. +10 % de chance de critique.',
      count: 'Kunaïs',
    },
    shadowStep: {
      name: 'Pas de l’ombre',
      description: 'En marchant, tu laisses des entailles au sol qui tranchent ceux qui passent.',
      count: 'Entailles',
    },
    wisps: {
      name: 'Feux follets',
      description: 'Des flammes bleues qui poursuivent les ennemis et les enflamment.',
      count: 'Flammes',
    },
    blizzard: {
      name: 'Blizzard',
      description: 'Une tempête de neige qui ralentit, puis gèle ceux qui y restent 2 s.',
      count: 'Tempêtes',
    },
    grumpyCloud: {
      name: 'Nuage grognon',
      description: 'Un nuage te suit et foudroie un ennemi au hasard autour de toi.',
      count: 'Éclairs',
    },
    botchedPotion: {
      name: 'Potion ratée',
      description: 'Une fiole qui explose : feu, glace, foudre ou poison, selon sa couleur.',
      count: 'Fioles',
    },
    poisonFlask: {
      name: 'Fiole de poison',
      description: 'Une flaque toxique : chaque contact ajoute une charge de poison (5 au plus).',
      count: 'Flaques',
    },
  },

  // Reactions between elements (EXTENSION_V1-5.md §2). Named in a banner the
  // first time each one happens in a run.
  reactions: {
    thermalShock: { title: 'Choc thermique', subtitle: 'Feu et glace se rencontrent : dégâts x2' },
    conduction: { title: 'Conduction', subtitle: 'La foudre saute d’un ennemi glacé à l’autre' },
    toxicExplosion: { title: 'Explosion toxique', subtitle: 'Le feu fait exploser le poison' },
  },

  // `effect` describes one level, `total` the sum of all levels ({v} = value).
  passives: {
    rosary: { name: 'Rosaire', effect: '+8 % de dégâts', total: 'Dégâts +{v} %' },
    hourglass: { name: 'Sablier', effect: '-6 % de temps de recharge', total: 'Recharge -{v} %' },
    boots: { name: 'Bottes', effect: '+6 % de vitesse', total: 'Vitesse +{v} %' },
    magnet: { name: 'Aimant', effect: '+25 % de portée de ramassage', total: 'Ramassage +{v} %' },
    heart: { name: 'Cœur gothique', effect: '+15 PV max', total: 'PV max +{v}' },
    cape: { name: 'Cape épaisse', effect: '-1 dégât reçu (minimum 1)', total: 'Dégâts reçus -{v}' },
  },

  // Labels of weapon stats on upgrade cards.
  stats: {
    damage: 'Dégâts',
    cooldown: 'Recharge',
    radius: 'Rayon',
    range: 'Portée',
    angularSpeed: 'Vitesse',
    explosionRadius: 'Explosion',
    pierce: 'Perforation',
    duration: 'Durée',
    chain: 'Rebonds',
    freezeAfter: 'Gel après',
    knockback: 'Recul',
    stepDistance: 'Distance',
    length: 'Longueur',
    width: 'Largeur',
    speed: 'Vitesse',
    seconds: '{v} s',
  },

  levelUp: {
    title: 'Niveau {n} !',
    subtitle: 'Choisis un pouvoir',
    new: 'Nouveau',
    level: 'Niv. {n}',
    max: 'Niv. max',
    reroll: 'Relancer',
    rerollsLeft: '{n} restante',
    noReroll: 'Plus de relance',
    heal: { name: 'Soin', description: 'Tout est au maximum : récupère {v} PV.' },
    help: '1, 2, 3 ou flèches + Entrée · R pour relancer',
    helpTouch: 'Touche une carte pour la choisir',
  },

  enemies: {
    bat: 'Chauve-souris',
    ghoul: 'Goule',
    acolyte: 'Acolyte',
    werewolf: 'Loup-garou',
    slime: 'Gelée de sang',
    slimeSmall: 'Petite gelée',
    gargoyle: 'Gargouille',
    necromancer: 'Nécromancien',
    mimic: 'Coffre mordeur',
    spectre: 'Spectre',
    armor: 'Armure hantée',
  },

  // Banners announcing what the night brings.
  night: {
    warning: { title: 'La lune rougit…' },
    rise: { title: 'Lune de sang', subtitle: 'Ennemis plus vifs · XP doublée' },
    set: { title: 'La lune pâlit', subtitle: 'Un court répit' },
    elite: {
      ghoul: { title: 'Une goule d’élite rôde', subtitle: 'Abats-la pour son coffre' },
      acolyte: { title: 'Un acolyte d’élite approche', subtitle: 'Abats-le pour son coffre' },
      werewolf: { title: 'Un loup-garou d’élite chasse', subtitle: 'Abats-le pour son coffre' },
    },
    chest: { title: 'Coffre', upgrade: '{name} · niv. {n}', heal: '+{v} PV' },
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
    speed: 'Vitesse du héros',
    hitbox: 'Hitbox',
    invincible: 'Invincible',
    hp: 'PV',
    enemies: 'Ennemis',
    kills: 'Tués',
    spawn: 'Faire apparaître',
    spawnButton: 'Go',
    stress: '{n} ennemis',
    elite: 'Élite',
    boss: 'Comtesse',
    win: 'Victoire',
    levelUp: 'Niveau +1',
    give: 'Donner',
    giveButton: 'OK',
    killAll: 'Tout tuer',
    status: 'État (ennemis proches)',
    statuses: { slow: 'Ralenti', freeze: 'Gelé', burn: 'En feu', poison: 'Empoisonné (5)' },
    waves: 'Vagues',
    shortcuts: 'H hitbox · I invincible · L niveau · T temps · ² panneau',
  },

  gallery: {
    title: 'Galerie des sprites',
    intro: 'Tous les sprites du jeu, dessinés en code, à leur taille réelle et agrandis.',
    inContext: 'En situation',
    tryInGame: 'Essayer en jeu',
    idle: 'Repos',
    walk: 'Marche',
    props: 'Décor',
    world: { castle: 'Château (écran titre)', moon: 'Lune (écran titre)' },
    enemies: 'Ennemis et effets',
    hit: 'Touché',
    elite: 'Élite',
    poses: {
      windup: 'Élan',
      charge: 'Charge',
      cast: 'Sort',
      spin: 'Valse',
      hop: 'Bond',
      stone: 'Statue',
      waking: 'Réveil',
      closed: 'Fermé',
      blink: 'Clin d’œil',
      bite: 'Morsure',
      leap: 'Saut',
      strike: 'Attaque',
    },
    boss: 'Boss',
    night: {
      bloodShot: 'Trait de sang',
      bloodShotLarge: 'Trait de sang (élite)',
      chest: 'Coffre',
      moon: 'Horloge',
      bloodMoon: 'Lune de sang',
      sun: 'Aube',
      pointer: 'Coffre hors écran',
      bossPointer: 'Comtesse hors écran',
    },
    digits: { normal: 'Dégâts', crit: 'Critique', hurt: 'Dégâts reçus', heal: 'Soin', xp: 'Niveau' },
    icons: 'Icônes',
    projectiles: 'Projectiles, gemmes et nuit',
    gems: { gemSmall: 'Gemme (1-2 XP)', gemMedium: 'Gemme (3-9 XP)', gemLarge: 'Gemme (10+ XP)' },
    background: 'Fond',
    statuses: { slowed: 'Ralenti', frozen: 'Gelé', burning: 'En feu', poisoned: 'Empoisonné' },
    elements: { fire: 'feu', ice: 'glace', lightning: 'foudre', poison: 'poison' },
    cloud: 'Nuage grognon',
    cloudFlash: 'Nuage grognon (foudroie)',
  },
};
