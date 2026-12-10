// Rendering: ASCII map, seed/region/quest/clue/gear panel, nine-region minimap, log, overlays.
import { ENEMIES, GEAR, CREDITS, ACHIEVEMENTS } from './data.js';
import { weight, CAPACITY, attackPower, defensePower, hasGear } from './engine.js';
import { W, H } from './world.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function mapHtml(state) {
  const r = state.pass.regions[state.region];
  const itemAt = new Map(r.items.map((it) => [it.x + ',' + it.y, it]));
  const foeAt = new Map(r.foes.filter((f) => f.hp > 0).map((f) => [f.x + ',' + f.y, f]));
  let html = '';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let ch = r.grid[y][x], cls = 'tile';
      if (ch === r.def.wall) cls += ' wall';
      else if ('~%*x=oR'.includes(ch)) cls += ' hazard';
      else if (ch === '<' || ch === '>') cls += ' exit';
      else if (ch === '?' || ch === '+') cls += ' clue';
      const item = itemAt.get(x + ',' + y), foe = foeAt.get(x + ',' + y);
      if (item) { ch = item.glyph || GEAR[item.id]?.glyph || '$'; cls = 'item'; }
      if (foe) { ch = ENEMIES[foe.kind].glyph; cls = 'foe' + (foe.quest ? ' quest-foe' : ''); }
      if (x === state.player.x && y === state.player.y) { ch = '@'; cls = 'player'; }
      html += `<span class="${cls}">${esc(ch)}</span>`;
    }
    html += '\n';
  }
  return html;
}
function minimapHtml(state) {
  return state.pass.regions.map((r, i) => {
    const mark = i === state.region ? '@' : i === state.pass.questRegion && hasGear(state, 'map') ? '*' : r.changed.length ? 'R' : r.visited ? '·' : '?';
    return `<span class="mini${i === state.region ? ' here' : ''}">${i + 1}${mark}</span>`;
  }).join('<span class="link">-</span>');
}
function gearLines(state) {
  const eq = ['weapon', 'armor', 'tool', 'charm'].map((slot) => {
    const id = state.equipped[slot];
    return `${slot}: ${id ? GEAR[id].name : '—'}`;
  }).join(' · ');
  const pack = state.gear.map((id) => GEAR[id]?.name || id).join(', ') || 'empty';
  return `<div class="gear"><b>GEAR</b> wt ${weight(state)}/${CAPACITY} · atk ${attackPower(state)} def ${defensePower(state)}<br>${esc(eq)}<br>pack: ${esc(pack)}</div>`;
}
export function render(state, ui) {
  const r = state.pass.regions[state.region];
  const p = state.player;
  const gate = r.def.gate;
  const gateLine = gate ? (hasGear(state, gate.gear)
    ? `<span class="ok">gate OK: ${GEAR[gate.gear].name} carried</span>`
    : `<span class="warn">GATE: ${esc(gate.label)} (${esc(gate.cost)})</span>`) : '<span class="ok">no gear gate here</span>';
  let overlay = '';
  if (ui.help) overlay = helpHtml(state);
  else if (state.phase === 'dead' || state.phase === 'won') overlay = reportHtml(state);
  else if (ui.title) overlay = titleHtml(state, ui);
  document.getElementById('app').innerHTML = `
  <header><h1>WHEN THE MOUNTAIN CALLS</h1><span class="sub">the ASCII roguelike · 9 regions · 14 foes · 24 gear · 10 encounter kinds · 3 quests</span></header>
  ${state.banner ? `<div class="banner">${esc(state.banner)}</div>` : ''}
  <main>
    <section class="mapwrap" style="--hue:${r.def.hue}"><pre class="map">${mapHtml(state)}</pre>
      <div class="legend">@ you · &lt; west exit · &gt; east exit · ? true-clue stone · letters foes · /[(! gear · R rockfall · ~ water</div></section>
    <aside class="panel">
      <div class="row big">Seed: <b>${esc(state.pass.seed)}</b> · Turn ${state.turn}</div>
      <div class="row big">Region <b>${state.region + 1}/9</b> — ${esc(r.def.name)} <span class="dim">(${esc(r.def.biome)})</span></div>
      <div class="minimap" title="nine connected regions">${minimapHtml(state)}</div>
      <div class="row quest">QUEST (seed sets exactly one): <b>${esc(state.pass.quest.title)}</b><br><span class="dim">${esc(state.pass.quest.verb)}</span></div>
      <div class="row clue">${esc(state.pass.clue)}</div>
      <div class="row">Phase: <b>${state.phase === 'return' ? 'RETURN — pass changed!' : state.phase.toUpperCase()}</b> · HP <b>${Math.max(0, p.hp)}/${p.maxHp}</b> · Stamina ${p.stamina} · Gold ${p.gold}</div>
      <div class="row">${gateLine}</div>
      ${gearLines(state)}
      <div class="log">${state.log.slice(-5).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="keys">Move: arrows/WASD · bump foe = choices 1-5 · U use · X equip · D drop · H help · N new seed</div>
    </aside>
  </main>
  ${state.encounter && !ui.help ? encounterHtml(state) : ''}
  <footer>${esc(CREDITS)}</footer>
  ${overlay}`;
}
function encounterHtml(state) {
  const enc = state.encounter, def = ENEMIES[enc.foe.kind];
  return `<section class="encounter"><h2>${def.glyph} ${esc(def.name)} — ${esc(enc.kind)} · HP ${enc.foe.hp} · atk ${def.atk} — ${esc(def.note)}. Your gear decides:</h2>
    <div class="opts">${enc.options.map((o) => `<div class="opt${o.disabled ? ' disabled' : ''}"><b>[${o.key}]</b> ${esc(o.label)}</div>`).join('')}</div></section>`;
}
function reportHtml(state) {
  const rep = state.report;
  const ach = ACHIEVEMENTS.map(([id, label]) => `<span class="${state.achievements.includes(id) ? 'ok' : 'dim'}">${state.achievements.includes(id) ? '★' : '☆'} ${esc(label)}</span>`).join('<br>');
  return `<div class="overlay"><div class="card">
    <h2>${state.phase === 'dead' ? '☠ DEATH — RUN OVER' : '★ RETURNED — RUN COMPLETE'}</h2>
    <p class="big">Outcome: <b>${esc(rep.outcome)}</b></p>
    <p>Seed ${esc(rep.seed)} · Quest ${esc(rep.quest)} · ${rep.turns} turns · reached Region ${rep.region}/9<br>
    Kills ${rep.kills} · Bargains ${rep.bargains} · Fled ${rep.fled} · Gear found ${rep.gearFound} · Final pack wt ${rep.weight}</p>
    <p><b>Achievements</b><br>${ach}</p>
    <p class="dim">Run history (best region ${rep.best}/9): ${rep.history.map((h) => `${esc(h.seed)}: ${esc(h.outcome)}`).join(' · ') || '—'}</p>
    <p>Press <b>N</b> for a new seed, <b>Enter</b> to retry this seed. Permadeath: this run is reported and done.</p>
    <p class="dim">${esc(CREDITS)}</p></div></div>`;
}
function helpHtml(state) {
  return `<div class="overlay"><div class="card">
    <h2>HELP / LEGEND</h2>
    <p>Cross nine connected regions (1→9), do the seed's ONE quest, then return through the changed pass to Region 1.</p>
    <p>@ you · &lt;/&gt; exits · ? true-clue stone · + cursed shrine · * relic · R return rockfall (Rock Pick clears)<br>
    Foes: g goat · c crow · w wolf · b bandit · v bat · s spider · W wraith · e eagle · T troll · i imp · B beast · h hermit · m mule</p>
    <p>Gear gates danger: lantern=caves, boots=scree, rope=ford, cloak=ash, crampons=ice, amulet=thin air, mail=summit.
    Pack capacity ${CAPACITY} wt forces choices — you cannot carry everything.</p>
    <p>Encounters: bump a foe, then 1 fight / 2 flee / 3 bargain / 4 use gear / 5 terrain, odds shown from your pack.</p>
    <p>Keys: arrows/WASD move · U use herbs/rations · X cycle equipped gear · D drop heaviest · H help · N new seed (type it) · Y daily seed</p>
    <p class="dim">${esc(CREDITS)} Press H to close.</p></div></div>`;
}
function titleHtml(state, ui) {
  return `<div class="overlay"><div class="card">
    <h2>WHEN THE MOUNTAIN CALLS</h2>
    <p>One seed = one pass of nine connected regions, exactly one quest, one true clue.</p>
    <p>Seed: <b>${esc(ui.seedDraft || state.pass.seed)}</b> — type to edit, Enter to climb, Y for today's daily seed.</p>
    <p class="dim">Recover a relic, break a curse, or drive out the beast — then come back through a pass that has changed.</p>
    <p class="dim">${esc(CREDITS)}</p></div></div>`;
}
