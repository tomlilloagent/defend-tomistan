import { describe, it, expect } from 'vitest';
import { validateData, getContent } from '../../src/sim/content.js';
import { PALETTE, PALE_ALLOWLIST } from '../../src/data/visual/palette.js';
import { NIGHTS } from '../../src/data/nights.js';
import { MAPS } from '../../src/data/maps.js';
import { BUILDINGS } from '../../src/data/buildings.js';
import { ENEMIES } from '../../src/data/enemies.js';

describe('data tables', () => {
  it('validate at load', () => {
    expect(() => validateData()).not.toThrow();
    expect(getContent().arch.length).toBe(5);
  });

  it('are frozen', () => {
    expect(Object.isFrozen(BUILDINGS.palisade)).toBe(true);
    expect(Object.isFrozen(NIGHTS[0].fixed)).toBe(true);
  });

  it('theme rule: Pale white appears only on allowlisted palette entries', () => {
    const pale = PALETTE.pale.toLowerCase();
    for (const [k, v] of Object.entries(PALETTE))
      if (v.toLowerCase() === pale) expect(PALE_ALLOWLIST).toContain(k);
  });

  it('MVP nights (docs/07 §4, docs/12 F4): 7 nights, one debut each, night 1 fixed and gentle', () => {
    expect(NIGHTS.length).toBe(7);
    const c = getContent();
    // night 1: 18 Raiders on one route
    const n1 = NIGHTS[0].fixed.map((f) => c.templates[f.template].members.length).reduce((a, b) => a + b);
    expect(n1).toBe(18);
    expect(NIGHTS[0].routes).toEqual(['A']);
    // every enemy type debuts in order: Bowman night 2, Shieldman night 3, Sapper night 4
    const has = (n, arch) => c.templates[NIGHTS[n - 1].debut].members.includes(arch);
    expect(has(2, 3)).toBe(true);
    expect(has(3, 4)).toBe(true);
    expect(has(4, 2)).toBe(true);
    // a night's mix never uses a template whose enemies have not debuted yet
    const seen = new Set();
    for (const n of NIGHTS) {
      for (const a of c.templates[n.debut].members) seen.add(a);
      for (const k of Object.keys(n.mix))
        for (const a of c.templates[k].members) expect(seen.has(a)).toBe(true);
    }
    // budgets rise
    for (let k = 1; k < NIGHTS.length; k++) expect(NIGHTS[k].budget).toBeGreaterThan(NIGHTS[k - 1].budget);
  });

  it('numbers owned by the design docs are as written there', () => {
    expect(BUILDINGS.keep.hp).toBe(1000);
    // costs in Supplies = the docs' wood + stone (DEVLOG 2026-12-08)
    expect(BUILDINGS.palisade).toMatchObject({ hp: 150, cost: 6 });
    expect(BUILDINGS.stone).toMatchObject({ hp: 400, cost: 16, upgradeCost: 10 });
    expect(BUILDINGS.gate).toMatchObject({ hp: 500, cost: 35 });
    expect(BUILDINGS.tower).toMatchObject({ cost: 55 });
    expect(BUILDINGS.tower).toMatchObject({ hp: 250, attack: { damage: 12, rate: 1, range: 6 } });
    expect(ENEMIES.goblin).toMatchObject({ hp: 30, speed: 2.8, dmgUnit: 5, dmgStructure: 3 });
    expect(ENEMIES.sapper.fuse).toMatchObject({ seconds: 2.5, structureDamage: 120, unitDamage: 25 });
  });

  it('the greybox map has 2 gaps (9 wall tiles), 2 routes and a 2×2 keep', () => {
    const m = MAPS.greybox;
    const all = m.rows.join('');
    expect([...all].filter((c) => c === 'a' || c === 'b').length).toBe(9);
    expect([...all].filter((c) => c === 'K').length).toBe(4);
    expect(Object.keys(m.routes)).toEqual(['A', 'B']);
  });
});
