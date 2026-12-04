# FARLEDGER — chart the sector, mind the sealed fuel

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/yuumu2/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/yuumu2/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

[View the competition on make.fun](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

A survey ship charts an uncharted sector. The fuel gauge has two needles: the fuel you hold, and the fuel you need to get home — the home fuel is sealed. Break the seal, and the next discovery has to pay for it, or you drift.

## Fly the SURVEY charter

You have 12 sols to bring the Ledger home from the Kestrel Reach. Click a connected star to plot it. The two needles show fuel aboard and the guaranteed cost of getting home. With a jump plotted, the home needle prices the return from the destination at the expected crossing sols. The brass seal protects that reserve until you choose to break it.

During a burn, hold **Space** for thrust and release to coast. Keep the drift needle centred for a one-unit saving. A sloppy arrival spends one extra unit on parking. On arrival, select a body and scan it to learn what you can do there. Open the discovery ledger with **L** or return to the chart with **Esc**.

Keep the last berth open for a find or fill it with an eight-unit fuel pod. The pod stays aboard for the voyage. The Drift advances every two sols after entering on sol 2. A covered lane triples the base jump cost and damages the hull. Scans inside the band return static. Every jump and most site operations spend a sol, so check the forecast before committing.

Bank at Home Star for the value of the hold plus 15 credits per system surveyed. A tow takes half the hold and forfeits the SURVEY bonus.

## Run locally

Use Node.js 22.18 or newer and desktop Chromium or Chrome. The game uses static files and has no dependencies to install.

```sh
node serve.ts
```

Open **http://127.0.0.1:8080**. Run the three scripted voyages and the cargo check with `node tests/voyages.mjs`.

The four sheet scenes are available as `?shot=chart`, `?shot=scan`, `?shot=derelict`, and `?shot=ledger`. To capture all four directly in Chromium and build the kit output:

```sh
CHROME_BIN=/path/to/chromium node tests/capture.mjs
MAKEFUN_OUTPUT_DIR=/tmp/farledger-output node main.ts
```
