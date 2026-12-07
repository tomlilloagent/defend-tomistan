// @ts-check
// Enemy archetypes for S1 (docs/06 §4). Night-1 base values; per-night scaling is in rules.
import { deepFreeze } from '../core/schema.js';

export const ENEMIES = deepFreeze({
  goblin: {
    name: 'Goblin Raider',
    cost: 4,
    hp: 30,
    armour: 0,
    speed: 2.8,
    dmgUnit: 5,
    dmgStructure: 3,
    rate: 1.0,
    range: 0.9, // PICKED: "melee" as centre distance in tiles
    aggro: 2,
    bounty: 1,
    field: 'climb',
    climbs: true,
    radius: 0.28, // PICKED
  },
  sapper: {
    name: 'Goblin Sapper',
    cost: 8,
    hp: 25,
    armour: 0,
    speed: 2.4,
    dmgUnit: 0,
    dmgStructure: 0,
    rate: 0,
    range: 0.9,
    aggro: 0, // ignores units
    bounty: 2,
    field: 'wallSeeker',
    climbs: false,
    radius: 0.3,
    fuse: {
      seconds: 2.5, // docs/06 §4.5
      structureDamage: 120,
      splashStructureDamage: 60,
      unitDamage: 25,
      radius: 1.5,
    },
  },
});
