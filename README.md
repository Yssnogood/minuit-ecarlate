<div align="center">

# 🌙 Minuit Écarlate

**A gothic pixel-art survivor for the browser.**
One night, one plain, one vampire horde. Hold the line from midnight to dawn.

[**▶ Play in your browser**](https://yssnogood.github.io/minuit-ecarlate/) · [Sprite gallery](https://yssnogood.github.io/minuit-ecarlate/sprites.html) · [Game design (FR)](./GAME_DESIGN.md)

</div>

---

## Status

Early development. Milestone 1 of 6 (**movement**) is done: an endless procedural plain, Lys playable with the keyboard or by touch, a pixel-perfect renderer and a debug mode. Combat comes next.

| # | Milestone | State |
|---|---|---|
| 1 | Movement: loop, camera, endless plain, keyboard and touch | ✅ |
| 2 | Combat: bats, ghouls, Light Orbs, collisions, death | ⏳ |
| 3 | Progression: XP gems, level-ups, 6 weapons, 6 passives | |
| 4 | The night: clock, waves, elites, Blood Moon | |
| 5 | The Scarlet Countess: boss fight, sunrise, victory | |
| 6 | Polish: more heroes, title screen, audio, options | |

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | `WASD` / `ZQSD` / arrow keys | Drag anywhere (floating joystick) |
| Pause | `Esc` or `P` | Pause button |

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

Add `?debug=1` to the URL to get a debug panel: FPS, time scale (×1 to ×8), jump to any minute, Lys's speed, sprite style and hitboxes.

| Key | Effect |
|---|---|
| `H` | Toggle hitboxes |
| `T` | Cycle time scale |
| `V` | Cycle Lys sprite style |
| `` ` `` / `²` | Show or hide the panel |

Other URL parameters: `seed=<text>` replays the same world, and `lys=A|B|C` picks a sprite style.

## Under the hood

- **Fixed 60 Hz simulation**, separate from rendering and interpolated, so game speed is the same on 60, 120 and 144 Hz screens.
- **Pixel-perfect output**: the scene is drawn into a small buffer (≈ 480 × 270) and scaled up by a whole number, with no smoothing.
- **Every sprite is drawn in code**: character grids, palettes and an automatic outline pass. Nothing is loaded from image files.
- **Seeded randomness** everywhere: the same seed always produces the same plain.
- **Data-driven balance**: every gameplay number lives in `src/data/`, technical settings in `src/config/`.
- **Enforced layering**: `core/` and `game/` never touch the DOM and never import upward; a test fails if they do.

```
index.html          the game
sprites.html        sprite gallery, to judge art outside the game
src/
  main.js           entry point: reads the URL, wires modules, starts the app
  app/              browser shell: loop, pause, focus, resize, saves, scenes
  core/             generic pure helpers: seeded RNG, fixed-step loop, directions
  game/             pure game rules (no DOM): run state, player, world
  render/           camera, integer zoom, render passes (ground, entities, atmosphere)
  sprites/          pixel art in code: lib/ (tools), heroes/, world/, index.js (registry)
  input/            keyboard and touch
  ui/               HTML interface: pause screen, hints
  debug/            debug mode, lazy-loaded with ?debug=1
  gallery/          sprites.html script
  data/             game content and balance, plus all French texts
  config/           technical and feel settings
tests/              mirrors src/, plus a test enforcing the layering
```

---

<sub>Original characters and art. Built with HTML, CSS and vanilla JavaScript.</sub>
