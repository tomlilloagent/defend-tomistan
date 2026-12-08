// @ts-check
// Deterministic state hash for golden replays and divergence checks (docs/09 §12.6).
import { Hasher } from '../core/hash.js';

/**
 * Hash everything that defines the simulation state.
 * @param {any} world
 * @returns {string}
 */
export function hashState(world) {
  const h = new Hasher();
  h.num(world.tick);
  h.num(world.phase);
  h.num(world.night);
  h.num(world.supplies);
  h.num(world.loot);
  h.num(world.rerolls);
  h.num(world.enemiesAlive);
  const u = world.units;
  const n = u.highWater;
  h.array(u.alive, n);
  h.array(u.arch, n);
  h.array(u.x, n);
  h.array(u.y, n);
  h.array(u.hp, n);
  h.array(u.state, n);
  h.array(u.stateT, n);
  h.array(u.target, n);
  h.array(u.targetS, n);
  h.array(u.cooldown, n);
  h.array(u.leader, n);
  const p = world.proj;
  h.array(p.alive, p.highWater);
  h.array(p.x, p.highWater);
  h.array(p.y, p.highWater);
  for (let k = 0; k < world.structures.length; k++) {
    const s = world.structures[k];
    h.num(s.kind);
    h.num(s.x);
    h.num(s.y);
    h.num(s.hp);
    h.num(s.state);
    h.num(s.removed ? 1 : 0);
    h.num(s.cd);
    h.num(s.climber);
  }
  const hero = world.hero;
  h.num(hero.shieldT);
  h.num(hero.shieldCd);
  h.num(hero.attackCd);
  h.num(hero.downT);
  h.array(world.rng.waves.s);
  h.array(world.rng.combat.s);
  h.array(world.rng.drafts.s);
  h.array(world.boons);
  h.array(u.bleed, n);
  h.array(u.crowned, n);
  h.array(world.chests.t);
  h.num(hero.rallyT);
  h.num(hero.rallyCd);
  for (let f = 0; f < world.fields.length; f++) h.array(world.fields[f].dist);
  h.array(world.grid.flags);
  return h.hex();
}
