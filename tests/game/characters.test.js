import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../../src/data/characters.js';
import { newGame } from '../helpers.js';

test('each hero starts with their own weapon, health and speed', () => {
  for (const character of Object.values(CHARACTERS)) {
    const game = newGame({ character });
    assert.equal(game.powers.length, 1);
    assert.equal(game.powers[0].def.id, character.startWeapon);
    assert.equal(game.player.maxHp, character.maxHp);
    assert.equal(game.player.baseSpeed, character.speed);
  }
});

test('Kaen crits three times as often as the others', () => {
  const kaen = newGame({ character: CHARACTERS.kaen });
  const lys = newGame({ character: CHARACTERS.lys });
  assert.equal(kaen.player.critChance, 0.15);
  assert.equal(lys.player.critChance, 0.05);
});

test('Mira: +20 % on every area, and it survives passive updates', async () => {
  const { applyChoice } = await import('../../src/game/progression/upgrades.js');
  const mira = newGame({ character: CHARACTERS.mira });
  assert.equal(mira.player.areaMultiplier, 1.2);
  mira.progress.pending++;
  applyChoice(mira, { kind: 'passive', id: 'boots' });
  assert.equal(mira.player.areaMultiplier, 1.2);
});

test('only Lys heals from gems', () => {
  assert.equal(newGame({ character: CHARACTERS.lys }).trait.type, 'healOnGems');
  assert.equal(newGame({ character: CHARACTERS.kaen }).trait, null);
  assert.equal(newGame({ character: CHARACTERS.mira }).trait, null);
});
