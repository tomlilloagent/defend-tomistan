// @ts-check
// Validates and applies commands at the start of a tick (tick-order step 1, docs/09 §5.7).
// Rejections emit EV.REJECT. During DAY construction is instant; it is refused at NIGHT.
import { PHASE, FLAG, KIND, KIND_KEYS, SSTATE, EV, REJECT, MODE } from './constants.js';
import {
  addStructure,
  changeKind,
  removeStructure,
  restoreStructure,
  updateTileCost,
  markFieldsDirty,
} from './structures.js';
import { soundHorn, startNextDay } from './phases.js';
import { castAbility } from './hero.js';
import { pickBoon, offerDraft } from './boons.js';

const MAX_LINE = 64;

/**
 * The cost to place `kind` on tile (x, y) given what is there now, or a REJECT code.
 * Shared by the command and by the HUD's drag preview.
 * @param {any} world @param {number} kind @param {number} x @param {number} y
 * @returns {{reject:number, cost:number, action:string}} cost in Supplies
 */
export function placementCost(world, kind, x, y) {
  const grid = world.grid;
  const k = world.content.kinds[kind];
  const none = 0;
  if (!k || kind === KIND.KEEP) return { reject: REJECT.UNKNOWN, cost: none, action: '' };
  if (x < 0 || y < 0 || x >= grid.W || y >= grid.H)
    return { reject: REJECT.NOT_BUILDABLE, cost: none, action: '' };
  const i = y * grid.W + x;
  const f = grid.flags[i];
  if (!(f & FLAG.BUILDABLE)) return { reject: REJECT.NOT_BUILDABLE, cost: none, action: '' };
  if (!(f & FLAG.BUILD_RADIUS)) return { reject: REJECT.OUT_OF_RADIUS, cost: none, action: '' };
  const sid = grid.building[i];
  if (sid >= 0) {
    const s = world.structures[sid];
    if (s.state === SSTATE.RUBBLE) {
      if (s.kind === kind) {
        const fr = world.rules.costs.rebuildFrac;
        return {
          reject: 0,
          cost: Math.ceil(k.cost * fr),
          action: 'rebuild',
        };
      }
      return { reject: 0, cost: k.cost, action: 'replace' };
    }
    if (k.upgradeFrom >= 0 && s.kind === k.upgradeFrom)
      return { reject: 0, cost: k.upgradeCost, action: 'upgrade' };
    return { reject: REJECT.OCCUPIED, cost: none, action: '' };
  }
  return { reject: 0, cost: k.cost, action: 'place' };
}

/**
 * @param {any} world @param {number} kind @param {number} x @param {number} y
 * @returns {number} 0 or a REJECT code
 */
function place(world, kind, x, y) {
  if (world.phase !== PHASE.DAY) return REJECT.NOT_DAY;
  const pc = placementCost(world, kind, x, y);
  if (pc.reject) return pc.reject;
  if (world.supplies < pc.cost) return REJECT.CANT_AFFORD;
  world.supplies -= pc.cost;
  const i = y * world.grid.W + x;
  if (pc.action === 'place') addStructure(world, kind, x, y, pc.cost);
  else {
    const s = world.structures[world.grid.building[i]];
    if (pc.action === 'rebuild') {
      restoreStructure(world, s);
      s.paid = pc.cost;
      s.dayPlaced = world.night;
    } else if (pc.action === 'replace') {
      removeStructure(world, s);
      addStructure(world, kind, x, y, pc.cost);
    } else if (pc.action === 'upgrade') {
      changeKind(world, s, kind);
      s.paid += pc.cost;
    }
  }
  return 0;
}

/**
 * Undo (placed this day: full refund), demolish (older: 50% refund) or clear rubble (free).
 * @param {any} world @param {number} x @param {number} y
 */
function demolish(world, x, y) {
  if (world.phase !== PHASE.DAY) return REJECT.NOT_DAY;
  const grid = world.grid;
  if (x < 0 || y < 0 || x >= grid.W || y >= grid.H) return REJECT.NOTHING_TO_DEMOLISH;
  const sid = grid.building[y * grid.W + x];
  if (sid < 0) return REJECT.NOTHING_TO_DEMOLISH;
  const s = world.structures[sid];
  if (s.kind === KIND.KEEP) return REJECT.NOTHING_TO_DEMOLISH;
  if (s.state !== SSTATE.RUBBLE) {
    const frac = s.dayPlaced === world.night ? 1 : world.rules.costs.demolishRefundFrac;
    world.supplies += Math.floor(s.paid * frac);
  }
  removeStructure(world, s);
  return 0;
}

/**
 * Tiles of a drag line (Bresenham, 8-connected; a diagonal wall line still seals because the
 * flow field forbids corner cutting). Writes into out, returns the count.
 * @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {Int32Array} out
 */
export function lineTiles(x0, y0, x1, y1, out) {
  let n = 0;
  const dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  let err = dx + dy,
    x = x0,
    y = y0;
  for (;;) {
    out[n * 2] = x;
    out[n * 2 + 1] = y;
    n++;
    if ((x === x1 && y === y1) || n >= out.length / 2) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
  return n;
}

const LINE_BUF = new Int32Array(MAX_LINE * 2);

/** @param {any} v */
function finite(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

/** @param {any} world @param {number} code */
function reject(world, code) {
  world.events.push(EV.REJECT, code, 0, 0, 0, 0);
  world.stats.rejects++;
}

/**
 * Apply one command.
 * @param {any} world @param {import('./commands.js').Command} cmd
 */
export function applyCommand(world, cmd) {
  const h = world.hero;
  switch (cmd.t) {
    case 'place': {
      const kind = KIND_KEYS.indexOf(cmd.b);
      if (kind < 0 || !finite(cmd.x) || !finite(cmd.y)) return reject(world, REJECT.UNKNOWN);
      const r = place(world, kind, cmd.x | 0, cmd.y | 0);
      if (r) reject(world, r);
      return;
    }
    case 'placeLine': {
      const kind = KIND_KEYS.indexOf(cmd.b);
      if (kind < 0 || !finite(cmd.x0) || !finite(cmd.y0) || !finite(cmd.x1) || !finite(cmd.y1))
        return reject(world, REJECT.UNKNOWN);
      const n = lineTiles(cmd.x0 | 0, cmd.y0 | 0, cmd.x1 | 0, cmd.y1 | 0, LINE_BUF);
      let last = 0;
      for (let k = 0; k < n; k++) {
        const r = place(world, kind, LINE_BUF[k * 2], LINE_BUF[k * 2 + 1]);
        if (r && r !== REJECT.OCCUPIED) last = r;
      }
      if (last) reject(world, last);
      return;
    }
    case 'demolish': {
      if (!finite(cmd.x) || !finite(cmd.y)) return reject(world, REJECT.UNKNOWN);
      const r = demolish(world, cmd.x | 0, cmd.y | 0);
      if (r) reject(world, r);
      return;
    }
    case 'soundHorn':
      if (world.phase !== PHASE.DAY || world.mode !== MODE.RUN) return reject(world, REJECT.NOT_DAY);
      soundHorn(world);
      return;
    case 'continue':
      if (world.phase !== PHASE.DAWN) return reject(world, REJECT.UNKNOWN);
      if (world.draft && world.draft.offer.length > 0 && world.draft.picked < 0)
        return reject(world, REJECT.PICK_FIRST);
      if (world.threat && world.threat.picked < 0) return reject(world, REJECT.PICK_FIRST);
      startNextDay(world);
      return;
    case 'draftPick':
      if (!finite(cmd.id) || !pickBoon(world, cmd.id | 0)) reject(world, REJECT.UNKNOWN);
      return;
    case 'draftReroll':
      if (world.phase !== PHASE.DAWN || !world.draft || world.draft.picked >= 0 || world.rerolls <= 0)
        return reject(world, REJECT.UNKNOWN);
      world.rerolls--;
      offerDraft(world);
      return;
    case 'threatPick': {
      const th = world.threat;
      const c = cmd.card | 0;
      if (
        world.phase !== PHASE.DAWN ||
        !th ||
        th.picked >= 0 ||
        !finite(cmd.card) ||
        c < 0 ||
        c >= th.cards.length
      )
        return reject(world, REJECT.UNKNOWN);
      th.picked = c;
      world.tonight = th.cards[c];
      world.roadReward = th.rewards[c];
      return;
    }
    case 'heroMove': {
      if (!finite(cmd.dx) || !finite(cmd.dy)) return reject(world, REJECT.UNKNOWN);
      h.mx = cmd.dx < -1 ? -1 : cmd.dx > 1 ? 1 : cmd.dx;
      h.my = cmd.dy < -1 ? -1 : cmd.dy > 1 ? 1 : cmd.dy;
      return;
    }
    case 'heroAim':
      if (!finite(cmd.x) || !finite(cmd.y)) return reject(world, REJECT.UNKNOWN);
      h.aimX = cmd.x;
      h.aimY = cmd.y;
      return;
    case 'heroAttack':
      h.attackHeld = !!cmd.on;
      return;
    case 'channelRepair':
      h.repairOn = !!cmd.on;
      return;
    case 'ability':
      if (!castAbility(world, cmd.slot | 0)) reject(world, REJECT.NOT_NIGHT);
      return;
    case 'toggleBlock': {
      if (world.mode !== MODE.PERF || !finite(cmd.x) || !finite(cmd.y)) return reject(world, REJECT.UNKNOWN);
      const grid = world.grid;
      const x = cmd.x | 0,
        y = cmd.y | 0;
      if (x < 1 || y < 1 || x >= grid.W - 1 || y >= grid.H - 1) return reject(world, REJECT.NOT_BUILDABLE);
      const i = y * grid.W + x;
      if (grid.goal[i] || grid.flags[i] & FLAG.SPAWN) return reject(world, REJECT.NOT_BUILDABLE);
      grid.flags[i] ^= FLAG.PERF_BLOCK;
      updateTileCost(world, i);
      grid.version++;
      markFieldsDirty(world);
      world.events.push(EV.STRUCTURE_STATE, -1, i, x + 0.5, y + 0.5, 0);
      return;
    }
    default:
      reject(world, REJECT.UNKNOWN);
  }
}
