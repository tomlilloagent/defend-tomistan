// @ts-check
// Enemy behaviour (docs/09 §5.3, docs/06 §6): a small state machine per unit —
// MOVE → ATTACK_UNIT | ATTACK_STRUCTURE | CLIMB | FUSE. Enemies follow their archetype's shared
// flow field; local aggro (staggered every 6 ticks) steers them to the hero; when the next field
// step enters a structure they attack it, climb it (raiders, damaged palisades) or light a fuse
// (sappers). Steering = field direction + separation; tile collision; no allocation.
import {
  DT,
  DX,
  DY,
  DIR_NONE,
  EV,
  TEAM,
  USTATE,
  SSTATE,
  FLAG,
  ALERT,
  MODE,
  KIND,
  BOON,
} from './constants.js';
import { damageStructure, gapNear } from './structures.js';
import { hitUnit, killUnit, fireArrow, SRC } from './combat.js';
import { nextInt } from '../core/rng.js';

/**
 * Is (x, y) inside a tile that unit i may not stand in?
 * @param {any} grid @param {Uint8Array} solid @param {number} x @param {number} y @param {number} pass
 */
function solidAt(grid, solid, x, y, pass) {
  const tx = Math.floor(x),
    ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= grid.W || ty >= grid.H) return true;
  const t = ty * grid.W + tx;
  return solid[t] === 1 && t !== pass;
}

/**
 * Integrate a unit's velocity with axis-separated tile collision.
 * @param {any} world @param {number} i @param {Uint8Array} solid @param {number} r radius
 */
export function moveUnit(world, i, solid, r) {
  const u = world.units;
  const grid = world.grid;
  const x = u.x[i],
    y = u.y[i];
  // a unit already inside a solid tile (climbed wall, perf block dropped on it) may walk out
  const cur = Math.floor(y) * grid.W + Math.floor(x);
  const pass = solid[cur] === 1 ? cur : u.passTile[i];
  const vx = u.vx[i],
    vy = u.vy[i];
  const rr = r * 0.7;
  let nx = x + vx * DT;
  if (vx !== 0) {
    const probe = nx + (vx > 0 ? r : -r);
    if (solidAt(grid, solid, probe, y - rr, pass) || solidAt(grid, solid, probe, y + rr, pass)) nx = x;
  }
  let ny = y + vy * DT;
  if (vy !== 0) {
    const probe = ny + (vy > 0 ? r : -r);
    if (solidAt(grid, solid, nx - rr, probe, pass) || solidAt(grid, solid, nx + rr, probe, pass)) ny = y;
  }
  u.x[i] = nx;
  u.y[i] = ny;
}

/**
 * Add separation from up to N neighbours (spatial hash) to unit i's velocity.
 * @param {any} world @param {number} i
 */
function separate(world, i) {
  const u = world.units;
  const sp = world.spatial;
  const st = world.rules.steering;
  const W = world.grid.W,
    H = world.grid.H;
  const x = u.x[i],
    y = u.y[i];
  const R = st.separationRadius;
  const cx = Math.floor(x),
    cy = Math.floor(y);
  let px = 0,
    py = 0,
    n = 0;
  for (let oy = -1; oy <= 1 && n < st.maxNeighbours; oy++) {
    const yy = cy + oy;
    if (yy < 0 || yy >= H) continue;
    for (let ox = -1; ox <= 1 && n < st.maxNeighbours; ox++) {
      const xx = cx + ox;
      if (xx < 0 || xx >= W) continue;
      const c = yy * W + xx;
      const end = sp.cellStart[c + 1];
      for (let k = sp.cellStart[c]; k < end; k++) {
        const j = sp.items[k];
        if (j === i) continue;
        const dx = x - u.x[j],
          dy = y - u.y[j];
        const d2 = dx * dx + dy * dy;
        if (d2 >= R * R) continue;
        if (d2 < 1e-8) {
          // exact overlap: deterministic nudge by index parity
          px += (i & 1) === 0 ? 0.5 : -0.5;
          py += (i & 2) === 0 ? 0.5 : -0.5;
        } else {
          const d = Math.sqrt(d2);
          const w = (R - d) / (R * d);
          px += dx * w;
          py += dy * w;
        }
        if (++n >= st.maxNeighbours) break;
      }
    }
  }
  u.vx[i] += px * st.separationStrength;
  u.vy[i] += py * st.separationStrength;
}

/**
 * Line of sight between two points over enemy-solid tiles (sampled every 0.25 tiles).
 * @param {any} grid @param {number} ax @param {number} ay @param {number} bx @param {number} by
 */
function clearLine(grid, ax, ay, bx, by) {
  const dx = bx - ax,
    dy = by - ay;
  const l = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.ceil(l * 4);
  for (let s = 1; s < steps; s++) {
    const f = s / steps;
    const tx = Math.floor(ax + dx * f),
      ty = Math.floor(ay + dy * f);
    if (grid.solidEnemy[ty * grid.W + tx]) return false;
  }
  return true;
}

/**
 * Distance from (x, y) to the axis-aligned box of tile t.
 * @param {number} W @param {number} t @param {number} x @param {number} y
 */
function distToTile(W, t, x, y) {
  const tx = t % W,
    ty = (t / W) | 0;
  const qx = x < tx ? tx - x : x > tx + 1 ? x - tx - 1 : 0;
  const qy = y < ty ? ty - y : y > ty + 1 ? y - ty - 1 : 0;
  return Math.sqrt(qx * qx + qy * qy);
}

/**
 * Respawn a perf-scene unit on a random spawn tile (combat stream).
 * @param {any} world @param {number} i
 */
function perfRespawn(world, i) {
  const u = world.units;
  const sp = world.mapInfo.spawns[0];
  const t = sp[nextInt(world.rng.combat, sp.length)];
  const W = world.grid.W;
  // integer draws (Smi results) so a respawn never boxes a double across a call
  u.x[i] = u.px[i] = (t % W) + 0.2 + 0.0006 * nextInt(world.rng.combat, 1000);
  u.y[i] = u.py[i] = ((t / W) | 0) + 0.2 + 0.0006 * nextInt(world.rng.combat, 1000);
}

/**
 * The sapper blast: structure damage to the touched structure, splash to structures nearby, and
 * damage to every unit within the radius, friend or foe (docs/06 §4.5). The sapper dies.
 * @param {any} world @param {number} i
 */
export function explodeSapper(world, i) {
  const u = world.units;
  const a = world.content.arch[u.arch[i]];
  const fz = a.fuse;
  const x = u.x[i],
    y = u.y[i];
  const mul = u.dmgMul[i];
  const sid = u.targetS[i];
  const structs = world.structures;
  if (sid >= 0) damageStructure(world, sid, fz.structureDamage * mul);
  const R = fz.radius;
  for (let n = 0; n < structs.length; n++) {
    const s = structs[n];
    if (n === sid || s.removed || s.state === SSTATE.RUBBLE) continue;
    const half = s.size / 2;
    const qx = Math.abs(x - s.cx) - half,
      qy = Math.abs(y - s.cy) - half;
    const ddx = qx > 0 ? qx : 0,
      ddy = qy > 0 ? qy : 0;
    if (ddx * ddx + ddy * ddy <= R * R) damageStructure(world, n, fz.splashStructureDamage * mul);
  }
  const sp = world.spatial;
  const W = world.grid.W,
    H = world.grid.H;
  const x0 = Math.max(0, Math.floor(x - R)),
    x1 = Math.min(W - 1, Math.floor(x + R));
  const y0 = Math.max(0, Math.floor(y - R)),
    y1 = Math.min(H - 1, Math.floor(y + R));
  for (let cy = y0; cy <= y1; cy++) {
    for (let cx = x0; cx <= x1; cx++) {
      const c = cy * W + cx;
      const end = sp.cellStart[c + 1];
      for (let k = sp.cellStart[c]; k < end; k++) {
        const j = sp.items[k];
        if (j === i) continue;
        const dx = u.x[j] - x,
          dy = u.y[j] - y;
        if (dx * dx + dy * dy <= R * R) hitUnit(world, j, fz.unitDamage * mul, true, SRC.BLAST, x, y);
      }
    }
  }
  world.events.push(EV.EXPLODE, i, sid, x, y, R);
  killUnit(world, i, SRC.BLAST);
}

/**
 * Begin contact with a structure: fuse, climb, or attack.
 * @param {any} world @param {number} i @param {any} a archetype @param {number} sid
 */
function contact(world, i, a, sid) {
  const u = world.units;
  const s = world.structures[sid];
  u.targetS[i] = sid;
  u.vx[i] = 0;
  u.vy[i] = 0;
  if (a.fuse) {
    u.state[i] = USTATE.FUSE;
    u.stateT[i] = a.fuse.seconds;
    world.events.push(EV.FUSE_LIT, i, sid, u.x[i], u.y[i], a.fuse.seconds);
    world.events.push(EV.ALERT, sid, ALERT.FUSE, u.x[i], u.y[i], gapNear(world, s.cx, s.cy));
    return;
  }
  const k = world.content.kinds[s.kind];
  // One climber per wall tile at a time (PICKED, docs/DEVLOG.md): the rest keep hacking at it.
  if (
    a.climbs &&
    k.climbable &&
    s.hp <= s.maxHp * world.rules.breach.climbHpFrac &&
    u.resolve(s.climber) < 0
  ) {
    s.climber = u.handle(i);
    u.state[i] = USTATE.CLIMB;
    u.stateT[i] = world.rules.breach.climbSeconds;
    world.events.push(EV.CLIMB, i, sid, u.x[i], u.y[i], 0);
    return;
  }
  u.state[i] = USTATE.ATTACK_STRUCTURE;
}

/**
 * Update every enemy for one tick.
 * @param {any} world
 */
export function updateEnemies(world) {
  const u = world.units;
  const grid = world.grid;
  const W = grid.W;
  const arch = world.content.arch;
  const fields = world.fields;
  const structs = world.structures;
  const h = world.hero;
  const hi = h.unit;
  const heroOk = hi >= 0 && !h.down && world.mode === MODE.RUN;
  const hx = heroOk ? u.x[hi] : 0,
    hy = heroOk ? u.y[hi] : 0;
  const every = world.rules.steering.targetingEveryTicks;
  const kc = world.mapInfo.keepCentre;
  const perf = world.mode === MODE.PERF;
  const hw = u.highWater;
  const tick = world.tick;
  for (let i = 0; i < hw; i++) {
    if (!u.alive[i] || u.dead[i] || u.team[i] !== TEAM.ENEMY) continue;
    const a = arch[u.arch[i]];
    u.hitT[i] += DT;
    if (u.cooldown[i] > 0) u.cooldown[i] -= DT;
    if (u.bleed[i] > 0) {
      u.bleedT[i] -= DT;
      if (u.bleedT[i] <= 0) u.bleed[i] = 0;
    }
    let st = u.state[i];
    const x = u.x[i],
      y = u.y[i];

    // Burning Pitch: attackers of a wall or gate burn, in half-second ticks
    if (st === USTATE.ATTACK_STRUCTURE && world.boons[BOON.BURNING_PITCH] && (i + tick) % 15 === 0) {
      const s = structs[u.targetS[i]];
      if (s && !s.removed && s.state !== SSTATE.RUBBLE && s.kind !== KIND.KEEP && s.kind !== KIND.TOWER) {
        const bp = world.content.boons[BOON.BURNING_PITCH];
        const dps = s.hp < s.maxHp * 0.5 ? bp.dpsLow : bp.dps;
        world.events.push(EV.BURN, i, 0, x, y, 0);
        hitUnit(world, i, dps * 0.5, true, SRC.FIRE, s.cx, s.cy);
        if (u.dead[i]) continue;
      }
    }

    // --- local aggro (staggered): the hero is the only living target in S1
    if (a.aggro > 0 && (i + tick) % every === 0 && st !== USTATE.CLIMB && st !== USTATE.FUSE) {
      if (heroOk) {
        const dx = hx - x,
          dy = hy - y;
        const d2 = dx * dx + dy * dy;
        if (u.target[i] >= 0) {
          const lim = a.aggro * 1.5;
          if (d2 > lim * lim || !clearLine(grid, x, y, hx, hy)) u.target[i] = -1;
        } else if (d2 <= a.aggro * a.aggro && clearLine(grid, x, y, hx, hy)) {
          u.target[i] = u.handle(hi);
          if (st === USTATE.ATTACK_STRUCTURE) st = USTATE.MOVE;
        }
      } else u.target[i] = -1;
      // re-check structure contact so a redirected field or a newly climbable palisade applies
      if (st === USTATE.ATTACK_STRUCTURE) st = USTATE.MOVE;
      u.state[i] = st;
    }
    if (!heroOk && u.target[i] >= 0) u.target[i] = -1;

    u.vx[i] = 0;
    u.vy[i] = 0;

    if (st === USTATE.MOVE) {
      if (u.target[i] >= 0) {
        // chase the hero
        const dx = hx - x,
          dy = hy - y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= a.range) {
          u.state[i] = USTATE.ATTACK_UNIT;
          if (d > 1e-4) {
            u.fx[i] = dx / d;
            u.fy[i] = dy / d;
          }
        } else {
          u.fx[i] = dx / d;
          u.fy[i] = dy / d;
          u.vx[i] = u.fx[i] * a.speed;
          u.vy[i] = u.fy[i] * a.speed;
        }
      } else {
        const t = Math.floor(y) * W + Math.floor(x);
        if (u.passTile[i] >= 0 && t !== u.passTile[i]) u.passTile[i] = -1;
        if (perf) {
          // the keep is solid: a perf body that reaches it respawns at an edge
          const kx = x - kc.x,
            ky = y - kc.y;
          if (kx * kx + ky * ky < 2.9) {
            perfRespawn(world, i);
            continue;
          }
        }
        // a group keeps its leader's pace while near it (docs/06 §6.3: columns read as columns)
        let speed = a.speed;
        const lh = u.leader[i];
        if (lh >= 0) {
          const li = u.resolve(lh);
          if (li >= 0 && li !== i) {
            const ldx = u.x[li] - x,
              ldy = u.y[li] - y;
            const ls = arch[u.arch[li]].speed;
            if (ls < speed && ldx * ldx + ldy * ldy < 16) speed = ls;
          } else if (li < 0) u.leader[i] = -1;
        }
        const f = fields[a.field];
        const d = f.dir[t];
        let tx, ty;
        if (d === DIR_NONE) {
          tx = kc.x;
          ty = kc.y;
        } else {
          const nt = t + DX[d] + DY[d] * W;
          if (grid.solidEnemy[nt] && nt !== u.passTile[i] && !perf) {
            const sid = grid.building[nt];
            if (sid >= 0 && distToTile(W, nt, x, y) <= a.radius + 0.12) {
              contact(world, i, a, sid);
              st = u.state[i];
              if (st !== USTATE.MOVE) {
                // face the structure
                const fx = (nt % W) + 0.5 - x,
                  fy = ((nt / W) | 0) + 0.5 - y;
                const fl = Math.sqrt(fx * fx + fy * fy);
                if (fl > 1e-4) {
                  u.fx[i] = fx / fl;
                  u.fy[i] = fy / fl;
                }
              }
            }
          }
          tx = (nt % W) + 0.5;
          ty = ((nt / W) | 0) + 0.5;
        }
        if (st === USTATE.MOVE) {
          const dx = tx - x,
            dy = ty - y;
          const l = Math.sqrt(dx * dx + dy * dy);
          if (l > 1e-4) {
            u.fx[i] = dx / l;
            u.fy[i] = dy / l;
            u.vx[i] = u.fx[i] * speed;
            u.vy[i] = u.fy[i] * speed;
          }
        }
      }
    } else if (st === USTATE.ATTACK_UNIT) {
      if (!heroOk || u.target[i] < 0) {
        u.state[i] = USTATE.MOVE;
      } else {
        const dx = hx - x,
          dy = hy - y;
        const d2 = dx * dx + dy * dy;
        const lim = a.range * 1.25;
        if (d2 > lim * lim) u.state[i] = USTATE.MOVE;
        else {
          const d = Math.sqrt(d2);
          if (d > 1e-4) {
            u.fx[i] = dx / d;
            u.fy[i] = dy / d;
          }
          if (u.cooldown[i] <= 0) {
            if (a.ranged) fireArrow(world, i, hi, a.dmgUnit * u.dmgMul[i]);
            else hitUnit(world, hi, a.dmgUnit * u.dmgMul[i], false, SRC.ENEMY, x, y);
            u.cooldown[i] = 1 / a.rate;
          }
        }
      }
    } else if (st === USTATE.ATTACK_STRUCTURE) {
      const s = structs[u.targetS[i]];
      if (!s || s.removed || s.state === SSTATE.RUBBLE) {
        u.state[i] = USTATE.MOVE;
        u.targetS[i] = -1;
      } else if (u.cooldown[i] <= 0) {
        damageStructure(world, s.id, a.dmgStructure * u.dmgMul[i]);
        u.cooldown[i] = 1 / a.rate;
      }
    } else if (st === USTATE.CLIMB) {
      const s = structs[u.targetS[i]];
      if (!s || s.removed || s.state === SSTATE.RUBBLE) {
        u.state[i] = USTATE.MOVE;
        u.targetS[i] = -1;
      } else {
        u.stateT[i] -= DT;
        if (u.stateT[i] <= 0) {
          // over the wall: land on the far side if it is free, else on the wall tile itself
          const wt = s.y * W + s.x;
          const d = fields[a.field].dir[wt];
          const dest = d === DIR_NONE ? -1 : wt + DX[d] + DY[d] * W;
          if (dest >= 0 && !grid.solidEnemy[dest]) {
            u.x[i] = (dest % W) + 0.5;
            u.y[i] = ((dest / W) | 0) + 0.5;
          } else {
            u.x[i] = s.cx;
            u.y[i] = s.cy;
            u.passTile[i] = wt;
          }
          u.state[i] = USTATE.MOVE;
          u.targetS[i] = -1;
          s.climber = -1;
        }
      }
    } else if (st === USTATE.FUSE) {
      u.stateT[i] -= DT;
      if (u.stateT[i] <= 0) {
        explodeSapper(world, i);
        continue;
      }
    }

    if (u.state[i] === USTATE.MOVE || u.state[i] === USTATE.ATTACK_UNIT) separate(world, i);
    if (u.vx[i] !== 0 || u.vy[i] !== 0) moveUnit(world, i, grid.solidEnemy, a.radius);

    // first enemy through a gap's wall line → breach alert
    if (!u.inside[i] && !perf) {
      const t = Math.floor(u.y[i]) * W + Math.floor(u.x[i]);
      if (grid.flags[t] & FLAG.INSIDE) {
        u.inside[i] = 1;
        const g = gapNear(world, u.x[i], u.y[i]);
        const r = u.route[i];
        const key = g > 0 ? g : r + 1;
        if (!world.gapBreached[key]) {
          world.gapBreached[key] = 1;
          world.events.push(EV.ALERT, -1, ALERT.GAP_BREACHED, u.x[i], u.y[i], g);
        }
      }
    }
  }
}
