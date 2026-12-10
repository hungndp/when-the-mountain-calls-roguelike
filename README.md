# When the Mountain Calls: The ASCII Roguelike — 9 regions · 14 foes · 24 gear · 10 encounter kinds · 3 quests

[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/hungndp/when-the-mountain-calls-roguelike/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/hungndp/when-the-mountain-calls-roguelike/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

A seeded ASCII roguelike in the browser. One seed builds a mountain pass of **nine connected
regions** (Pilgrim Steps → Summit of the Call), puts one `@` adventurer in it, and sets **exactly
one quest** — recover the Sun Relic, break the curse with Shrine Salt, or drive out the Called
Beast — with a **true clue** naming the real region and end of the pass where the goal waits.

## Ledger

- **9 regions**, each a distinct biome with its own walls, hazards, loot table, foe table and
  (from Region 3) a gear gate: lantern/caves, boots/scree, rope/ford, cloak/ash, crampons/ice,
  amulet/thin air, mail/summit cold.
- **14 enemy types** with distinct behaviour: charger, thief, pack hunter, toll-bargainer, ambusher,
  venom, weapon-mirror wraith, ranged, burrower, armored troll, ash imp, guardian beast, hermit, mule.
- **24 gear pieces** across weapon/armor/tool/charm/pack slots with weight tradeoffs — capacity 14
  means you cannot carry everything, so the pack you choose gates the dangers you can face.
- **10 encounter kinds**; every ordinary foe opens a tactical choice — fight / flee / bargain /
  use gear / terrain — with odds and costs computed from the gear actually carried.
- **3 quest variants**, all implemented; finishing one turns you home through a **changed pass**
  (rockfall, flood, storm, ash-fall, ice-melt, migrated foes — nine named mutations, all logged).
- Permadeath with a run report, seed entry, daily seed, run history/best region, 8 achievements,
  help/legend screen, message log, and a nine-region minimap.

## Play

Open `game/index.html` via any static server (`node serve.ts`, then http://localhost:8080).
Arrows/WASD move (a keyboard turn each), bump a foe for encounter choices 1–5, `U` use pack item,
`X` cycle equipped gear, `D` drop heaviest, `H` help, `N` new seed, `Y` daily seed.

Source is split by job under `game/src/`: `data.js` (content tables), `world.js` (seeded pass +
return mutation), `engine.js` (turns, encounters, gear gates, permadeath), `render.js` (ASCII map
+ panel), `input.js` (keyboard), `rng.js` (seeded RNG), `shots.js` (screenshot scenes), `main.js` (boot).

Credits: original ASCII art & code, no external assets — every glyph drawn by this game.
MIT licensed; see LICENSE.
