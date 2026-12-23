// Gargoyle: a winged stone demon. It waits crouched like the statues of the
// plain, its eyes dull; awake, its eyes burn red and it flies on heavy
// wings. 32 × 32. The crouched stone frame is also the decor statue
// (world/props.js), so the two cannot be told apart until it moves.
//
// Grid legend:
//   L M D K  stone (light, mid, dark, deepest)
//   e        burning eyes (awake)
//   m        mouth

import { buildCharacter } from '../lib/character.js';

const PALETTE = {
  L: '#9a94ab',
  M: '#6c6782',
  D: '#45405c',
  K: '#2e2a42',
  e: '#ff4d6a',
  m: '#1a0d1f',
};

// Crouched, wings folded: a statue (dull eyes) or about to wake (red eyes).
const CROUCH = { name: 'body', x: 11, y: 13, rows: ['..M....M..', '..MM..MM..', '..MLMMLM..', '.MLLLLLLM.', '.MLeLLeLM.', '.MLLLLLLM.', '..DLmmLD..', '..MDLLDM..', '.MLLLLLLM.', 'MLLLLLLLLM', 'MLDLLLLDLM', 'MLDLLLLDLM', 'DLLDLLDLLD', 'DDDMLLMDDD', '.DMMDDMMD.', 'DDD....DDD'] };
const STONE = { ...CROUCH, rows: ['..M....M..', '..MM..MM..', '..MLMMLM..', '.MLLLLLLM.', '.MLKLLKLM.', '.MLLLLLLM.', '..DLmmLD..', '..MDLLDM..', '.MLLLLLLM.', 'MLLLLLLLLM', 'MLDLLLLDLM', 'MLDLLLLDLM', 'DLLDLLDLLD', 'DDDMLLMDDD', '.DMMDDMMD.', 'DDD....DDD'] };
const FOLD_LEFT = { name: 'wingLeft', x: 8, y: 11, rows: ['M...', 'MM..', 'MLM.', 'MLLM', 'MLLM', 'MLLM', '.MLM', '.MLM', '..MM'] };
const FOLD_RIGHT = { name: 'wingRight', x: 20, y: 11, rows: ['...M', '..MM', '.MLM', 'MLLM', 'MLLM', 'MLLM', 'MLM.', 'MLM.', 'MM..'] };

// Flying: legs dangling, wings beating.
const FLY = { name: 'body', x: 11, y: 9, rows: ['..M....M..', '..MM..MM..', '..MLMMLM..', '.MLLLLLLM.', '.MLeLLeLM.', '.MLLLLLLM.', '..DLmmLD..', '..MDLLDM..', '.MLLLLLLM.', 'MLLLLLLLLM', 'MLDLLLLDLM', 'MLDLLLLDLM', 'DLLDLLDLLD', '..DD..DD..', '..D....D..'] };
const UP_LEFT = { name: 'wingLeft', x: 1, y: 3, rows: ['M..........', 'MM.........', 'MLMM.......', 'MLLLMM.....', '.MLLLLMM...', '.MLDLDLLMM.', '..MD.D.DLLM', '...D.D..DMM'] };
const UP_RIGHT = { name: 'wingRight', x: 20, y: 3, rows: ['..........M', '.........MM', '.......MMLM', '.....MMLLLM', '...MMLLLLM.', '.MMLLDLDLM.', 'MLLD.D.DM..', 'MMD..D.D...'] };
const DOWN_LEFT = { name: 'wingLeft', x: 1, y: 11, rows: ['......MMMLM', '...MMMLLLLM', '.MMLLLDLDM.', 'MLLDLD.D...', 'MD.D.......', 'D..........'] };
const DOWN_RIGHT = { name: 'wingRight', x: 20, y: 11, rows: ['MLMMM......', 'MLLLLMMM...', '.MDLDLLLMM.', '...D.DLDLLM', '.......D.DM', '..........D'] };

const flap = (bob, up) => ({
  bob,
  replace: up
    ? { body: FLY, wingLeft: UP_LEFT, wingRight: UP_RIGHT }
    : { body: FLY, wingLeft: DOWN_LEFT, wingRight: DOWN_RIGHT },
});

const SPEC = {
  id: 'gargoyle',
  size: 32,
  anchor: { x: 16, y: 29 },
  flash: true,
  palette: PALETTE,
  outline: { mode: 'uniform', color: '#120818' },
  layers: [{ ...FOLD_LEFT }, { ...FOLD_RIGHT }, { ...CROUCH, bob: true }],
  feet: {},
  animations: {
    stone: [{ bob: 0, replace: { body: STONE } }],
    // Waking: it shudders, eyes lit.
    waking: [{ bob: 0 }, { bob: 1 }],
    idle: [flap(0, true), flap(1, false)],
    walk: [flap(0, true), flap(1, false), flap(0, true), flap(1, false)],
  },
};

let cache = null;

/** Gargoyle animation frames. */
export function buildGargoyle() {
  cache ??= buildCharacter(SPEC);
  return cache;
}

/** The crouched stone gargoyle, alone: the decor statue. */
export function gargoyleStatue() {
  return buildGargoyle().animations.stone[0];
}
