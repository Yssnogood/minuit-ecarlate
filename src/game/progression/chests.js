// Chests dropped by elites (GAME_DESIGN.md §6): walking onto one raises an
// owned weapon or item by one level, or heals when everything is maxed.

import { createPool } from '../../core/pool.js';
import { applyUpgrade, upgradeCandidates } from './upgrades.js';

const OPEN_RADIUS = 12; // px between the hero's feet and the chest

function createChest() {
  return { poolIndex: -1, x: 0, y: 0, age: 0 };
}

export function createChestPool() {
  return createPool(createChest, (c) => {
    c.age = 0;
  });
}

export function dropChest(game, x, y) {
  const chest = game.chests.acquire();
  chest.x = x;
  chest.y = y;
  game.events.push({ type: 'chestDrop', x, y });
  return chest;
}

/** What a chest gives: a random upgrade of something owned, else a heal. */
export function chestReward(game) {
  const owned = upgradeCandidates(game).filter((c) => c.level > 1);
  if (owned.length === 0) return { kind: 'heal', id: 'heal', level: 0 };
  return owned[game.rng.int(0, owned.length - 1)];
}

export function updateChests(game, dt) {
  const { player } = game;
  const list = game.chests.active;
  for (let i = list.length - 1; i >= 0; i--) {
    const chest = list[i];
    chest.age += dt;
    const dx = chest.x - player.x;
    const dy = chest.y - player.y;
    if (!player.alive || dx * dx + dy * dy > OPEN_RADIUS * OPEN_RADIUS) continue;
    const reward = chestReward(game);
    applyUpgrade(game, reward);
    game.events.push({ type: 'chestOpen', x: chest.x, y: chest.y, reward });
    game.chests.release(chest);
  }
}
