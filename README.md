<div align="center">

# 🌙 Minuit Écarlate

**A gothic pixel-art survivor for the browser.**
One night, one plain, one vampire horde. Hold the line from midnight to dawn.

[**▶ Play in your browser**](https://yssnogood.github.io/minuit-ecarlate/) · [Sprite gallery](https://yssnogood.github.io/minuit-ecarlate/sprites.html) · [Game design (FR)](./GAME_DESIGN.md)

</div>

---

## Status

Early development. Milestones 1 to 5 of 6 are done, and a full run can be won: Lys walks an endless procedural plain and builds her own arsenal from 6 weapons and 6 passive items, while the night closes in. A clock runs from midnight to 6 AM, waves of bats, ghouls, blood-casting acolytes and charging werewolves grow minute after minute, golden elites drop chests, and at 3 AM the Blood Moon turns the plain red. At 5:24 the Scarlet Countess descends on the plain; bring her down and the sun rises, burning the horde to ash.

| # | Milestone | State |
|---|---|---|
| 1 | Movement: loop, camera, endless plain, keyboard and touch | ✅ |
| 2 | Combat: bats, ghouls, Light Orbs, collisions, death, restart | ✅ |
| 3 | Progression: XP gems, level-ups, 6 weapons, 6 passives | ✅ |
| 4 | The night: clock, waves, acolytes, werewolves, elites, Blood Moon | ✅ |
| 5 | The Scarlet Countess: boss fight, sunrise, victory | ✅ |
| 6 | Polish: more heroes, title screen, audio, options | |

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | `WASD` / `ZQSD` / arrow keys | Drag anywhere (floating joystick) |
| Pause | `Esc` or `P` | Pause button |
| Pick an upgrade | `1` `2` `3`, or arrows + `Enter` | Tap a card |
| Reroll the cards (once per run) | `R` | Tap *Relancer* |
| Play again (game over) | `Enter` or `Space` | Tap *Rejouer* |

The game pauses on its own when the tab loses focus. Keys are read by physical position, so AZERTY and QWERTY both work without any setting.

## Run locally

The game is plain ES modules and needs no build step. Browsers refuse to load modules from `file://`, though, so serve the folder over HTTP:

```sh
python -m http.server 8000
# then open http://localhost:8000
```

## Tests

Game logic (`src/game/`) never touches the DOM, so it runs under Node's built-in test runner with no dependencies:

```sh
node --test
```

## Debug mode

Add `?debug=1` to the URL to get a debug panel: FPS, HP, enemy and kill counters, time scale (×1 to ×8), jump to any minute, Lys's speed and sprite style, invincibility, wave toggle, spawning any enemy (or its elite version), a 400-enemy stress test, instant level-ups, giving any weapon or item, and hitboxes.

| Key | Effect |
|---|---|
| `H` | Toggle hitboxes |
| `I` | Toggle invincibility |
| `L` | Gain a level |
| `T` | Cycle time scale |
| `V` | Cycle Lys sprite style |
| `` ` `` / `²` | Show or hide the panel |

Other URL parameters: `seed=<text>` replays the same world (restarts included), and `lys=A|B|C` picks a sprite style.

## Under the hood

- **Fixed 60 Hz simulation**, separate from rendering and interpolated, so game speed is the same on 60, 120 and 144 Hz screens.
- **Pixel-perfect output**: the scene is drawn into a small buffer (≈ 480 × 270) and scaled up by a whole number, with no smoothing.
- **Every sprite is drawn in code**: character grids, palettes and an automatic outline pass. Nothing is loaded from image files.
- **Seeded randomness** everywhere: the same seed always produces the same plain and the same waves.
- **Built for hordes**: pooled enemies, enemy bolts and effects, a spatial hash grid for collisions. A full Blood Moon horde of 400 costs under 2 ms of logic per frame.
- **A night that is pure data**: the clock, the wave table, swarms, elites and the Blood Moon are all derived from game time and `src/data/`, so jumping to any minute in debug mode lands in a consistent state.
- **Behaviours as modules**: chase, flutter, ranged and charger are small state machines in `src/game/enemies/behaviors.js`; an enemy picks one by name.
- **Powers = shape + element + modifiers**: 5 shapes (orbit, arc, projectile, zone, beam), 5 elements with their own effects (burn, slow, jumps…) and 3 modifiers (pierce, explosion, chain). The 6 weapons are just combinations in `src/data/weapons.js`, and upgrade cards describe themselves from the stat changes.
- **Data-driven balance**: every gameplay number lives in `src/data/`, technical settings in `src/config/`.
- **Enforced layering**: `core/` and `game/` never touch the DOM and never import upward; a test fails if they do.

```
index.html          the game
sprites.html        sprite gallery, to judge art outside the game
src/
  main.js           entry point: reads the URL, wires modules, starts the app
  app/              browser shell: loop, pause, focus, resize, saves, scenes
  core/             generic pure helpers: seeded RNG, fixed-step loop, directions,
                    object pools, spatial grid
  game/             pure game rules (no DOM): run state, player, world, night,
                    enemies (behaviours, bolts, waves), combat, powers (shapes,
                    elements, modifiers), progression (gems, levels, chests)
  render/           camera, integer zoom, render passes (ground, pickups, entities,
                    powers, hazards, effects, atmosphere, HUD)
  sprites/          pixel art in code: lib/ (tools), heroes/, enemies/, fx/, icons/,
                    world/, index.js (registry)
  input/            keyboard and touch
  ui/               HTML interface: pause, level-up and game over screens, banners, hints
  debug/            debug mode, lazy-loaded with ?debug=1
  gallery/          sprites.html script
  data/             game content and balance, plus all French texts
  config/           technical and feel settings
tests/              mirrors src/, plus a test enforcing the layering
```

---

<sub>Original characters and art. Built with HTML, CSS and vanilla JavaScript.</sub>
