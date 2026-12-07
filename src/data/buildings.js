// @ts-check
// Structures for S1 (docs/04 §5). Keys are stable design keys.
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
    cost: { wood: 6, stone: 0, gold: 0 },
    hp: 150,
    footprint: 1,
    buildable: true,
    climbable: true,
    blocksFriends: true,
  },
  stone: {
    name: 'Stone wall',
    cost: { wood: 6, stone: 10, gold: 0 },
    hp: 400,
    footprint: 1,
    buildable: true,
    upgradeFrom: 'palisade',
    upgradeCost: { wood: 0, stone: 10, gold: 0 },
    blocksFriends: true,
  },
  gate: {
    name: 'Gate',
    cost: { wood: 15, stone: 20, gold: 0 },
    hp: 500,
    footprint: 1,
    buildable: true,
    blocksFriends: false, // friendly units pass; enemies treat it as a wall
  },
  tower: {
    name: 'Tower',
    cost: { wood: 35, stone: 20, gold: 0 },
    hp: 250,
    footprint: 1,
    buildable: true,
    blocksFriends: true,
    attack: { damage: 12, rate: 1.0, range: 6, type: 'pierce' },
  },
});

/** Build-menu order for S1. */
export const BUILD_MENU = deepFreeze(['palisade', 'stone', 'gate', 'tower']);
