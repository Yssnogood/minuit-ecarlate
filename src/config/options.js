// Player options and their defaults (GAME_DESIGN.md §7, "Options"), saved
// in localStorage. Volumes go from 0 to 1.

export const OPTIONS = {
  defaults: {
    musicVolume: 0.5,
    sfxVolume: 0.7,
    shake: true,
    damageNumbers: true,
    lastCharacter: 'lys',
    tutorialDone: false, // first-run hints shown once
    reactionHintDone: false, // the hint about colours and reactions, shown once (version 1.5)
  },
  volumeStep: 0.1, // arrow keys on a volume slider
};
