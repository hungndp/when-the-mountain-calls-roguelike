// Engine: keyboard turns, gear-gated danger, ordinary encounters with real tactical choices,
// permadeath with a run report, and the changed pass on the return journey.
import { ENEMIES, GEAR, ACHIEVEMENTS } from './data.js';
import { generatePass, mutatePassForReturn, W, H } from './world.js';
import { makeRng } from './rng.js';

export function newRun(seed) {
  const pass = generatePass(seed);
  const state = {
    pass, rng: makeRng(seed + ':play'), region: 0, turn: 0, phase: 'out', // out | return | dead | won
    player: { x: 2, y: pass.regions[0].entryY, hp: 24, maxHp: 24, stamina: 20, gold: 6, venom: 0 },
    gear: ['rations'], equipped: { weapon: null, armor: null, tool: null, charm: null },
    log: [`Seed "${seed}" — one quest: ${pass.quest.title}.`, pass.clue, 'Arrows/WASD move (a turn each). Bump a foe for choices. H = help.'],
    encounter: null, stats: { kills: 0, bargains: 0, fled: 0, gearFound: 0, lowestHp: 24, regionsSeen: 1 },
    banner: '', report: null, achievements: loadMeta().achievements,
  };
  return state;
}
export function weight(state) { return state.gear.reduce((s, id) => s + (GEAR[id]?.wt || 0), 0); }
export const CAPACITY = 14;
export function hasGear(state, id) { return state.gear.includes(id); }
export function attackPower(state) {
  let atk = 3 + (GEAR[state.equipped.weapon]?.atk || 0);
  const gate = state.pass.regions[state.region].def.gate;
  if (gate?.gear === 'amulet' && !hasGear(state, 'amulet')) atk -= 2;
  if (state.player.stamina <= 0) atk -= 1;
  return Math.max(1, atk);
}
export function defensePower(state) { return GEAR[state.equipped.armor]?.def || 0; }
function say(state, msg) { state.log.push(msg); if (state.log.length > 40) state.log.shift(); }
function region(state) { return state.pass.regions[state.region]; }
function tileAt(state, x, y) { return region(state).grid[y]?.[x] ?? '#'; }
function foeAt(state, x, y) { return region(state).foes.find((f) => f.hp > 0 && f.x === x && f.y === y); }

// Encounter options: the first-place measure. Every ordinary foe offers fight/flee/bargain/gear/terrain
// with odds and costs computed from the gear actually carried, so the pack changes the right answer.
export function encounterOptions(state, foe) {
  const def = ENEMIES[foe.kind];
  const atk = attackPower(state), defPow = defensePower(state);
  let fightNote = `${atk} atk vs ${foe.hp} HP, takes ~${Math.max(0, def.atk - defPow)} back`;
  if (def.ai === 'armored' && ['sling', 'bow'].includes(state.equipped.weapon)) fightNote += '; your ranged gear cracks its armor (+3)';
  if (def.ai === 'mirror' && state.equipped.weapon) fightNote += '; it mirrors your weapon — unequip (X) to hit harder';
  if (def.ai === 'pack') fightNote += '; pack bonus if its kin is near';
  const bargainCost = def.ai === 'bargain' ? 4 : def.ai === 'thief' ? 2 : 5;
  const gearId = hasGear(state, 'flask') ? 'flask' : hasGear(state, 'salt') && (foe.kind === 'beast' || foe.kind === 'wraith') ? 'salt'
    : hasGear(state, 'bell') && ['goat', 'beast', 'mule'].includes(foe.kind) ? 'bell' : hasGear(state, 'rations') ? 'rations' : null;
  const nearHazard = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => '~%*x='.includes(tileAt(state, foe.x + dx, foe.y + dy)));
  return [
    { key: '1', id: 'fight', label: `FIGHT — ${fightNote}` },
    { key: '2', id: 'flee', label: `FLEE — ${55 + state.player.stamina}% clean, else ${def.atk} dmg; costs 3 stamina` },
    { key: '3', id: 'bargain', label: `BARGAIN — pay ${bargainCost} gold (you have ${state.player.gold})${def.ai === 'bargain' ? ', it prefers this' : ''}` },
    { key: '4', id: 'gear', label: gearId ? `USE GEAR — ${GEAR[gearId].name}: ${GEAR[gearId].use || GEAR[gearId].note}` : 'USE GEAR — (none that helps here: find flask/salt/bell/rations)', gearId, disabled: !gearId },
    { key: '5', id: 'terrain', label: nearHazard ? 'TERRAIN — shove it into the hazard beside it (70%, 6 dmg)' : 'TERRAIN — take high ground: +2 def next hit, foe repositions', nearHazard },
  ];
}
export function openEncounter(state, foe) {
  foe.awake = true;
  const def = ENEMIES[foe.kind];
  const kind = def.ai === 'bargain' ? 'toll demand' : def.ai === 'ambush' ? 'ambush' : def.ai === 'pack' ? 'pack hunt'
    : def.ai === 'ranged' ? 'ranged harassment' : def.ai === 'thief' ? 'thief snatch' : def.ai === 'guardian' ? 'guardian stand'
    : foe.kind === 'hermit' ? 'hermit trade' : foe.kind === 'mule' || foe.kind === 'goat' ? 'panicked animal' : 'ordinary foe';
  state.encounter = { foe, kind, options: encounterOptions(state, foe) };
  say(state, `Encounter (${kind}): ${def.glyph} ${def.name} — ${def.note}. Choose 1-5.`);
}
export function resolveEncounter(state, optionId) {
  const enc = state.encounter; if (!enc) return;
  const foe = enc.foe, def = ENEMIES[foe.kind], p = state.player;
  const opt = enc.options.find((o) => o.id === optionId);
  if (!opt || opt.disabled) { say(state, 'That option needs gear you do not carry.'); return; }
  if (optionId === 'fight') {
    let dmg = attackPower(state) + state.rng.int(0, 2);
    if (def.ai === 'armored') dmg = ['sling', 'bow'].includes(state.equipped.weapon) ? dmg + 3 : Math.max(1, dmg - 3);
    if (def.ai === 'mirror' && state.equipped.weapon) dmg = Math.max(1, dmg - (GEAR[state.equipped.weapon].atk || 0));
    if (def.ai === 'charger' && state.equipped.weapon === 'spear') dmg += 3;
    foe.hp -= dmg; say(state, `You hit the ${def.name} for ${dmg}.`);
    if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe);
  } else if (optionId === 'flee') {
    p.stamina = Math.max(0, p.stamina - 3);
    if (state.rng.chance(0.55 + p.stamina / 100)) { state.stats.fled++; say(state, `You slip away from the ${def.name}.`); foe.awake = false; }
    else { say(state, 'It cuts off your retreat!'); foeStrikes(state, foe); }
  } else if (optionId === 'bargain') {
    const cost = def.ai === 'bargain' ? 4 : def.ai === 'thief' ? 2 : 5;
    if (foe.kind === 'hermit') { say(state, `The hermit repeats the truth: ${state.pass.clue}`); state.stats.bargains++; }
    else if (p.gold >= cost) { p.gold -= cost; state.stats.bargains++; say(state, `Paid ${cost} gold. The ${def.name} lets you pass.`); foe.hp = 0; foe.bargained = true; }
    else { say(state, `Not enough gold (${p.gold}/${cost}) — it attacks instead.`); foeStrikes(state, foe); }
  } else if (optionId === 'gear') {
    const id = opt.gearId;
    if (id === 'flask') { consume(state, 'flask'); foe.hp -= 8; say(state, `Ember Flask bursts on the ${def.name} for 8.`); if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe); }
    else if (id === 'salt') { consume(state, 'salt'); foe.hp -= 10; say(state, `Shrine Salt sears the ${def.name} for 10.`); if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe); }
    else if (id === 'bell') { say(state, `The Pilgrim Bell tolls; the ${def.name} calms and wanders off.`); foe.hp = 0; foe.bargained = true; state.stats.bargains++; }
    else if (id === 'rations') { consume(state, 'rations'); say(state, `You share rations; the ${def.name} loses interest.`); foe.hp = 0; foe.bargained = true; state.stats.bargains++; }
  } else if (optionId === 'terrain') {
    if (opt.nearHazard && state.rng.chance(0.7)) { foe.hp -= 6; say(state, `Shoved into the hazard! The ${def.name} takes 6.`); if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe); }
    else { p.stamina = Math.max(0, p.stamina - 1); say(state, 'You take the high ground (+2 def); it circles, wary.'); foe.guarded = true; }
  }
  state.encounter = null;
  endTurn(state);
}
function consume(state, id) { const i = state.gear.indexOf(id); if (i >= 0) state.gear.splice(i, 1); }
function foeStrikes(state, foe) {
  const def = ENEMIES[foe.kind];
  let dmg = Math.max(0, def.atk - defensePower(state) - (foe.guarded ? 2 : 0));
  if (def.ai === 'pack' && region(state).foes.some((f) => f !== foe && f.hp > 0 && f.kind === foe.kind && Math.abs(f.x - foe.x) + Math.abs(f.y - foe.y) <= 3)) dmg += 2;
  if (def.ai === 'ranged' && state.equipped.armor === 'shield') dmg = Math.max(0, dmg - 2);
  if (foe.kind === 'imp' && hasGear(state, 'cloak')) dmg = Math.ceil(dmg / 2);
  state.player.hp -= dmg;
  if (def.ai === 'venom') state.player.venom = 3;
  if (def.ai === 'thief' && state.player.gold > 0) { const stolen = Math.min(3, state.player.gold); state.player.gold -= stolen; say(state, `The ${def.name} snatches ${stolen} gold!`); }
  say(state, `The ${def.name} hits you for ${dmg}. HP ${Math.max(0, state.player.hp)}/${state.player.maxHp}.`);
}
function killFoe(state, foe) {
  const def = ENEMIES[foe.kind];
  state.stats.kills++;
  say(state, `The ${def.name} is defeated.`);
  if (def.loot === 'gold') { state.player.gold += 5; say(state, 'You take 5 toll gold.'); }
  else if (GEAR[def.loot] && weight(state) + GEAR[def.loot].wt <= CAPACITY) { state.gear.push(def.loot); say(state, `Loot: ${GEAR[def.loot].name} (${GEAR[def.loot].note}).`); }
  if (foe.quest && state.pass.quest.id === 'beast') completeQuest(state, 'The Called Beast is driven from the pass!');
}
export function completeQuest(state, msg) {
  if (state.phase !== 'out') return;
  state.phase = 'return';
  say(state, `QUEST DONE: ${msg} Now RETURN to Region 1 — but the pass is changing...`);
  const changes = mutatePassForReturn(state.pass, state.rng);
  state.banner = 'THE PASS HAS CHANGED — rockfall, flood, storm & migrated foes on the way back!';
  changes.forEach((c) => say(state, 'Changed: ' + c));
  unlock(state, 'quest-done');
}
export function move(state, dx, dy) {
  if (state.phase === 'dead' || state.phase === 'won' || state.encounter) return;
  const p = state.player, nx = p.x + dx, ny = p.y + dy;
  const foe = foeAt(state, nx, ny);
  if (foe) { openEncounter(state, foe); return; }
  const tile = tileAt(state, nx, ny);
  const def = region(state).def;
  if (tile === def.wall || tile === 'R') {
    if (tile === 'R' && hasGear(state, 'pick')) { region(state).grid[ny][nx] = def.floor; say(state, 'Your Rock Pick clears the return rockfall.'); endTurn(state); }
    else if (tile === 'T' && state.equipped.weapon === 'axe') { region(state).grid[ny][nx] = def.floor; say(state, 'Your Pine Axe fells the pine wall.'); endTurn(state); }
    else say(state, tile === 'R' ? 'Rockfall blocks the way back — a Rock Pick would clear it.' : 'Blocked.');
    return;
  }
  if (tile === '>' && state.region < 8) { enterRegion(state, state.region + 1, 'west'); return; }
  if (tile === '<') {
    if (state.phase === 'return' && state.region === 0) return winRun(state);
    if (state.region > 0) { enterRegion(state, state.region - 1, 'east'); return; }
    say(state, state.phase === 'return' ? 'Home is here — step west to finish.' : 'The pass begins here; the quest lies east (Regions 1→9).');
    if (state.phase === 'return') return winRun(state);
    return;
  }
  p.x = nx; p.y = ny;
  applyTile(state, tile);
  pickup(state);
  if (tile === '?' ) say(state, state.pass.clue + ' (carved on the clue stone — it is true)');
  if (tile === '+' && state.region === state.pass.questRegion && state.pass.quest.id === 'curse') {
    if (hasGear(state, 'salt')) { consume(state, 'salt'); completeQuest(state, 'Shrine Salt breaks the curse!'); }
    else say(state, 'The Cursed Shrine repels you — you need Shrine Salt (found in caves/terraces).');
  }
  endTurn(state);
}
function applyTile(state, tile) {
  const p = state.player, def = region(state).def, gate = def.gate;
  if ('~%*x=o'.includes(tile)) {
    if (tile === '~' && !hasGear(state, 'rope')) { p.hp -= 2; say(state, 'Deep water sweeps you: -2 HP. A Ford Rope gates this danger.'); }
    else if (tile === '=' && !hasGear(state, 'crampons')) { p.x = Math.max(1, Math.min(W - 2, p.x + 1)); say(state, 'Black ice! You slide east. Crampons would grip.'); }
    else if (tile === 'x' && !hasGear(state, 'cloak')) { p.hp -= 1; say(state, 'Ash burns: -1 HP. An Ash Cloak gates this.'); }
    else { p.stamina = Math.max(0, p.stamina - 1); say(state, 'Rough ground costs stamina.'); }
  }
  if (gate && !hasGear(state, gate.gear)) {
    if (gate.gear === 'boots') p.stamina = Math.max(0, p.stamina - 1);
    if ((gate.gear === 'cloak' || gate.gear === 'mail') && state.turn % 6 === 0) { p.hp -= 1; say(state, `${def.name} gate: ${gate.label} (${gate.cost}).`); }
    if (gate.gear === 'lantern' && state.rng.chance(0.12)) {
      const bat = region(state).foes.find((f) => f.hp > 0 && f.kind === 'bat');
      if (bat) { say(state, 'Darkness! A Cave Bat ambushes — a Lantern would prevent this.'); openEncounter(state, bat); }
    }
  }
}
function pickup(state) {
  const r = region(state), p = state.player;
  const idx = r.items.findIndex((it) => it.x === p.x && it.y === p.y);
  if (idx < 0) return;
  const item = r.items[idx];
  if (item.id === 'relic') { r.items.splice(idx, 1); state.gear.push('map'); completeQuest(state, 'You recover the Sun Relic!'); return; }
  const g = GEAR[item.id]; if (!g) return;
  if (item.id === 'gold') { p.gold += 6; r.items.splice(idx, 1); say(state, 'Picked up Toll Gold (+6). Bargains just got cheaper than fights.'); return; }
  if (weight(state) + g.wt > CAPACITY) { say(state, `Pack full (${weight(state)}/${CAPACITY} wt): ${g.name} left behind — drop something (D) or choose.`); return; }
  r.items.splice(idx, 1); state.gear.push(item.id); state.stats.gearFound++;
  if (['weapon', 'armor', 'tool', 'charm'].includes(g.slot) && !state.equipped[g.slot]) state.equipped[g.slot] = item.id;
  say(state, `Gear found: ${g.name} [${g.slot}, wt ${g.wt}] — ${g.note}. Weight ${weight(state)}/${CAPACITY}.`);
}
function enterRegion(state, idx, from) {
  state.region = idx;
  const r = region(state); r.visited = true;
  state.stats.regionsSeen = Math.max(state.stats.regionsSeen, idx + 1);
  state.player.x = from === 'west' ? 2 : W - 3;
  state.player.y = from === 'west' ? r.entryY : r.exitY;
  state.banner = `Region ${idx + 1}/9 — ${r.def.name} (${r.def.biome})${r.changed.length ? ' — CHANGED: ' + r.changed.join(', ') : ''}`;
  say(state, state.banner + (r.def.gate ? `. Gate: ${r.def.gate.label}.` : '.'));
  if (idx >= 2) unlock(state, 'first-steps');
  if (idx >= 4) unlock(state, 'halfway');
  if (idx >= 8) unlock(state, 'summit');
  endTurn(state);
}
function endTurn(state) {
  state.turn++;
  const p = state.player;
  if (p.venom > 0) { p.venom--; p.stamina = Math.max(0, p.stamina - 1); }
  if (state.turn % 4 === 0) p.stamina = Math.max(0, p.stamina - 1);
  state.stats.lowestHp = Math.min(state.stats.lowestHp, p.hp);
  // Foes act: each AI behaves as its table note promises.
  for (const foe of region(state).foes) {
    if (foe.hp <= 0 || state.encounter || state.phase === 'dead') continue;
    const dist = Math.abs(foe.x - p.x) + Math.abs(foe.y - p.y);
    if (dist <= 6) foe.awake = true;
    if (!foe.awake) continue;
    const def = ENEMIES[foe.kind];
    if (dist === 1) { foeStrikes(state, foe); continue; }
    if (def.ai === 'ranged' && dist <= 3) { foeStrikes(state, foe); continue; }
    if (def.ai === 'thief' && dist <= 2 && p.gold > 0) { foeStrikes(state, foe); continue; }
    const stepX = Math.sign(p.x - foe.x), stepY = Math.sign(p.y - foe.y);
    const tries = def.ai === 'charger' && (foe.x === p.x || foe.y === p.y) ? [[stepX * 2, stepY * 2], [stepX, stepY]] : [[stepX, 0], [0, stepY]];
    for (const [dx, dy] of tries) {
      const nx = foe.x + dx, ny = foe.y + dy;
      if (nx === p.x && ny === p.y) { foeStrikes(state, foe); break; }
      const t = tileAt(state, nx, ny);
      if (t === region(state).def.floor && !foeAt(state, nx, ny)) { foe.x = nx; foe.y = ny; break; }
    }
  }
  if (p.hp <= 0 && state.phase !== 'dead') die(state);
}
export function usePackItem(state) {
  if (hasGear(state, 'herbs') && state.player.hp < state.player.maxHp) { consume(state, 'herbs'); state.player.hp = Math.min(state.player.maxHp, state.player.hp + 6); say(state, 'Pass Herbs: +6 HP.'); }
  else if (hasGear(state, 'rations')) { consume(state, 'rations'); state.player.stamina = Math.min(24, state.player.stamina + 8); say(state, 'Trail Rations: +8 stamina.'); }
  else if (hasGear(state, 'blanket')) { state.player.hp = Math.min(state.player.maxHp, state.player.hp + 4); say(state, 'You rest under the Wool Blanket: +4 HP, time passes.'); }
  else say(state, 'No usable pack item (herbs/rations/blanket).');
  endTurn(state);
}
export function cycleGear(state) {
  for (const slot of ['weapon', 'armor', 'tool', 'charm']) {
    const owned = state.gear.filter((id) => GEAR[id]?.slot === slot);
    if (owned.length) {
      const cur = owned.indexOf(state.equipped[slot]);
      state.equipped[slot] = owned[(cur + 1) % owned.length];
      say(state, `Equipped ${GEAR[state.equipped[slot]].name} (${slot}: ${GEAR[state.equipped[slot]].note}).`);
      return;
    }
  }
  say(state, 'No equippable gear yet — gear found in the pass gates its dangers.');
}
export function dropHeaviest(state) {
  const sorted = [...state.gear].sort((a, b) => (GEAR[b]?.wt || 0) - (GEAR[a]?.wt || 0));
  if (!sorted.length) return;
  const id = sorted[0]; consume(state, id);
  for (const slot of Object.keys(state.equipped)) if (state.equipped[slot] === id) state.equipped[slot] = null;
  say(state, `Dropped ${GEAR[id].name} (wt ${GEAR[id].wt}) — pack choices are the game.`);
}
function finishReport(state, outcome) {
  const meta = loadMeta();
  meta.history.unshift({ seed: state.pass.seed, quest: state.pass.quest.title, outcome, turns: state.turn, region: state.region + 1 });
  meta.history = meta.history.slice(0, 8);
  meta.best = Math.max(meta.best || 0, state.stats.regionsSeen);
  saveMeta(meta);
  state.report = { outcome, seed: state.pass.seed, quest: state.pass.quest.title, turns: state.turn,
    region: state.region + 1, kills: state.stats.kills, bargains: state.stats.bargains, fled: state.stats.fled,
    gearFound: state.stats.gearFound, weight: weight(state), history: meta.history, best: meta.best };
}
function die(state) {
  state.phase = 'dead';
  say(state, `DEATH in Region ${state.region + 1} (${region(state).def.name}). The mountain keeps the run.`);
  finishReport(state, `DIED in Region ${state.region + 1}/9 — ${region(state).def.name}`);
}
function winRun(state) {
  state.phase = 'won';
  unlock(state, 'returned');
  if (weight(state) < 8) unlock(state, 'light-pack');
  if (state.stats.lowestHp >= 5) unlock(state, 'no-death');
  if (state.stats.bargains >= 3) unlock(state, 'bargainer');
  say(state, 'You return through the changed pass. The quest is complete.');
  finishReport(state, 'RETURNED ALIVE — quest complete');
}
function unlock(state, id) {
  if (!state.achievements.includes(id)) {
    state.achievements.push(id);
    const meta = loadMeta(); meta.achievements = state.achievements; saveMeta(meta);
    say(state, 'Achievement: ' + (ACHIEVEMENTS.find(([a]) => a === id)?.[1] || id));
  }
}
export function loadMeta() {
  try { const m = JSON.parse(localStorage.getItem('mountain-calls-meta') || '{}'); return { achievements: [], history: [], best: 0, ...m }; }
  catch { return { achievements: [], history: [], best: 0 }; }
}
function saveMeta(meta) { try { localStorage.setItem('mountain-calls-meta', JSON.stringify(meta)); } catch { /* private mode */ } }
export { W, H };
