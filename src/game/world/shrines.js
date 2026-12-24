// Shrines to explore (EXTENSION_V1-5.md §5). Three ruins lie far from the
// start, each guarded by four stone knights. Stepping into a shrine's
// circle starts the ritual: the knights wake and attack; it ends once the
// hero has spent `ritual.time` seconds in the circle (leaving it pauses the
// count) and the knights are destroyed. Then the run pauses on the offer: a
// boon, and its drawback shown up front. Refusing keeps the shrine lit, to
// come back to. The Blood Altar rises near the hero during the Blood Moon,
// with no ritual, and sinks back when the moon sets.

import { hash2Float } from '../../core/rng.js';
import { spawnEnemy } from '../enemies/enemies.js';
import { applyBoon } from '../progression/boons.js';

/**
 * @typedef {object} Shrine
 * @property {string} kind    church, forge, alchemy or altar
 * @property {number} x
 * @property {number} y
 * @property {'dormant'|'ritual'|'ready'|'used'|'gone'} state
 * @property {number} progress  s spent in the circle during the ritual
 * @property {Array<{x: number, y: number}>} posts  where its knights stand
 * @property {Array<{enemy: object, uid: number}>} guards  the woken knights
 * @property {boolean} armed    the offer opens on stepping in (false
 *                              after a refusal, until the hero steps out)
 * @property {number} since     game time of its last change of state that
 *                              shows (the altar rising, sinking), for the render
 */

/** Three shrines in three directions, placed from the seed alone. */
export function createShrines(seed, rules) {
  const shrines = [];
  if (!rules) return shrines;
  const base = hash2Float(seed, 11, 0) * Math.PI * 2;
  const kinds = [...rules.kinds];
  // Which kind goes in which direction also depends on the seed.
  const shift = Math.floor(hash2Float(seed, 11, 1) * kinds.length);
  const [near, far] = rules.distance;
  for (let i = 0; i < rules.count; i++) {
    const angle = base + (i * Math.PI * 2) / rules.count + (hash2Float(seed, 12, i) - 0.5) * rules.spread * 2;
    const distance = near + (far - near) * hash2Float(seed, 13, i);
    shrines.push(makeShrine(kinds[(i + shift) % kinds.length], Math.cos(angle) * distance, Math.sin(angle) * distance, rules));
  }
  return shrines;
}

function makeShrine(kind, x, y, rules) {
  const posts = [];
  const { guards, guardDistance } = rules.ritual;
  for (let i = 0; i < guards; i++) {
    const angle = Math.PI / 4 + (i * Math.PI * 2) / guards;
    posts.push({ x: x + Math.cos(angle) * guardDistance, y: y + Math.sin(angle) * guardDistance * 0.6 });
  }
  return { kind, x, y, state: kind === 'altar' ? 'ready' : 'dormant', progress: 0, posts, guards: [], armed: true, since: 0 };
}

/** The boon a shrine offers this hero (the altar's is the same for all). */
export function boonOf(game, shrine) {
  const rules = game.rules.shrines;
  if (shrine.kind === 'altar') return rules.altar.boon;
  return rules[shrine.kind].boons[game.characterId];
}

/** Is the hero inside a shrine's circle (seen at an angle on the ground)? */
function inCircle(game, shrine) {
  const { player } = game;
  const dx = player.x - shrine.x;
  const dy = (player.y - shrine.y) / 0.6;
  const r = game.rules.shrines.radius;
  return dx * dx + dy * dy < r * r;
}

function startRitual(game, shrine) {
  shrine.state = 'ritual';
  shrine.progress = 0;
  const def = game.rules.enemies.stoneKnight;
  for (const post of shrine.posts) {
    const knight = spawnEnemy(game, def, post.x, post.y);
    shrine.guards.push({ enemy: knight, uid: knight.uid });
    game.events.push({ type: 'knightWake', x: post.x, y: post.y });
  }
  game.events.push({ type: 'ritualStart', kind: shrine.kind, x: shrine.x, y: shrine.y });
}

function offer(game, shrine) {
  game.shrineOffer = shrine;
  game.events.push({ type: 'shrineOffer', kind: shrine.kind, x: shrine.x, y: shrine.y });
}

/**
 * Rituals, offers and the Blood Altar. Runs after combat, so knights killed
 * this step are seen as dead.
 */
export function updateShrines(game, dt) {
  const rules = game.rules.shrines;
  if (!rules || game.shrineOffer) return;
  const minutes = game.time / 60;
  if (!game.shrinesRevealed && minutes >= rules.revealAt) {
    game.shrinesRevealed = true;
    game.events.push({ type: 'shrinesRevealed' });
  }
  updateAltar(game, rules, minutes);

  for (const shrine of game.shrines) {
    if (shrine.state === 'used' || shrine.state === 'gone') continue;
    const inside = game.player.alive && inCircle(game, shrine);
    if (shrine.state === 'dormant') {
      if (inside) startRitual(game, shrine);
      continue;
    }
    if (shrine.state === 'ritual') {
      if (inside) shrine.progress = Math.min(rules.ritual.time, shrine.progress + dt);
      // A knight is gone once dead (its pooled object may already serve
      // another enemy, hence the uid check).
      shrine.guards = shrine.guards.filter((g) => g.enemy.uid === g.uid && !g.enemy.dead);
      if (shrine.progress >= rules.ritual.time && shrine.guards.length === 0) {
        shrine.state = 'ready';
        game.events.push({ type: 'ritualDone', kind: shrine.kind, x: shrine.x, y: shrine.y });
        if (inside) offer(game, shrine);
        else shrine.armed = true;
      }
      continue;
    }
    // Ready: stepping in opens the offer; after a refusal, only once the
    // hero has stepped out and back in.
    if (!inside) shrine.armed = true;
    else if (shrine.armed) {
      offer(game, shrine);
      return;
    }
  }
}

function updateAltar(game, rules, minutes) {
  const altarRules = rules.altar;
  if (!altarRules) return;
  const active = game.night.phase === 'active';
  if (!game.altar && active && minutes >= altarRules.at && !game.ending) {
    const { player } = game;
    const moving = player.vx !== 0 || player.vy !== 0;
    const angle = moving ? Math.atan2(player.vy, player.vx) : Math.atan2(player.aimY, player.aimX);
    game.altar = makeShrine('altar', player.x + Math.cos(angle) * altarRules.distance, player.y + Math.sin(angle) * altarRules.distance, rules);
    game.altar.armed = true;
    game.altar.since = game.time;
    game.shrines.push(game.altar);
    game.events.push({ type: 'altarRise', x: game.altar.x, y: game.altar.y });
  }
  // It sinks back with the moon, if the pact was not sealed.
  if (game.altar && game.altar.state === 'ready' && !active) {
    game.altar.state = 'gone';
    game.altar.since = game.time;
    game.events.push({ type: 'altarSink', x: game.altar.x, y: game.altar.y });
  }
}

/** The hero accepts the offer on screen: the boon is hers, the shrine goes dark. */
export function acceptShrine(game) {
  const shrine = game.shrineOffer;
  if (!shrine) return;
  applyBoon(game, boonOf(game, shrine));
  shrine.state = 'used';
  game.shrineOffer = null;
  game.events.push({ type: shrine.kind === 'altar' ? 'pactSealed' : 'boonTaken', kind: shrine.kind, x: shrine.x, y: shrine.y });
}

/**
 * Debug: the closest shrine still to visit (dormant, in ritual or waiting),
 * or null.
 */
export function nextShrine(game) {
  let best = null;
  let bestDistance = Infinity;
  for (const shrine of game.shrines) {
    if (shrine.state === 'used' || shrine.state === 'gone') continue;
    const d = Math.hypot(shrine.x - game.player.x, shrine.y - game.player.y);
    if (d < bestDistance) {
      best = shrine;
      bestDistance = d;
    }
  }
  return best;
}

/**
 * Debug: the time of the rituals under way is done; returns their knights
 * still standing, for the caller to break.
 */
export function finishRituals(game) {
  const standing = [];
  for (const shrine of game.shrines) {
    if (shrine.state !== 'ritual') continue;
    shrine.progress = game.rules.shrines.ritual.time;
    for (const g of shrine.guards) if (g.enemy.uid === g.uid && !g.enemy.dead) standing.push(g.enemy);
  }
  return standing;
}

/** The hero declines: the shrine stays lit, for later. */
export function refuseShrine(game) {
  const shrine = game.shrineOffer;
  if (!shrine) return;
  shrine.armed = false;
  game.shrineOffer = null;
}
