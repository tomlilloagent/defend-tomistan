import { describe, it, expect } from 'vitest';
import { stream, nextU32, nextFloat, nextInt, cyrb128 } from '../../src/core/rng.js';

describe('core/rng', () => {
  it('is deterministic for the same seed and name', () => {
    const a = stream('seed-1', 'waves'),
      b = stream('seed-1', 'waves');
    for (let i = 0; i < 1000; i++) expect(nextU32(a)).toBe(nextU32(b));
  });

  it('named streams are independent of each other', () => {
    const a = stream('seed-1', 'waves');
    const c1 = stream('seed-1', 'combat');
    const first = [];
    for (let i = 0; i < 5; i++) first.push(nextU32(a));
    // drawing heavily from combat must not change the waves stream
    for (let i = 0; i < 10000; i++) nextU32(c1);
    const a2 = stream('seed-1', 'waves');
    for (let i = 0; i < 5; i++) expect(nextU32(a2)).toBe(first[i]);
    expect(stream('seed-1', 'combat').s).not.toEqual(stream('seed-1', 'waves').s);
  });

  it('different seeds give different sequences', () => {
    expect(nextU32(stream('a', 'x'))).not.toBe(nextU32(stream('b', 'x')));
  });

  it('state is serialisable: restoring the Uint32Array resumes the sequence', () => {
    const r = stream(7, 'loot');
    for (let i = 0; i < 17; i++) nextU32(r);
    const snap = r.s.slice();
    const expected = [nextU32(r), nextU32(r), nextU32(r)];
    r.s.set(snap);
    expect([nextU32(r), nextU32(r), nextU32(r)]).toEqual(expected);
  });

  it('floats are in [0,1) and ints in [0,n) with a sane distribution', () => {
    const r = stream('dist', 'combat');
    const buckets = new Array(10).fill(0);
    for (let i = 0; i < 100000; i++) {
      const f = nextFloat(r);
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(1);
      buckets[nextInt(r, 10)]++;
    }
    for (const b of buckets) expect(Math.abs(b - 10000)).toBeLessThan(600);
  });

  it('cyrb128 matches a fixed vector (guards against accidental changes)', () => {
    expect(cyrb128('defend-tomistan')).toMatchInlineSnapshot(`
      [
        3182839027,
        3370289631,
        1909425294,
        2144478927,
      ]
    `);
  });
});
