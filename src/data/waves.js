// @ts-check
// Warband templates (docs/07 §6, MVP set): each night is built from these so groups read as
// warbands, not soup. `units` spawn in this order (leaders first). Cost = sum of enemy costs.
import { deepFreeze } from '../core/schema.js';

export const TEMPLATES = deepFreeze({
  rush: {
    name: 'Goblin rush',
    units: [{ enemy: 'goblin', count: 6 }],
  },
  bowLine: {
    name: 'Bow line',
    units: [
      { enemy: 'goblin', count: 3 },
      { enemy: 'goblinArcher', count: 4 },
    ],
  },
  orcColumn: {
    name: 'Orc column',
    units: [
      { enemy: 'orc', count: 2 },
      { enemy: 'goblin', count: 4 },
    ],
  },
  sapperRaid: {
    name: 'Sapper raid',
    units: [
      { enemy: 'goblin', count: 4 },
      { enemy: 'sapper', count: 2 },
    ],
  },
  warhost: {
    // the final night's centrepiece: a Shieldman wall escorting sappers
    name: 'Warhost',
    units: [
      { enemy: 'orc', count: 4 },
      { enemy: 'sapper', count: 2 },
      { enemy: 'goblin', count: 6 },
      { enemy: 'goblinArcher', count: 3 },
    ],
  },
});
