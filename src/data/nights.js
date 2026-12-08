// @ts-check
// The five fixed S1 nights. Goblin Raiders 30–150 per night (S1 brief); Sappers debut on night 3.
// The budget wave generator and threat draft arrive in S2 (docs/07); these are hand-authored.
// Each wave entry is spread over the spawn window in groups of `groupSize`, alternating routes.
import { deepFreeze } from '../core/schema.js';

export const NIGHTS = deepFreeze([
  {
    night: 1,
    spawnWindow: 25, // docs/12 F2: a gentler first night (was 30 in 20 s)
    routes: ['A'],
    waves: [{ enemy: 'goblin', count: 18, groupSize: 3 }],
  },
  {
    night: 2,
    spawnWindow: 25,
    routes: ['A', 'B'],
    waves: [{ enemy: 'goblin', count: 50, groupSize: 5 }],
  },
  {
    night: 3,
    spawnWindow: 30,
    routes: ['A', 'B'],
    waves: [
      { enemy: 'goblin', count: 70, groupSize: 7 },
      { enemy: 'sapper', count: 4, groupSize: 1 },
    ],
  },
  {
    night: 4,
    spawnWindow: 45,
    routes: ['A', 'B'],
    waves: [
      { enemy: 'goblin', count: 100, groupSize: 10 },
      { enemy: 'sapper', count: 4, groupSize: 1 },
    ],
  },
  {
    night: 5,
    spawnWindow: 70,
    routes: ['A', 'B'],
    waves: [
      { enemy: 'goblin', count: 150, groupSize: 10 },
      { enemy: 'sapper', count: 6, groupSize: 1 },
    ],
  },
]);
