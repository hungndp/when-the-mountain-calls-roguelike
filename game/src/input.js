// Keyboard AND mouse turns: every key/click that acts spends a turn; encounter keys 1-6
// (or clicking an option) pick a tactical choice; clicking the map steps toward that tile.
import { move, resolveEncounter, usePackItem, cycleGear, dropHeaviest, craft } from './engine.js';
const DIRS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
export function handleKey(state, ui, key, restart) {
  if (ui.title) {
    if (key === 'Enter') { ui.title = false; restart(ui.seedDraft || state.pass.seed); }
    else if (key === 'Backspace') ui.seedDraft = (ui.seedDraft || '').slice(0, -1);
    else if (key.length === 1 && /[a-zA-Z0-9-]/.test(key)) ui.seedDraft = (ui.seedDraft || '') + key;
    return true;
  }
  if (key === 'h' || key === 'H') { ui.help = !ui.help; return true; }
  if (ui.help) return true;
  if (key === 'n' || key === 'N') { ui.title = true; ui.seedDraft = ''; return true; }
  if (key === 'y' || key === 'Y') { restart('daily'); return true; }
  if (state.phase === 'dead' || state.phase === 'won') {
    if (key === 'Enter') restart(state.pass.seed);
    return true;
  }
  if (state.encounter) {
    const opt = state.encounter.options.find((o) => o.key === key);
    if (opt) resolveEncounter(state, opt.id);
    return true;
  }
  if (DIRS[key]) { const [dx, dy] = DIRS[key]; move(state, dx, dy); return true; }
  if (key === 'u' || key === 'U') usePackItem(state);
  else if (key === 'c' || key === 'C') craft(state);
  else if (key === 'x' || key === 'X') cycleGear(state);
  else if (key === 'D') dropHeaviest(state);
  else if (key === '.') move(state, 0, 0);
  return true;
}
// Mouse: click an encounter option to choose it; click a map tile to step toward it
// (clicking an adjacent foe bumps it into an encounter, exactly like a keyboard move).
export function handleClick(state, ui, target, tile) {
  if (ui.help || ui.title || state.phase === 'dead' || state.phase === 'won') return true;
  const optEl = target?.closest?.('.opt');
  if (state.encounter && optEl?.dataset?.key) {
    const opt = state.encounter.options.find((o) => o.key === optEl.dataset.key);
    if (opt) resolveEncounter(state, opt.id);
    return true;
  }
  if (!state.encounter && tile) {
    const dx = Math.sign(tile.x - state.player.x), dy = Math.sign(tile.y - state.player.y);
    if (dx || dy) {
      if (Math.abs(tile.x - state.player.x) >= Math.abs(tile.y - state.player.y) && dx) move(state, dx, 0);
      else move(state, 0, dy);
    }
  }
  return true;
}
