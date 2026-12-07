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
    damage: 18,
    damageType: 'slash',
    rate: 1.25,
    range: 1.5,
    arcCos: 0.7071067811865476, // cleave, 90° arc
    radius: 0.35, // PICKED
    repairPerSecond: 20, // Vanguard baseline (docs/05 §2)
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
    },
  },
});
