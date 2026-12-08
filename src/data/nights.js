// @ts-check
// The seven MVP nights (docs/07 §4, docs/12 F4): one new thing per night. Night 1 is a fixed
// teaching threat; later nights are generated from a budget (in enemy cost units) and a template
// mix by the wave generator (sim/waves.js). `debut` is always in the plan. Budgets are in this
// game's scale (about 4× the docs' numbers, which assume smaller groups). PICKED and tuned by the
// headless bot sweep (DEVLOG).
import { deepFreeze } from '../core/schema.js';

export const NIGHTS = deepFreeze([
  {
    night: 1,
    title: 'Smoke on the Road',
    debutText: 'Goblin Raiders',
    spawnWindow: 25,
    routes: ['A'],
    budget: 72,
    fixed: [
      { template: 'rush', route: 'A' },
      { template: 'rush', route: 'A' },
      { template: 'rush', route: 'A' },
    ],
    debut: 'rush',
    mix: { rush: 1 },
  },
  {
    night: 2,
    title: 'Reed-Shooters',
    debutText: 'Goblin Bowmen: they shoot from 6 tiles but not through walls',
    spawnWindow: 30,
    routes: ['A', 'B'],
    budget: 180,
    debut: 'bowLine',
    mix: { rush: 3, bowLine: 2 },
  },
  {
    night: 3,
    title: 'Shield-Men',
    debutText: 'Orc Shieldmen: armoured, slow, they lead columns',
    spawnWindow: 35,
    routes: ['A', 'B'],
    budget: 260,
    debut: 'orcColumn',
    mix: { rush: 3, bowLine: 2, orcColumn: 2 },
  },
  {
    night: 4,
    title: 'Something That Hums',
    debutText: 'Goblin Sappers: they blow walls open, kill them first',
    spawnWindow: 40,
    routes: ['A', 'B'],
    budget: 320,
    debut: 'sapperRaid',
    mix: { rush: 3, bowLine: 2, orcColumn: 2, sapperRaid: 2 },
  },
  {
    night: 5,
    title: 'The Crowned',
    debutText: 'A Crowned elite: twice as tough, it drops a chest',
    spawnWindow: 45,
    routes: ['A', 'B'],
    budget: 360,
    debut: 'orcColumn',
    crowned: 1,
    mix: { rush: 2, bowLine: 2, orcColumn: 3, sapperRaid: 2 },
  },
  {
    night: 6,
    title: 'Every Road',
    debutText: 'Mixed warbands on every road',
    spawnWindow: 50,
    routes: ['A', 'B'],
    budget: 420,
    debut: 'sapperRaid',
    crowned: 1,
    mix: { rush: 2, bowLine: 3, orcColumn: 3, sapperRaid: 3 },
  },
  {
    night: 7,
    title: 'The Warhost',
    debutText: 'The final night: a Warhost of Shieldmen escorting Sappers',
    spawnWindow: 55,
    routes: ['A', 'B'],
    budget: 500,
    debut: 'warhost',
    crowned: 1,
    mix: { rush: 2, bowLine: 2, orcColumn: 3, sapperRaid: 2 },
  },
]);
