// Everything the pure game code needs from data/ and config/, gathered in one
// place. game/ never imports these modules itself (see game/game.js, Rules).

import { FEEL } from '../config/feel.js';
import { COUNTESS, SUNRISE } from '../data/boss.js';
import { COMBAT } from '../data/combat.js';
import { ELEMENTS } from '../data/elements.js';
import { ENEMIES } from '../data/enemies.js';
import { PASSIVES } from '../data/passives.js';
import { PROGRESSION } from '../data/progression.js';
import { NIGHT } from '../data/night.js';
import { ELITES, WAVE_RAMP_SECONDS, WAVES } from '../data/waves.js';
import { WEAPONS } from '../data/weapons.js';

export const RULES = {
  feel: FEEL,
  combat: COMBAT,
  enemies: ENEMIES,
  weapons: WEAPONS,
  passives: PASSIVES,
  elements: ELEMENTS,
  progression: PROGRESSION,
  waves: WAVES,
  waveRamp: WAVE_RAMP_SECONDS,
  elites: ELITES,
  night: NIGHT,
  boss: COUNTESS,
  sunrise: SUNRISE,
};
