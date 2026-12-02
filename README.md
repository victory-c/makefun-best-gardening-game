# makefun-best-gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/victory-c/makefun-best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/victory-c/makefun-best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Dew & Ember is an original, offline gardening game about growing a little light for a cliffside village. Tend 24 raised beds through a fourteen-day season, learn five crops' rhythms, enrich living soil, and send harvests to three neighbours before the lantern feast. All illustration, tool glyphs, animation and synthesized music were authored for this entry. No engine, external assets, package install or build step is needed.

## Run it

```sh
node serve.ts
```

Open http://127.0.0.1:8080 in a current desktop browser. Requires Node.js 22.18 or newer. If that port is occupied, use `PORT=8087 node serve.ts` and open http://127.0.0.1:8087. Any static HTTP server rooted at `game/` also works. The game makes no external requests.

## A garden for the long night

You inherit a patch with crops at different ages, not an empty tutorial grid. There is no real-time clock and no penalty for taking your time. Every click gives immediate visual feedback. End the day only when you are ready.

- Click a bed to use your selected tool. Drag across beds to water each once per stroke. Keys 1–4 select Water, Sow, Gather and Compost.
- Choose a seed in the satchel, then click an empty bed to sow it. The small + seed button buys one seed with in-game crowns.
- Walk with WASD or arrow keys; Space tends the nearest bed. E ends the day. H opens field notes.
- Click the pond to refill your watering can for free. Every bed has its own three-step moisture meter.
- The calendar, seeds, harvested produce, money, commissions and carried can remain visible during play.
- The patch saves automatically in local browser storage. New season asks before replacing it. Local storage is optional: the game still plays if the browser blocks it.
- Sound is opt-in: a quiet original pentatonic phrase and responsive tool sounds, synthesized with Web Audio. Reduced-motion preferences are respected.

### Five crops, different choices

| Crop | Growing nights | Seed cost | Sale value per item | A reason to plant it |
| --- | ---: | ---: | ---: | --- |
| Rosebulb | 2 | 3 | 7 | Fast turnaround |
| Ribbonpea | 3 | 5 | 10 | Restores soil and regrows once |
| Ember squash | 5 | 8 | 22 | Slow, valuable harvest |
| Sunlace | 4 | 5 | 12 | Ripe flowers attract bees; orthogonal neighbours grow twice as fast |
| Duskberry | 4 | 6 | 15 | Regrows once, but needs two moisture to grow |

Water and soil carry between days. A crop grows overnight only with enough moisture and non-exhausted soil, then every bed loses one water. Rain fills the beds on mornings 4, 8 and 12. Harvesting uses soil and creates compost. Compost restores two soil levels; fully living soil gives an extra harvested item. Flowers left standing help neighbouring slow crops, but cannot simultaneously be delivered to the feast.

Deliver the three commissions for in-game crowns and more lanterns along the fence. Sell spare reserves the **sum** needed by every unfinished commission, so a shared ingredient cannot accidentally be sold away. Finish day 14 for a season journal; a quiet garden remains afterwards, and another season can be started explicitly.

## Entry program

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

The entrypoint uses only Node's standard library and the competition's required, unchanged `vendor/makefun-game.ts`. It locates assets relative to its own file, copies `game/` and four genuine browser screenshots to the output directory, then writes the canonical dossier using the kit's exact caps. It needs no network and writes only into the output directory. The copies and dossier are deterministic across executions, independently of the player's browser save.

## Tests and screenshot provenance

```sh
node tests/model.test.mjs
# Start the development server in another terminal:
PORT=8087 node serve.ts
# Developer-only browser dependency, installed OUTSIDE this repository:
npm install --prefix "$TMPDIR/garden-tools" playwright
"$TMPDIR/garden-tools/node_modules/.bin/playwright" install chromium
node tests/browser.test.mjs
node tests/season.test.mjs
# Artifact checks after running main.ts:
node tests/artifact.test.mjs ./out
# Optional Docker sandbox test of the COMMITTED snapshot (512 MB, two runs):
bash tests/sandbox.sh
```

`tests/sandbox.sh` uses `node:22` by default; `NODE_IMAGE` can name an already cached compatible Node 22 image. It runs with no network, read-only container and `/bot`, uid 65534, cwd `/`, a clean environment, 1 CPU, 64 processes, 512 MB RAM, and a ten-second inner timeout. Only `/output` is mounted writable. It verifies both artifacts and compares every output file byte for byte. Evidence stays under `$TMPDIR`.

The runtime does not need Playwright. Tests load it from `$TMPDIR/garden-tools`, or `PLAYWRIGHT_MODULE` may name an external package.json to resolve it from.

`tests/model.test.mjs` exercises water, planting, crop schedules, soil, rain, pollination, regrowth, inventory protection, purchases, delivery, corrupt saves, a full randomized season and final-state immutability.

`tests/browser.test.mjs` exercises normal mouse and keyboard interactions in headless Chromium, checks save/reload, sound, help, reset confirmation and absence of external requests or JavaScript errors. `tests/season.test.mjs` plays all fourteen days using only normal UI inputs and verifies that all three commissions can be completed. It takes the four screenshots directly from Chromium at days 2, 6, 8 and 14; the day-6 image is named first as the cover. No screenshots are painted, edited or composited. The script reads the ordinary saved state to decide what to tend, but never injects a scene or modifies a save.

The competition has no public local scorer: its sealed scorer and AI judge run on the server. Local artifact tests are not a claim about the eventual ranking.

## Source map

- `garden.js`: pure day simulation, soil/water rules, crop economy, commissions and save validation.
- `botanical-art.js`: original crop silhouettes, growth stages, gardener and carried can.
- `landscape.js`: original cliffside illustration, pond, seed house and commission-linked lanterns.
- `render.js`: bed presentation, movement, rain, bees and tool feedback.
- `journal.js` and `tool-glyphs.js`: inventory, calendar, field notes and interface.
- `audio.js`: original synthesized music and interaction sounds.
- `main.js`: input, lifecycle, autosave and orchestration.

MIT licensed. The make.fun dossier helper is the only supplied code included unchanged, as required by the bounty. All game code and art were written in the recorded build session.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dsps50bd&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

The referral link may reward this account if a referred entrant wins; it does not reduce their winnings.
