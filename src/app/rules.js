// Everything the pure game code needs from data/ and config/, gathered in one
// place. game/ never imports these modules itself (see game/game.js, Rules).

import { FEEL } from '../config/feel.js';
import { COUNTESS, SUNRISE, VORGATH } from '../data/boss.js';
import { COMBAT } from '../data/combat.js';
import { DROPS } from '../data/drops.js';
import { ELEMENTS, FREEZE } from '../data/elements.js';
import { ENEMIES } from '../data/enemies.js';
import { PASSIVES } from '../data/passives.js';
import { PROGRESSION } from '../data/progression.js';
import { NIGHT } from '../data/night.js';
import { REACTION_ORDER, REACTIONS } from '../data/reactions.js';
import { SHRINES } from '../data/shrines.js';
import { AMBUSHES, ELITES, WAVE_RAMP_SECONDS, WAVES } from '../data/waves.js';
import { WEAPONS } from '../data/weapons.js';

export const RULES = {
  feel: FEEL,
  combat: COMBAT,
  enemies: ENEMIES,
  weapons: WEAPONS,
  passives: PASSIVES,
  elements: ELEMENTS,
  freeze: FREEZE,
  reactions: REACTIONS,
  reactionOrder: REACTION_ORDER,
  progression: PROGRESSION,
  waves: WAVES,
  waveRamp: WAVE_RAMP_SECONDS,
  elites: ELITES,
  ambushes: AMBUSHES,
  night: NIGHT,
  boss: COUNTESS,
  sunrise: SUNRISE,
  vorgath: VORGATH,
  shrines: SHRINES,
  drops: DROPS,
};
