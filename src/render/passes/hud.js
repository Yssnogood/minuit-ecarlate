// HUD drawn in the pixel buffer: XP bar along the top, level, and the
// weapons and passive items owned, with their level as pips.
// (The night clock comes with milestone 4; HP sits under the hero.)

import { digitSprites, iconSprite } from '../../sprites/index.js';
import { toCanvas } from '../images.js';

const MARGIN = 4;
const BAR_HEIGHT = 4;
const ICON = 16;
const ICON_GAP = 2;
const PIP = 2; // px, level pip size

export function createHud() {
  const glyphs = Object.fromEntries(Object.entries(digitSprites('xp')).map(([k, v]) => [k, toCanvas(v)]));

  function text(ctx, string, x, y) {
    for (const ch of string) {
      if (ch === ' ') {
        x += 3;
        continue;
      }
      ctx.drawImage(glyphs[ch], x, y);
      x += glyphs[ch].width - 1; // outlines overlap by 1 px
    }
    return x;
  }

  function slot(ctx, iconId, level, maxLevel, x, y) {
    // Dark backing so icons read over bright ground and effects.
    ctx.fillStyle = 'rgba(13, 11, 31, 0.55)';
    ctx.fillRect(x - 1, y - 1, ICON + 2, ICON + 6);
    ctx.drawImage(toCanvas(iconSprite(iconId)), x, y);
    // Level pips under the icon: 2 × 2 squares, gold when reached.
    const total = maxLevel * PIP + (maxLevel - 1);
    let px = x + ((ICON - total) >> 1);
    for (let i = 0; i < maxLevel; i++) {
      ctx.fillStyle = i < level ? '#ffd166' : '#2e3566';
      ctx.fillRect(px, y + ICON + 1, PIP, PIP);
      px += PIP + 1;
    }
  }

  return {
    draw(ctx, game, view) {
      const { progress } = game;
      // XP bar
      const width = view.width - MARGIN * 2;
      ctx.fillStyle = '#0d0b1f';
      ctx.fillRect(MARGIN - 1, MARGIN - 1, width + 2, BAR_HEIGHT + 2);
      ctx.fillStyle = '#1b1a3a';
      ctx.fillRect(MARGIN, MARGIN, width, BAR_HEIGHT);
      const filled = Math.floor(width * Math.min(1, progress.xp / progress.next));
      ctx.fillStyle = '#2fb3c4';
      ctx.fillRect(MARGIN, MARGIN, filled, BAR_HEIGHT);
      ctx.fillStyle = '#5ce1e6';
      ctx.fillRect(MARGIN, MARGIN, filled, BAR_HEIGHT - 1);
      ctx.fillStyle = '#c8fbff';
      ctx.fillRect(MARGIN, MARGIN, filled, 1);

      // Level, right under the bar
      text(ctx, `NV ${progress.level}`, MARGIN - 1, MARGIN + BAR_HEIGHT + 2);

      // Weapons, then passive items on a second row
      const top = MARGIN + BAR_HEIGHT + 11;
      const maxWeaponLevel = game.rules.progression.maxWeaponLevel;
      game.powers.forEach((power, i) => {
        slot(ctx, power.def.icon, power.level, maxWeaponLevel, MARGIN + i * (ICON + ICON_GAP), top);
      });
      game.passives.forEach((passive, i) => {
        slot(ctx, passive.def.icon, passive.level, passive.def.maxLevel, MARGIN + i * (ICON + ICON_GAP), top + ICON + 7);
      });
    },
  };
}
