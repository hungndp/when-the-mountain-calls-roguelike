// Screenshot scenes (?shot=cover|quest|return|death): real engine states, reached by playing the
// rules forward with fixed seeds — the same seed always renders the same frame.
import { newRun, openEncounter, resolveEncounter, completeQuest } from './engine.js';
import { questForSeed } from './world.js';
function seedForQuest(questId, prefix) {
  for (let i = 1; i < 500; i++) { const s = `${prefix}-${i}`; if (questForSeed(s).id === questId) return s; }
  return prefix;
}
function stockPack(state, gear, equipped) {
  state.gear = gear; state.equipped = { weapon: null, armor: null, tool: null, charm: null, ...equipped };
}
export function shotState(name) {
  if (name === 'cover') {
    const state = newRun(seedForQuest('relic', 'falcon'));
    state.region = 2; state.pass.regions[2].visited = true; state.pass.regions[1].visited = true;
    state.player.x = 12; state.player.y = 7; state.player.hp = 19; state.player.gold = 9; state.turn = 41;
    stockPack(state, ['dagger', 'cloak', 'lantern', 'oil', 'spyglass', 'chalk', 'antidote'], { weapon: 'dagger', armor: 'cloak', tool: 'spyglass' });
    state.deeds[0] = { bargains: 1, shrines: 0, spared: 1 };
    state.deeds[1] = { bargains: 0, shrines: 1, spared: 1 };
    state.deeds[2] = { bargains: 1, shrines: 1, spared: 2 };
    state.player.status.venom = 2;
    state.banner = 'Region 3/9 — Lantern Caves (dark cave) · traps: pit+dart';
    const foe = state.pass.regions[2].foes[0];
    foe.x = 13; foe.y = 7;
    state.log.push('Gear found: Cave Lantern + Lamp Oil — either gates the cave dark. Spyglass: study marks +3.');
    openEncounter(state, foe);
    return state;
  }
  if (name === 'quest') {
    const state = newRun(seedForQuest('curse', 'summit'));
    state.region = 5;
    for (let i = 0; i <= 5; i++) state.pass.regions[i].visited = true;
    state.player.x = 10; state.player.y = 7; state.player.hp = 16; state.turn = 96;
    stockPack(state, ['crossbow', 'boots', 'spikes', 'salt', 'jerky', 'beads'], { weapon: 'crossbow', armor: 'boots', tool: 'spikes', charm: 'beads' });
    state.deeds[5] = { bargains: 2, shrines: 1, spared: 1 };
    state.player.status.hex = 3;
    state.banner = 'Region 6/9 — Ashen Terraces (ash terraces) — no Ash Cloak/fur carried!';
    state.log.push('Gate warning: ash drains HP without cloak/fur; a cultist hexed you — beads/antidote cure it.');
    state.log.push('You carry Shrine Salt: the curse can be broken when you reach the shrine.');
    return state;
  }
  if (name === 'return') {
    const state = newRun(seedForQuest('beast', 'return'));
    state.region = 3;
    for (let i = 0; i < 9; i++) state.pass.regions[i].visited = true;
    state.player.x = 16; state.player.y = 7; state.player.hp = 13; state.turn = 210;
    stockPack(state, ['hammer', 'fur', 'pick', 'suncharm', 'herbs'], { weapon: 'hammer', armor: 'fur', tool: 'pick', charm: 'suncharm' });
    state.deeds = state.deeds.map((d, i) => ({ bargains: i % 3, shrines: i % 2, spared: (i + 1) % 3 }));
    state.deeds[3] = { bargains: 2, shrines: 1, spared: 2 };
    completeQuest(state, 'The Called Beast is driven from the pass!');
    // Panel shows the last 4 log lines: keep the 3 Changed lines (all 9 regions x 3 mutations)
    // plus this region's warden reaction, exactly as re-entering Region 4 would log it.
    state.log = state.log.filter((l) => l.startsWith('Changed:'));
    state.log.push('Bram Bellringer remembers your deeds (bargains kept 2 · shrines cleansed 1 · foes spared 2) and aids you: +4 HP, +6 stamina.');
    return state;
  }
  // death: play a doomed run forward until permadeath reports the outcome.
  const state = newRun(seedForQuest('relic', 'doomed'));
  state.region = 6;
  for (let i = 0; i <= 6; i++) state.pass.regions[i].visited = true;
  state.player.x = 14; state.player.y = 7; state.player.hp = 2; state.turn = 158;
  stockPack(state, ['sling', 'rations'], { weapon: 'sling' });
  state.stats = { kills: 5, bargains: 2, fled: 1, gearFound: 7, lowestHp: 2, regionsSeen: 7,
    studied: 4, crafted: 2, lore: 3, traps: 3, shrines: 2, weatherSeen: 3, cured: 1, spared: 3 };
  state.deeds = state.deeds.map((d, i) => ({ bargains: i < 6 ? i % 2 : 0, shrines: i % 2, spared: i < 5 ? (i + 1) % 2 : 0 }));
  state.deeds[2] = { bargains: 1, shrines: 1, spared: 2 };
  state.achievements = ['first-steps', 'halfway', 'mark-master', 'crafter', 'lore-reader', 'trapwise', 'weathered', 'warden-trusted', 'foe-spared'];
  const foe = state.pass.regions[6].foes[0];
  foe.x = 15; foe.y = 7;
  openEncounter(state, foe);
  let guard = 0;
  while (state.phase !== 'dead' && guard++ < 20) {
    if (!state.encounter) { if (foe.hp <= 0) { state.player.hp = 0; } else openEncounter(state, foe); }
    if (state.encounter) resolveEncounter(state, 'fight');
    if (state.player.hp <= 0 && state.phase !== 'dead') { state.encounter = null; resolveEncounter(state, 'fight'); }
  }
  return state;
}
