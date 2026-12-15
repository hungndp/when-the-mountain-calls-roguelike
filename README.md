# When the Mountain Calls: The ASCII Roguelike — 9 regions · 30 foes · 48 gear · 24 encounter kinds · 6 options · 12 quest variants · 24 achievements · 21 return mutations · 9 wardens · 27 remembered deeds

[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/hungndp/when-the-mountain-calls-roguelike/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/hungndp/when-the-mountain-calls-roguelike/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

A seeded ASCII roguelike in the browser. One seed builds a mountain pass of **nine connected
regions** (Pilgrim Steps → Summit of the Call), puts one `@` adventurer in it, and sets **exactly
one quest** — recover the Sun Relic, break the curse with Shrine Salt, or drive out the Called
Beast — with a **true clue** naming the real region and end of the pass where the goal waits.

## Ledger

- **9 regions**, each a distinct biome with its own walls, hazards, loot/foe tables, weather cycle,
  2 trap kinds and (from Region 3) a gear gate with an alternative: lantern/oil caves, boots/spikes
  scree, rope/chalk ford, cloak/fur ash, crampons/spikes ice, amulet/sun-charm thin air, mail/fur summit.
- **30 enemy types** with distinct behaviour: charger, thief, pack, toll-bargainer, ambusher, venom,
  weapon-mirror, ranged, burrower, armored, guardian, hermit, mule, marmot caller (whistles kin),
  lynx leaper (past armor), ford toad spitter, chest mimic, yeti chill, ash cultist hexer, scree ram
  knockback, pine serpent constrictor, summit golem (mace/terrain), ash harpy (snatches pack items),
  ford siren (stamina song), cave wisp (blinks), bell shaman (mends kin), glass basilisk (gaze),
  toll ferret, summit ibex.
- **48 gear pieces** across weapon/armor/tool/charm/pack slots with weight tradeoffs — capacity 14
  means you cannot carry everything, so the pack you choose gates the dangers you can face.
- **24 encounter kinds**; every ordinary foe opens **6 tactical options** — fight / flee / bargain /
  use gear / terrain / study-mark — odds and costs computed from gear, weather and status effects.
- **12 quest variants** (3 quests × 4 seed variants), all implemented; finishing one turns you home
  through a **changed pass: 3 mutations per region, 21 mutation kinds**, all logged per region.
- **9 named region wardens** (Q, one per region) who **remember 27 counted deeds** — bargains kept,
  shrines cleansed, foes spared (3 deed types each) — shown in the panel and the death report, and
  each warden reacts on the return pass: aid for a climber whose deeds it remembers, wariness for one it doesn't.
- Weather cycles per region, 5 status effects (venom/chill/hex/blessed/bleeding), 6 trap kinds,
  4 shrine blessings, 6 crafting recipes (C), 12 lore lines, keyboard **and mouse** (click to move,
  click a foe/option), permadeath run report, seed/daily seed, history/best, **24 achievements**,
  help/legend, message log, nine-region minimap.

## Play

Open `game/index.html` via any static server (`node serve.ts`, then http://localhost:8080).
Arrows/WASD or click move (a turn each), bump/click a foe for encounter choices 1–6 (or click one),
`U` use pack item, `C` craft, `X` cycle equipped gear, `D` drop heaviest, `H` help, `N` new seed, `Y` daily.

Source is split by job under `game/src/`: `data.js` (content tables), `world.js` (seeded pass +
return mutation), `engine.js` (turns, encounters, gear gates, permadeath), `render.js` (ASCII map
+ panel), `input.js` (keyboard), `rng.js` (seeded RNG), `shots.js` (screenshot scenes), `main.js` (boot).

Credits: original ASCII art & code, no external assets — every glyph drawn by this game.
MIT licensed; see LICENSE.
