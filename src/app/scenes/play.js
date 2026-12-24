// The in-game scene: one run on the plain, from the first step to the hero's
// death. When the hero levels up, the run freezes on the level-up screen
// until a card is picked (one screen per level gained). It also turns night
// events into banners and sounds, keeps the music in step with the night,
// shows the bosses' health bar, and freezes for a blink when an elite or
// the Countess dies. Stepping into a shrine freezes the run on its offer
// until the player accepts or refuses. On a first run it shows a few hints, one at a time. The
// run ends on the hero's death or on the victory at sunrise.

import { createGame, updateGame } from '../../game/game.js';
import { acceptShrine, boonOf, refuseShrine } from '../../game/world/shrines.js';
import { vorgathTimeLeft } from '../../game/boss/vorgath.js';
import { applyChoice, pendingChoices, rerollChoices, rollChoices } from '../../game/progression/upgrades.js';
import { createCamera, snapCamera, updateCamera } from '../../render/camera.js';
import { buildCards } from '../upgrade-cards.js';

/**
 * @param {object} options
 * @param {number} options.seed
 * @param {object} options.character entry from data/characters.js
 * @param {object} options.rules     game rules bundle (see game/game.js)
 * @param {object} options.feel      config/feel.js
 * @param {object} options.texts     data/texts.js
 * @param {object} options.input
 * @param {object} options.renderer
 * @param {object} options.overlay
 * @param {object} options.levelUp   ui/levelup.js
 * @param {object} options.shrine    ui/shrine.js
 * @param {object} options.banner    ui/banner.js
 * @param {object} options.bossBar   ui/bossbar.js
 * @param {object} options.ambience  config/ambience.js (hit-stop length)
 * @param {object} options.audio     src/audio/audio.js
 * @param {object} options.sounds    app/sounds.js
 * @param {() => boolean} options.isTouch  whether to show touch help
 * @param {boolean} options.tutorial first run: show the hints
 * @param {() => void} options.onTutorialDone the hints have all been shown
 * @param {boolean} options.reactionHint explain colours and reactions, once
 * @param {() => void} options.onReactionHintDone that hint has been shown
 * @param {(game: object) => void} options.onGameOver called once, a moment after death or victory
 */
export function createPlayScene(options) {
  const { seed, character, rules, feel, texts, input, renderer, overlay, levelUp, shrine, banner, bossBar, ambience, audio, sounds, isTouch } =
    options;
  const { tutorial, onTutorialDone, onGameOver, onReactionHintDone } = options;
  let reactionHint = options.reactionHint ?? false;
  const game = createGame({ seed, character, rules });
  const camera = createCamera();
  snapCamera(camera, game.player.x, game.player.y);
  // First-run hints: moving, then what the weapons do, then the gems.
  const hints = tutorial ? createHints() : null;
  let sinceDeath = 0;
  let reported = false;
  let choices = null; // cards on screen, or null while playing
  let offering = false; // a shrine's offer is on screen
  let hitstop = 0; // s of frozen simulation left (elite death)
  const frozenOptions = {}; // render options while choosing: no effect time

  // Vorgath's trophy (a new weapon) comes before the level-ups waiting.
  const trophy = texts.levelUp.trophy;
  const view = () => ({
    title: game.progress.weaponPicks > 0 ? trophy.title : null,
    subtitle: game.progress.weaponPicks > 0 ? trophy.subtitle : null,
    level: game.progress.level - game.progress.pending + 1,
    cards: buildCards(game, choices, texts),
    rerolls: game.progress.rerolls,
    touch: isTouch(),
  });

  const handlers = {
    onPick(index) {
      audio.play('pick');
      applyChoice(game, choices[index]);
      flushEvents();
      if (pendingChoices(game) > 0) {
        choices = rollChoices(game);
        levelUp.show(view(), handlers);
      } else {
        choices = null;
        levelUp.hide();
        input.reset();
      }
    },
    onReroll() {
      const fresh = rerollChoices(game, choices);
      if (!fresh) return;
      choices = fresh;
      levelUp.update(view(), handlers);
    },
  };

  const shrineHandlers = {
    onAccept() {
      const kind = game.shrineOffer.kind;
      audio.play(kind === 'altar' ? 'pactSealed' : 'boonTaken');
      acceptShrine(game);
      closeOffer();
    },
    onRefuse() {
      audio.play('pick');
      refuseShrine(game);
      closeOffer();
    },
  };

  function openOffer() {
    const s = game.shrineOffer;
    const color = s.kind === 'altar' ? rules.shrines.altar.light : rules.shrines[s.kind].light;
    offering = true;
    overlay.hideHintIn(0);
    shrine.show({ kind: s.kind, color, boon: boonOf(game, s).id, touch: isTouch() }, shrineHandlers);
  }

  function closeOffer() {
    offering = false;
    shrine.hide();
    flushEvents();
    input.reset();
  }

  function openLevelUp() {
    choices = rollChoices(game);
    overlay.hideHintIn(0);
    hints?.leveledUp();
    levelUp.show(view(), handlers);
  }

  function createHints() {
    const t = texts.hint;
    let step = 'move';
    let wait = 0;
    let leveled = false; // no need to explain gems after a level-up
    const next = (name, seconds) => {
      step = name;
      wait = seconds;
    };
    return {
      start() {
        overlay.showHint(isTouch() ? t.touch : t.keyboard, feel.hint.duration);
      },
      update(dt) {
        wait -= dt;
        if (step === 'move' && game.player.moving) {
          overlay.hideHintIn(feel.hint.fadeAfterMove);
          next('weapons', feel.hint.fadeAfterMove + feel.hint.gap);
        } else if (step === 'weapons' && wait <= 0) {
          overlay.showHint(t.weapons, feel.hint.step);
          next('gems', feel.hint.step + feel.hint.gap);
        } else if (step === 'gems' && wait <= 0) {
          if (leveled) next('done', 0);
          else {
            overlay.showHint(t.gems, feel.hint.step);
            next('done', feel.hint.step);
          }
        } else if (step === 'done' && wait <= 0) this.finish();
      },
      leveledUp() {
        leveled = true;
      },
      get finished() {
        return step === 'finished';
      },
      finish() {
        if (step === 'finished') return;
        step = 'finished';
        onTutorialDone();
      },
    };
  }

  /**
   * The first time an enemy takes an element's colour (and the first-run
   * hints are over), say what colours mean and where reactions are listed.
   */
  function checkReactionHint() {
    if (!reactionHint || (hints && !hints.finished) || overlay.hintVisible) return;
    for (const e of game.enemies.active) {
      if (e.burnTimer > 0 || e.freezeTimer > 0 || e.poisonTimer > 0 || e.slowTimer > 0) {
        reactionHint = false;
        overlay.showHint(texts.hint.reactions, feel.hint.step * 1.5);
        onReactionHintDone?.();
        return;
      }
    }
  }

  const BANNER_SECONDS = 2.6;

  function chestMessage(reward) {
    const t = texts.night.chest;
    if (reward.kind === 'heal') {
      return { title: t.title, subtitle: t.heal.replace('{v}', rules.progression.healWhenMaxed) };
    }
    const name = (reward.kind === 'weapon' ? texts.weapons : texts.passives)[reward.id].name;
    return { title: t.title, subtitle: t.upgrade.replace('{name}', name).replace('{n}', reward.level) };
  }

  /** Banner of a picked-up item (the bubble shows what it absorbs). */
  function dropBanner(id) {
    const t = texts.drops[id];
    const def = rules.drops.items[id];
    const subtitle = def.kind === 'shield' ? t.subtitle.replace('{n}', def.absorb).replace('{s}', def.duration) : t.subtitle;
    return { title: t.name, subtitle };
  }

  /** Banners and hit-stop from the night's events. */
  function announce(events) {
    const t = texts.night;
    for (const e of events) {
      switch (e.type) {
        case 'bloodMoonWarning':
          banner.show(t.warning, 'blood', BANNER_SECONDS);
          break;
        case 'bloodMoonRise':
          banner.show(t.rise, 'blood', BANNER_SECONDS + 0.8);
          break;
        case 'bloodMoonSet':
          banner.show(t.set, 'gold', BANNER_SECONDS);
          break;
        case 'eliteSpawn':
          banner.show(t.elite[e.enemy], 'elite', BANNER_SECONDS);
          break;
        case 'chestOpen':
          banner.show(chestMessage(e.reward), 'gold', BANNER_SECONDS);
          break;
        case 'kill':
          if (e.elite) hitstop = ambience.hitstop.eliteKill;
          break;
        case 'bossSpawn':
          banner.show(texts.boss.spawn, 'blood', BANNER_SECONDS + 0.8);
          break;
        case 'bossPhase':
          banner.show(texts.boss.phase, 'blood', BANNER_SECONDS);
          break;
        case 'bossEnrage':
          banner.show(texts.boss.enrage, 'blood', BANNER_SECONDS);
          break;
        case 'bossDefeated':
          hitstop = ambience.hitstop.bossKill;
          banner.show(texts.boss.defeated, 'gold', BANNER_SECONDS);
          break;
        case 'sunrise':
          banner.show(texts.boss.sunrise, 'gold', BANNER_SECONDS);
          break;
        case 'vorgathSpawn':
          banner.show(texts.vorgath.spawn, 'blood', BANNER_SECONDS + 0.8);
          break;
        case 'vorgathHowl':
          banner.show(texts.vorgath.howl, 'blood', BANNER_SECONDS);
          break;
        case 'vorgathWarn':
          banner.show(texts.vorgath.warn, 'blood', BANNER_SECONDS);
          break;
        case 'vorgathLeave':
          banner.show(texts.vorgath.leave, 'blood', BANNER_SECONDS);
          break;
        case 'vorgathDefeated':
          hitstop = ambience.hitstop.bossKill;
          banner.show(texts.vorgath.defeated, 'gold', BANNER_SECONDS + 0.8);
          break;
        case 'shrinesRevealed':
          banner.show(texts.shrines.revealed, 'gold', BANNER_SECONDS);
          break;
        case 'ritualStart':
          banner.show(texts.shrines.ritual, 'gold', BANNER_SECONDS);
          break;
        case 'ritualDone':
          // Standing in the circle, the offer opens at once and says it all.
          if (!game.shrineOffer) banner.show(texts.shrines.done, 'gold', BANNER_SECONDS);
          break;
        case 'altarRise':
          banner.show(texts.shrines.altarRise, 'blood', BANNER_SECONDS);
          break;
        case 'altarSink':
          banner.show(texts.shrines.altarSink, 'blood', BANNER_SECONDS);
          break;
        case 'boonTaken':
        case 'pactSealed': {
          const id = boonOf(game, { kind: e.kind }).id;
          banner.show({ title: texts.shrines.boons[id].name, subtitle: texts.shrines.names[e.kind] }, e.kind === 'altar' ? 'blood' : 'gold', BANNER_SECONDS);
          break;
        }
        case 'revive':
          banner.show(texts.shrines.revive, 'gold', BANNER_SECONDS);
          break;
        case 'itemPickup':
          if (e.kind !== 'heal') banner.show(dropBanner(e.item), 'gold', BANNER_SECONDS);
          break;
        case 'reaction':
          // Named the first time it happens in a run, so the player learns it.
          if (e.first) banner.show(texts.reactions[e.id], e.id, BANNER_SECONDS);
          break;
      }
    }
  }

  const barState = { name: '', ratio: 1, enraged: false, timer: '', urgent: false };

  /** What the boss bar shows: Vorgath with his countdown, the Countess, or nothing. */
  function bossBarState() {
    const beast = game.vorgath;
    const boss = beast ?? game.boss;
    if (!boss) return null;
    barState.ratio = Math.max(0, boss.hp / boss.maxHp);
    barState.enraged = boss.enraged;
    if (beast) {
      const left = Math.ceil(vorgathTimeLeft(game));
      barState.name = texts.vorgath.name;
      barState.timer = texts.vorgath.timer.replace('{t}', `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
      barState.urgent = beast.glowing;
    } else {
      barState.name = texts.boss.name;
      barState.timer = '';
      barState.urgent = false;
    }
    return barState;
  }

  // Events of the last step go to the effects, sounds and banners, then are dropped.
  function flushEvents() {
    if (game.events.length) {
      renderer.consume(game.events);
      sounds.consume(game.events);
      announce(game.events);
      game.events.length = 0;
    }
  }

  return {
    game,
    camera,

    get canPause() {
      return !game.over && !choices && !offering;
    },

    enter() {
      overlay.setPauseButtonAllowed(true);
      banner.show(texts.start, 'gold', BANNER_SECONDS);
      if (hints) hints.start();
      sounds.updateMusic(game);
    },

    exit() {
      levelUp.hide();
      shrine.hide();
      banner.hide();
      bossBar.update(null);
      overlay.hideHintIn(0);
      overlay.setPauseButtonAllowed(false);
    },

    update(dt) {
      if (choices) return; // frozen on the level-up screen
      if (!offering && game.shrineOffer && !game.over) openOffer();
      if (offering) return; // frozen on a shrine's offer
      if (hitstop > 0) {
        hitstop -= dt;
        return;
      }
      const viewport = renderer.viewport;
      game.view.halfWidth = viewport.width / 2;
      game.view.halfHeight = viewport.height / 2;

      updateGame(game, input.direction(), dt);
      updateCamera(camera, game.player.x, game.player.y, feel.camera.followRate, dt);
      flushEvents();
      sounds.updateMusic(game);
      bossBar.update(bossBarState());
      hints?.update(dt);
      checkReactionHint();
      if (pendingChoices(game) > 0 && !game.over) openLevelUp();
      if (game.over && !reported) {
        sinceDeath += dt;
        if (sinceDeath >= feel.gameOverDelay) {
          reported = true;
          onGameOver(game);
        }
      }
    },

    render(alpha, renderOptions) {
      if (choices || offering) {
        Object.assign(frozenOptions, renderOptions);
        frozenOptions.frameTime = 0;
        renderer.render(game, camera, 1, frozenOptions);
      } else renderer.render(game, camera, alpha, renderOptions);
    },
  };
}
