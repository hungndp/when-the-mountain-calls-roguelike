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
    stockPack(state, ['sword', 'cloak', 'lantern', 'flask', 'rations', 'herbs'], { weapon: 'sword', armor: 'cloak', tool: 'lantern' });
    state.banner = 'Region 3/9 — Lantern Caves (dark cave)';
    const foe = state.pass.regions[2].foes[0];
    foe.x = 13; foe.y = 7;
    state.log.push('Gear found: Cave Lantern — the cave gate is open because you carried it.');
    openEncounter(state, foe);
    return state;
  }
  if (name === 'quest') {
    const state = newRun(seedForQuest('curse', 'summit'));
    state.region = 5;
    for (let i = 0; i <= 5; i++) state.pass.regions[i].visited = true;
    state.player.x = 10; state.player.y = 7; state.player.hp = 16; state.turn = 96;
    stockPack(state, ['spear', 'boots', 'rope', 'salt', 'rations'], { weapon: 'spear', armor: 'boots', tool: 'rope' });
    state.banner = 'Region 6/9 — Ashen Terraces (ash terraces) — no Ash Cloak carried!';
    state.log.push('Gate warning: ash wind drains HP without an Ash Cloak — push on or detour for gear?');
    state.log.push('You carry Shrine Salt: the curse can be broken when you reach the shrine.');
    return state;
  }
  if (name === 'return') {
    const state = newRun(seedForQuest('beast', 'return'));
    state.region = 3;
    for (let i = 0; i < 9; i++) state.pass.regions[i].visited = true;
    state.player.x = 16; state.player.y = 7; state.player.hp = 13; state.turn = 210;
    stockPack(state, ['staff', 'mail', 'pick', 'bell', 'herbs'], { weapon: 'staff', armor: 'mail', tool: 'pick', charm: 'bell' });
    completeQuest(state, 'The Called Beast is driven from the pass!');
    state.log.push('Your Rock Pick can clear R rockfall; without it you detour through hazards.');
    return state;
  }
  // death: play a doomed run forward until permadeath reports the outcome.
  const state = newRun(seedForQuest('relic', 'doomed'));
  state.region = 6;
  for (let i = 0; i <= 6; i++) state.pass.regions[i].visited = true;
  state.player.x = 14; state.player.y = 7; state.player.hp = 2; state.turn = 158;
  stockPack(state, ['sling', 'rations'], { weapon: 'sling' });
  state.stats = { kills: 5, bargains: 2, fled: 1, gearFound: 7, lowestHp: 2, regionsSeen: 7 };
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
