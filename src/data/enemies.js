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
  goblinArcher: {
    // docs/06 §4.3: shoots from 6 tiles, cannot shoot through structures, stops still to shoot
    name: 'Goblin Bowman',
    cost: 5,
    hp: 25,
    armour: 0,
    speed: 2.6,
    dmgUnit: 5,
    dmgStructure: 1,
    rate: 0.7,
    range: 6,
    aggro: 6, // PICKED: a Bowman looks for a target at its shooting range
    bounty: 1,
    field: 'keep',
    climbs: false,
    radius: 0.26,
    ranged: true,
  },
  orc: {
    // docs/06 §4.4: walks in a column, soaks damage, leads its group
    name: 'Orc Shieldman',
    cost: 10,
    hp: 90,
    armour: 3,
    speed: 1.8,
    dmgUnit: 10,
    dmgStructure: 8,
    rate: 0.8,
    range: 1.0,
    aggro: 2, // docs/06 §4.4: attacks units within 2 tiles
    bounty: 2,
    field: 'keep',
    climbs: false,
    radius: 0.4,
    heavy: true, // resists knockback; leads its group (docs/06 §6.3)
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
