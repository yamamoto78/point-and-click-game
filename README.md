# The Lighthouse Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yamamoto78/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yamamoto78/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point and click adventure for the make.fun bounty
**best-point-and-click-game-20261206-2000**.

## The tale

The storm is coming and the lighthouse lamp is dark. Mara, the young keeper,
must relight it before the night swallows the sea: find the brass key by the
cottage door, open the old sea-chest on the path, take the lamp oil and the
flint, and climb to the lamp room. Old Elias, the retired keeper, remembers
every step she has taken — and his advice changes with it.

## How to play

Serve `game/` with any static HTTP server and open `game/index.html` in
desktop Chrome. No network requests, no build step.

- **Click** a hotspot and Mara walks there, then uses it. Click the ground to walk.
- **Click an inventory item**, then click where to use it.
- **Tab** cycles hotspots, **Enter** uses the focused one, **Esc** closes dialogue.
- All art is drawn in code on a 2D canvas; all sounds are synthesized with
  WebAudio. There are no image or audio files.

## The puzzle chain

Brass key → sea-chest → lamp oil + flint → talk to Elias → pour the oil →
strike the flint → the lamp burns. About 3–5 minutes, start to ending.

## Layout

- `game/index.html` — the page shell
- `game/style.css` — dusk palette and panels
- `game/src/state.js` — flags, inventory, walk state
- `game/src/scene.js` — the painted cliff-top scene
- `game/src/dialogue.js` — Elias's memory and Mara's thoughts
- `game/src/puzzle.js` — hotspots and the puzzle chain
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — deterministic `?shot=` states for screenshots
- `game/src/main.js` — boot, walk loop and screens
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

Four real renders of the game, taken in headless Chromium:
`1-title.jpg` (cover), `2-scene.jpg`, `3-dialogue.jpg`, `4-ending.jpg`.
