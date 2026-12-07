// @ts-check
// The fixed 30 Hz step (docs/09 §5.7). Order is fixed and tested.
import { PHASE, FIELD } from './constants.js';
import { applyCommand } from './applyCommands.js';
import { updateDirector, checkNightEnd } from './phases.js';
import { computeWorldField } from './fields.js';
import { traceAll } from './pathLines.js';
import { updateEnemies } from './enemyAi.js';
import { updateHero } from './hero.js';
import { updateShooters, updateProjectiles, sweepDead } from './combat.js';

const MAX_FIELDS_PER_NIGHT_TICK = 2;

/**
 * Recompute dirty flow fields. DAY: all at once, then re-trace path lines (live preview).
 * NIGHT / perf: at most 2 per tick, round-robin (docs/09 §5.2).
 * @param {any} world
 */
function updateFields(world) {
  if (world.fieldDirty === 0) return;
  const nf = world.fields.length;
  const budget = world.phase === PHASE.DAY ? nf : MAX_FIELDS_PER_NIGHT_TICK;
  let done = 0;
  for (let k = 0; k < nf && done < budget; k++) {
    const f = (world.fieldRR + k) % nf;
    if (world.fieldDirty & (1 << f)) {
      computeWorldField(world, f);
      world.fieldDirty &= ~(1 << f);
      done++;
      if (f === FIELD.KEEP || f === FIELD.SEEK) world.linesDirty = true;
    }
  }
  world.fieldRR = (world.fieldRR + done) % nf;
  if (world.phase === PHASE.DAY && world.linesDirty) {
    traceAll(world);
    world.linesDirty = false;
  }
}

/**
 * Advance the world by one fixed tick.
 * @param {any} world
 */
export function step(world) {
  const u = world.units;
  const hw = u.highWater;
  // 13. prev ← curr (for render interpolation)
  u.px.set(u.x);
  u.py.set(u.y);

  // 1. commands
  const inbox = world.inbox;
  for (let k = 0; k < inbox.length; k++) applyCommand(world, inbox[k]);
  inbox.length = 0;

  const phase = world.phase;
  const active = phase === PHASE.NIGHT || phase === PHASE.PERF;

  // 2. phase logic: spawn director
  if (phase === PHASE.NIGHT) updateDirector(world);

  // 3. dirty flow fields
  updateFields(world);

  // 4. spatial hash
  world.spatial.rebuild(u.alive, u.dead, u.x, u.y, hw > 0 ? u.highWater : 0);

  if (active) {
    // 6–7. hero, enemies (targeting → steer → integrate → attacks, fuses), towers
    updateHero(world);
    updateEnemies(world);
    if (phase === PHASE.NIGHT) {
      updateShooters(world);
      // 8–9. projectiles → damage
      updateProjectiles(world);
    }
    // 11. deaths
    sweepDead(world);
    if (phase === PHASE.NIGHT) checkNightEnd(world);
  } else updateHero(world);

  // 14. tick++
  world.tick++;
}
