// Items dropped by slain enemies: heals, the bubble shield and the gem
// magnet (EXTENSION_V1-5.md §6). Settings come from rules.drops.
//
// Each schedule runs its own timer. When it rings and its chance roll
// succeeds, an item is armed: the next enemy slain drops it.

import { createPool } from '../../core/pool.js';
import { healPlayer } from '../combat/damage.js';

function createDrop() {
  return { poolIndex: -1, id: '', def: null, x: 0, y: 0, life: 0, age: 0 };
}

export function createDropPool() {
  return createPool(createDrop, (d) => {
    d.age = 0;
  });
}

function rollTimer(game, every) {
  return game.rng.range(every[0], every[1]);
}

function pickItem(game, pick) {
  let total = 0;
  for (const [, weight] of pick) total += weight;
  let roll = game.rng.range(0, total);
  for (const [id, weight] of pick) {
    roll -= weight;
    if (roll < 0) return id;
  }
  return pick[pick.length - 1][0];
}

/** Timers of each schedule and the items waiting for the next kill. */
export function createDropState() {
  return { timers: null, armed: [] };
}

/** Puts an item on the ground (also used by debug mode). */
export function dropItem(game, id, x, y) {
  const def = game.rules.drops.items[id];
  if (!def) throw new Error(`Unknown drop "${id}"`);
  const drop = game.drops.acquire();
  drop.id = id;
  drop.def = def;
  drop.x = x;
  drop.y = y;
  drop.life = game.rules.drops.lifetime;
  game.events.push({ type: 'itemDrop', x, y, item: id });
  return drop;
}

/** Called on every kill: drops the oldest armed item, if any. */
export function dropOnKill(game, x, y) {
  const state = game.dropState;
  if (!state || state.armed.length === 0 || game.ending) return;
  dropItem(game, state.armed.shift(), x, y);
}

/** What picking an item up does. */
function applyItem(game, drop) {
  const { player } = game;
  const def = drop.def;
  if (def.kind === 'heal') healPlayer(game, def.amount);
  else if (def.kind === 'shield') {
    player.shieldHp = def.absorb;
    player.shieldTime = def.duration;
  } else if (def.kind === 'magnet') attractAllGems(game);
  game.events.push({ type: 'itemPickup', x: drop.x, y: drop.y, item: drop.id, kind: def.kind });
}

/** Every gem on the ground starts flying to the hero. */
export function attractAllGems(game) {
  const speed = game.rules.progression.gems.attractSpeed;
  for (const g of game.gems.active) {
    if (g.attracted) continue;
    g.attracted = true;
    g.speed = speed;
  }
}

export function updateDrops(game, dt) {
  const settings = game.rules.drops;
  if (!settings) return;
  const state = game.dropState;
  const { player } = game;

  // The bubble fades with time, or once it has absorbed its fill.
  if (player.shieldTime > 0) {
    player.shieldTime = Math.max(0, player.shieldTime - dt);
    if (player.shieldTime === 0) {
      player.shieldHp = 0;
      game.events.push({ type: 'shieldEnd', x: player.x, y: player.y });
    }
  }

  if (!state.timers) state.timers = settings.schedules.map((s) => rollTimer(game, s.every));
  settings.schedules.forEach((schedule, i) => {
    state.timers[i] -= dt;
    if (state.timers[i] > 0) return;
    state.timers[i] += rollTimer(game, schedule.every);
    if (game.rng.chance(schedule.chance)) state.armed.push(pickItem(game, schedule.pick));
  });

  const reach = settings.pickupRadius;
  const list = game.drops.active;
  for (let i = list.length - 1; i >= 0; i--) {
    const drop = list[i];
    drop.age += dt;
    drop.life -= dt;
    if (drop.life <= 0) {
      game.drops.release(drop);
      continue;
    }
    if (!player.alive) continue;
    const dx = drop.x - player.x;
    const dy = drop.y - player.y;
    if (dx * dx + dy * dy > reach * reach) continue;
    // A heal waits on the ground while the hero is at full health.
    if (drop.def.kind === 'heal' && player.hp >= player.maxHp) continue;
    applyItem(game, drop);
    game.drops.release(drop);
  }
}
