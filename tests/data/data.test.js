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
    expect(getContent().arch.length).toBe(3);
  });

  it('are frozen', () => {
    expect(Object.isFrozen(BUILDINGS.palisade)).toBe(true);
    expect(Object.isFrozen(NIGHTS[0].waves)).toBe(true);
  });

  it('theme rule: Pale white appears only on allowlisted palette entries', () => {
    const pale = PALETTE.pale.toLowerCase();
    for (const [k, v] of Object.entries(PALETTE))
      if (v.toLowerCase() === pale) expect(PALE_ALLOWLIST).toContain(k);
  });

  it('S1 nights: 5 fixed nights, Goblin Raiders 30–150 per night, sappers present', () => {
    expect(NIGHTS.length).toBe(5);
    const goblins = NIGHTS.map((n) =>
      n.waves.filter((w) => w.enemy === 'goblin').reduce((a, w) => a + w.count, 0),
    );
    expect(Math.min(...goblins)).toBe(30);
    expect(Math.max(...goblins)).toBe(150);
    expect(NIGHTS.some((n) => n.waves.some((w) => w.enemy === 'sapper'))).toBe(true);
  });

  it('numbers owned by the design docs are as written there', () => {
    expect(BUILDINGS.keep.hp).toBe(1000);
    expect(BUILDINGS.palisade).toMatchObject({ hp: 150, cost: { wood: 6 } });
    expect(BUILDINGS.stone).toMatchObject({ hp: 400, upgradeCost: { stone: 10 } });
    expect(BUILDINGS.gate).toMatchObject({ hp: 500, cost: { wood: 15, stone: 20 } });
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
