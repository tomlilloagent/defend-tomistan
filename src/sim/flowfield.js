// @ts-check
// Shared Dijkstra flow fields (docs/09 §5.2). Each tile stores the integer distance to the goal
// and the direction code of the best next step, so an agent's move is O(1). 8-connected,
// integer costs 10/14 per tile (scaled by tile cost), no corner cutting. No allocation.
import { IntHeap } from '../core/heap.js';
import { DX, DY, DIR_NONE, DIST_INF, COST_BLOCKED } from './constants.js';

/** Reverse of each direction code. */
const REVERSE = Uint8Array.of(1, 0, 3, 2, 7, 6, 5, 4);

/**
 * @typedef {object} FlowField
 * @property {Int32Array} dist
 * @property {Uint8Array} dir
 * @property {IntHeap} heap
 * @property {number} version grid version it was computed for
 * @property {number} computeCount
 */

/** @param {number} N @returns {FlowField} */
export function createField(N) {
  return {
    dist: new Int32Array(N).fill(DIST_INF),
    dir: new Uint8Array(N).fill(DIR_NONE),
    heap: new IntHeap(N * 8 + 16),
    version: -1,
    computeCount: 0,
  };
}

/**
 * Compute a field toward every tile with goal[i] = 1.
 * `cost[j]` is the cost (tenths) of standing on / entering tile j, or COST_BLOCKED.
 * Diagonal steps are refused when either orthogonal neighbour is solid (`solid[i] = 1`), so a
 * diagonal wall line seals and units never squeeze between two corners.
 * @param {FlowField} f
 * @param {{W:number,H:number,N:number,version:number}} grid
 * @param {Int32Array} cost
 * @param {Uint8Array} goal
 * @param {Uint8Array} solid
 * @param {Int32Array|null} [goalCost] optional starting distance per goal tile (multi-source
 *   Dijkstra with offsets): the wall-seeker field seeds every standing structure with its
 *   weighted breach cost, so seekers head for the weakest structure near their path.
 */
export function computeField(f, grid, cost, goal, solid, goalCost = null) {
  const W = grid.W,
    H = grid.H,
    N = grid.N;
  const dist = f.dist,
    dir = f.dir,
    heap = f.heap;
  dist.fill(DIST_INF);
  dir.fill(DIR_NONE);
  heap.clear();
  for (let i = 0; i < N; i++) {
    if (goal[i]) {
      const g0 = goalCost ? goalCost[i] : 0;
      dist[i] = g0;
      heap.push(i, g0);
    }
  }
  while (heap.size > 0) {
    const p = heap.topPrio();
    const i = heap.pop();
    const d = dist[i];
    if (p > d) continue; // stale entry
    const x = i % W,
      y = (i / W) | 0;
    for (let k = 0; k < 8; k++) {
      const nx = x + DX[k],
        ny = y + DY[k];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (goal[j] && dist[j] <= d) continue;
      const c = cost[j];
      if (c === COST_BLOCKED) continue;
      if (k >= 4 && (solid[y * W + nx] || solid[ny * W + x])) continue;
      const nd = d + (k < 4 ? c : ((c * 14 + 5) / 10) | 0);
      if (nd < dist[j]) {
        dist[j] = nd;
        dir[j] = REVERSE[k];
        heap.push(j, nd);
      }
    }
  }
  f.version = grid.version;
  f.computeCount++;
}

/**
 * Next tile index from tile i following the field, or -1.
 * @param {FlowField} f @param {number} W @param {number} i
 */
export function nextTile(f, W, i) {
  const d = f.dir[i];
  if (d === DIR_NONE) return -1;
  return i + DX[d] + DY[d] * W;
}
