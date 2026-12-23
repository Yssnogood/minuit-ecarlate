// The Scarlet Countess, boss of the plain (GAME_DESIGN.md §6), and the
// sunrise that ends the night once she falls.

export const COUNTESS = {
  id: 'countess',
  at: 9, // minute she arrives (5:24 on the clock)
  // Fixed HP: unlike other enemies, it does not grow with time. Measured in
  // play, the horde, her swarm and her moves cut a build's damage on her to
  // about a third of what it deals to a target dummy; 3 000 gives about a
  // minute with a good build and half that with a maxed one.
  hp: 3000,
  fixedHp: true,
  speed: 30,
  damage: 15, // on contact (a waltz hits once, see attacks.waltz)
  xp: 0,
  radius: 14,
  tags: ['vampire', 'boss'],
  behavior: 'countess',
  knockbackResist: 1,
  swarm: [1, 1],
  sprite: 'countess',

  // She walks in until this close (px), or for at most `enterTime` s.
  approach: 150,
  enterTime: 4,
  // s between two attacks, then the attacks themselves. Every attack is
  // announced: a pose, a marker or a "!", for `windup` seconds.
  pause: [1.6, 2.4],
  attacks: {
    // Blood fan: 7 bolts in a cone, aimed when the wind-up starts.
    fan: {
      weight: 1,
      windup: 0.8,
      count: 7,
      spread: 1.1, // rad, whole cone
      recover: 0.5,
      shot: { speed: 75, damage: 12, radius: 3, lifetime: 5 },
    },
    // Swarm: becomes a cloud of bats that can't be hit, flies to a spot
    // near the hero (marked on the ground) and hurts on the way.
    swarm: {
      weight: 1,
      windup: 0.5,
      duration: 2,
      distance: [90, 130], // px from the hero, where she reappears
      damage: 10,
      radius: 16, // px, cloud contact radius
      reappear: 0.4,
    },
    // Waltz: spins and rushes the hero, turning slowly enough to dodge.
    waltz: {
      weight: 1,
      windup: 0.7,
      duration: 2.6,
      speed: 95,
      turnRate: 1.6, // rad/s
      recover: 0.9,
    },
  },

  // Under half health she attacks more often and calls bats.
  phase2: {
    threshold: 0.5,
    pauseFactor: 0.6,
    summon: { enemy: 'bat', onEnter: 12, onReappear: 6 },
  },

  // Still alive at 11:00: +50 % speed and damage.
  enrage: { at: 11, speed: 1.5, damage: 1.5 },
};

// The ending: once the Countess falls, the clock runs to 6 AM (if it is not
// there yet), then the sun rises and a wave of light sweeps the horde away.
export const SUNRISE = {
  fastForward: 2.5, // s for the clock to reach 6 AM
  wave: 1.6, // s for the light to cross the screen
  after: 0.6, // s of morning before the victory screen (plus the scene's delay)
};

// Vorgath, the Moon Beast (EXTENSION_V1-5.md §4): a chained werewolf who
// comes with the Blood Moon and leaves with it. Beating him before 7:00
// opens a 5th weapon slot; letting him go costs nothing but the reward.
export const VORGATH = {
  id: 'vorgath',
  // Fixed HP, like the Countess. 1 800 fell in 15 to 30 s: he chases the
  // hero into her weapons, so he takes far more hits than the Countess.
  // 3 500 is beaten about one run in three by a good build in progress
  // that has to survive him (simulated, EXTENSION_V1-5.md §4).
  hp: 3500,
  fixedHp: true,
  speed: 48, // the Blood Moon does not speed him up
  ignoresNightSpeed: true,
  damage: 18, // on contact
  xp: 40,
  radius: 14,
  tags: ['beast', 'boss'],
  behavior: 'vorgath',
  knockbackResist: 1,
  swarm: [1, 1],
  sprite: 'vorgath',
  glowSprite: 'vorgathGlow', // chains red-hot from `warnAt`

  crowdFactor: 0.72, // horde target while he is here (375 → about 270)
  warnAt: 6.75, // minute his chains glow and the countdown blinks
  leash: 90, // px beyond the edge of the screen: farther, he comes back
  enterTime: 1.2, // s of howling on arrival before the first attack

  pause: [1.3, 2.1], // s chasing between two attacks
  attacks: {
    // Leap: crouches, then lands on the spot the hero stood on (marked in
    // red from the crouch on) with a shockwave, and stays down a moment.
    leap: {
      weight: 1.3,
      range: [50, 230], // px: only leaps when the hero is this far
      windup: 0.5, // s crouching
      flight: 0.3, // s in the air (the mark shows windup + flight = 0.8 s)
      radius: 40, // px, shockwave
      damage: 20,
      rest: 1.2, // s standing still after landing: the moment to hit him
    },
    // Chains: whirls them around himself, walking slowly after the hero.
    chains: {
      weight: 1,
      range: 140, // px: only when the hero is this close
      windup: 0.7,
      duration: 2.4,
      radius: 50, // px around him
      damage: 14, // per hit (the hero's invulnerability spaces the hits)
      speed: 0.45, // × his speed while whirling
      recover: 0.6,
    },
    // Howl: calls werewolves, under half health only.
    howl: {
      threshold: 0.5,
      cooldown: 20,
      windup: 0.9,
      enemy: 'werewolf',
      count: 4,
      recover: 0.4,
    },
  },

  // Beating him: one more weapon slot and a choice of 3 new weapons.
  reward: { weaponSlots: 1, weaponPicks: 1 },
};
