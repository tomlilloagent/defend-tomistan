// @ts-check
// Live path-line preview (docs/09 §5.2, docs/04 §4.2). Traces the flow field from each active
// route's spawn to the keep with a bounded, allocation-free walk, and marks the first structure on
// each line as the predicted breach point. `previewLines` computes the same lines for a hovered
// placement on a scratch copy of the cost layer, without touching world state.
import { FIELD, COST_BLOCKED, DIR_NONE, DX, DY } from './constants.js';
import { createField, computeField } from './flowfield.js';
import { breachCost } from './structures.js';

export const MAX_LINE_STEPS = 200;

/**
 * @typedef {object} PathLine
 * @property {Int32Array} tiles
 * @property {number} len
 * @property {number} breach tile index of the first structure on the line, or -1
 */

/** @returns {PathLine} */
function createLine() {
  return { tiles: new Int32Array(MAX_LINE_STEPS), len: 0, breach: -1 };
}

/**
 * @param {number} routeCount
 * @returns {{ keep: PathLine[], seek: PathLine[], version: number }}
 */
export function createLines(routeCount) {
  const keep = [],
    seek = [];
  for (let r = 0; r < routeCount; r++) {
    keep.push(createLine());
    seek.push(createLine());
  }
  return { keep, seek, version: 0 };
}

/**
 * @param {import('./flowfield.js').FlowField} field
 * @param {any} grid
 * @param {Uint8Array} solid tiles that count as a structure for breach marking
 * @param {number} start tile index
 * @param {PathLine} line
 */
export function traceLine(field, grid, solid, start, line) {
  const W = grid.W;
  let i = start,
    len = 0,
    breach = -1;
  while (i >= 0 && len < MAX_LINE_STEPS) {
    line.tiles[len++] = i;
    if (breach < 0 && solid[i] && !grid.goal[i]) breach = i;
    if (grid.goal[i]) break;
    const d = field.dir[i];
    if (d === DIR_NONE) break;
    i = i + DX[d] + DY[d] * W;
  }
  line.len = len;
  line.breach = breach;
}

/**
 * Re-trace every route's lines from the world's current keep and wall-seeker fields.
 * @param {any} world
 */
export function traceAll(world) {
  const lines = world.lines;
  const spawns = world.mapInfo.spawns;
  for (let r = 0; r < spawns.length; r++) {
    const s = spawns[r][0];
    traceLine(world.fields[FIELD.KEEP], world.grid, world.grid.solidEnemy, s, lines.keep[r]);
    traceLine(world.fields[FIELD.SEEK], world.grid, world.grid.solidEnemy, s, lines.seek[r]);
  }
  lines.version++;
}

/**
 * Scratch buffers for hover previews (owned by presentation, never by the world).
 * @param {any} world
 */
export function createPreviewScratch(world) {
  const N = world.grid.N;
  return {
    costKeep: new Int32Array(N),
    costSeek: new Int32Array(N),
    seekGoal: new Uint8Array(N),
    seekGoalCost: new Int32Array(N),
    solid: new Uint8Array(N),
    fieldKeep: createField(N),
    fieldSeek: createField(N),
    lines: createLines(world.mapInfo.spawns.length),
    valid: false,
  };
}

/**
 * Compute path lines as they would be with structures of `kind` on `tiles[0..count)`.
 * Reads world state, writes only into `scratch`.
 * @param {any} world
 * @param {ReturnType<typeof createPreviewScratch>} scratch
 * @param {number} kind
 * @param {Int32Array|number[]} tiles
 * @param {number} count
 */
export function previewLines(world, scratch, kind, tiles, count) {
  const grid = world.grid;
  scratch.costKeep.set(grid.cost[FIELD.KEEP]);
  scratch.costSeek.set(grid.cost[FIELD.SEEK]);
  scratch.seekGoal.set(grid.seekGoal);
  scratch.seekGoalCost.set(grid.seekGoalCost);
  scratch.solid.set(grid.solidEnemy);
  const k = world.content.kinds[kind];
  const breach = breachCost(world.rules, k.hp);
  for (let n = 0; n < count; n++) {
    const i = tiles[n];
    const base = grid.baseCost[i];
    if (base === COST_BLOCKED) continue;
    scratch.costKeep[i] = base + breach;
    scratch.costSeek[i] = base + Math.floor(breach * world.rules.breach.wallSeekerMul);
    scratch.solid[i] = 1;
    scratch.seekGoal[i] = 1;
    scratch.seekGoalCost[i] = Math.floor(breach * world.rules.breach.wallSeekerMul);
  }
  const fakeGrid = { W: grid.W, H: grid.H, N: grid.N, version: grid.version, goal: grid.goal };
  computeField(scratch.fieldKeep, fakeGrid, scratch.costKeep, grid.goal, scratch.solid);
  computeField(
    scratch.fieldSeek,
    fakeGrid,
    scratch.costSeek,
    scratch.seekGoal,
    scratch.solid,
    scratch.seekGoalCost,
  );
  const spawns = world.mapInfo.spawns;
  for (let r = 0; r < spawns.length; r++) {
    traceLine(scratch.fieldKeep, fakeGrid, scratch.solid, spawns[r][0], scratch.lines.keep[r]);
    traceLine(scratch.fieldSeek, fakeGrid, scratch.solid, spawns[r][0], scratch.lines.seek[r]);
  }
  scratch.lines.version++;
  scratch.valid = true;
}
