// @ts-check
// The hero (docs/05, docs/09 §5.5): WASD movement with circle-vs-tile collision, mouse aim,
// held-attack melee cleave, one ability (Shield Wall), channelled repair, fall and revival.
// Input arrives only as commands that set the hero's input state.
import { DT, EV, TEAM, USTATE, SSTATE, KIND, ARCH, PHASE, BOON } from './constants.js';
import { hitUnit, SRC } from './combat.js';
import { moveUnit } from './enemyAi.js';
import { repairStructure } from './structures.js';

/**
 * @typedef {object} HeroState
 * @property {number} unit unit index of the hero's body
 * @property {number} mx move input x (-1..1)
 * @property {number} my move input y (-1..1)
 * @property {number} aimX aim point (world)
 * @property {number} aimY
 * @property {boolean} attackHeld
 * @property {boolean} repairOn channel input (cleared by big hits; re-press to resume)
 * @property {boolean} repairing actually channelling this tick (for presentation)
 * @property {number} repairTarget structure id or -1
 * @property {number} attackCd
 * @property {number} combo swings in the current combo (0..2; the third knocks back)
 * @property {number} comboT seconds since the last swing
 * @property {number} shieldT remaining Shield Wall seconds
 * @property {number} shieldCd
 * @property {number} rallyT remaining Rally seconds (docs/12 F7)
 * @property {number} rallyCd
 * @property {boolean} down
 * @property {number} downT
 * @property {number} startX
 * @property {number} startY
 */

/** @param {number} x @param {number} y @returns {HeroState} */
export function createHeroState(x, y) {
  return {
    unit: -1,
    mx: 0,
    my: 0,
    aimX: x,
    aimY: y - 1,
    attackHeld: false,
    repairOn: false,
    repairing: false,
    repairTarget: -1,
    attackCd: 0,
    combo: 0,
    comboT: 99,
    shieldT: 0,
    shieldCd: 0,
    rallyT: 0,
    rallyCd: 0,
    down: false,
    downT: 0,
    startX: x,
    startY: y,
  };
}

/** @param {any} world */
export function spawnHero(world) {
  const u = world.units;
  const h = world.hero;
  const i = u.spawn();
  const a = world.content.arch[ARCH.HERO];
  u.arch[i] = ARCH.HERO;
  u.team[i] = TEAM.PLAYER;
  u.x[i] = u.px[i] = h.startX;
  u.y[i] = u.py[i] = h.startY;
  u.hp[i] = u.maxHp[i] = a.hp;
  u.fx[i] = 0;
  u.fy[i] = -1;
  h.unit = i;
}

/**
 * Put the hero back at the keep (start of a night, revival).
 * @param {any} world @param {number} hpFrac
 */
export function resetHero(world, hpFrac) {
  const u = world.units;
  const h = world.hero;
  const i = h.unit;
  u.x[i] = u.px[i] = h.startX;
  u.y[i] = u.py[i] = h.startY;
  u.vx[i] = u.vy[i] = 0;
  u.hp[i] = u.maxHp[i] * hpFrac;
  u.state[i] = USTATE.MOVE;
  h.down = false;
  h.downT = 0;
  h.shieldT = 0;
  h.rallyT = 0;
  h.repairing = false;
  h.repairTarget = -1;
}

/**
 * The structure the hero would repair: nearest damaged, non-rubble, non-keep structure whose
 * footprint is within 1 tile of the hero.
 * @param {any} world @param {number} x @param {number} y
 */
function findRepairTarget(world, x, y) {
  const structs = world.structures;
  let best = -1,
    bestD = 1.0;
  for (let n = 0; n < structs.length; n++) {
    const s = structs[n];
    if (s.removed || s.kind === KIND.KEEP || s.state === SSTATE.RUBBLE || s.hp >= s.maxHp) continue;
    const half = s.size / 2;
    const qx = Math.abs(x - s.cx) - half,
      qy = Math.abs(y - s.cy) - half;
    const dx = qx > 0 ? qx : 0,
      dy = qy > 0 ? qy : 0;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

// nearest-first target buffer for the cleave (no allocation)
const CLEAVE_MAX = 8;
const cleaveIdx = new Int32Array(CLEAVE_MAX);
const cleaveD = new Float32Array(CLEAVE_MAX);

/**
 * Melee cleave (docs/12 F2): the nearest `maxTargets` enemies within range in the aim arc. The
 * third swing of a combo deals bonus damage and knocks its targets back.
 * @param {any} world @param {number} i hero unit @param {boolean} finisher
 */
function cleave(world, i, finisher) {
  const u = world.units;
  const sp = world.spatial;
  const hero = world.content.hero;
  const x = u.x[i],
    y = u.y[i];
  const fx = u.fx[i],
    fy = u.fy[i];
  const W = world.grid.W,
    H = world.grid.H;
  const R = hero.range;
  const cap = hero.maxTargets < CLEAVE_MAX ? hero.maxTargets : CLEAVE_MAX;
  const x0 = Math.max(0, Math.floor(x - R - 0.5)),
    x1 = Math.min(W - 1, Math.floor(x + R + 0.5));
  const y0 = Math.max(0, Math.floor(y - R - 0.5)),
    y1 = Math.min(H - 1, Math.floor(y + R + 0.5));
  let n = 0;
  for (let cy = y0; cy <= y1; cy++) {
    for (let cx = x0; cx <= x1; cx++) {
      const c = cy * W + cx;
      const end = sp.cellStart[c + 1];
      for (let k = sp.cellStart[c]; k < end; k++) {
        const j = sp.items[k];
        if (u.team[j] !== TEAM.ENEMY || u.dead[j]) continue;
        const dx = u.x[j] - x,
          dy = u.y[j] - y;
        const reach = R + world.content.arch[u.arch[j]].radius;
        const d2 = dx * dx + dy * dy;
        if (d2 > reach * reach) continue;
        const d = Math.sqrt(d2);
        if (d > 0.25 && (dx * fx + dy * fy) / d < hero.arcCos) continue;
        // insert into the sorted top-`cap` list (ties: lower index first)
        let p = n < cap ? n++ : cap;
        if (p === cap && (d2 > cleaveD[cap - 1] || (d2 === cleaveD[cap - 1] && j > cleaveIdx[cap - 1])))
          continue;
        if (p === cap) p = cap - 1;
        while (p > 0 && (cleaveD[p - 1] > d2 || (cleaveD[p - 1] === d2 && cleaveIdx[p - 1] > j))) {
          cleaveD[p] = cleaveD[p - 1];
          cleaveIdx[p] = cleaveIdx[p - 1];
          p--;
        }
        cleaveD[p] = d2;
        cleaveIdx[p] = j;
      }
    }
  }
  const combo = hero.combo;
  const dmg = finisher ? hero.damage * combo.finisherMul : hero.damage;
  let hits = 0;
  for (let k = 0; k < n; k++) {
    const j = cleaveIdx[k];
    hitUnit(world, j, dmg * heroDamageMul(world), false, SRC.HERO, x, y);
    hits++;
    if (world.boons[BOON.THOUSAND_CUTS] && !u.dead[j]) {
      const tc = world.content.boons[BOON.THOUSAND_CUTS];
      if (u.bleed[j] < tc.maxStacks) u.bleed[j]++;
      u.bleedT[j] = tc.seconds;
    }
    if (finisher && !u.dead[j]) knockBack(world, j, x, y, combo.knockback, combo.stagger);
  }
  world.events.push(EV.HERO_SWING, i, hits, x, y, finisher ? 1 : 0);
}

/**
 * Push enemy j away from (x, y) by `dist` tiles (with tile collision) and stagger it.
 * @param {any} world @param {number} j @param {number} x @param {number} y @param {number} dist
 * @param {number} stagger seconds before it may attack again
 */
export function knockBack(world, j, x, y, dist, stagger) {
  const u = world.units;
  const a = world.content.arch[u.arch[j]];
  if (a.heavy) dist *= 0.35;
  let dx = u.x[j] - x,
    dy = u.y[j] - y;
  const l = Math.sqrt(dx * dx + dy * dy);
  if (l < 1e-4) {
    dx = u.fx[j] === 0 && u.fy[j] === 0 ? 0 : -u.fx[j];
    dy = u.fx[j] === 0 && u.fy[j] === 0 ? 1 : -u.fy[j];
  } else {
    dx /= l;
    dy /= l;
  }
  const steps = 4;
  for (let s = 0; s < steps; s++) {
    u.vx[j] = (dx * dist) / (steps * DT);
    u.vy[j] = (dy * dist) / (steps * DT);
    moveUnit(world, j, world.grid.solidEnemy, a.radius);
  }
  u.vx[j] = 0;
  u.vy[j] = 0;
  if (u.cooldown[j] < stagger) u.cooldown[j] = stagger;
}

/**
 * Damage multiplier on the hero's hits (boons hook in here).
 * @param {any} _world
 */
export function heroDamageMul(_world) {
  return 1;
}

/** @param {any} world */
export function updateHero(world) {
  const h = world.hero;
  const i = h.unit;
  if (i < 0) return;
  const u = world.units;
  const hero = world.content.hero;
  u.vx[i] = 0;
  u.vy[i] = 0;
  h.repairing = false;
  if (world.phase !== PHASE.NIGHT) return;
  u.hitT[i] += DT;
  if (h.down) {
    h.downT -= DT;
    if (h.downT <= 0) {
      resetHero(world, hero.revive.hpFrac);
      world.events.push(EV.HERO_REVIVED, i, 0, u.x[i], u.y[i], 0);
    }
    return;
  }
  if (h.attackCd > 0) h.attackCd -= DT;
  h.comboT += DT;
  if (h.shieldCd > 0) h.shieldCd -= DT;
  if (h.shieldT > 0) h.shieldT -= DT;
  if (h.rallyT > 0) h.rallyT -= DT;
  if (h.rallyCd > 0) h.rallyCd -= DT;

  // Crowned chests: only the Captain can carry them home (docs/12 F7)
  const ch = world.chests;
  const pr = world.rules.crowned.pickupRange;
  for (let k = 0; k < ch.t.length; k++) {
    if (ch.t[k] <= 0) continue;
    const dx = ch.x[k] - u.x[i],
      dy = ch.y[k] - u.y[i];
    if (dx * dx + dy * dy <= pr * pr) {
      ch.t[k] = 0;
      world.loot += ch.value[k];
      world.nightStats.chests++;
      world.events.push(EV.CHEST_TAKEN, k, 0, ch.x[k], ch.y[k], ch.value[k]);
    }
  }

  // facing follows the aim point (Shield Wall plants the shield: facing is locked)
  if (h.shieldT <= 0) {
    const ax = h.aimX - u.x[i],
      ay = h.aimY - u.y[i];
    const al = Math.sqrt(ax * ax + ay * ay);
    if (al > 0.05) {
      u.fx[i] = ax / al;
      u.fy[i] = ay / al;
    }
  }

  // channelled repair (docs/12 F2): hold E next to a damaged structure; it roots the hero (move
  // input is ignored while channelling) and blocks attacks
  const sid = h.repairOn ? findRepairTarget(world, u.x[i], u.y[i]) : -1;
  h.repairTarget = sid;
  if (sid >= 0) {
    const s = world.structures[sid];
    const got = repairStructure(world, s, hero.repairPerSecond * DT);
    h.repairing = true;
    world.nightStats.repaired += got;
    if (world.boons[BOON.SECOND_WIND] && got > 0) {
      const heal = got * world.content.boons[BOON.SECOND_WIND].healFrac;
      u.hp[i] = u.hp[i] + heal > u.maxHp[i] ? u.maxHp[i] : u.hp[i] + heal;
    }
    if (world.tick % 10 === 0) world.events.push(EV.REPAIR, sid, 0, s.cx, s.cy, got);
  }

  // movement (Shield Wall and repair: cannot move)
  if (!h.repairing && h.shieldT <= 0 && (h.mx !== 0 || h.my !== 0)) {
    const ml = Math.sqrt(h.mx * h.mx + h.my * h.my);
    u.vx[i] = (h.mx / ml) * hero.speed;
    u.vy[i] = (h.my / ml) * hero.speed;
    moveUnit(world, i, world.grid.solidFriend, hero.radius);
  }

  if (h.attackHeld && !h.repairing && h.attackCd <= 0) {
    if (h.comboT > 1 / hero.rate + hero.combo.window) h.combo = 0;
    const finisher = h.combo === hero.combo.length - 1;
    cleave(world, i, finisher);
    h.combo = finisher ? 0 : h.combo + 1;
    h.comboT = 0;
    h.attackCd = finisher ? 1 / hero.rate + hero.combo.recover : 1 / hero.rate;
  }
}

/**
 * Abilities: slot 0 Shield Wall, slot 1 Rally (docs/12 F7).
 * @param {any} world @param {number} slot
 * @returns {boolean} cast
 */
export function castAbility(world, slot) {
  const h = world.hero;
  if (h.down || world.phase !== PHASE.NIGHT) return false;
  if (slot === 1) {
    if (h.rallyCd > 0) return false;
    const rl = world.content.hero.abilities.rally;
    h.rallyT = rl.seconds;
    h.rallyCd = rl.cooldown;
    const u = world.units;
    world.events.push(EV.ABILITY, 1, 0, u.x[h.unit], u.y[h.unit], rl.radius);
    return true;
  }
  if (slot !== 0 || h.shieldCd > 0) return false;
  const ab = world.content.hero.abilities.shieldWall;
  h.shieldT = ab.seconds;
  h.shieldCd = ab.cooldown;
  const u = world.units;
  world.events.push(EV.ABILITY, slot, 0, u.x[h.unit], u.y[h.unit], ab.seconds);
  return true;
}
