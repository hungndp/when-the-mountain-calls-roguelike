// Rendering: ASCII map (traps/shrines/lore stones/wardens drawn), seed/region/quest/clue/gear
// panel with weather + status + warden-deed lines, nine-region minimap, log, 6-option encounter
// grid, overlays. Every ledger count is on screen: header, warden panel, return log, death report.
import { ENEMIES, GEAR, CREDITS, ACHIEVEMENTS, TRAPS, WARDENS } from './data.js';
import { weight, CAPACITY, attackPower, defensePower, hasGear, gateSatisfied, currentWeather, statusLine, deedLine, deedsTotal } from './engine.js';
import { W, H } from './world.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function mapHtml(state) {
  const r = state.pass.regions[state.region];
  const itemAt = new Map(r.items.map((it) => [it.x + ',' + it.y, it]));
  const foeAt = new Map(r.foes.filter((f) => f.hp > 0).map((f) => [f.x + ',' + f.y, f]));
  const trapAt = new Map((r.traps || []).filter((t) => !t.sprung).map((t) => [t.x + ',' + t.y, t]));
  let html = '';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let ch = r.grid[y][x], cls = 'tile';
      if (ch === r.def.wall) cls += ' wall';
      else if ('~%*x=oR'.includes(ch)) cls += ' hazard';
      else if (ch === '<' || ch === '>') cls += ' exit';
      else if (ch === '?' || ch === '+') cls += ' clue';
      const item = itemAt.get(x + ',' + y), foe = foeAt.get(x + ',' + y), trap = trapAt.get(x + ',' + y);
      if (trap && hasGear(state, 'chalk')) { ch = TRAPS[trap.kind].glyph; cls = 'hazard'; }
      if (r.lore && !r.lore.read && r.lore.x === x && r.lore.y === y) { ch = 'L'; cls = 'clue'; }
      if (r.shrine && !r.shrine.used && r.shrine.x === x && r.shrine.y === y) { ch = '+'; cls = 'clue'; }
      if (r.warden && r.warden.x === x && r.warden.y === y) { ch = 'Q'; cls = 'clue'; }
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
  const gateLine = gate ? (gateSatisfied(state, gate)
    ? `<span class="ok">gate OK: ${esc(hasGear(state, gate.gear) ? GEAR[gate.gear].name : GEAR[gate.alt].name)} carried</span>`
    : `<span class="warn">GATE: ${esc(gate.label)} (${esc(gate.cost)})</span>`) : '<span class="ok">no gear gate here</span>';
  let overlay = '';
  if (ui.help) overlay = helpHtml(state);
  else if (state.phase === 'dead' || state.phase === 'won') overlay = reportHtml(state);
  else if (ui.title) overlay = titleHtml(state, ui);
  document.getElementById('app').innerHTML = `
  <header><h1>WHEN THE MOUNTAIN CALLS</h1><span class="sub">the ASCII roguelike · 9 regions · 30 foes · 48 gear · 24 encounter kinds · 6 options · 12 quest variants · 24 achievements · 21 return mutations · 9 wardens · 27 remembered deeds</span></header>
  ${state.banner ? `<div class="banner">${esc(state.banner)}</div>` : ''}
  <main>
    <section class="mapwrap" style="--hue:${r.def.hue}"><pre class="map">${mapHtml(state)}</pre>
      <div class="legend">@ you (click to move) · &lt;/&gt; exits · ? true-clue · L lore stone · + shrine · Q region warden (remembers your deeds) · letters foes (30 kinds) · /[(! gear (48) · R rockfall · ~ water · traps: ${esc(r.def.traps.join('+'))}</div></section>
    <aside class="panel">
      <div class="row big">Seed: <b>${esc(state.pass.seed)}</b> · Turn ${state.turn} · Weather: <b>${esc(currentWeather(state))}</b></div>
      <div class="row big">Region <b>${state.region + 1}/9</b> — ${esc(r.def.name)} <span class="dim">(${esc(r.def.biome)})</span></div>
      <div class="minimap" title="nine connected regions">${minimapHtml(state)}</div>
      <div class="row quest">QUEST (seed sets exactly one of 12 variants): <b>${esc(state.pass.quest.title)}</b> — ${esc(state.pass.quest.variantText)}<br><span class="dim">${esc(state.pass.quest.verb)}</span></div>
      <div class="row clue">${esc(state.pass.clue)}</div>
      <div class="row warden">Q <b>${esc(WARDENS[state.region].name)}</b>, ${esc(WARDENS[state.region].title)} — remembers: <b>${esc(deedLine(state, state.region))}</b> <span class="dim">(27 deed counters: 9 wardens × 3 types; ${deedsTotal(state)} deeds remembered in all)</span></div>
      <div class="row">Phase: <b>${state.phase === 'return' ? 'RETURN — pass changed (3 mutations/region, 21 kinds)!' : state.phase.toUpperCase()}</b> · HP <b>${Math.max(0, p.hp)}/${p.maxHp}</b> · Stamina ${p.stamina} · Gold ${p.gold}</div>
      <div class="row">Status (venom/chill/hex/blessed/bleeding): <b>${esc(statusLine(state))}</b>${p.blessing ? ` · blessing: ${esc(p.blessing)}` : ''} · ${gateLine}</div>
      ${gearLines(state)}
      <div class="log">${state.log.slice(-4).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="keys">Move: arrows/WASD or click · bump/click foe = 6 choices (click or 1-6) · U use · C craft (6 recipes) · X equip · D drop · H help · N new seed</div>
    </aside>
  </main>
  ${state.encounter && !ui.help ? encounterHtml(state) : ''}
  <footer>${esc(CREDITS)}</footer>
  ${overlay}`;
}
function encounterHtml(state) {
  const enc = state.encounter, def = ENEMIES[enc.foe.kind];
  return `<section class="encounter"><h2>${def.glyph} ${esc(def.name)} — ${esc(enc.kind)} · HP ${enc.foe.hp} · atk ${def.atk} — ${esc(def.note)}. Your gear decides:</h2>
    <div class="opts">${enc.options.map((o) => `<div class="opt${o.disabled ? ' disabled' : ''}" data-key="${o.key}" title="click or press ${o.key}"><b>[${o.key}]</b> ${esc(o.label)}</div>`).join('')}</div></section>`;
}
function reportHtml(state) {
  const rep = state.report;
  const ach = ACHIEVEMENTS.map(([id, label]) => `<span class="${state.achievements.includes(id) ? 'ok' : 'dim'}">${state.achievements.includes(id) ? '★' : '☆'} ${esc(label)}</span>`).join('');
  const deeds = WARDENS.map((w, i) => {
    const d = (rep.deeds || state.deeds)[i];
    return `<span>Q${i + 1} ${esc(w.name)}: bargains ${d.bargains} · shrines ${d.shrines} · spared ${d.spared}</span>`;
  }).join('');
  return `<div class="overlay"><div class="card report">
    <h2>${state.phase === 'dead' ? '☠ DEATH — RUN OVER' : '★ RETURNED — RUN COMPLETE'}</h2>
    <p class="big">Outcome: <b>${esc(rep.outcome)}</b></p>
    <p>Seed ${esc(rep.seed)} · Quest ${esc(rep.quest)} · ${rep.turns} turns · reached Region ${rep.region}/9<br>
    Kills ${rep.kills} · Bargains ${rep.bargains} · Fled ${rep.fled} · Foes spared ${rep.spared ?? 0} · Gear found ${rep.gearFound} · Final pack wt ${rep.weight}<br>
    Studied/marked ${rep.studied ?? 0} · Crafted ${rep.crafted ?? 0} · Lore read ${rep.lore ?? 0} · Traps met ${rep.traps ?? 0} · Shrines cleansed ${rep.shrines ?? 0}</p>
    <p><b>What the 9 wardens remember — 27 deed counters (bargains kept / shrines cleansed / foes spared), ${rep.deedsTotal ?? deedsTotal(state)} deeds in all</b></p>
    <div class="deedgrid">${deeds}</div>
    <p><b>Achievements (24)</b></p><div class="achgrid">${ach}</div>
    <p class="dim">Run history (best region ${rep.best}/9): ${rep.history.map((h) => `${esc(h.seed)}: ${esc(h.outcome)}`).join(' · ') || '—'}</p>
    <p>Press <b>N</b> for a new seed, <b>Enter</b> to retry this seed. Permadeath: this run is reported and done.</p>
    <p class="dim">${esc(CREDITS)}</p></div></div>`;
}
function helpHtml(state) {
  return `<div class="overlay"><div class="card">
    <h2>HELP / LEGEND</h2>
    <p>Cross nine connected regions (1→9), do the seed's ONE quest, then return through the changed pass to Region 1.</p>
    <p>@ you · &lt;/&gt; exits · ? true-clue stone · + shrine (4 blessings) · L lore stone (12 lines) · * relic · R return rockfall (Rock Pick clears) · Q region warden<br>
    30 foes: g goat · c crow · w wolf · b bandit · v bat · s spider · W wraith · e eagle · ~ eel · T troll · i imp · B beast · h hermit · m mule ·
    M marmot caller · L lynx leaper · f ford toad · C chest mimic · Y yeti chill · k ash cultist · r scree ram · S pine serpent ·
    G summit golem · H ash harpy · n ford siren · : cave wisp · j bell shaman · Z glass basilisk · u toll ferret · I summit ibex</p>
    <p>48 gear pieces gate danger, each gate with an alternative: lantern/oil=caves, boots/spikes=scree, rope/chalk=ford,
    cloak/fur=ash, crampons/spikes=ice, amulet/sun-charm=thin air, mail/fur=summit. Pack capacity ${CAPACITY} wt forces choices.</p>
    <p>24 encounter kinds; bump or click a foe, then 6 choices: 1 fight / 2 flee / 3 bargain / 4 use gear / 5 terrain / 6 study-mark, odds from your pack.
    Weather cycles per region; status venom/chill/hex/blessed/bleeding; 6 trap kinds (2/region); return = 3 mutations/region (21 kinds).</p>
    <p>9 named wardens (Q, one per region) remember 27 counted deeds — bargains kept, shrines cleansed, foes spared (3 types each) —
    shown in the panel and the death report; on the return pass each warden aids a climber whose deeds it remembers.</p>
    <p>Keys+mouse: arrows/WASD or click-to-move · click encounter option or 1-6 · U use pack · C craft (6 recipes) · X cycle gear · D drop · H help · N new seed · Y daily</p>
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
