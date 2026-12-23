// XP gems: dropped by enemies, pulled in when the hero comes close.

import { createPool } from '../../core/pool.js';
import { healPlayer } from '../combat/damage.js';
import { addXp } from './xp.js';

function createGem() {
  return { poolIndex: -1, x: 0, y: 0, prevX: 0, prevY: 0, value: 0, attracted: false, speed: 0, age: 0 };
}

function resetGem(gem) {
  gem.attracted = false;
  gem.speed = 0;
  gem.age = 0;
}

export function createGemPool() {
  return createPool(createGem, resetGem);
}

/** Too many gems on the ground: the farthest one merges into the next farthest. */
function mergeFarthest(game) {
  const { player } = game;
  let far = null;
  let farD = -1;
  let second = null;
  let secondD = -1;
  for (const g of game.gems.active) {
    if (g.attracted) continue;
    const d = (g.x - player.x) ** 2 + (g.y - player.y) ** 2;
    if (d > farD) {
      second = far;
      secondD = farD;
      far = g;
      farD = d;
    } else if (d > secondD) {
      second = g;
      secondD = d;
    }
  }
  if (!far || !second) return false;
  second.value += far.value;
  game.gems.release(far);
  return true;
}

export function dropGem(game, x, y, value) {
  if (value <= 0) return null;
  while (game.gems.size >= game.rules.progression.gems.maxOnGround) {
    if (!mergeFarthest(game)) break;
  }
  const gem = game.gems.acquire();
  gem.x = gem.prevX = x;
  gem.y = gem.prevY = y;
  gem.value = value;
  return gem;
}

/** Pulls nearby gems towards the hero and collects those that reach her. */
export function updateGems(game, dt) {
  const { player } = game;
  const settings = game.rules.progression.gems;
  const cx = player.x;
  const cy = player.y + player.hitbox.offsetY;
  const pickup = settings.pickupRadius * player.pickupMultiplier;
  const pickup2 = pickup * pickup;
  const collect2 = settings.collectRadius * settings.collectRadius;
  const list = game.gems.active;

  for (let i = list.length - 1; i >= 0; i--) {
    const g = list[i];
    g.prevX = g.x;
    g.prevY = g.y;
    g.age += dt;
    const dx = cx - g.x;
    const dy = cy - g.y;
    const d2 = dx * dx + dy * dy;
    if (!g.attracted && player.alive && d2 < pickup2) {
      g.attracted = true;
      g.speed = settings.attractSpeed;
    }
    if (!g.attracted) continue;
    if (d2 < collect2) {
      collectGem(game, g);
      continue;
    }
    g.speed += settings.attractAccel * dt;
    const d = Math.sqrt(d2);
    const step = Math.min(d, g.speed * dt);
    g.x += (dx / d) * step;
    g.y += (dy / d) * step;
  }
}

function collectGem(game, gem) {
  const value = gem.value;
  game.gems.release(gem);
  game.progress.gems++;
  game.events.push({ type: 'gem', value });
  addXp(game, value);

  // Lys's trait: heal every N gems.
  const trait = game.trait;
  if (trait?.type === 'healOnGems' && game.progress.gems % trait.gems === 0) healPlayer(game, trait.heal);
}
