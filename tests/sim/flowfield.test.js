import { describe, it, expect } from 'vitest';
import { createField, computeField, nextTile } from '../../src/sim/flowfield.js';
import { COST_BLOCKED, DIST_INF, FIELD, FLAG } from '../../src/sim/constants.js';
import { createWorld, step } from '../helpers.js';
import { traceLine } from '../../src/sim/pathLines.js';

/** Small grid from ASCII: '.' open, '#' blocked, 'G' goal, digits = weighted tiles (cost = digit × 100). */
function gridFrom(rows) {
  const H = rows.length,
    W = rows[0].length,
    N = W * H;
  const cost = new Int32Array(N),
    goal = new Uint8Array(N),
    solid = new Uint8Array(N);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const c = rows[y][x],
        i = y * W + x;
      if (c === '#') {
        cost[i] = COST_BLOCKED;
        solid[i] = 1;
      } else if (c >= '1' && c <= '9') {
        cost[i] = 10 + Number(c) * 100;
        solid[i] = 1;
      } else cost[i] = 10;
      if (c === 'G') goal[i] = 1;
    }
  return { W, H, N, version: 0, cost, goal, solid };
}

function compute(g) {
  const f = createField(g.N);
  computeField(f, g, g.cost, g.goal, g.solid);
  return f;
}

describe('sim/flowfield', () => {
  it('computes integer distances (10 orthogonal, 14 diagonal)', () => {
    const g = gridFrom(['G....', '.....', '.....']);
    const f = compute(g);
    expect(f.dist[0]).toBe(0);
    expect(f.dist[4]).toBe(40);
    expect(f.dist[2 * 5 + 2]).toBe(28);
  });

  it('routes around blocked tiles and never through them', () => {
    const g = gridFrom(['G.#..', '..#..', '.....']);
    const f = compute(g);
    expect(f.dist[2]).toBe(DIST_INF);
    // follow the field from the far corner; it must reach the goal without entering '#'
    let i = 4,
      steps = 0;
    while (!g.goal[i] && steps++ < 50) {
      i = nextTile(f, g.W, i);
      expect(g.cost[i]).not.toBe(COST_BLOCKED);
    }
    expect(g.goal[i]).toBe(1);
  });

  it('weighted tiles: takes an open detour when walking is cheaper than breaking', () => {
    // wall of weighted tiles with one open gap far away: the field prefers the gap
    const g = gridFrom(['G.........', '9999999.99', '..........']);
    const f = compute(g);
    let i = 2 * g.W + 0,
      throughWall = false;
    for (let k = 0; k < 40 && !g.goal[i]; k++) {
      i = nextTile(f, g.W, i);
      if (g.solid[i]) throughWall = true;
    }
    expect(throughWall).toBe(false);
  });

  it('weighted tiles: with every gap walled, breaches the cheapest structure', () => {
    const g = gridFrom(['G.........', '9999919999', '..........']);
    const f = compute(g);
    const start = 2 * g.W + 9;
    let i = start,
      breach = -1;
    for (let k = 0; k < 40 && !g.goal[i]; k++) {
      i = nextTile(f, g.W, i);
      if (g.solid[i] && breach < 0) breach = i;
    }
    expect(breach).toBe(1 * g.W + 5);
  });

  it('no corner cutting: a diagonal wall line seals', () => {
    const g = gridFrom(['G..', '.#.', '..#']);
    // close the remaining orthogonal paths so the only way would be a diagonal squeeze
    g.cost[2] = COST_BLOCKED;
    g.solid[2] = 1;
    g.cost[6] = COST_BLOCKED;
    g.solid[6] = 1;
    const f = compute(g);
    // tile (2,1) can reach the goal only by squeezing between (1,1) and (2,2)/(2,0)… it must not
    expect(f.dist[1 * 3 + 2]).toBe(DIST_INF);
  });

  it('does not allocate on recompute', () => {
    const g = gridFrom(Array.from({ length: 48 }, (_, y) => (y === 24 ? 'G' : '.').padEnd(48, '.')));
    const f = createField(g.N);
    const before = f.dist;
    computeField(f, g, g.cost, g.goal, g.solid);
    expect(f.dist).toBe(before);
  });
});

describe('greybox map routes', () => {
  it('each route reaches the keep through its own gap; route A is short, route B long', () => {
    const w = createWorld({ seed: 1 });
    const L = w.lines.keep;
    expect(L[0].len).toBeLessThan(L[1].len);
    for (let r = 0; r < 2; r++) {
      const line = L[r];
      expect(w.grid.goal[line.tiles[line.len - 1]]).toBe(1);
      let crossedGap = false;
      for (let k = 0; k < line.len; k++) if (w.grid.flags[line.tiles[k]] & FLAG.GAP) crossedGap = true;
      expect(crossedGap).toBe(true);
      expect(line.breach).toBe(-1);
    }
  });

  it('walling both gaps: path lines update in the same tick and mark the predicted breach', () => {
    const w = createWorld({ seed: 1 });
    w.inbox.push({ t: 'placeLine', b: 'palisade', x0: 33, y0: 22, x1: 33, y1: 25 });
    w.inbox.push({ t: 'placeLine', b: 'palisade', x0: 21, y0: 33, x1: 25, y1: 33 });
    step(w);
    for (let r = 0; r < 2; r++) {
      const b = w.lines.keep[r].breach;
      expect(b).toBeGreaterThanOrEqual(0);
      expect(w.grid.flags[b] & FLAG.GAP).toBeTruthy();
    }
  });

  it('a stone wall on the east gap pushes the east road toward the weaker palisades', () => {
    const w = createWorld({ seed: 1 });
    w.res.stone = 999;
    w.res.wood = 999;
    w.inbox.push({ t: 'placeLine', b: 'stone', x0: 33, y0: 22, x1: 33, y1: 25 });
    w.inbox.push({ t: 'placeLine', b: 'palisade', x0: 21, y0: 33, x1: 25, y1: 33 });
    step(w);
    const b = w.lines.keep[0].breach;
    // the east road now breaks in at the south ford, where walls are weaker
    expect(w.grid.gap[b]).toBe(2);
  });

  it('wall-seeker line reaches a wall even when a gap is open', () => {
    const w = createWorld({ seed: 1 });
    w.inbox.push({ t: 'placeLine', b: 'palisade', x0: 33, y0: 22, x1: 33, y1: 24 }); // leaves y=25 open
    step(w);
    expect(w.lines.keep[0].breach).toBe(-1); // keep field takes the open tile
    const fs = w.fields[FIELD.SEEK];
    const line = { tiles: new Int32Array(200), len: 0, breach: -1 };
    traceLine(fs, w.grid, w.grid.solidEnemy, w.mapInfo.spawns[0][0], line);
    expect(line.breach).toBeGreaterThanOrEqual(0);
  });
});
