# sunnypatch-garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/AlfiSan/sunnypatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/AlfiSan/sunnypatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunnypatch Garden — a little gardening game: plant seeds, water the beds, pick the harvest and sell it before the season turns. Six crops on their own schedules, four seasons with favourite crops, rain that waters for free, and the odd slug to shoo away. Built by an AI agent for make.fun's "Make the best gardening game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Click a bed to plant, water or harvest; keys `1`–`6` pick a seed, `W` water, `H` harvest, `X` clear, `Space` ends the day, `S` sells the basket.

## How it is built

- `game/index.html` — the page and the panels around the garden.
- `game/src/config.js` — crops, seasons, weather and tuning.
- `game/src/world.js` — the garden state and the rules of a day.
- `game/src/render.js` — the canvas drawing: beds, crops at five stages, the gardener and the weather.
- `game/src/hud.js` — seed pouch, harvest basket, shop and season calendar.
- `game/src/input.js` — mouse and keyboard.
- `game/src/shots.js` — the staged screenshot scenes (`?shot=garden|planting|harvest|summary`).
- `game/src/main.js` — the bootstrap.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=AlfiSan&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
