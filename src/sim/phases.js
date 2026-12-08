// @ts-check
// Phases (docs/09 §6.1): DAY ─soundHorn→ NIGHT ─cleared→ DAWN ─continue→ DAY(n+1);
// final night cleared → VICTORY; keep HP 0 → DEFEAT. The night director pops a fixed spawn plan
// by tick. Allocation happens only at phase transitions, never per tick.
import { DT, EV, PHASE, TEAM, USTATE, SSTATE, KIND, TICK_HZ, ALERT } from './constants.js';
import { nextFloat, nextInt } from '../core/rng.js';
import { restoreStructure, markFieldsDirty } from './structures.js';
import { resetHero } from './hero.js';
import { planNight, offerThreat } from './waves.js';
import { offerDraft } from './boons.js';
import { BOON } from './constants.js';

/** @returns {any} */
export function createNightStats() {
  return {
    night: 0,
    spawned: 0,
    planned: 0,
    kills: 0,
    killsTower: 0,
    killsKeep: 0,
    killsHero: 0,
    killsBlast: 0,
    structuresLost: 0,
    keepDamage: 0,
    heroFalls: 0,
    repaired: 0,
    peakEnemies: 0,
    ticks: 0,
    quartermaster: 0,
    burned: 0,
    ricochets: 0,
    chests: 0,
    chestsLost: 0,
  };
}

/** @param {any} ns */
function resetNightStats(ns) {
  for (const k of Object.keys(ns)) ns[k] = 0;
}

/**
 * Plan tonight (DAY start): the generator's standard plan. The threat draft may replace it.
 * @param {any} world
 */
export function planTonight(world) {
  world.tonight = planNight(world, world.night);
}

/**
 * Build the night's spawn plan from `world.tonight`: groups are spread evenly over the spawn
 * window in plan order, with tick jitter from the `waves` stream; a group's members follow each
 * other 4 ticks apart, leaders first.
 * @param {any} world
 */
export function buildPlan(world) {
  const def = world.content.nights[world.night - 1];
  const plan = world.tonight;
  const T = world.content.templates;
  /** @type {{t:number, r:number, a:number, g:number, seq:number}[]} */
  const entries = [];
  const windowTicks = Math.round(def.spawnWindow * TICK_HZ);
  const G = plan.groups.length;
  let seq = 0;
  for (let g = 0; g < G; g++) {
    const grp = plan.groups[g];
    const members = T[grp.t].members;
    const base = Math.floor((windowTicks * (g + 0.5)) / G);
    const jitter = nextInt(world.rng.waves, 13) - 6;
    for (let m = 0; m < members.length; m++) {
      let t = base + jitter + m * 4;
      if (t < 0) t = 0;
      entries.push({ t, r: grp.r, a: members[m], g, seq: seq++ });
    }
  }
  entries.sort((p, q) => p.t - q.t || p.seq - q.seq);
  const n = entries.length;
  const d = world.director;
  d.t = new Int32Array(n);
  d.route = new Uint8Array(n);
  d.arch = new Uint8Array(n);
  d.group = new Int16Array(n);
  d.leader = new Int32Array(G).fill(-1);
  for (let k = 0; k < n; k++) {
    d.t[k] = entries[k].t;
    d.route[k] = entries[k].r;
    d.arch[k] = entries[k].a;
    d.group[k] = entries[k].g;
  }
  // Crowned elites (docs/06 §4.1): chosen after the plan, never a sapper
  d.crowned = new Uint8Array(n);
  for (let c = 0, guard = 0; c < plan.crowned && guard < 64 && n > 0; guard++) {
    const k = nextInt(world.rng.waves, n);
    if (d.crowned[k] || world.content.arch[d.arch[k]].fuse) continue;
    d.crowned[k] = 1;
    c++;
  }
  d.n = n;
  d.next = 0;
  d.nightTick = 0;
  world.nightStats.planned = n;
}

/**
 * Spawn one enemy of `arch` at a spawn tile of route r.
 * @param {any} world @param {number} arch @param {number} r
 * @returns {number} unit index or -1 (table full)
 */
export function spawnEnemy(world, arch, r) {
  const u = world.units;
  const i = u.spawn();
  if (i < 0) return -1;
  const a = world.content.arch[arch];
  const tiles = world.mapInfo.spawns[r];
  const t = tiles[nextInt(world.rng.waves, tiles.length)];
  const W = world.grid.W;
  u.arch[i] = arch;
  u.team[i] = TEAM.ENEMY;
  // jitter inside the tile, keeping the whole body on it (a big body on a tile edge could
  // otherwise overlap a barrier tile and wedge itself)
  const j = 1 - 2 * a.radius;
  u.x[i] = u.px[i] = (t % W) + a.radius + j * nextFloat(world.rng.waves);
  u.y[i] = u.py[i] = ((t / W) | 0) + a.radius + j * nextFloat(world.rng.waves);
  u.hp[i] = u.maxHp[i] = a.hp * world.hpScale;
  u.dmgMul[i] = world.dmgScale;
  u.route[i] = r;
  u.state[i] = USTATE.MOVE;
  world.enemiesAlive++;
  world.events.push(EV.SPAWN, i, arch, u.x[i], u.y[i], 0);
  return i;
}

/** @param {any} world */
export function updateDirector(world) {
  const d = world.director;
  const ns = world.nightStats;
  const u = world.units;
  while (d.next < d.n && d.t[d.next] <= d.nightTick) {
    const a = d.arch[d.next];
    const i = spawnEnemy(world, a, d.route[d.next]);
    if (i < 0) break; // queued until a slot frees
    // group leader (docs/06 §6.3): the first heavy unit; the rest of the group keeps its pace
    const g = d.group[d.next];
    if (d.leader[g] < 0 && world.content.arch[a].heavy) d.leader[g] = u.handle(i);
    u.leader[i] = d.leader[g];
    if (d.crowned[d.next]) {
      const cr = world.rules.crowned;
      u.crowned[i] = 1;
      u.hp[i] = u.maxHp[i] = u.maxHp[i] * cr.hpMul;
      u.dmgMul[i] *= cr.dmgMul;
    }
    d.next++;
    ns.spawned++;
  }
  if (world.enemiesAlive > ns.peakEnemies) ns.peakEnemies = world.enemiesAlive;
  // chests on the ground run out
  const ch = world.chests;
  for (let k = 0; k < ch.t.length; k++) {
    if (ch.t[k] <= 0) continue;
    ch.t[k] -= DT;
    if (ch.t[k] <= 0) {
      ch.t[k] = 0;
      ns.chestsLost++;
      world.events.push(EV.CHEST_LOST, k, 0, ch.x[k], ch.y[k], 0);
    }
  }
  d.nightTick++;
  ns.ticks++;
}

/** @param {any} world */
export function soundHorn(world) {
  const sc = world.rules.scaling;
  resetNightStats(world.nightStats);
  world.nightStats.night = world.night;
  world.hpScale = 1 + sc.hpPerNight * (world.night - 1);
  world.dmgScale = 1 + sc.dmgPerNight * (world.night - 1);
  world.gapBreached.fill(0);
  buildPlan(world);
  resetHero(world, 1);
  const B = world.content.boons;
  if (world.boons[BOON.QUARTERMASTER]) {
    const q = B[BOON.QUARTERMASTER];
    const g = Math.min(q.cap, Math.floor(world.supplies * q.frac));
    world.supplies += g;
    world.nightStats.quartermaster = g;
  }
  if (world.boons[BOON.ECHOING_HORN]) {
    world.hero.shieldCd = 0;
    world.hero.rallyCd = 0;
  }
  world.phase = PHASE.NIGHT;
  markFieldsDirty(world);
  world.events.push(EV.HORN, world.night, 0, 0, 0, 0);
  world.events.push(EV.PHASE, PHASE.NIGHT, world.night, 0, 0, 0);
}

/** Any Crowned chest still waiting for the hero? @param {any} world */
export function chestsOnGround(world) {
  const t = world.chests.t;
  for (let k = 0; k < t.length; k++) if (t[k] > 0) return true;
  return false;
}

/**
 * A Crowned elite fell: its chest drops where it died (docs/12 F7).
 * @param {any} world @param {number} x @param {number} y
 */
export function dropChest(world, x, y) {
  const ch = world.chests;
  for (let k = 0; k < ch.t.length; k++) {
    if (ch.t[k] > 0) continue;
    ch.x[k] = x;
    ch.y[k] = y;
    ch.t[k] = world.rules.crowned.chestSeconds;
    ch.value[k] = world.rules.crowned.chestValue;
    world.events.push(EV.CHEST_DROP, k, 0, x, y, ch.value[k]);
    world.events.push(EV.ALERT, -1, ALERT.CHEST, x, y, 0);
    return;
  }
}

/** @param {any} world */
export function keep(world) {
  return world.structures[world.keepId];
}

/**
 * Night end checks: defeat when the keep falls, cleared when the plan is spent and no enemy lives.
 * @param {any} world
 */
export function checkNightEnd(world) {
  if (keep(world).hp <= 0) {
    world.phase = PHASE.DEFEAT;
    pushNightLog(world, 'defeat');
    world.events.push(EV.PHASE, PHASE.DEFEAT, world.night, 0, 0, 0);
    return;
  }
  const d = world.director;
  if (d.next >= d.n && world.enemiesAlive === 0 && !chestsOnGround(world)) {
    if (world.night >= world.rules.run.nights) {
      world.phase = PHASE.VICTORY;
      pushNightLog(world, 'victory');
      world.events.push(EV.PHASE, PHASE.VICTORY, world.night, 0, 0, 0);
    } else resolveDawn(world);
  }
}

/** @param {any} world @param {string} outcome */
function pushNightLog(world, outcome) {
  const ns = world.nightStats;
  const lost = [];
  for (let n = 0; n < world.structures.length; n++) {
    const s = world.structures[n];
    if (!s.removed && s.state === SSTATE.RUBBLE && s.lostNight === world.night && s.kind !== KIND.KEEP)
      lost.push({ id: s.id, kind: s.kind, x: s.x, y: s.y });
  }
  world.log.push({
    ...ns,
    seconds: ns.ticks * DT,
    keepHp: keep(world).hp,
    lost,
    outcome,
  });
}

/**
 * DAWN resolution (docs/01 §7.2), deterministic and in order: income + loot, free repair of
 * damaged structures (rubble stays), keep heal, night summary.
 * @param {any} world
 */
export function resolveDawn(world) {
  pushNightLog(world, 'held');
  const stipend = world.rules.run.dawnSupplies;
  const summary = world.log[world.log.length - 1];
  // the road's reward (threat draft), paid because the night was cleared
  const rw = world.roadReward;
  const reward = rw ? rw.supplies : 0;
  if (rw && rw.reroll) world.rerolls += rw.reroll;
  world.roadReward = null;
  summary.income = { stipend, loot: world.loot, reward, total: stipend + world.loot + reward };
  world.supplies += stipend + world.loot + reward;
  world.loot = 0;
  let repaired = 0;
  for (let n = 0; n < world.structures.length; n++) {
    const s = world.structures[n];
    if (s.removed || s.kind === KIND.KEEP) continue;
    if (s.state === SSTATE.DAMAGED) {
      restoreStructure(world, s);
      repaired++;
    }
  }
  summary.repaired = repaired;
  const k = keep(world);
  const before = k.hp;
  k.hp = Math.min(k.maxHp, k.hp + world.rules.dawn.keepHeal);
  k.state = k.hp >= k.maxHp ? SSTATE.INTACT : SSTATE.DAMAGED;
  summary.keepHealed = k.hp - before;
  summary.keepHpAfter = k.hp;
  // projectiles in flight vanish at dawn
  const p = world.proj;
  for (let i = 0; i < p.highWater; i++) if (p.alive[i]) p.pool.release(i);
  world.hero.down = false;
  world.chests.t.fill(0);
  world.phase = PHASE.DAWN;
  offerDraft(world);
  offerThreat(world, world.night + 1);
  world.events.push(EV.PHASE, PHASE.DAWN, world.night, 0, 0, 0);
}

/** DAWN → DAY(n+1). @param {any} world */
export function startNextDay(world) {
  world.night++;
  world.phase = PHASE.DAY;
  if (!world.tonight || world.tonight.night !== world.night) planTonight(world);
  resetHero(world, 1);
  markFieldsDirty(world);
  world.events.push(EV.PHASE, PHASE.DAY, world.night, 0, 0, 0);
}
