// The sim must not allocate per tick (docs/09 §1.5: 0 allocations in sim hot loops).
// Method: warm up, force a full GC, then step N ticks with a GC observer attached. A per-tick
// allocation of even one small object across 500 units × N ticks would grow the heap by megabytes
// and trigger at least one scavenge; we assert no GC ran and the heap grew < 64 KB.
import { describe, it, expect } from 'vitest';
import { PerformanceObserver } from 'node:perf_hooks';
import { createWorld, step } from '../helpers.js';
import { MODE, PHASE } from '../../src/sim/constants.js';
import { recordBotRun, runReplay } from '../helpers.js';

const gc = /** @type {any} */ (globalThis).gc;

async function measure(world, ticks, warmup = 120) {
  // warm-up long enough for the JIT to finish compiling every path (respawns, re-targets)
  for (let t = 0; t < warmup; t++) {
    step(world);
    world.events.clear();
  }
  gc();
  gc();
  let gcs = 0;
  const obs = new PerformanceObserver((list) => (gcs += list.getEntries().length));
  obs.observe({ entryTypes: ['gc'] });
  const before = process.memoryUsage().heapUsed;
  for (let t = 0; t < ticks; t++) {
    step(world);
    world.events.clear();
  }
  const after = process.memoryUsage().heapUsed;
  await new Promise((r) => setTimeout(r, 20));
  obs.disconnect();
  return { grew: after - before, gcs };
}

describe.skipIf(!gc)('zero per-tick allocation', () => {
  it('perf scene: 500 units on the flow field', async () => {
    const w = createWorld({ seed: 'alloc', mode: MODE.PERF, perfN: 500 });
    const r = await measure(w, 1500, 3000);
    expect(r.gcs).toBe(0);
    expect(r.grew).toBeLessThan(64 * 1024);
  });

  it('a live night: spawning, combat, walls, sappers, hero, towers', async () => {
    // replay a bot run to the middle of night 4 (walls, towers, sappers and the hero all active)
    const rec = recordBotRun('alloc-night', { maxNights: 4 });
    const replay = rec.replay;
    let horn4 = 0,
      horns = 0;
    for (const [tick, c] of replay.commands)
      if (c.t === 'soundHorn' && ++horns === 4) {
        horn4 = tick;
        break;
      }
    expect(horn4).toBeGreaterThan(0);
    const w = runReplay({ ...replay, ticks: horn4 + 1 + 30 * 8 });
    expect(w.phase).toBe(PHASE.NIGHT);
    // the bot's commands are inputs (allocated by the client), so measure without new commands
    const r = await measure(w, 600);
    expect(w.enemiesAlive).toBeGreaterThan(0);
    // No per-unit allocation: the only residue is V8 boxing doubles passed to non-inlined calls on
    // discrete events (a hit, a shot, an alert): ~0.3 KB/tick with ~60 goblins fighting, far below a
    // scavenge. Budget 1 KB/tick and no GC at all (see docs/DEVLOG.md, known issues).
    expect(r.gcs).toBe(0);
    expect(r.grew / 600).toBeLessThan(1024);
  });
});
