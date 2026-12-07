// @ts-check
// The grid as parallel typed-array layers (docs/09 §5.1). i = y * W + x. 1 world unit = 1 tile.
import { TERRAIN, TERRAIN_BY_KEY, FLAG, COST_BLOCKED, FIELD_COUNT } from './constants.js';

/**
 * @typedef {object} Grid
 * @property {number} W
 * @property {number} H
 * @property {number} N
 * @property {Uint8Array} terrain
 * @property {Uint16Array} flags
 * @property {Int16Array} building structure id incl. rubble (-1 none)
 * @property {Uint8Array} gap gap id (0 none, 1..)
 * @property {Uint8Array} route route id (0 none, 1..) for spawn tiles
 * @property {Int32Array} baseCost terrain move cost in tenths, or COST_BLOCKED
 * @property {Int32Array[]} cost DERIVED per-field entry cost (keep, climb, wallSeeker)
 * @property {Uint8Array} solidEnemy DERIVED: enemies cannot stand here (barrier or standing structure)
 * @property {Uint8Array} solidFriend DERIVED: friends cannot stand here (barrier or friend-blocking structure)
 * @property {Uint8Array} goal keep tiles (flow-field goal mask)
 * @property {Uint8Array} seekGoal DERIVED: wall-seeker goals (keep + standing structures)
 * @property {Int32Array} seekGoalCost DERIVED: starting distance of each wall-seeker goal
 * @property {number} version bumped on structural change
 */

/** @param {number} W @param {number} H @returns {Grid} */
export function createGrid(W, H) {
  const N = W * H;
  const cost = [];
  for (let f = 0; f < FIELD_COUNT; f++) cost.push(new Int32Array(N));
  return {
    W,
    H,
    N,
    terrain: new Uint8Array(N),
    flags: new Uint16Array(N),
    building: new Int16Array(N).fill(-1),
    gap: new Uint8Array(N),
    route: new Uint8Array(N),
    baseCost: new Int32Array(N),
    cost,
    solidEnemy: new Uint8Array(N),
    solidFriend: new Uint8Array(N),
    goal: new Uint8Array(N),
    seekGoal: new Uint8Array(N),
    seekGoalCost: new Int32Array(N),
    version: 0,
  };
}

/** @param {number} t terrain id */
export function isBarrierTerrain(t) {
  return t === TERRAIN.DENSE_FOREST || t === TERRAIN.ROCK || t === TERRAIN.WATER || t === TERRAIN.CLIFF;
}

/**
 * Load a map template (data/maps.js) into the grid. Returns route spawn lists and gap info.
 * Allocation is fine here (run start only).
 * @param {Grid} grid
 * @param {any} map
 * @param {any} legend
 * @param {any} rules
 */
export function loadMap(grid, map, legend, rules) {
  const { W, H } = grid;
  const gapKeys = Object.keys(map.gaps);
  const routeKeys = Object.keys(map.routes);
  /** @type {number[][]} */
  const spawns = routeKeys.map(() => []);
  /** @type {number[][]} */
  const gapTiles = gapKeys.map(() => []);
  const kx = map.keep.x + 1,
    ky = map.keep.y + 1; // keep centre in world units (2×2 footprint)
  const r2 = rules.map.buildRadius * rules.map.buildRadius;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const cell = legend[map.rows[y][x]];
      const t = TERRAIN_BY_KEY[cell.terrain];
      grid.terrain[i] = t;
      let f = 0;
      if (isBarrierTerrain(t)) f |= FLAG.BARRIER;
      const dx = x + 0.5 - kx,
        dy = y + 0.5 - ky;
      if (dx * dx + dy * dy <= r2) f |= FLAG.BUILD_RADIUS;
      if (!(f & FLAG.BARRIER)) f |= FLAG.BUILDABLE;
      if (cell.keep) {
        f |= FLAG.KEEP;
        f &= ~FLAG.BUILDABLE;
        grid.goal[i] = 1;
      }
      if (cell.gap) {
        const g = gapKeys.indexOf(cell.gap);
        f |= FLAG.GAP;
        grid.gap[i] = g + 1;
        gapTiles[g].push(i);
      }
      if (cell.spawn) {
        const r = routeKeys.indexOf(cell.spawn);
        f |= FLAG.SPAWN;
        f &= ~FLAG.BUILDABLE;
        grid.route[i] = r + 1;
        spawns[r].push(i);
      }
      grid.flags[i] = f;
      grid.baseCost[i] = f & FLAG.BARRIER ? COST_BLOCKED : terrainCost(t, rules);
    }
  }
  computeInside(grid);
  return { routeKeys, gapKeys, spawns, gapTiles, keepCentre: { x: kx, y: ky } };
}

/** @param {number} t @param {any} rules */
export function terrainCost(t, rules) {
  return t === TERRAIN.FOREST ? rules.terrainCost.forest : rules.terrainCost.grass;
}

/**
 * Mark INSIDE: tiles reachable from the keep without crossing barriers or gap wall lines
 * (4-connected flood fill). Used for "the first enemy got through a gap" alerts.
 * @param {Grid} grid
 */
export function computeInside(grid) {
  const { W, H, N } = grid;
  const stack = new Int32Array(N);
  let top = 0;
  for (let i = 0; i < N; i++) {
    if (grid.goal[i]) {
      grid.flags[i] |= FLAG.INSIDE;
      stack[top++] = i;
    }
  }
  while (top > 0) {
    const i = stack[--top];
    const x = i % W,
      y = (i / W) | 0;
    for (let k = 0; k < 4; k++) {
      const nx = x + (k === 0 ? 1 : k === 1 ? -1 : 0),
        ny = y + (k === 2 ? 1 : k === 3 ? -1 : 0);
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      const f = grid.flags[j];
      if (f & (FLAG.INSIDE | FLAG.BARRIER | FLAG.GAP)) continue;
      grid.flags[j] |= FLAG.INSIDE;
      stack[top++] = j;
    }
  }
}

/** @param {Grid} grid @param {number} x @param {number} y */
export function tileAt(grid, x, y) {
  const tx = Math.floor(x),
    ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= grid.W || ty >= grid.H) return -1;
  return ty * grid.W + tx;
}

/** @param {Grid} grid @param {number} tx @param {number} ty */
export function inBounds(grid, tx, ty) {
  return tx >= 0 && ty >= 0 && tx < grid.W && ty < grid.H;
}
