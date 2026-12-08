// @ts-check
// Global sim rules and tuning numbers for S1. Numbers owned by design docs are quoted with their
// source; numbers picked for S1 (not in any doc) are marked PICKED and logged in docs/DEVLOG.md.
import { deepFreeze } from '../core/schema.js';

export const RULES = deepFreeze({
  tickHz: 30, // docs/09 §3.2
  unitCap: 1024, // docs/09 §3.5
  projectileCap: 1024, // docs/09 §5.4
  eventCap: 4096, // PICKED: event ring capacity per frame
  map: {
    buildRadius: 10.5, // docs/04 §2.1 "about 10 tiles" (Euclidean from the keep centre, PICKED 10.5)
  },
  terrainCost: {
    // Base move cost per tile, in tenths (10 = one plain tile). PICKED.
    grass: 10,
    forest: 14,
  },
  breach: {
    // docs/09 §5.2: breach cost = ceil(HP / REF_DPS) × MOVE_COST_PER_SECOND. Both PICKED.
    refDps: 10,
    moveCostPerSecond: 28, // ≈ goblin speed 2.8 tiles/s × 10 cost units per tile
    wallSeekerMul: 0.1, // PICKED: structures cost 10% of their breach cost for wall-seekers
    climbHpFrac: 0.5, // docs/04 §5.3: palisades at ≤ 50% HP are climbable
    climbSeconds: 1.5, // docs/06 §4.2
    hpBucketFrac: 0.1, // docs/09 §5.2: fields re-dirty when a structure crosses a 10% HP bucket
  },
  run: {
    nights: 7, // docs/07 §4 MVP night table (docs/12 F4)
    // Supplies: S1's single currency (playtest change, DEVLOG 2026-12-08). Start = docs/03 §2.1
    // Humans' 160 wood + 60 stone; gold had no use in S1.
    startSupplies: 220,
    // PICKED: S1 has no workers or income buildings, so each dawn pays a flat stipend, plus the
    // night's kill bounties (enemies.bounty) as loot.
    dawnSupplies: 80,
  },
  dawn: {
    keepHeal: 50, // docs/01 §7.2
  },
  costs: {
    rebuildFrac: 0.5, // docs/03 §8.2 (rounded up)
    demolishRefundFrac: 0.5, // docs/03 §8.3 (undo on the same day refunds in full)
  },
  scaling: {
    hpPerNight: 0.08, // docs/06 §7
    dmgPerNight: 0.04, // docs/06 §7
  },
  crowned: {
    // docs/06 §4.1: ×2 HP, +20% damage; the chest the hero must fetch (docs/12 F7)
    hpMul: 2,
    dmgMul: 1.2,
    chestValue: 20,
    chestSeconds: 25, // a chest left on the ground vanishes (and the night may end) after this
    pickupRange: 0.9,
  },
  alerts: {
    cooldownSeconds: 4, // PICKED: per-structure alert cooldown
  },
  steering: {
    separationRadius: 0.5, // PICKED (tiles)
    maxNeighbours: 6, // docs/09 §5.3
    separationStrength: 2.0, // PICKED
    targetingEveryTicks: 6, // docs/09 §5.3 (every 0.2 s, staggered)
    towerRetargetTicks: 3, // docs/09 §5.6 (10 Hz)
  },
  combat: {
    minDamage: 1, // docs/05 §4: max(1, damage − armour)
    projectileSpeed: 14, // PICKED: tiles per second, for homing flight time
    arrowSpeed: 11, // PICKED: enemy Bowman arrows (a little slower, so they read)
  },
});
