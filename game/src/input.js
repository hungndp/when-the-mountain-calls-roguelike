// Keyboard turns: every key that acts spends a turn; encounter keys pick a tactical option.
import { move, resolveEncounter, usePackItem, cycleGear, dropHeaviest } from './engine.js';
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
  else if (key === 'x' || key === 'X') cycleGear(state);
  else if (key === 'D') dropHeaviest(state);
  else if (key === '.') move(state, 0, 0);
  return true;
}
