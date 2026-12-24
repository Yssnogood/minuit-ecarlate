// Turns game events into sound effects, and picks the tune that fits the
// moment of the night. The game knows nothing of sound; this is the bridge.

// Weapons that make a sound when they swing or fire. The others are heard
// through their hits, explosions, bolts and splashes.
const ATTACK_SOUNDS = { foxBlade: 'slash', fireball: 'fire', frostDagger: 'throw', botchedPotion: 'potion', grumpyCloud: 'thunder',
  starfall: 'twinkle', holyBell: 'bell', dawnRay: 'dawnRay', kunai: 'kunai', shadowStep: 'shadowStep', wisps: 'wisp',
};
// Zones land with their own splash.
const SPLASH_SOUNDS = { holy: 'splash', blizzard: 'blizzard', poison: 'poisonSplash' };
// Explosions by element: a botched potion shatters before it bursts.
const EXPLOSION_SOUNDS = { ice: 'shatter', lightning: 'shatter', poison: 'poisonSplash' };
// Explosions that make only their own sound, without the fiery boom.
const QUIET_EXPLOSIONS = { light: 'starImpact' };

// Events that map one to one onto a sound of the same name.
const SAME_NAME = new Set([
  'hurt',
  'death',
  'gem',
  'heal',
  'levelUp',
  'chestOpen',
  'eliteSpawn',
  'charge',
  'bossSpawn',
  'bossAttack',
  'bossDefeated',
  'sunrise',
  'freeze',
  // Version 1.5 enemies
  'split',
  'gargoyleWake',
  'raise',
  'necroCast',
  'mimicWake',
  'spectreStrike',
  'clang',
  // Vorgath
  'vorgathSpawn',
  'vorgathHowl',
  'vorgathLeap',
  'vorgathQuake',
  'vorgathChains',
  'vorgathWarn',
  'vorgathLeave',
  'vorgathVanish',
  'vorgathDefeated',
  // Shrines (boonTaken and pactSealed are played by the offer screen)
  'knightWake',
  'ritualStart',
  'ritualDone',
  'altarRise',
  'revive',
  // Dropped items, the bubble shield, broken bolts
  'shieldHit',
  'shieldBreak',
  'shotBreak',
]);
// Items whose pickup has its own sound (a heal already sounds through 'heal').
const PICKUP_SOUNDS = { shield: 'shieldUp', magnet: 'magnet' };

// While a ritual is under way, a low hum pulses under the music.
const RITUAL_HUM_PERIOD = 1.6; // s of game time

/** @param {object} audio src/audio/audio.js */
export function createSoundDirector(audio) {
  let nextHum = 0;
  return {
    /** Sound effects for one step's events. */
    consume(events) {
      for (const e of events) {
        if (SAME_NAME.has(e.type)) audio.play(e.type);
        else if (e.type === 'hit') audio.play(e.crit ? 'crit' : 'hit');
        else if (e.type === 'bolt') {
          if (!e.sky) audio.play('bolt'); // the grumpy cloud already thundered
        } else if (e.type === 'splash') audio.play(SPLASH_SOUNDS[e.look] ?? 'splash');
        else if (e.type === 'explosion') {
          if (QUIET_EXPLOSIONS[e.element]) {
            audio.play(QUIET_EXPLOSIONS[e.element]);
            continue;
          }
          const shard = EXPLOSION_SOUNDS[e.element];
          if (shard) audio.play(shard);
          if (e.element !== 'poison') audio.play('explosion', { volume: shard ? 0.6 : 1 });
        } else if (e.type === 'reaction') audio.play(e.id);
        else if (e.type === 'kill') audio.play(e.elite ? 'eliteKill' : 'kill');
        else if (e.type === 'itemPickup' && PICKUP_SOUNDS[e.kind]) audio.play(PICKUP_SOUNDS[e.kind]);
        else if (e.type === 'ash') audio.play('kill', { volume: 0.6 });
        else if (e.type === 'attack' && ATTACK_SOUNDS[e.power]) audio.play(ATTACK_SOUNDS[e.power]);
        else if (e.type === 'bloodMoonWarning') audio.play('toll');
        else if (e.type === 'swarmStart') audio.play('swarm');
      }
    },

    /** The tune for the current moment of a run, worked out from its state. */
    updateMusic(game) {
      audio.setMusic(musicFor(game));
      const ritual = !game.over && game.shrines?.some((s) => s.state === 'ritual');
      if (!ritual) nextHum = 0;
      else if (game.time >= nextHum) {
        audio.play('ritualHum');
        nextHum = game.time + RITUAL_HUM_PERIOD;
      }
    },
  };
}

function musicFor(game) {
  if (game.won || game.ending?.phase === 'sunrise' || game.ending?.phase === 'morning') return 'dawn';
  if (game.ending || !game.player.alive) return null;
  if (game.boss && !game.boss.dead) return 'boss';
  if (game.vorgath && !game.vorgath.dead) return 'vorgath';
  const phase = game.night.phase;
  if (phase === 'active' || phase === 'warning') return 'bloodMoon';
  return 'night';
}
