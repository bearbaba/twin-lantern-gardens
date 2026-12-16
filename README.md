# Twin Lantern Gardens — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/bearbaba/twin-lantern-gardens/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/bearbaba/twin-lantern-gardens/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A complete spot-the-difference game built for the
[make.fun](https://make.fun) bounty "Make the best spot the difference game".
Two near-identical hand-drawn pictures sit side by side; click a difference in
either one and both panels ring it in green while the big counter ticks down
how many are still hiding.

## Play

Serve the static game and open it in a desktop browser — no build step, no
network requests, everything is drawn and sounded from code:

```sh
node serve.ts          # http://localhost:8080
```

## The hunt

- **4 picture sets, rising difficulty** — Lantern Park at Dawn (7 differences),
  Harbor Market Morning (8), Mountain Tea House (9), Festival Night (10).
  Every scene is original vector art painted in `game/src/scenes.js`; the only
  branches between the two panels are the planted differences.
- **A counter you cannot miss** — "3 LEFT · 4/7 FOUND", one progress dot per
  difference, and found rings with check badges on *both* pictures.
- **Time pressure** — a draining timer bar, red pulse and ticks under
  20 seconds, wrong clicks cost 5 seconds, and time left banks bonus points.
- **Combo scoring** — finds in a row pay more; a clean, hint-free hunt earns
  a bonus and a third star.
- **Hints that behave** — a shrinking blue ring around one hiding spot,
  limited per level, for a small score cost.
- **Mouse and keyboard** — click either picture, or steer the magnifier with
  the arrow keys / WASD and press Enter. `H` hint, `P` pause, `R` restart.
- **Generated sound** — WebAudio chimes that rise with your streak, a buzz for
  misses, and a small fanfare on clear. No audio files.

## Layout

- `game/index.html` — the page; loads the modules below, nothing external.
- `game/src/config.js` — layout, level table, scoring rules.
- `game/src/scenes.js` — the four scenes and their difference spots.
- `game/src/render.js` — frame, HUD counter, markers, overlays.
- `game/src/main.js` — state, input, timer, scoring.
- `game/src/audio.js` — the WebAudio synth.
- `game/src/shots.js` — screenshot presets (`?shot=cover|harbor|hint|tea`).
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game, cover first.

## License

MIT — see `LICENSE`.
