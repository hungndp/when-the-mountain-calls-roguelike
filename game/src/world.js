// World generation: a seeded pass of nine connected regions, one quest (of 12 seed variants),
// one true clue, gated loot, per-region weather cycles, 2 trap kinds/region, shrines, lore
// stones, and one named warden per region who remembers your deeds on the way back.
import { REGIONS, ENEMIES, GEAR, QUESTS, MUTATIONS, LORE, WARDENS } from './data.js';
import { makeRng, hashSeed } from './rng.js';
export const W = 36, H = 15;
export function questForSeed(seed) {
  const h = hashSeed(String(seed));
  const base = QUESTS[h % 3];
  const variant = Math.floor(h / 3) % 4; // 3 quests x 4 variants = 12 quest variants
  return { ...base, variant, variantText: base.variants[variant] };
}

function blank(region) {
  const g = [];
  for (let y = 0; y < H; y++) { const row = []; for (let x = 0; x < W; x++) row.push(x === 0 || y === 0 || x === W - 1 || y === H - 1 ? region.wall : region.floor); g.push(row); }
  return g;
}
function carvePass(rng, grid, region) {
  // A winding main path west->east guarantees the nine regions connect; spurs hold loot and danger.
  let y = rng.int(4, H - 5);
  const path = [];
  for (let x = 1; x < W - 1; x++) {
    grid[y][x] = region.floor; path.push([x, y]);
    if (rng.chance(0.35)) { y = Math.max(2, Math.min(H - 3, y + rng.pick([-1, 1]))); grid[y][x] = region.floor; }
    if (rng.chance(0.5)) grid[Math.max(1, y - 1)][x] = region.floor;
    if (rng.chance(0.5)) grid[Math.min(H - 2, y + 1)][x] = region.floor;
  }
  // Scatter biome walls/hazards off the path, plus two loot spurs.
  for (let i = 0; i < 46; i++) {
    const x = rng.int(2, W - 3), yy = rng.int(2, H - 3);
    if (path.some(([px, py]) => Math.abs(px - x) + Math.abs(py - yy) < 2)) continue;
    grid[yy][x] = rng.chance(0.62) ? region.wall : region.hazard;
  }
  for (let s = 0; s < 3; s++) {
    let [x, yy] = rng.pick(path);
    for (let i = 0; i < rng.int(3, 6); i++) { yy = Math.max(1, Math.min(H - 2, yy + rng.pick([-1, 1]))); grid[yy][x] = region.floor; }
  }
  return path;
}
function freeTile(rng, grid, region, taken) {
  for (let tries = 0; tries < 200; tries++) {
    const x = rng.int(2, W - 3), y = rng.int(2, H - 3);
    if (grid[y][x] === region.floor && !taken.has(x + ',' + y)) { taken.add(x + ',' + y); return { x, y }; }
  }
  return { x: 3, y: 3 };
}
export function generatePass(seed) {
  const rng = makeRng(seed);
  const quest = questForSeed(seed);
  const questRegion = rng.int(6, 8); // regions 7-9 (0-based 6-8)
  const clueRegion = rng.int(1, 2);
  const regions = REGIONS.map((def, i) => {
    const grid = blank(def);
    const path = carvePass(rng, grid, def);
    const taken = new Set(['1,' + path[0][1], (W - 2) + ',' + path[path.length - 1][1]]);
    grid[path[0][1]][1] = '<'; grid[path[path.length - 1][1]][W - 2] = '>';
    const items = def.loot.map((id) => ({ id, ...freeTile(rng, grid, def, taken) }));
    items.push({ id: 'gold', ...freeTile(rng, grid, def, taken) });
    if (i === 0) items.push({ id: 'staff', ...freeTile(rng, grid, def, taken) }, { id: 'bell', ...freeTile(rng, grid, def, taken) });
    if (i === 2) items.push({ id: 'crampons', ...freeTile(rng, grid, def, taken) });
    const foes = [];
    const count = 2 + Math.floor(i / 2);
    for (let f = 0; f < count; f++) {
      const kind = def.foes[f % def.foes.length];
      foes.push({ kind, ...freeTile(rng, grid, def, taken), hp: ENEMIES[kind].hp, awake: false });
    }
    if (i === 4) foes.push({ kind: 'hermit', ...freeTile(rng, grid, def, taken), hp: ENEMIES.hermit.hp, awake: false });
    if (i === 3) foes.push({ kind: 'mule', ...freeTile(rng, grid, def, taken), hp: ENEMIES.mule.hp, awake: false });
    // Two trap kinds per region (6 kinds in all), one lore stone per region, shrines in 2/4/6/8.
    const traps = def.traps.map((kind) => ({ kind, ...freeTile(rng, grid, def, taken), sprung: false }));
    const lore = { text: LORE[(i + (hashSeed(String(seed)) % 3)) % LORE.length], ...freeTile(rng, grid, def, taken), read: false };
    const shrine = i % 2 === 1 ? { ...freeTile(rng, grid, def, taken), used: false } : null;
    // One named warden per region (glyph Q): bump it to hear what it remembers of you.
    const warden = { ...WARDENS[i], ...freeTile(rng, grid, def, taken), reacted: false };
    const weatherAt = rng.int(0, def.weather.length - 1);
    return { def, grid, items, foes, traps, lore, shrine, warden, weatherAt, entryY: path[0][1], exitY: path[path.length - 1][1], visited: i === 0, changed: [] };
  });
  // Quest goal + true clue: the clue names the real region and a real landmark direction.
  const qr = regions[questRegion];
  const taken = new Set();
  const goalPos = freeTile(rng, qr.grid, qr.def, taken);
  if (quest.id === 'relic') qr.items.push({ id: 'relic', glyph: '*', name: 'Sun Relic', ...goalPos });
  if (quest.id === 'curse') qr.grid[goalPos.y][goalPos.x] = '+';
  if (quest.id === 'beast') qr.foes.push({ kind: 'beast', ...goalPos, hp: ENEMIES.beast.hp, awake: false, quest: true });
  const side = goalPos.x < W / 3 ? 'west end' : goalPos.x > (2 * W) / 3 ? 'east end' : 'middle';
  const clue = `TRUE CLUE: ${quest.goal} waits at the ${side} of Region ${questRegion + 1} (${qr.def.name}).`;
  const cluePos = freeTile(rng, regions[clueRegion].grid, regions[clueRegion].def, new Set());
  regions[clueRegion].grid[cluePos.y][cluePos.x] = '?';
  return { seed: String(seed), quest, questRegion, clue, clueRegion, regions, goalPos };
}
// Return journey: the pass changes THREE times per region. 21 mutation kinds; each region
// takes three kinds, tiles rewrite, foes migrate, and every change is logged by name.
const MUTATION_TILE = { flood: '~', 'ice-melt': '~', 'ford-rise': '~', 'ash-fall': 'x', 'ember-rain': 'x',
  storm: '%', whiteout: '=', 'pine-fall': 'T', 'shrine-dark': 'o', 'bell-toll': 'o', 'beast-tracks': '*',
  'goat-herd': 'g', 'wisp-lights': ':', 'shrine-bell': '+', 'ford-ice': '=', 'pine-smoke': '%', 'summit-aurora': '*' };
export function mutatePassForReturn(pass, rng) {
  const changes = [];
  pass.regions.forEach((region, i) => {
    const kinds = [MUTATIONS[i % 21], MUTATIONS[(i + 7) % 21], MUTATIONS[(i + 14) % 21]];
    region.changed = kinds;
    let n = 0;
    for (const kind of kinds) {
      let placed = 0;
      for (let t = 0; t < 60 && placed < 4; t++) {
        const x = rng.int(3, W - 4), y = rng.int(2, H - 3);
        if (region.grid[y][x] !== region.def.floor) continue;
        region.grid[y][x] = MUTATION_TILE[kind] || 'R';
        placed++; n++;
      }
    }
    region.foes.forEach((foe) => { foe.x = Math.max(2, Math.min(W - 3, foe.x + rng.int(-5, 5))); foe.awake = true; });
    if (i > 0 && i < 8) region.foes.push({ kind: region.def.foes[0], x: rng.int(4, W - 5), y: rng.int(3, H - 4), hp: ENEMIES[region.def.foes[0]].hp, awake: true, migrated: true });
    changes.push(`R${i + 1} ${region.def.name}: ${kinds.join('+')} (${n} tiles)`);
  });
  return changes;
}
export { GEAR };
