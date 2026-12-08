// @ts-check
// Damage to units, deaths, auto-firing towers and the keep, and homing projectiles
// (docs/09 §5.4, §5.6). Damage: max(minDamage, raw − armour); explosive ignores armour.
import { DT, EV, TEAM, SSTATE, KIND, FIELD, USTATE, BOON } from './constants.js';
import { dropChest } from './phases.js';

export const SRC = Object.freeze({ TOWER: 1, KEEP: 2, HERO: 3, ENEMY: 4, BLAST: 5, FIRE: 6 });

/**
 * Damage the hero takes after armour: Shield Wall reduces hits from the front arc.
 * @param {any} world @param {number} i @param {number} dmg @param {number} sx @param {number} sy
 */
function heroIncoming(world, i, dmg, sx, sy) {
  const h = world.hero;
  if (h.shieldT > 0) {
    const u = world.units;
    const ab = world.content.hero.abilities.shieldWall;
    const dx = sx - u.x[i],
      dy = sy - u.y[i];
    const l = Math.sqrt(dx * dx + dy * dy);
    if (l < 1e-4 || (dx * u.fx[i] + dy * u.fy[i]) / l >= ab.frontCos) dmg *= 1 - ab.reduction;
  }
  return dmg;
}

/**
 * Apply a hit to a unit.
 * @param {any} world @param {number} i unit index @param {number} raw @param {boolean} explosive
 * @param {number} src SRC kind @param {number} sx source x @param {number} sy source y
 * @returns {number} damage dealt
 */
export function hitUnit(world, i, raw, explosive, src, sx, sy) {
  const u = world.units;
  if (!u.alive[i] || u.dead[i]) return 0;
  const h = world.hero;
  const isHero = i === h.unit;
  if (isHero && h.down) return 0;
  const a = world.content.arch[u.arch[i]];
  let dmg = explosive ? raw : raw - a.armour;
  const minD = world.rules.combat.minDamage;
  if (dmg < minD) dmg = minD;
  if (isHero) {
    dmg = heroIncoming(world, i, dmg, sx, sy);
    if (dmg >= world.content.hero.channelBreakDamage) h.repairOn = false; // big hits break the channel
  }
  u.hp[i] -= dmg;
  u.hitT[i] = 0;
  world.events.push(EV.DAMAGE, i, src, u.x[i], u.y[i], dmg);
  if (u.hp[i] <= 0) {
    if (isHero) heroFall(world);
    else killUnit(world, i, src);
  }
  return dmg;
}

/** @param {any} world */
export function heroFall(world) {
  const h = world.hero;
  const u = world.units;
  const i = h.unit;
  const rv = world.content.hero.revive;
  u.hp[i] = 0;
  u.state[i] = USTATE.DOWN;
  u.vx[i] = 0;
  u.vy[i] = 0;
  h.down = true;
  h.repairOn = false;
  h.shieldT = 0;
  const t = rv.baseSeconds + rv.perNightSeconds * world.night;
  h.downT = t > rv.capSeconds ? rv.capSeconds : t;
  if (world.boons[BOON.SECOND_WIND]) h.downT *= world.content.boons[BOON.SECOND_WIND].reviveMul;
  world.nightStats.heroFalls++;
  world.events.push(EV.HERO_FELL, i, 0, u.x[i], u.y[i], h.downT);
}

/**
 * Kill a (non-hero) unit. The slot is freed at the end of the tick.
 * @param {any} world @param {number} i @param {number} src
 */
export function killUnit(world, i, src) {
  const u = world.units;
  if (u.dead[i]) return;
  u.dead[i] = 1;
  u.hp[i] = 0;
  if (u.team[i] === TEAM.ENEMY) {
    world.enemiesAlive--;
    const ns = world.nightStats;
    ns.kills++;
    if (src === SRC.TOWER) ns.killsTower++;
    else if (src === SRC.KEEP) ns.killsKeep++;
    else if (src === SRC.HERO) ns.killsHero++;
    else if (src === SRC.BLAST) ns.killsBlast++;
    else if (src === SRC.FIRE) ns.burned++;
    if (src !== SRC.BLAST) world.loot += world.content.arch[u.arch[i]].bounty;
    if (u.inside[i] && world.boons[BOON.OPEN_GATES])
      world.loot += world.content.boons[BOON.OPEN_GATES].lootInside;
    if (u.crowned[i]) dropChest(world, u.x[i], u.y[i]);
  }
  world.events.push(EV.DEATH, i, u.arch[i], u.x[i], u.y[i], src);
}

/** Release slots of units that died this tick. @param {any} world */
export function sweepDead(world) {
  const u = world.units;
  const hw = u.highWater;
  for (let i = 0; i < hw; i++) if (u.alive[i] && u.dead[i]) u.release(i);
}

/**
 * Lowest keep-field distance enemy within range of (cx, cy) (policy `first`, docs/04 §5.5).
 * Ties go to the lower unit index. Returns unit index or -1.
 * @param {any} world @param {number} cx @param {number} cy @param {number} range
 */
export function findFirstTarget(world, cx, cy, range) {
  const u = world.units;
  const sp = world.spatial;
  const W = world.grid.W,
    H = world.grid.H;
  const dist = world.fields[FIELD.KEEP].dist;
  const r2 = range * range;
  let x0 = Math.floor(cx - range),
    x1 = Math.floor(cx + range),
    y0 = Math.floor(cy - range),
    y1 = Math.floor(cy + range);
  if (x0 < 0) x0 = 0;
  if (y0 < 0) y0 = 0;
  if (x1 >= W) x1 = W - 1;
  if (y1 >= H) y1 = H - 1;
  let best = -1,
    bestKey = 0x7fffffff;
  for (let cy2 = y0; cy2 <= y1; cy2++) {
    for (let cx2 = x0; cx2 <= x1; cx2++) {
      const c = cy2 * W + cx2;
      const end = sp.cellStart[c + 1];
      for (let k = sp.cellStart[c]; k < end; k++) {
        const j = sp.items[k];
        if (u.team[j] !== TEAM.ENEMY || u.dead[j]) continue;
        const dx = u.x[j] - cx,
          dy = u.y[j] - cy;
        if (dx * dx + dy * dy > r2) continue;
        const key = dist[c];
        if (key < bestKey || (key === bestKey && j < best)) {
          bestKey = key;
          best = j;
        }
      }
    }
  }
  return best;
}

/**
 * Towers and the keep: retarget at 10 Hz (staggered), fire homing shots on cooldown.
 * @param {any} world
 */
export function updateShooters(world) {
  const u = world.units;
  const structs = world.structures;
  const shooters = world.shooters;
  const kinds = world.content.kinds;
  const every = world.rules.steering.towerRetargetTicks;
  // Echoing Horn: the first seconds of the night fire faster
  let echo = false,
    echoMul = 1;
  if (world.boons[BOON.ECHOING_HORN]) {
    const eh = world.content.boons[BOON.ECHOING_HORN];
    echo = world.nightStats.ticks * DT < eh.seconds;
    echoMul = eh.rateMul;
  }
  // Rally (docs/12 F7): towers and the keep near the Captain fire faster while it lasts
  const h = world.hero;
  const rally = h.rallyT > 0 && !h.down && h.unit >= 0;
  const rl = world.content.hero.abilities.rally;
  const rx = rally ? world.units.x[h.unit] : 0,
    ry = rally ? world.units.y[h.unit] : 0;
  for (let n = 0; n < shooters.length; n++) {
    const s = structs[shooters[n]];
    if (s.removed || s.state === SSTATE.RUBBLE) continue;
    const atk = kinds[s.kind].attack;
    s.cd -= DT;
    const r = atk.range;
    let ti = u.resolve(s.target);
    if (ti >= 0) {
      const dx = u.x[ti] - s.cx,
        dy = u.y[ti] - s.cy;
      if (dx * dx + dy * dy > r * r) ti = -1;
    }
    if (ti < 0 || (world.tick + s.id) % every === 0) {
      ti = findFirstTarget(world, s.cx, s.cy, r);
      s.target = ti >= 0 ? u.handle(ti) : -1;
    }
    if (s.cd <= 0) {
      if (ti >= 0) {
        fireProjectile(world, s, ti, atk.damage * towerDamageMul(world, s, ti));
        let rate = echo ? atk.rate * echoMul : atk.rate;
        if (rally) {
          const dx = s.cx - rx,
            dy = s.cy - ry;
          if (dx * dx + dy * dy <= rl.radius * rl.radius) rate *= rl.rateMul;
        }
        s.cd += 1 / rate;
        if (s.cd < 0) s.cd = 1 / rate;
      } else s.cd = 0;
    }
  }
}

/**
 * Boon multipliers on a tower or keep shot: Open Gates (near a gate) and Thousand Cuts (Bleed).
 * @param {any} world @param {any} s structure @param {number} ti target unit
 */
export function towerDamageMul(world, s, ti) {
  let m = 1;
  const B = world.content.boons;
  if (world.boons[BOON.THOUSAND_CUTS]) m *= 1 + world.units.bleed[ti] * B[BOON.THOUSAND_CUTS].perStack;
  if (
    world.boons[BOON.OPEN_GATES] &&
    s.kind !== KIND.KEEP &&
    nearGate(world, s, B[BOON.OPEN_GATES].towerRange)
  )
    m *= B[BOON.OPEN_GATES].towerMul;
  return m;
}

/**
 * Is a (non-rubble) gate within r tiles (Chebyshev) of structure s?
 * @param {any} world @param {any} s @param {number} r
 */
function nearGate(world, s, r) {
  const g = world.grid;
  for (let dy = -r; dy <= r; dy++) {
    const y = s.y + dy;
    if (y < 0 || y >= g.H) continue;
    for (let dx = -r; dx <= r; dx++) {
      const x = s.x + dx;
      if (x < 0 || x >= g.W) continue;
      const sid = g.building[y * g.W + x];
      if (sid < 0) continue;
      const o = world.structures[sid];
      if (o.kind === KIND.GATE && o.state !== SSTATE.RUBBLE) return true;
    }
  }
  return false;
}

/**
 * Ricochet (docs/08 §4.1): the nearest living enemy within r of (x, y), other than `not`.
 * @param {any} world @param {number} x @param {number} y @param {number} r @param {number} not
 */
function nearestEnemy(world, x, y, r, not) {
  const u = world.units;
  const sp = world.spatial;
  const W = world.grid.W,
    H = world.grid.H;
  const x0 = Math.max(0, Math.floor(x - r)),
    x1 = Math.min(W - 1, Math.floor(x + r));
  const y0 = Math.max(0, Math.floor(y - r)),
    y1 = Math.min(H - 1, Math.floor(y + r));
  let best = -1,
    bestD = r * r;
  for (let cy = y0; cy <= y1; cy++)
    for (let cx = x0; cx <= x1; cx++) {
      const c = cy * W + cx;
      const end = sp.cellStart[c + 1];
      for (let k = sp.cellStart[c]; k < end; k++) {
        const j = sp.items[k];
        if (j === not || u.team[j] !== TEAM.ENEMY || u.dead[j] || !u.alive[j]) continue;
        const dx = u.x[j] - x,
          dy = u.y[j] - y;
        const d = dx * dx + dy * dy;
        if (d < bestD || (d === bestD && j < best)) {
          bestD = d;
          best = j;
        }
      }
    }
  return best;
}

/**
 * Spawn a Ricochet bolt from the dead target's position to unit nj (projectile kind 3).
 * @param {any} world @param {number} k source projectile @param {number} from unit @param {number} nj
 * @param {number} dmg
 */
function bounce(world, k, from, nj, dmg) {
  const p = world.proj;
  const q = p.pool.alloc();
  if (q < 0) return;
  const u = world.units;
  p.x[q] = p.px[q] = p.sx[q] = u.x[from];
  p.y[q] = p.py[q] = p.sy[q] = u.y[from];
  p.tx[q] = u.x[nj];
  p.ty[q] = u.y[nj];
  p.target[q] = u.handle(nj);
  p.t[q] = 0;
  const dx = u.x[nj] - u.x[from],
    dy = u.y[nj] - u.y[from];
  const fl = Math.sqrt(dx * dx + dy * dy) / world.rules.combat.projectileSpeed;
  p.flight[q] = fl < 0.05 ? 0.05 : fl;
  p.dmg[q] = dmg;
  p.src[q] = p.src[k];
  p.kind[q] = 3;
  world.nightStats.ricochets++;
  world.events.push(EV.FIRE, p.src[k], q, u.x[from], u.y[from], 1);
}

/**
 * @param {any} world @param {any} s structure @param {number} ti target unit @param {number} dmg
 */
function fireProjectile(world, s, ti, dmg) {
  const p = world.proj;
  const k = p.pool.alloc();
  if (k < 0) return;
  const u = world.units;
  p.x[k] = p.px[k] = p.sx[k] = s.cx;
  p.y[k] = p.py[k] = p.sy[k] = s.cy;
  p.tx[k] = u.x[ti];
  p.ty[k] = u.y[ti];
  p.target[k] = u.handle(ti);
  p.t[k] = 0;
  const dx = u.x[ti] - s.cx,
    dy = u.y[ti] - s.cy;
  const fl = Math.sqrt(dx * dx + dy * dy) / world.rules.combat.projectileSpeed;
  p.flight[k] = fl < 0.05 ? 0.05 : fl;
  p.dmg[k] = dmg;
  p.src[k] = s.id;
  p.kind[k] = s.kind === KIND.KEEP ? 1 : 0;
  world.events.push(EV.FIRE, s.id, k, s.cx, s.cy, 0);
}

/**
 * An enemy Bowman's arrow (docs/06 §4.3): homing on unit ti, projectile kind 2. FIRE has a = -2.
 * @param {any} world @param {number} i shooter @param {number} ti target unit @param {number} dmg
 */
export function fireArrow(world, i, ti, dmg) {
  const p = world.proj;
  const k = p.pool.alloc();
  if (k < 0) return;
  const u = world.units;
  p.x[k] = p.px[k] = p.sx[k] = u.x[i];
  p.y[k] = p.py[k] = p.sy[k] = u.y[i];
  p.tx[k] = u.x[ti];
  p.ty[k] = u.y[ti];
  p.target[k] = u.handle(ti);
  p.t[k] = 0;
  const dx = u.x[ti] - u.x[i],
    dy = u.y[ti] - u.y[i];
  const fl = Math.sqrt(dx * dx + dy * dy) / world.rules.combat.arrowSpeed;
  p.flight[k] = fl < 0.05 ? 0.05 : fl;
  p.dmg[k] = dmg;
  p.src[k] = -1;
  p.kind[k] = 2;
  world.events.push(EV.FIRE, -2, k, u.x[i], u.y[i], 0);
}

/** projectile kind → damage source (3 = a Ricochet bounce, which never bounces again) */
const PROJ_SRC = [SRC.TOWER, SRC.KEEP, SRC.ENEMY, SRC.TOWER];

/** @param {any} world */
export function updateProjectiles(world) {
  const p = world.proj;
  const u = world.units;
  const hw = p.highWater;
  for (let k = 0; k < hw; k++) {
    if (!p.alive[k]) continue;
    p.px[k] = p.x[k];
    p.py[k] = p.y[k];
    p.t[k] += DT;
    const ti = u.resolve(p.target[k]);
    if (ti >= 0) {
      p.tx[k] = u.x[ti];
      p.ty[k] = u.y[ti];
    }
    let f = p.t[k] / p.flight[k];
    if (f > 1) f = 1;
    p.x[k] = p.sx[k] + (p.tx[k] - p.sx[k]) * f;
    p.y[k] = p.sy[k] + (p.ty[k] - p.sy[k]) * f;
    if (f >= 1) {
      if (ti >= 0) {
        hitUnit(world, ti, p.dmg[k], false, PROJ_SRC[p.kind[k]], p.sx[k], p.sy[k]);
        if (u.dead[ti] && p.kind[k] === 0 && world.boons[BOON.RICOCHET]) {
          const rc = world.content.boons[BOON.RICOCHET];
          const nj = nearestEnemy(world, u.x[ti], u.y[ti], rc.range, ti);
          if (nj >= 0) bounce(world, k, ti, nj, p.dmg[k] * rc.frac);
        }
      }
      world.events.push(EV.IMPACT, k, 0, p.x[k], p.y[k], 0);
      p.pool.release(k);
    }
  }
}
