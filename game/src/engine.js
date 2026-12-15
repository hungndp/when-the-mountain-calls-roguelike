// Engine: keyboard+mouse turns, gear-gated danger (with gate alternatives), ordinary encounters
// with SIX tactical options, weather cycles, 5 status effects, traps, shrine blessings, crafting,
// lore stones, permadeath with a run report, the thrice-changed pass on the return journey, and
// 9 named wardens who remember 27 counted deeds (bargains kept / shrines cleansed / foes spared).
import { ENEMIES, GEAR, ACHIEVEMENTS, TRAPS, SHRINE_BLESSINGS, RECIPES, WARDENS } from './data.js';
import { generatePass, mutatePassForReturn, W, H } from './world.js';
import { makeRng } from './rng.js';

export function newRun(seed) {
  const pass = generatePass(seed);
  const state = {
    pass, rng: makeRng(seed + ':play'), region: 0, turn: 0, phase: 'out', // out | return | dead | won
    player: { x: 2, y: pass.regions[0].entryY, hp: 24, maxHp: 24, stamina: 20, gold: 6, venom: 0,
      status: { venom: 0, chill: 0, hex: 0, blessed: 0, bleeding: 0 }, blessing: null },
    gear: ['rations'], equipped: { weapon: null, armor: null, tool: null, charm: null },
    log: [`Seed "${seed}" — one quest: ${pass.quest.title} (${pass.quest.variantText}).`, pass.clue,
      'Arrows/WASD or click move (a turn each). Bump a foe for 6 choices. C craft · H help.'],
    encounter: null, stats: { kills: 0, bargains: 0, fled: 0, gearFound: 0, lowestHp: 24, regionsSeen: 1,
      studied: 0, crafted: 0, lore: 0, traps: 0, shrines: 0, weatherSeen: 0, cured: 0, spared: 0 },
    // 27 deed counters: 9 wardens x 3 deed types (bargains kept, shrines cleansed, foes spared).
    deeds: WARDENS.map(() => ({ bargains: 0, shrines: 0, spared: 0 })),
    banner: '', report: null, achievements: loadMeta().achievements,
  };
  return state;
}
export function weight(state) { return state.gear.reduce((s, id) => s + (GEAR[id]?.wt || 0), 0); }
export const CAPACITY = 14;
export function hasGear(state, id) { return state.gear.includes(id); }
// Every gear gate has an alternative piece, so two different packs can both be right.
export function gateSatisfied(state, gate) {
  return !gate || hasGear(state, gate.gear) || (gate.alt && hasGear(state, gate.alt));
}
export function currentWeather(state) {
  const r = state.pass.regions[state.region];
  return r.def.weather[(r.weatherAt + Math.floor(state.turn / 12)) % r.def.weather.length];
}
export function attackPower(state) {
  let atk = 3 + (GEAR[state.equipped.weapon]?.atk || 0);
  const gate = state.pass.regions[state.region].def.gate;
  if (gate?.gear === 'amulet' && !gateSatisfied(state, gate)) atk -= 2;
  if (state.player.stamina <= 0) atk -= 1;
  if (state.player.status?.chill > 0) atk -= 1;
  if (state.player.status?.blessed > 0) atk += 1;
  return Math.max(1, atk);
}
export function defensePower(state) {
  let def = GEAR[state.equipped.armor]?.def || 0;
  if (state.player.status?.hex > 0) def -= 1;
  if (state.player.blessing === 'stone') def += 2;
  return Math.max(0, def);
}
export function statusLine(state) {
  const s = state.player.status || {};
  const on = Object.keys(s).filter((k) => s[k] > 0).map((k) => `${k} ${s[k]}`);
  return on.length ? on.join(' · ') : 'none';
}
function say(state, msg) { state.log.push(msg); if (state.log.length > 40) state.log.shift(); }
// Warden memory: every deed is counted against the CURRENT region's warden and named in the log,
// so the panel, the return reaction and the death report all read the same 27 counters.
export function deedLine(state, i) {
  const d = state.deeds[i];
  return `bargains kept ${d.bargains} · shrines cleansed ${d.shrines} · foes spared ${d.spared}`;
}
export function deedsTotal(state) {
  return state.deeds.reduce((s, d) => s + d.bargains + d.shrines + d.spared, 0);
}
function recordDeed(state, type) {
  const i = state.region, d = state.deeds[i];
  d[type]++;
  if (type === 'spared') { state.stats.spared++; if (state.stats.spared >= 3) unlock(state, 'foe-spared'); }
  say(state, `${WARDENS[i].name} remembers: ${deedLine(state, i)} (27 deed counters: 9 wardens x 3).`);
  if (d.bargains + d.shrines + d.spared >= 3) unlock(state, 'warden-trusted');
  if (deedsTotal(state) >= 9) unlock(state, 'deed-keeper');
}
function region(state) { return state.pass.regions[state.region]; }
function tileAt(state, x, y) { return region(state).grid[y]?.[x] ?? '#'; }
function foeAt(state, x, y) { return region(state).foes.find((f) => f.hp > 0 && f.x === x && f.y === y); }

// Encounter options: the first-place measure. Every ordinary foe offers SIX choices —
// fight/flee/bargain/gear/terrain/study-mark — odds and costs computed from the gear carried,
// the weather, status effects and whether the foe is already marked, so the pack decides.
export function encounterOptions(state, foe) {
  const def = ENEMIES[foe.kind];
  const atk = attackPower(state), defPow = defensePower(state);
  let fightNote = `${atk} atk vs ${foe.hp} HP, takes ~${Math.max(0, def.atk - defPow)} back`;
  if (def.ai === 'armored' && ['sling', 'bow', 'crossbow', 'hammer'].includes(state.equipped.weapon)) fightNote += '; your gear cracks its armor (+3)';
  if (def.ai === 'mirror' && state.equipped.weapon) fightNote += '; it mirrors your weapon — unequip (X) to hit harder';
  if (def.ai === 'pack') fightNote += '; pack bonus if its kin is near';
  if (foe.marked) fightNote += `; MARKED +${foe.marked} dmg${state.equipped.weapon === 'dagger' ? ', dagger +3 more' : ''}`;
  if (def.ai === 'caller') fightNote += '; it whistles kin in if this drags';
  if (def.ai === 'mimic' && !foe.marked) fightNote += '; unstudied mimic — study first?';
  if (def.ai === 'golem' && ['mace', 'hammer'].includes(state.equipped.weapon)) fightNote += '; your mace/hammer cracks stone (+4)';
  else if (def.ai === 'golem') fightNote += '; stone shrugs off blades — mace/hammer/terrain';
  if (def.ai === 'snatcher' && state.equipped.weapon === 'whip') fightNote += '; whip drags it down (+3)';
  if (def.ai === 'gaze') fightNote += hasGear(state, 'mirror') || state.equipped.armor === 'pavise' ? '; mirror/pavise turns its gaze aside' : '; its gaze stiffens you — mirror/pavise would help';
  if (def.ai === 'blink' && !foe.marked) fightNote += '; it blinks away — study/mark pins it';
  if (def.ai === 'mender') fightNote += '; it mends its kin — drop it first';
  let bargainCost = def.ai === 'bargain' ? 4 : def.ai === 'thief' ? 2 : 5;
  if (state.player.status?.hex > 0) bargainCost += 2;
  if (state.player.blessing === 'bell') bargainCost = Math.max(1, bargainCost - 2);
  const gearId = hasGear(state, 'flask') ? 'flask' : hasGear(state, 'oil') ? 'oil'
    : hasGear(state, 'salt') && ['beast', 'wraith', 'cultist'].includes(foe.kind) ? 'salt'
    : hasGear(state, 'bell') && ['goat', 'beast', 'mule', 'marmot', 'siren'].includes(foe.kind) ? 'bell'
    : hasGear(state, 'antidote') && (state.player.status?.venom > 0 || state.player.status?.hex > 0) ? 'antidote'
    : hasGear(state, 'tinderbox') ? 'tinderbox'
    : hasGear(state, 'jerky') ? 'jerky' : hasGear(state, 'honey') ? 'honey' : hasGear(state, 'rations') ? 'rations' : null;
  const nearHazard = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => '~%*x='.includes(tileAt(state, foe.x + dx, foe.y + dy)));
  const fleePct = 55 + state.player.stamina + (hasGear(state, 'chalk') ? 10 : 0) + (hasGear(state, 'feather') ? 5 : 0) + (state.player.blessing === 'wind' ? 10 : 0);
  const markBonus = hasGear(state, 'spyglass') ? 3 : 2;
  return [
    { key: '1', id: 'fight', label: `FIGHT — ${fightNote}` },
    { key: '2', id: 'flee', label: `FLEE — ${fleePct}% clean${hasGear(state, 'chalk') ? ' (chalk +10%)' : ''}${hasGear(state, 'feather') ? ' (feather +5%)' : ''}, else ${def.atk} dmg; a clean flee spares the foe (warden counts it)` },
    { key: '3', id: 'bargain', label: `BARGAIN — pay ${bargainCost} gold (you have ${state.player.gold})${def.ai === 'bargain' ? ', it prefers this' : ''}${state.player.status?.hex > 0 ? ' (hex +2)' : ''}` },
    { key: '4', id: 'gear', label: gearId ? `USE GEAR — ${GEAR[gearId].name}: ${GEAR[gearId].use || GEAR[gearId].note}` : 'USE GEAR — (none that helps: find flask/oil/salt/bell/antidote/food)', gearId, disabled: !gearId },
    { key: '5', id: 'terrain', label: nearHazard ? `TERRAIN — shove it into the hazard beside it (${hasGear(state, 'grapple') ? '85%, 9 dmg, grapple' : '70%, 6 dmg'})` : 'TERRAIN — take high ground: +2 def next hit, blunts leapers/rams/golems', nearHazard },
    { key: '6', id: 'study', label: foe.marked ? `STUDY — already marked (+${foe.marked}); weakness: ${def.note}` : `STUDY/MARK — learn its weakness, next fight +${markBonus} dmg${hasGear(state, 'spyglass') ? ' (spyglass)' : ''}; it may strike` },
  ];
}
export function openEncounter(state, foe) {
  foe.awake = true;
  const def = ENEMIES[foe.kind];
  const nearHazard = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => '~%*x='.includes(tileAt(state, foe.x + dx, foe.y + dy)));
  const kind = def.ai === 'bargain' && foe.kind !== 'hermit' ? 'toll demand' : def.ai === 'ambush' ? 'ambush' : def.ai === 'pack' ? 'pack hunt'
    : def.ai === 'ranged' ? 'ranged harassment' : def.ai === 'thief' ? 'thief snatch' : def.ai === 'guardian' ? 'guardian stand'
    : def.ai === 'caller' ? 'caller whistle' : def.ai === 'leaper' ? 'leaper pounce' : def.ai === 'spitter' ? 'spitter volley'
    : def.ai === 'mimic' ? 'mimic reveal' : def.ai === 'chill' ? 'chill aura' : def.ai === 'hexer' ? 'hex rite'
    : def.ai === 'knockback' ? 'ram charge' : def.ai === 'constrictor' ? 'constrictor coil'
    : def.ai === 'golem' ? 'golem grind' : def.ai === 'snatcher' ? 'sky snatch' : def.ai === 'siren' ? 'siren song'
    : def.ai === 'blink' ? 'wisp blink' : def.ai === 'mender' ? 'shaman mending' : def.ai === 'gaze' ? 'basilisk gaze'
    : foe.kind === 'hermit' ? 'hermit trade' : foe.kind === 'mule' || foe.kind === 'goat' ? 'panicked animal'
    : nearHazard ? 'hazard duel' : 'ordinary foe';
  state.encounter = { foe, kind, options: encounterOptions(state, foe) };
  say(state, `Encounter (${kind}): ${def.glyph} ${def.name} — ${def.note}. Choose 1-6.`);
}
export function resolveEncounter(state, optionId) {
  const enc = state.encounter; if (!enc) return;
  const foe = enc.foe, def = ENEMIES[foe.kind], p = state.player;
  const opt = enc.options.find((o) => o.id === optionId);
  if (!opt || opt.disabled) { say(state, 'That option needs gear you do not carry.'); return; }
  if (optionId === 'fight') {
    let dmg = attackPower(state) + state.rng.int(0, 2);
    if ((def.ai === 'armored' || def.ai === 'mimic') && ['sling', 'bow', 'crossbow', 'hammer'].includes(state.equipped.weapon)) dmg += 3;
    else if (def.ai === 'armored') dmg = Math.max(1, dmg - 3);
    if (def.ai === 'mirror' && state.equipped.weapon) dmg = Math.max(1, dmg - (GEAR[state.equipped.weapon].atk || 0));
    if ((def.ai === 'charger' || def.ai === 'knockback') && state.equipped.weapon === 'spear') dmg += 3;
    if ((def.ai === 'charger' || def.ai === 'knockback') && state.equipped.weapon === 'halberd') dmg += 2;
    if (def.ai === 'golem') dmg = ['mace', 'hammer'].includes(state.equipped.weapon) ? dmg + 4 : Math.max(1, dmg - 3);
    if (def.ai === 'snatcher' && state.equipped.weapon === 'whip') dmg += 3;
    if (foe.marked) { dmg += foe.marked + (state.equipped.weapon === 'dagger' ? 3 : 0); foe.marked = 0; }
    if (def.ai === 'constrictor' && state.equipped.weapon === 'dagger') dmg += 2;
    foe.hp -= dmg; say(state, `You hit the ${def.name} for ${dmg}.`);
    if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe);
  } else if (optionId === 'study') {
    foe.marked = hasGear(state, 'spyglass') ? 3 : 2;
    state.stats.studied++;
    say(state, `You study the ${def.name}: weakness — ${def.note}. Marked: next fight +${foe.marked}.`);
    if (state.stats.studied >= 3) unlock(state, 'mark-master');
    if (state.rng.chance(0.5)) foeStrikes(state, foe);
  } else if (optionId === 'flee') {
    p.stamina = Math.max(0, p.stamina - 3);
    const bonus = (hasGear(state, 'chalk') ? 0.10 : 0) + (hasGear(state, 'feather') ? 0.05 : 0) + (p.blessing === 'wind' ? 0.10 : 0);
    if (state.rng.chance(0.55 + p.stamina / 100 + bonus)) { state.stats.fled++; say(state, `You slip away from the ${def.name} — spared, not slain.`); foe.awake = false; recordDeed(state, 'spared'); if (state.stats.fled >= 3) unlock(state, 'swift-feet'); }
    else { say(state, 'It cuts off your retreat!'); foeStrikes(state, foe); }
  } else if (optionId === 'bargain') {
    let cost = def.ai === 'bargain' ? 4 : def.ai === 'thief' ? 2 : 5;
    if (p.status?.hex > 0) cost += 2;
    if (p.blessing === 'bell') cost = Math.max(1, cost - 2);
    if (foe.kind === 'hermit') { say(state, `The hermit repeats the truth: ${state.pass.clue}`); state.stats.bargains++; recordDeed(state, 'bargains'); }
    else if (p.gold >= cost) { p.gold -= cost; state.stats.bargains++; say(state, `Paid ${cost} gold. The ${def.name} lets you pass — bargain kept.`); foe.hp = 0; foe.bargained = true; recordDeed(state, 'bargains'); }
    else { say(state, `Not enough gold (${p.gold}/${cost}) — it attacks instead.`); foeStrikes(state, foe); }
  } else if (optionId === 'gear') {
    const id = opt.gearId;
    if (id === 'flask') { consume(state, 'flask'); foe.hp -= 8; say(state, `Ember Flask bursts on the ${def.name} for 8.`); if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe); }
    else if (id === 'oil') { consume(state, 'oil'); foe.hp -= 6; say(state, `Lamp Oil ignites on the ${def.name} for 6.`); if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe); }
    else if (id === 'salt') { consume(state, 'salt'); foe.hp -= 10; say(state, `Shrine Salt sears the ${def.name} for 10.`); if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe); }
    else if (id === 'tinderbox') { consume(state, 'tinderbox'); foe.hp -= 5; say(state, `Tinderbox sparks catch on the ${def.name} for 5.`); if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe); }
    else if (id === 'bell') { say(state, `The Pilgrim Bell tolls; the ${def.name} calms and wanders off — spared.`); foe.hp = 0; foe.bargained = true; state.stats.bargains++; recordDeed(state, 'spared'); }
    else if (id === 'antidote') { cureStatus(state); say(state, 'Antidote clears your status effects mid-fight.'); foeStrikes(state, foe); }
    else if (id === 'jerky' || id === 'honey' || id === 'rations') { consume(state, id); say(state, `You share ${GEAR[id].name}; the ${def.name} loses interest — spared.`); foe.hp = 0; foe.bargained = true; state.stats.bargains++; recordDeed(state, 'spared'); }
  } else if (optionId === 'terrain') {
    if (opt.nearHazard && state.rng.chance(hasGear(state, 'grapple') ? 0.85 : 0.7)) { const shove = hasGear(state, 'grapple') ? 9 : 6; foe.hp -= shove; say(state, `Shoved into the hazard! The ${def.name} takes ${shove}${hasGear(state, 'grapple') ? ' (grapple)' : ''}.`); if (foe.hp <= 0) killFoe(state, foe); else foeStrikes(state, foe); }
    else { p.stamina = Math.max(0, p.stamina - 1); say(state, 'You take the high ground (+2 def); it circles, wary.'); foe.guarded = true; }
  }
  state.encounter = null;
  endTurn(state);
}
function consume(state, id) { const i = state.gear.indexOf(id); if (i >= 0) state.gear.splice(i, 1); }
function cureStatus(state) {
  consume(state, 'antidote');
  state.player.status = { venom: 0, chill: 0, hex: 0, blessed: state.player.status?.blessed || 0, bleeding: 0 };
  state.player.venom = 0; state.stats.cured++;
  unlock(state, 'hexbreaker');
}
function foeStrikes(state, foe) {
  const def = ENEMIES[foe.kind], p = state.player;
  let dmg = Math.max(0, def.atk - defensePower(state) - (foe.guarded ? 2 : 0));
  if (def.ai === 'pack' && region(state).foes.some((f) => f !== foe && f.hp > 0 && f.kind === foe.kind && Math.abs(f.x - foe.x) + Math.abs(f.y - foe.y) <= 3)) dmg += 2;
  if ((def.ai === 'ranged' || def.ai === 'spitter') && state.equipped.armor === 'shield') dmg = Math.max(0, dmg - 2);
  if (foe.kind === 'imp' && (hasGear(state, 'cloak') || hasGear(state, 'fur'))) dmg = Math.ceil(dmg / 2);
  if (def.ai === 'leaper' && !foe.guarded) { dmg += 1; say(state, 'The lynx leaps past your armor (+1)!'); }
  if (def.ai === 'mimic' && !foe.marked) { dmg += 1; say(state, 'The mimic bites from its false lid (+1; study it first)!'); }
  p.hp -= dmg;
  if (def.ai === 'venom' || def.ai === 'spitter') { p.status.venom = 3; p.venom = 3; }
  if (def.ai === 'chill' && !hasGear(state, 'fur') && !hasGear(state, 'suncharm')) { p.status.chill = 4; say(state, 'Yeti chill sets in: -1 atk for 4 turns (fur/sun charm resist).'); }
  if (def.ai === 'hexer' && !hasGear(state, 'beads') && !hasGear(state, 'suncharm')) { p.status.hex = 4; say(state, 'Hexed: -1 def, bargains +2 gold (beads break it).'); }
  if (def.ai === 'constrictor') { p.stamina = Math.max(0, p.stamina - 3); say(state, 'It constricts: -3 stamina (a dagger cuts free).'); }
  if (def.ai === 'knockback' && !foe.guarded) {
    const nx = Math.max(1, Math.min(W - 2, p.x + Math.sign(p.x - foe.x)));
    if (tileAt(state, nx, p.y) === region(state).def.floor) { p.x = nx; say(state, 'The ram butts you back a tile!'); }
  }
  if (def.ai === 'caller' && state.rng.chance(0.5)) {
    const kin = region(state).foes.find((f) => f !== foe && f.hp > 0 && !f.awake);
    if (kin) { kin.awake = true; say(state, `The marmot whistles — a ${ENEMIES[kin.kind].name} answers!`); }
  }
  if (def.ai === 'thief' && p.gold > 0) { const stolen = Math.min(3, p.gold); p.gold -= stolen; say(state, `The ${def.name} snatches ${stolen} gold!`); }
  if (def.ai === 'snatcher' && state.equipped.weapon !== 'whip' && !hasGear(state, 'feather')) {
    const lootable = state.gear.filter((id) => GEAR[id]?.slot === 'pack');
    if (lootable.length) { const taken = lootable[lootable.length - 1]; consume(state, taken); say(state, `The harpy snatches your ${GEAR[taken].name} and climbs (a whip/feather stops it)!`); }
  }
  if (def.ai === 'siren' && !hasGear(state, 'bell') && !hasGear(state, 'beads')) { p.stamina = Math.max(0, p.stamina - 4); say(state, 'The siren song drains 4 stamina (bell/beads drown it out).'); }
  if (def.ai === 'blink' && !foe.marked && !hasGear(state, 'mirror')) {
    foe.x = Math.max(1, Math.min(W - 2, p.x + (foe.x <= p.x ? -1 : 1))); foe.y = p.y;
    say(state, 'The wisp blinks to your other side (study/mark or a mirror pins it).');
  }
  if (def.ai === 'mender') {
    const kin = region(state).foes.find((f) => f !== foe && f.hp > 0 && f.hp < ENEMIES[f.kind].hp);
    if (kin) { kin.hp = Math.min(ENEMIES[kin.kind].hp, kin.hp + 3); say(state, `The shaman mends the ${ENEMIES[kin.kind].name} (+3 HP) — drop the shaman first!`); }
  }
  if (def.ai === 'gaze' && !hasGear(state, 'mirror') && state.equipped.armor !== 'pavise') { p.stamina = Math.max(0, p.stamina - 3); say(state, 'The basilisk gaze stiffens you: -3 stamina (mirror/pavise turns it aside).'); }
  say(state, `The ${def.name} hits you for ${dmg}. HP ${Math.max(0, p.hp)}/${p.maxHp}.`);
}
function killFoe(state, foe) {
  const def = ENEMIES[foe.kind];
  state.stats.kills++;
  say(state, `The ${def.name} is defeated.`);
  if (foe.kind === 'golem') unlock(state, 'golem-breaker');
  if (state.stats.kills >= 10) unlock(state, 'slayer');
  if (def.loot === 'gold') { state.player.gold += 5; say(state, 'You take 5 toll gold.'); }
  else if (GEAR[def.loot] && weight(state) + GEAR[def.loot].wt <= CAPACITY) { state.gear.push(def.loot); say(state, `Loot: ${GEAR[def.loot].name} (${GEAR[def.loot].note}).`); }
  if (foe.quest && state.pass.quest.id === 'beast') completeQuest(state, 'The Called Beast is driven from the pass!');
}
export function completeQuest(state, msg) {
  if (state.phase !== 'out') return;
  state.phase = 'return';
  say(state, `QUEST DONE: ${msg} Now RETURN to Region 1 — but the pass is changing...`);
  const changes = mutatePassForReturn(state.pass, state.rng);
  state.banner = 'THE PASS HAS CHANGED — 3 mutations per region (21 kinds), migrated foes, wardens watching!';
  // Log all nine regions' mutation triples in three compact lines so the panel shows every one.
  for (let i = 0; i < changes.length; i += 3) say(state, 'Changed: ' + changes.slice(i, i + 3).join(' · '));
  say(state, `The 9 wardens remember ${deedsTotal(state)} deeds in all — each reacts as you re-enter its region.`);
  unlock(state, 'quest-done'); unlock(state, 'changed-pass');
}
export function move(state, dx, dy) {
  if (state.phase === 'dead' || state.phase === 'won' || state.encounter) return;
  const p = state.player, nx = p.x + dx, ny = p.y + dy;
  const foe = foeAt(state, nx, ny);
  if (foe) { openEncounter(state, foe); return; }
  const warden = region(state).warden;
  if (warden && warden.x === nx && warden.y === ny) {
    say(state, `Q ${warden.name}, ${warden.title}: "I remember — ${deedLine(state, state.region)}."`);
    say(state, state.phase === 'return' ? 'On the return pass, wardens aid climbers whose deeds they remember.' : 'Keep bargains, cleanse shrines, spare foes — I count all three.');
    return;
  }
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
  springTrap(state); visitShrineOrLore(state);
  if (tile === '?' ) say(state, state.pass.clue + ' (carved on the clue stone — it is true)');
  if (tile === '+' && state.region === state.pass.questRegion && state.pass.quest.id === 'curse') {
    if (hasGear(state, 'salt')) { consume(state, 'salt'); completeQuest(state, 'Shrine Salt breaks the curse!'); }
    else say(state, 'The Cursed Shrine repels you — you need Shrine Salt (found in caves/terraces).');
  }
  endTurn(state);
}
function springTrap(state) {
  const r = region(state), p = state.player;
  const trap = (r.traps || []).find((t) => !t.sprung && t.x === p.x && t.y === p.y);
  if (!trap) return;
  trap.sprung = true; state.stats.traps++;
  const name = TRAPS[trap.kind].name;
  if (hasGear(state, 'chalk') || hasGear(state, 'spikes')) say(state, `You spot the ${name} (chalk/spikes) and step around it.`);
  else if (trap.kind === 'snare') { p.stamina = Math.max(0, p.stamina - 3); say(state, `Snare trap! -3 stamina struggling free.`); }
  else if (trap.kind === 'pit') { p.hp -= 2; say(state, 'Pit trap! -2 HP climbing out.'); }
  else if (trap.kind === 'thorn') { if (hasGear(state, 'cloak') || hasGear(state, 'fur') || hasGear(state, 'gambeson')) say(state, 'Thorn trap snags your cloak/fur/gambeson, no blood.'); else { p.status.bleeding = 3; say(state, 'Thorn trap! Bleeding for 3 turns.'); } }
  else if (trap.kind === 'dart') { if (state.equipped.armor === 'shield') say(state, 'Dart trap — your shield takes it.'); else { p.hp -= 2; say(state, 'Dart trap! -2 HP.'); } }
  else if (trap.kind === 'rockdrop') { if (hasGear(state, 'mail') || hasGear(state, 'fur')) { p.hp -= 1; say(state, 'Rockdrop trap! Armor/fur softens it to -1 HP.'); } else { p.hp -= 3; say(state, 'Rockdrop trap! -3 HP.'); } }
  else if (trap.kind === 'bellwire') { r.foes.forEach((f) => { f.awake = true; }); say(state, 'Bellwire trap! Every foe here wakes.'); }
  if (state.stats.traps >= 3) unlock(state, 'trapwise');
}
function visitShrineOrLore(state) {
  const r = region(state), p = state.player;
  if (r.shrine && !r.shrine.used && r.shrine.x === p.x && r.shrine.y === p.y) {
    r.shrine.used = true; state.stats.shrines++;
    const [id, label] = SHRINE_BLESSINGS[state.rng.int(0, SHRINE_BLESSINGS.length - 1)];
    p.blessing = id; p.status.blessed = hasGear(state, 'beads') ? 24 : 16;
    if (id === 'wind') p.stamina = Math.min(24, p.stamina + 6);
    if (id === 'sun') { p.hp = Math.min(p.maxHp, p.hp + 8); p.status.chill = 0; p.status.hex = 0; }
    say(state, `Shrine cleansed: ${label} (blessed ${p.status.blessed} turns).`);
    unlock(state, 'shrine-blessed');
    recordDeed(state, 'shrines');
  }
  if (r.lore && !r.lore.read && r.lore.x === p.x && r.lore.y === p.y) {
    r.lore.read = true; state.stats.lore++;
    say(state, r.lore.text);
    if (state.stats.lore >= 3) unlock(state, 'lore-reader');
  }
}
function applyTile(state, tile) {
  const p = state.player, def = region(state).def, gate = def.gate;
  if ('~%*x=o'.includes(tile)) {
    if (tile === '~' && !hasGear(state, 'rope') && !hasGear(state, 'chalk')) { p.hp -= 2; say(state, 'Deep water sweeps you: -2 HP. A Ford Rope (or chalk-marked ford) gates this.'); }
    else if (tile === '=' && !hasGear(state, 'crampons') && !hasGear(state, 'spikes') && !hasGear(state, 'snowshoes')) { p.x = Math.max(1, Math.min(W - 2, p.x + 1)); say(state, 'Black ice! You slide east. Crampons/spikes/snowshoes would grip.'); }
    else if (tile === 'x' && !hasGear(state, 'cloak') && !hasGear(state, 'fur')) { p.hp -= 1; say(state, 'Ash burns: -1 HP. An Ash Cloak/fur gates this.'); }
    else { p.stamina = Math.max(0, p.stamina - 1); say(state, 'Rough ground costs stamina.'); }
  }
  if (gate && !gateSatisfied(state, gate)) {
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
  if (state.stats.gearFound >= 10) unlock(state, 'pack-rat');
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
  // Return-pass warden reaction: aid scales with the deeds this warden remembers.
  if (state.phase === 'return' && r.warden && !r.warden.reacted) {
    r.warden.reacted = true;
    const d = state.deeds[idx], total = d.bargains + d.shrines + d.spared;
    if (total >= 2) {
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 4);
      state.player.stamina = Math.min(24, state.player.stamina + 6);
      say(state, `${r.warden.name} remembers your deeds (${deedLine(state, idx)}) and aids you: +4 HP, +6 stamina.`);
    } else if (total === 1) {
      state.player.gold += 3;
      say(state, `${r.warden.name} remembers one deed (${deedLine(state, idx)}) and slips you 3 gold.`);
    } else {
      say(state, `${r.warden.name} remembers nothing of you (${deedLine(state, idx)}) and watches, wary.`);
    }
  }
  if (idx >= 2) unlock(state, 'first-steps');
  if (idx >= 4) unlock(state, 'halfway');
  if (idx >= 8) unlock(state, 'summit');
  endTurn(state);
}
function endTurn(state) {
  const beforeWeather = currentWeather(state);
  state.turn++;
  const p = state.player;
  // Weather cycles every 12 turns per region; harsh weather costs, kind weather restores.
  const weather = currentWeather(state);
  if (weather !== beforeWeather) {
    state.stats.weatherSeen++;
    say(state, `Weather turns: ${weather} in ${region(state).def.name}.`);
    if (state.stats.weatherSeen >= 3) unlock(state, 'weathered');
  }
  if (state.turn % 6 === 0 && ['rain', 'snow', 'whiteout', 'ash fall', 'storm', 'summit gale', 'flood pulse'].includes(weather)
      && !hasGear(state, 'cloak') && !hasGear(state, 'fur')) { p.stamina = Math.max(0, p.stamina - 1); }
  // Five status effects tick down: venom/bleeding drain, chill/hex weaken, blessed strengthens.
  for (const k of Object.keys(p.status || {})) if (p.status[k] > 0) p.status[k]--;
  if (p.status?.venom > 0 || p.venom > 0) { p.venom = Math.max(0, p.venom - 1); p.stamina = Math.max(0, p.stamina - 1); }
  if (p.status?.bleeding > 0) p.hp -= 1;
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
    if ((def.ai === 'ranged' || def.ai === 'spitter' || def.ai === 'hexer' || def.ai === 'siren' || def.ai === 'gaze') && dist <= 3) { foeStrikes(state, foe); continue; }
    if (def.ai === 'mender' && dist <= 4) { foeStrikes(state, foe); continue; }
    if (def.ai === 'blink' && dist === 2 && !foe.marked) { foeStrikes(state, foe); continue; }
    if (def.ai === 'leaper' && dist === 2) { foeStrikes(state, foe); continue; }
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
  const p = state.player;
  const afflicted = ['venom', 'chill', 'hex', 'bleeding'].some((k) => p.status?.[k] > 0);
  if (hasGear(state, 'antidote') && afflicted) { cureStatus(state); say(state, 'Toad Antidote: status effects cleared.'); }
  else if (hasGear(state, 'herbs') && p.hp < p.maxHp) { consume(state, 'herbs'); p.hp = Math.min(p.maxHp, p.hp + 6); say(state, 'Pass Herbs: +6 HP.'); }
  else if (hasGear(state, 'honey') && p.hp < p.maxHp) { consume(state, 'honey'); p.hp = Math.min(p.maxHp, p.hp + 5); say(state, 'Pine Honey Cake: +5 HP.'); }
  else if (hasGear(state, 'waterskin')) { consume(state, 'waterskin'); p.stamina = Math.min(24, p.stamina + 6); p.status.chill = 0; say(state, 'Ford Waterskin: +6 stamina, chill cleared.'); }
  else if (hasGear(state, 'jerky')) { consume(state, 'jerky'); p.hp = Math.min(p.maxHp, p.hp + 3); p.stamina = Math.min(24, p.stamina + 4); say(state, 'Marmot Jerky: +3 HP, +4 stamina.'); }
  else if (hasGear(state, 'rations')) { consume(state, 'rations'); p.stamina = Math.min(24, p.stamina + 8); say(state, 'Trail Rations: +8 stamina.'); }
  else if (hasGear(state, 'blanket')) { p.hp = Math.min(p.maxHp, p.hp + 4); say(state, 'You rest under the Wool Blanket: +4 HP, time passes.'); }
  else say(state, 'No usable pack item (antidote/herbs/jerky/rations/blanket). Craft with C.');
  endTurn(state);
}
// Crafting: 6 recipes; C crafts the first recipe your pack can pay for, else lists them all.
export function craft(state) {
  for (const recipe of RECIPES) {
    if (recipe.needs.every((id) => hasGear(state, id))) {
      recipe.needs.forEach((id) => consume(state, id));
      state.gear.push(recipe.id); state.stats.crafted++;
      say(state, `Crafted: ${recipe.label} — now carrying ${GEAR[recipe.id].name}.`);
      if (state.stats.crafted >= 2) unlock(state, 'crafter');
      endTurn(state);
      return;
    }
  }
  say(state, 'Crafting (6 recipes): ' + RECIPES.map((r) => r.label).join(' · '));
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
    gearFound: state.stats.gearFound, weight: weight(state), history: meta.history, best: meta.best,
    studied: state.stats.studied, crafted: state.stats.crafted, lore: state.stats.lore,
    traps: state.stats.traps, shrines: state.stats.shrines, spared: state.stats.spared,
    deeds: state.deeds.map((d) => ({ ...d })), deedsTotal: deedsTotal(state) };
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
  if (deedsTotal(state) >= 9) unlock(state, 'homecoming');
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
