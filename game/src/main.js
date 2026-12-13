// Boot: seed from URL (?seed=, ?shot= for screenshots, daily seed), keyboard+mouse turns, render loop.
import { newRun } from './engine.js';
import { render } from './render.js';
import { handleKey, handleClick } from './input.js';
import { shotState } from './shots.js';
import { dailySeed } from './rng.js';

const params = new URLSearchParams(location.search);
const ui = { help: false, title: false, seedDraft: '' };
let state = params.get('shot')
  ? shotState(params.get('shot'))
  : newRun(params.get('seed') || dailySeed());
if (!params.get('shot') && !params.get('seed')) ui.title = false;
function restart(seed) {
  state = newRun(seed === 'daily' ? dailySeed() : seed);
  ui.help = false; ui.title = false;
  render(state, ui);
}
document.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
  handleKey(state, ui, event.key, restart);
  render(state, ui);
});
document.addEventListener('click', (event) => {
  let tile = null;
  const mapEl = event.target?.closest?.('.map');
  if (mapEl) {
    const rect = mapEl.getBoundingClientRect();
    tile = { x: Math.floor(((event.clientX - rect.left) / rect.width) * 36),
             y: Math.floor(((event.clientY - rect.top) / rect.height) * 15) };
  }
  handleClick(state, ui, event.target, tile);
  render(state, ui);
});
render(state, ui);
