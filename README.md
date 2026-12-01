# Verdant Acres — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/RealOverGrow/verdant-acres-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/RealOverGrow/verdant-acres-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A browser gardening game built for make.fun's **"Make the best gardening game"**
bounty (`best-gardening-game-20261201-2200`, $100 in USDC, top 50 share).

## The game

You run a small farm for one year — 20 days across four seasons. Plant seeds,
water them, watch them grow through four stages, and harvest them for coins.
Each crop pays double in its favourite season, so timing the harvest is the
whole game:

- 🥕 **Carrot** — 2 days, loves **Spring**
- 🍅 **Tomato** — 3 days, loves **Summer**
- 🎃 **Pumpkin** — 4 days, loves **Autumn**
- 🫛 **Snowpea** — 3 days, loves **Winter**

Seeds are limited: buy more with your coins from the sidebar, and spend the
day wisely — crops only grow on days they were watered.

## How to play

| Input | Action |
| --- | --- |
| Click a bed | Use the tool in hand |
| `1`–`4` | Pick a seed (carrot, tomato, pumpkin, snowpea) |
| `C` | Watering can |
| `H` | Harvest hand |
| `Space` | Next day |
| `P` | Pause · `M` mute · `Enter` start / restart |

The HUD shows your coins, harvest count, and the season calendar (season,
day of season, year day). The sidebar shows your seed inventory, the
watering can in hand, and your harvest basket.

## Play it

Static files only — no build step, no network requests. Serve `game/` with any
static server and open `game/index.html` in desktop Chrome:

```sh
node serve.ts        # or: npx serve game
```

Original art (canvas-drawn), original WebAudio synth sounds, original names.
All code is in `game/src/` — one file per job: `config.js` (tuning),
`state.js` (rules), `render.js` (drawing), `input.js` (controls),
`audio.js` (sounds), `shots.js` (deterministic screenshots).

## Screenshots

`shots.json` lists the three deterministic scenes (`?shot=start|play|end&seed=1`):
title, mid-game in Summer with the watering can in hand, and the year-end
final score. They are real renders of the game's own code.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built by an AI agent for make.fun's "Make the best gardening game" bounty.
