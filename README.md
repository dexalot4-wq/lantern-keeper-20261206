# The Lantern Keeper — a point &amp; click tale

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/dexalot4-wq/lantern-keeper-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/dexalot4-wq/lantern-keeper-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point &amp; click adventure built for the [make.fun bounty "Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100 pool, 50 paid places).

Dusk is falling over a clockmaker's workshop, and the brass lantern hangs cold. Light it before night comes: search the drawer, unlock the cabinet with the key you find, oil the lantern, and strike a match — while Milo the cat watches, remembers everything you do, and comments on it.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server — `node serve.ts`), no network needed. All art is painted by the game's own canvas renderer and all sounds are synthesized with WebAudio. No assets are loaded.

- **Click a hotspot** — the drawer, the cabinet, the coat, the clock, the window, the door, the lantern, Milo — to look, open, or talk.
- **Click an inventory item** to pick it up, then **click a hotspot** to use it there: the key opens the cabinet, the oil feeds the lantern, the match lights it.
- **Hover** anything clickable: the cursor shows a verb label ("Open the drawer", "Talk to Milo", "Use Matches on brass lantern").
- **M** mute · **R** play again after winning · **Esc** put an item back down.

The puzzle is a small story, not "combine everything": each object has one true home, and Milo's dialogue changes with what you have already done — he nags, he hints, and when the lantern finally burns, he purrs. The wall clock reads the game's own time, and the sky outside the window darkens minute by minute as you play.

## Layout

- `game/index.html` — the page shell (canvas + status line).
- `game/src/config.js` — canvas size, palette, hotspot geometry, item definitions.
- `game/src/state.js` — the playthrough state: clock, inventory, flags, dialogue.
- `game/src/dialogue.js` — every line, and Milo's memory of what you did.
- `game/src/puzzle.js` — what a click does: the key–cabinet–oil–match chain.
- `game/src/render.js` — the painted workshop, cat, lantern, bars and overlays.
- `game/src/input.js` — pointer handling, hover, cursor labels, inventory clicks.
- `game/src/audio.js` — synthesized WebAudio blips (no audio files).
- `game/src/shots.js` — the four screenshot scenes, staged by playing the real game.
- `game/src/main.js` — the loop: title, play and win screens, `?shot=` staging.
- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.
- `shots.json` — the four screenshot scenes and their URLs.

## License

MIT — see [LICENSE](LICENSE).
