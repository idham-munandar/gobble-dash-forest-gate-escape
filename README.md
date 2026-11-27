# Gobble Dash — Forest Gate Escape

[![make.fun competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/idham-munandar/gobble-dash-forest-gate-escape/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/idham-munandar/gobble-dash-forest-gate-escape/reward.svg)](https://make.fun/c/turkey-run-game-01)

An original 2D side-scrolling runner for the make.fun
[turkey-run-game-01](https://make.fun/c/turkey-run-game-01) bounty.
Thanksgiving is coming, the oven is hot and the carving knife is sharp —
and you are the turkey. Sprint **1,500 m** through a golden-hour harvest
valley to the Forest Gate while Farmer Brown reaches for you from behind.

## How to play

Open `game/index.html` in a desktop browser (it runs fully offline, no
network, no build step), or serve the folder with any static file server.

- **SPACE / ↑ / W** — jump (hold for a higher leap)
- **↓ / S** — duck under the flying carving knives
- **P** — pause, **M** — sound on/off, **R** — run again
- Mouse / tap works too: click to start, jump and restart

Leap hay bales, crates, fences and the dreaded oven; splash through mud
puddles if you must (they slow you down); duck the carving knives. Golden
corn is rocket fuel — every cob buys speed and score. You carry **3
feathers**: each stumble costs one and lets Farmer Brown close in, and he
surges forward whenever he smells dinner. Three stages — Cornfield,
Barnyard, Forest Edge — each faster and meaner than the last. Reach the
Forest Gate at 1,500 m to escape; get caught and it's the cooking pot.

## What's inside

- `main.ts` — the hand-in program: pre-flights the entry, copies `game/`
  and `screenshots/` to the output directory and writes `dossier.json`
  with `buildDossier` from `vendor/makefun-game.ts`.
- `game/index.html` + `game/style.css` — the page shell.
- `game/js/game.js` — states, physics, chase AI, spawning, HUD, screens.
- `game/js/valley-scenery.js` — the parallax sunset valley and the gate.
- `game/js/characters.js` — the turkey and Farmer Brown.
- `game/js/obstacles-and-pickups.js` — hay bales, ovens, knives, corn.
- `game/js/particles.js` — dust, feathers, sparkles, splashes, confetti.
- `game/js/audio-jukebox.js` — WebAudio music and effects, no audio files.
- `screenshots/` — four real renders of the game at 1280×800.

## Screenshots

1. `1-title-screen.jpg` — the title screen over the live chase scene.
2. `2-mid-jump.jpg` — mid-leap over the oven, corn arc, knife incoming.
3. `3-forest-gate.jpg` — the Forest Gate in sight at 1,486 m.
4. `4-victory.jpg` — escaped! The victory screen at the gate.

## License

MIT — see `LICENSE`.
