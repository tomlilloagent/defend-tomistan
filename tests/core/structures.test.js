import { describe, it, expect } from 'vitest';
import { IntHeap } from '../../src/core/heap.js';
import { EventRing } from '../../src/core/eventRing.js';
import { IndexPool } from '../../src/core/pool.js';
import { Hasher } from '../../src/core/hash.js';
import { len, clamp, ceilDiv } from '../../src/core/fmath.js';
import { obj, num, int, enumOf, ref, validateTable } from '../../src/core/schema.js';

describe('core/heap', () => {
  it('pops in priority order', () => {
    const h = new IntHeap(64);
    const ps = [5, 3, 9, 1, 7, 3, 0, 12];
    ps.forEach((p, i) => h.push(i, p));
    const out = [];
    while (h.size) out.push(ps[h.pop()]);
    expect(out).toEqual([...ps].sort((a, b) => a - b));
  });
});

describe('core/eventRing', () => {
  it('stores events and counts drops on overflow', () => {
    const r = new EventRing(2);
    r.push(1, 2, 3, 4, 5, 6);
    r.push(7, 0, 0, 0, 0, 0);
    r.push(9, 0, 0, 0, 0, 0);
    expect(r.count).toBe(2);
    expect(r.dropped).toBe(1);
    expect(r.type[0]).toBe(1);
    expect(r.v[0]).toBe(6);
    r.clear();
    expect(r.count).toBe(0);
  });
});

describe('core/pool', () => {
  it('detects stale handles after reuse', () => {
    const p = new IndexPool(4);
    const i = p.alloc();
    const h = p.handle(i);
    expect(p.resolve(h)).toBe(i);
    p.release(i);
    expect(p.resolve(h)).toBe(-1);
    const j = p.alloc();
    expect(j).toBe(i);
    expect(p.resolve(h)).toBe(-1);
    expect(p.resolve(p.handle(j))).toBe(j);
  });
  it('returns -1 when full', () => {
    const p = new IndexPool(2);
    p.alloc();
    p.alloc();
    expect(p.alloc()).toBe(-1);
  });
});

describe('core/hash', () => {
  it('is stable and sensitive', () => {
    const a = new Hasher();
    a.array(new Float32Array([1, 2, 3]));
    const b = new Hasher();
    b.array(new Float32Array([1, 2, 3]));
    const c = new Hasher();
    c.array(new Float32Array([1, 2, 3.0001]));
    expect(a.hex()).toBe(b.hex());
    expect(a.hex()).not.toBe(c.hex());
  });
});

describe('core/fmath', () => {
  it('basic helpers', () => {
    expect(len(3, 4)).toBe(5);
    expect(clamp(5, 0, 2)).toBe(2);
    expect(ceilDiv(7, 2)).toBe(4);
  });
});

describe('core/schema', () => {
  it('names table, entry and field on failure', () => {
    const ctx = { tables: { enemies: { goblin: {} } } };
    const s = obj({ hp: num({ min: 1 }), n: int(), kind: enumOf(['a', 'b']), enemy: ref('enemies') });
    expect(() =>
      validateTable('t', { e1: { hp: 1, n: 1, kind: 'a', enemy: 'goblin' } }, s, ctx),
    ).not.toThrow();
    expect(() => validateTable('t', { e1: { hp: 0, n: 1, kind: 'a', enemy: 'goblin' } }, s, ctx)).toThrow(
      /t\.e1\.hp/,
    );
    expect(() => validateTable('t', { e1: { hp: 1, n: 1, kind: 'a', enemy: 'orc' } }, s, ctx)).toThrow(
      /t\.e1\.enemy/,
    );
  });
});
