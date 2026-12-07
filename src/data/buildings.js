// @ts-check
// Structures for S1 (docs/04 §5). Keys are stable design keys.
// Costs are in Supplies, S1's single currency (DEVLOG 2026-12-08): the docs' wood + stone summed,
// so relative prices are unchanged; gold had no use in S1 and is dropped.
import { deepFreeze } from '../core/schema.js';

export const BUILDINGS = deepFreeze({
  keep: {
    name: 'Keep',
    hp: 1000, // persistent across the run
    footprint: 2,
    buildable: false,
    blocksFriends: true,
    attack: { damage: 8, rate: 1.0, range: 5, type: 'pierce' },
  },
  palisade: {
    name: 'Palisade',
    cost: 6, // docs/03: 6 wood
    hp: 150,
    footprint: 1,
    buildable: true,
    climbable: true,
    blocksFriends: true,
  },
  stone: {
    name: 'Stone wall',
    cost: 16, // 6 wood + 10 stone
    hp: 400,
    footprint: 1,
    buildable: true,
    upgradeFrom: 'palisade',
    upgradeCost: 10, // 10 stone
    blocksFriends: true,
  },
  gate: {
    name: 'Gate',
    cost: 35, // 15 wood + 20 stone
    hp: 500,
    footprint: 1,
    buildable: true,
    blocksFriends: false, // friendly units pass; enemies treat it as a wall
  },
  tower: {
    name: 'Tower',
    cost: 55, // 35 wood + 20 stone
    hp: 250,
    footprint: 1,
    buildable: true,
    blocksFriends: true,
    attack: { damage: 12, rate: 1.0, range: 6, type: 'pierce' },
  },
});

/** Build-menu order for S1. */
export const BUILD_MENU = deepFreeze(['palisade', 'stone', 'gate', 'tower']);
