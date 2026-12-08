// @ts-check
// Heroes for S1: Tribune Calla Marro, Captain (docs/05 §5.1). S1 ships one ability: Shield Wall.
import { deepFreeze } from '../core/schema.js';

export const HEROES = deepFreeze({
  captain: {
    name: 'Tribune Calla Marro',
    title: 'Captain',
    role: 'vanguard',
    hp: 400,
    armour: 3,
    speed: 3.5,
    damage: 16, // docs/12 F2: was 18; the cleave is capped (maxTargets)
    maxTargets: 5, // docs/12 F2 (plan said 3; 5 kept bot win rates sane, DEVLOG)
    combo: {
      length: 3, // every third swing in a row is a finisher
      window: 0.45, // s after the swing's cooldown before the combo resets
      finisherMul: 1.5,
      knockback: 0.8, // tiles
      stagger: 0.5, // s before a knocked-back enemy may hit again
      recover: 0.15, // extra s after a finisher
    },
    damageType: 'slash',
    rate: 1.25,
    range: 1.5,
    arcCos: 0.6427876096865394, // cleave, 100° arc (docs/12 F2)
    radius: 0.35, // PICKED
    repairPerSecond: 30, // docs/12 F2: +50% over the docs/05 §2 baseline; repair roots the hero
    channelBreakDamage: 10, // docs/05 §6.4
    revive: { baseSeconds: 15, perNightSeconds: 2, capSeconds: 35, hpFrac: 0.5 }, // docs/05 §9
    abilities: {
      shieldWall: {
        name: 'Shield Wall',
        key: '1',
        seconds: 5,
        cooldown: 20,
        frontCos: 0.5, // 120° front arc
        reduction: 0.8,
      },
      rally: {
        // docs/12 F7: a fort-support verb, not more personal damage
        name: 'Rally',
        key: '2',
        seconds: 6,
        cooldown: 25,
        radius: 6, // towers and the keep within this many tiles of the Captain
        rateMul: 1.5,
      },
    },
  },
});
