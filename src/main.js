// @ts-check
// Entry point. `?scene=perf&n=500` opens the S0 perf scene; `?debug=1` loads the debug overlay
// outside dev builds; `?seed=` fixes the run seed.
import { createGame } from './app/game.js';

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('game'));
const ui = /** @type {HTMLElement} */ (document.getElementById('ui'));
const game = createGame(canvas, ui);
const params = new URLSearchParams(location.search);

if (params.get('scene') === 'perf') game.start('perf', { n: Number(params.get('n') || 500) });
else if (params.has('seed') || params.has('autostart'))
  game.start('run', { seed: params.get('seed') || 'tomistan' });

if (import.meta.env.DEV || params.has('debug')) {
  import('./debug/overlay.js').then((m) => m.installDebug(game));
}
// exposed for the smoke test and the console (read-only use)
/** @type {any} */ (window).__game = game;
