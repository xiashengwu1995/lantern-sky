[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/xiashengwu1995/lantern-sky/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/xiashengwu1995/lantern-sky/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# Lantern Sky — an arcade game

A complete, original arcade game that runs offline in a desktop browser
from its own files. Fly a paper lantern through the night sky: hold
Up/Space to burn fuel and rise, release to sink, steer with Left/Right
or the mouse. Catch embers for fuel and points — embers near storm clouds
pay double, gold embers pay five times. Touching a rain cloud costs one
of 3 lives. Wind gusts shove you sideways, and the higher you climb the
busier the sky gets.

Entry for the make.fun bounty: https://make.fun/bounty/best-arcade-game-20261201-2000

## How to play

- **Fly**: hold Up or Space to rise, release to sink; Left/Right or mouse to steer.
- **Embers**: catch them for fuel and points. Near storm clouds they pay double; gold embers pay five times.
- **Hazards**: rain clouds cost a life. You have 3 lives.
- **Difficulty**: wind gusts and more clouds as altitude and waves climb.
- **Screens**: title screen with how-to-play, score, lives, wave and altitude, fuel bar, pause with P, game over with final score, instant restart with R.

## Files

- `game/index.html` — the page; `game/src/` holds the game in one module
  per job: config, world, input, render, audio, shots, main, random.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 1-start (title), 2-play (mid-game), 3-action,
  4-end (game over), all real renders of this code.

Serve it with any static server, e.g. `python3 -m http.server 8901
--directory game`, and open http://localhost:8901. All art is drawn in
code and all sounds are synthesized — no network requests, no external
assets, no save.
