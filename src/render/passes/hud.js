// HUD drawn in the pixel buffer: XP bar along the top, level, the weapons
// and passive items owned with their level as pips, the shrine boons taken,
// and the night clock
// centred under the bar (the top right corner is the pause button's on
// touch screens). HP sits under the hero.

import { digitSprites, effectSprite, iconSprite } from '../../sprites/index.js';
import { toCanvas } from '../images.js';

const MARGIN = 4;
const BAR_HEIGHT = 4;
const ICON = 16;
const ICON_GAP = 2;
const PIP = 2; // px, level pip size
const BOON_ICONS = { church: 'shrineChurch', forge: 'shrineForge', alchemy: 'shrineAlchemy', altar: 'shrineAltar' };

const glyphSet = (style) => Object.fromEntries(Object.entries(digitSprites(style)).map(([k, v]) => [k, toCanvas(v)]));

export function createHud() {
  const glyphs = glyphSet('xp');
  const bloodGlyphs = glyphSet('blood');
  const clockIcons = { moon: toCanvas(effectSprite('moon')), bloodMoon: toCanvas(effectSprite('bloodMoon')), sun: toCanvas(effectSprite('sun')) };

  function textWidth(string, set = glyphs) {
    let w = 0;
    for (const ch of string) w += ch === ' ' ? 3 : set[ch].width - 1;
    return w + 1;
  }

  function text(ctx, string, x, y, set = glyphs) {
    for (const ch of string) {
      if (ch === ' ') {
        x += 3;
        continue;
      }
      ctx.drawImage(set[ch], x, y);
      x += set[ch].width - 1; // outlines overlap by 1 px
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

  /**
   * Vorgath's slot, shown from the start: an empty frame sealed by a red
   * moon until he is beaten, faded once he has left with it.
   */
  function lockedSlot(ctx, x, y, lost) {
    ctx.fillStyle = 'rgba(13, 11, 31, 0.55)';
    ctx.fillRect(x - 1, y - 1, ICON + 2, ICON + 6);
    ctx.fillStyle = '#4a1020';
    ctx.fillRect(x, y, ICON, 1);
    ctx.fillRect(x, y + ICON - 1, ICON, 1);
    ctx.fillRect(x, y, 1, ICON);
    ctx.fillRect(x + ICON - 1, y, 1, ICON);
    const icon = clockIcons.bloodMoon;
    if (lost) ctx.globalAlpha = 0.35;
    ctx.drawImage(icon, x + ((ICON - icon.width) >> 1), y + ((ICON - icon.height) >> 1));
    ctx.globalAlpha = 1;
  }

  /** Night clock "03:00" with a moon (red during the Blood Moon, sun at dawn). */
  function clock(ctx, night, centre, top) {
    const { hours, minutes, progress } = night.clock;
    const red = night.phase === 'active' || night.phase === 'warning';
    const set = red ? bloodGlyphs : glyphs;
    const label = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    const icon = progress >= 1 ? clockIcons.sun : red ? clockIcons.bloodMoon : clockIcons.moon;
    const width = textWidth(label, set);
    const left = Math.round(centre - (width + icon.width + 1) / 2);
    ctx.drawImage(icon, left, top);
    text(ctx, label, left + icon.width + 1, top + 2, set);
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

      // Level, right under the bar; the clock on the other side
      text(ctx, `NV ${progress.level}`, MARGIN - 1, MARGIN + BAR_HEIGHT + 2);
      clock(ctx, game.night, view.width / 2, MARGIN + BAR_HEIGHT + 1);

      // Weapons, then passive items on a second row
      const top = MARGIN + BAR_HEIGHT + 11;
      const maxWeaponLevel = game.rules.progression.maxWeaponLevel;
      game.powers.forEach((power, i) => {
        slot(ctx, power.def.icon, power.level, maxWeaponLevel, MARGIN + i * (ICON + ICON_GAP), top);
      });
      const locked = game.rules.vorgath && game.stats.vorgath !== 'defeated';
      if (locked && game.powers.length <= game.maxWeapons) {
        lockedSlot(ctx, MARGIN + game.maxWeapons * (ICON + ICON_GAP), top, game.stats.vorgath === 'escaped');
      }
      game.passives.forEach((passive, i) => {
        slot(ctx, passive.def.icon, passive.level, passive.def.maxLevel, MARGIN + i * (ICON + ICON_GAP), top + ICON + 7);
      });
      // Boons taken at the shrines, on a third row.
      let b = 0;
      for (const shrine of game.shrines ?? []) {
        if (shrine.state !== 'used') continue;
        const x = MARGIN + b * (ICON + ICON_GAP);
        const y = top + (ICON + 7) * 2;
        ctx.fillStyle = 'rgba(13, 11, 31, 0.55)';
        ctx.fillRect(x - 1, y - 1, ICON + 2, ICON + 2);
        ctx.drawImage(toCanvas(iconSprite(BOON_ICONS[shrine.kind])), x, y);
        b++;
      }
    },
  };
}
