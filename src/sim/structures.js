// @ts-check
// Structures: plain objects (counted in tens), their states INTACT → DAMAGED → RUBBLE, derived
// tile costs for the flow fields, and breach alerts (docs/09 §5.6, docs/04 §8).
import { FLAG, KIND, SSTATE, FIELD, COST_BLOCKED, EV, ALERT, TICK_HZ, BOON } from './constants.js';

/**
 * @typedef {object} Structure
 * @property {number} id
 * @property {number} kind
 * @property {number} x tile x (top-left of footprint)
 * @property {number} y tile y
 * @property {number} size footprint
 * @property {number} cx centre x (world)
 * @property {number} cy centre y (world)
 * @property {number} hp
 * @property {number} maxHp
 * @property {number} state
 * @property {boolean} removed
 * @property {number} paid Supplies the player paid (for refunds)
 * @property {number} dayPlaced the day number it was placed / last upgraded
 * @property {number} cd attack cooldown (s)
 * @property {number} target unit handle or -1
 * @property {number} bucket 10% HP bucket last used for field costs
 * @property {number} alertTick tick of the last alert
 * @property {number} lostNight night it became rubble (0 = never)
 * @property {number} climber handle of the unit climbing it, or -1
 */

/**
 * Breach cost: ceil(HP / REF_DPS) × MOVE_COST_PER_SECOND (docs/09 §5.2).
 * @param {any} rules @param {number} hp
 */
export function breachCost(rules, hp) {
  return Math.ceil(hp / rules.breach.refDps) * rules.breach.moveCostPerSecond;
}

/**
 * Recompute the derived cost and solidity layers for one tile.
 * @param {any} world @param {number} i
 */
export function updateTileCost(world, i) {
  const grid = world.grid;
  const rules = world.rules;
  const base = grid.flags[i] & FLAG.PERF_BLOCK ? COST_BLOCKED : grid.baseCost[i];
  const cKeep = grid.cost[FIELD.KEEP],
    cClimb = grid.cost[FIELD.CLIMB],
    cSeek = grid.cost[FIELD.SEEK];
  const sid = grid.building[i];
  grid.seekGoal[i] = grid.goal[i];
  grid.seekGoalCost[i] = 0;
  if (base === COST_BLOCKED) {
    cKeep[i] = cClimb[i] = cSeek[i] = COST_BLOCKED;
    grid.solidEnemy[i] = 1;
    grid.solidFriend[i] = 1;
    return;
  }
  if (sid < 0) {
    cKeep[i] = cClimb[i] = cSeek[i] = base;
    grid.solidEnemy[i] = 0;
    grid.solidFriend[i] = 0;
    return;
  }
  /** @type {Structure} */
  const s = world.structures[sid];
  const k = world.content.kinds[s.kind];
  if (s.state === SSTATE.RUBBLE || (s.kind === KIND.GATE && world.boons[BOON.OPEN_GATES])) {
    // Rubble is a hole (docs/04 §8.1). Open Gates: a gate is open ground for everyone.
    cKeep[i] = cClimb[i] = cSeek[i] = base;
    grid.solidEnemy[i] = 0;
    grid.solidFriend[i] = 0;
    return;
  }
  // Breach cost is bucketed to 10% steps so fields only change when a bucket is crossed.
  const hpB = (s.maxHp * (s.bucket + 1)) / 10;
  const breach = breachCost(rules, s.kind === KIND.KEEP ? s.maxHp : hpB);
  cKeep[i] = base + breach;
  cSeek[i] = base + Math.floor(breach * rules.breach.wallSeekerMul);
  if (s.kind !== KIND.KEEP) {
    grid.seekGoal[i] = 1;
    grid.seekGoalCost[i] = Math.floor(breach * rules.breach.wallSeekerMul);
  }
  cClimb[i] =
    k.climbable && s.hp <= s.maxHp * rules.breach.climbHpFrac
      ? base + Math.ceil(rules.breach.climbSeconds * rules.breach.moveCostPerSecond)
      : base + breach;
  grid.solidEnemy[i] = 1;
  grid.solidFriend[i] = k.blocksFriends ? 1 : 0;
}

/** @param {any} world @param {Structure} s */
export function refreshStructureTiles(world, s) {
  const W = world.grid.W;
  for (let dy = 0; dy < s.size; dy++)
    for (let dx = 0; dx < s.size; dx++) updateTileCost(world, (s.y + dy) * W + s.x + dx);
}

/** @param {any} world */
export function markFieldsDirty(world) {
  world.fieldDirty = (1 << world.fields.length) - 1;
}

/**
 * Gap id (1-based) whose wall line centre is within 5 tiles of (x, y), else 0.
 * @param {any} world @param {number} x @param {number} y
 */
export function gapNear(world, x, y) {
  const gc = world.gapCentres;
  let best = 0,
    bestD = 25;
  for (let g = 0; g < gc.length; g += 2) {
    const dx = gc[g] - x,
      dy = gc[g + 1] - y;
    const d = dx * dx + dy * dy;
    if (d < bestD) {
      bestD = d;
      best = g / 2 + 1;
    }
  }
  return best;
}

/** @param {number} hp @param {number} maxHp */
function bucketOf(hp, maxHp) {
  const b = Math.floor((hp / maxHp) * 10);
  return b > 9 ? 9 : b < 0 ? 0 : b;
}

/**
 * Create a structure and claim its tiles. No validation here (see applyCommands).
 * @param {any} world @param {number} kind @param {number} x @param {number} y
 * @param {number} paid Supplies
 * @returns {Structure}
 */
export function addStructure(world, kind, x, y, paid) {
  const k = world.content.kinds[kind];
  const size = k.footprint;
  /** @type {Structure} */
  const s = {
    id: world.structures.length,
    kind,
    x,
    y,
    size,
    cx: x + size / 2,
    cy: y + size / 2,
    hp: k.hp,
    maxHp: k.hp,
    state: SSTATE.INTACT,
    removed: false,
    paid,
    dayPlaced: world.night,
    cd: 0,
    target: -1,
    bucket: 9,
    alertTick: -100000,
    lostNight: 0,
    climber: -1,
  };
  world.structures.push(s);
  const W = world.grid.W;
  for (let dy = 0; dy < size; dy++)
    for (let dx = 0; dx < size; dx++) world.grid.building[(y + dy) * W + x + dx] = s.id;
  if (k.attack) world.shooters.push(s.id);
  refreshStructureTiles(world, s);
  world.grid.version++;
  markFieldsDirty(world);
  world.events.push(EV.STRUCTURE_STATE, s.id, s.state, s.cx, s.cy, 0);
  return s;
}

/**
 * Change a structure's kind in place (palisade → stone wall upgrade).
 * @param {any} world @param {Structure} s @param {number} kind
 */
export function changeKind(world, s, kind) {
  const k = world.content.kinds[kind];
  s.kind = kind;
  s.hp = k.hp;
  s.maxHp = k.hp;
  s.state = SSTATE.INTACT;
  s.bucket = 9;
  s.dayPlaced = world.night;
  if (k.attack && world.shooters.indexOf(s.id) < 0) world.shooters.push(s.id);
  refreshStructureTiles(world, s);
  world.grid.version++;
  markFieldsDirty(world);
  world.events.push(EV.STRUCTURE_STATE, s.id, s.state, s.cx, s.cy, 0);
}

/**
 * Remove a structure entirely (undo, demolish, clear rubble).
 * @param {any} world @param {Structure} s
 */
export function removeStructure(world, s) {
  const W = world.grid.W;
  s.removed = true;
  for (let dy = 0; dy < s.size; dy++)
    for (let dx = 0; dx < s.size; dx++) world.grid.building[(s.y + dy) * W + s.x + dx] = -1;
  const si = world.shooters.indexOf(s.id);
  if (si >= 0) world.shooters.splice(si, 1);
  refreshStructureTiles(world, s);
  world.grid.version++;
  markFieldsDirty(world);
  world.events.push(EV.STRUCTURE_STATE, s.id, -1, s.cx, s.cy, 0);
}

/**
 * Restore a structure to full HP (dawn repair, rebuild from rubble).
 * @param {any} world @param {Structure} s
 */
export function restoreStructure(world, s) {
  const wasRubble = s.state === SSTATE.RUBBLE;
  s.hp = s.maxHp;
  s.state = SSTATE.INTACT;
  s.bucket = 9;
  s.lostNight = 0;
  refreshStructureTiles(world, s);
  if (wasRubble) world.grid.version++;
  markFieldsDirty(world);
  world.events.push(EV.STRUCTURE_STATE, s.id, s.state, s.cx, s.cy, 0);
}

/**
 * Emit an alert unless this structure alerted recently.
 * @param {any} world @param {Structure} s @param {number} kind @param {boolean} force
 */
function alert(world, s, kind, force) {
  const cdTicks = world.rules.alerts.cooldownSeconds * TICK_HZ;
  if (!force && world.tick - s.alertTick < cdTicks) return;
  s.alertTick = world.tick;
  world.events.push(EV.ALERT, s.id, kind, s.cx, s.cy, gapNear(world, s.cx, s.cy));
}

/**
 * Apply damage to a structure. Handles states, breach-cost buckets, alerts and rubble.
 * @param {any} world @param {number} id @param {number} amount
 * @returns {number} damage actually dealt
 */
export function damageStructure(world, id, amount) {
  const s = world.structures[id];
  if (s.kind === KIND.STONE && world.boons[BOON.BONDED_COURSES] && s.state !== SSTATE.RUBBLE && !s.removed)
    return bondedDamage(world, s, amount);
  return damageOne(world, id, amount);
}

const BOND = new Int32Array(4);
const OX = [1, -1, 0, 0],
  OY = [0, 0, 1, -1];
/**
 * Bonded Courses: split damage evenly between a stone wall and up to `share` stone neighbours.
 * @param {any} world @param {Structure} s @param {number} amount
 */
function bondedDamage(world, s, amount) {
  const g = world.grid;
  const max = world.content.boons[BOON.BONDED_COURSES].share;
  let n = 0;
  for (let d = 0; d < 4 && n < max; d++) {
    const x = s.x + OX[d],
      y = s.y + OY[d];
    if (x < 0 || y < 0 || x >= g.W || y >= g.H) continue;
    const sid = g.building[y * g.W + x];
    if (sid < 0) continue;
    const o = world.structures[sid];
    if (o.kind === KIND.STONE && o.state !== SSTATE.RUBBLE && !o.removed) BOND[n++] = sid;
  }
  const part = amount / (n + 1);
  let dealt = damageOne(world, s.id, part);
  for (let k = 0; k < n; k++) dealt += damageOne(world, BOND[k], part);
  return dealt;
}

/**
 * @param {any} world @param {number} id @param {number} amount
 */
function damageOne(world, id, amount) {
  /** @type {Structure} */
  const s = world.structures[id];
  if (s.removed || s.state === SSTATE.RUBBLE || amount <= 0) return 0;
  const before = s.hp;
  let hp = before - amount;
  if (hp < 0) hp = 0;
  s.hp = hp;
  const dealt = before - hp;
  world.events.push(EV.STRUCTURE_DAMAGE, id, s.kind, s.cx, s.cy, dealt);
  if (s.kind === KIND.KEEP) {
    world.nightStats.keepDamage += dealt;
    world.events.push(EV.KEEP_DAMAGE, id, 0, s.cx, s.cy, dealt);
    alert(world, s, ALERT.KEEP_HIT, false);
    if (hp <= 0) {
      s.state = SSTATE.RUBBLE;
      world.events.push(EV.STRUCTURE_STATE, s.id, s.state, s.cx, s.cy, 0);
    } else s.state = SSTATE.DAMAGED;
    return dealt;
  }
  if (hp <= 0) {
    s.state = SSTATE.RUBBLE;
    s.lostNight = world.night;
    s.target = -1;
    world.nightStats.structuresLost++;
    refreshStructureTiles(world, s);
    world.grid.version++;
    markFieldsDirty(world);
    world.events.push(EV.STRUCTURE_STATE, s.id, s.state, s.cx, s.cy, 0);
    alert(world, s, ALERT.RUBBLE, true);
    return dealt;
  }
  if (s.state === SSTATE.INTACT) {
    s.state = SSTATE.DAMAGED;
    world.events.push(EV.STRUCTURE_STATE, s.id, s.state, s.cx, s.cy, 0);
  }
  const half = s.maxHp * 0.5,
    quarter = s.maxHp * 0.25;
  if (before > quarter && hp <= quarter) alert(world, s, ALERT.HP25, true);
  else if (before > half && hp <= half) alert(world, s, ALERT.HP50, false);
  const b = bucketOf(hp, s.maxHp);
  const climbLine = s.maxHp * world.rules.breach.climbHpFrac;
  if (b !== s.bucket || (before > climbLine && hp <= climbLine)) {
    s.bucket = b;
    refreshStructureTiles(world, s);
    markFieldsDirty(world);
  }
  return dealt;
}

/**
 * Heal a structure (channelled repair). Never raises rubble.
 * @param {any} world @param {Structure} s @param {number} amount
 */
export function repairStructure(world, s, amount) {
  if (s.removed || s.state === SSTATE.RUBBLE || s.hp >= s.maxHp) return 0;
  const before = s.hp;
  s.hp = Math.min(s.maxHp, s.hp + amount);
  if (s.hp >= s.maxHp) {
    s.state = SSTATE.INTACT;
    world.events.push(EV.STRUCTURE_STATE, s.id, s.state, s.cx, s.cy, 0);
  }
  const b = bucketOf(s.hp, s.maxHp);
  const climbLine = s.maxHp * world.rules.breach.climbHpFrac;
  if (b !== s.bucket || (before <= climbLine && s.hp > climbLine)) {
    s.bucket = b;
    refreshStructureTiles(world, s);
    markFieldsDirty(world);
  }
  return s.hp - before;
}
