import { describe, it, expect } from 'vitest';
import { createWorld, step } from '../helpers.js';
import { PHASE, SSTATE, KIND, USTATE, TEAM, ARCH, EV, ALERT, FIELD } from '../../src/sim/constants.js';
import { damageStructure } from '../../src/sim/structures.js';
import { hitUnit, SRC } from '../../src/sim/combat.js';
import { spawnEnemy } from '../../src/sim/phases.js';

function cmd(w, c) {
  w.inbox.push(c);
  step(w);
}

function structAt(w, x, y) {
  const sid = w.grid.building[y * w.grid.W + x];
  return sid >= 0 ? w.structures[sid] : null;
}

function events(w, type) {
  const out = [];
  for (let k = 0; k < w.events.count; k++) if (w.events.type[k] === type) out.push(k);
  return out;
}

describe('structures and day building', () => {
  it('places instantly by day, pays the cost, and refuses at night', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'tower', x: 30, y: 23 });
    expect(structAt(w, 30, 23).kind).toBe(KIND.TOWER);
    expect(w.supplies).toBe(220 - 55);
    cmd(w, { t: 'soundHorn' });
    expect(w.phase).toBe(PHASE.NIGHT);
    w.events.clear();
    cmd(w, { t: 'place', b: 'palisade', x: 30, y: 25 });
    expect(structAt(w, 30, 25)).toBe(null);
    expect(events(w, EV.REJECT).length).toBe(1);
  });

  it('refuses barrier tiles, the keep, and tiles outside the build radius', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'palisade', x: 33, y: 21 }); // water
    cmd(w, { t: 'place', b: 'palisade', x: 23, y: 23 }); // keep
    cmd(w, { t: 'place', b: 'palisade', x: 40, y: 24 }); // outside radius
    expect(w.stats.rejects).toBe(3);
  });

  it('intact → damaged → rubble; rubble is passable and alerts fire', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'palisade', x: 33, y: 23 });
    const s = structAt(w, 33, 23);
    const i = 23 * w.grid.W + 33;
    expect(w.grid.solidEnemy[i]).toBe(1);
    w.events.clear();
    damageStructure(w, s.id, 80);
    expect(s.state).toBe(SSTATE.DAMAGED);
    damageStructure(w, s.id, 40);
    damageStructure(w, s.id, 100);
    expect(s.state).toBe(SSTATE.RUBBLE);
    expect(w.grid.solidEnemy[i]).toBe(0);
    expect(w.grid.cost[FIELD.KEEP][i]).toBe(w.grid.baseCost[i]);
    const kinds = events(w, EV.ALERT).map((k) => w.events.b[k]);
    expect(kinds).toEqual([ALERT.HP50, ALERT.HP25, ALERT.RUBBLE]);
  });

  it('a damaged palisade at ≤ 50% becomes cheap on the climb field only', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'palisade', x: 33, y: 23 });
    const s = structAt(w, 33, 23);
    const i = 23 * w.grid.W + 33;
    const before = w.grid.cost[FIELD.CLIMB][i];
    damageStructure(w, s.id, 80);
    expect(w.grid.cost[FIELD.CLIMB][i]).toBeLessThan(before);
    expect(w.grid.cost[FIELD.KEEP][i]).toBeGreaterThan(w.grid.cost[FIELD.CLIMB][i]);
  });

  it('undo the same day refunds in full; demolish on a later day refunds 50%', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'tower', x: 30, y: 23 });
    cmd(w, { t: 'demolish', x: 30, y: 23 });
    expect(w.supplies).toBe(220);
    cmd(w, { t: 'place', b: 'tower', x: 30, y: 23 });
    w.night = 2; // a later day
    cmd(w, { t: 'demolish', x: 30, y: 23 });
    expect(w.supplies).toBe(165 + 27); // floor(55 × 0.5)
  });

  it('palisade → stone wall upgrade costs 10 supplies; rubble rebuilds at 50% (rounded up)', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'palisade', x: 33, y: 23 });
    cmd(w, { t: 'place', b: 'stone', x: 33, y: 23 });
    const s = structAt(w, 33, 23);
    expect(s.kind).toBe(KIND.STONE);
    expect(s.maxHp).toBe(400);
    expect(w.supplies).toBe(220 - 6 - 10);
    damageStructure(w, s.id, 1000);
    expect(s.state).toBe(SSTATE.RUBBLE);
    cmd(w, { t: 'place', b: 'stone', x: 33, y: 23 });
    expect(s.state).toBe(SSTATE.INTACT);
    expect(w.supplies).toBe(204 - 8); // ceil(16 × 0.5)
  });
});

describe('combat', () => {
  it('damage is max(1, raw − armour); explosive ignores armour', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'soundHorn' });
    const hero = w.hero.unit;
    const hp0 = w.units.hp[hero];
    hitUnit(w, hero, 5, false, SRC.ENEMY, w.units.x[hero] + 1, w.units.y[hero]);
    expect(hp0 - w.units.hp[hero]).toBe(2); // armour 3
    hitUnit(w, hero, 2, false, SRC.ENEMY, w.units.x[hero] + 1, w.units.y[hero]);
    expect(hp0 - w.units.hp[hero]).toBe(3); // min 1
    hitUnit(w, hero, 5, true, SRC.BLAST, w.units.x[hero] + 1, w.units.y[hero]);
    expect(hp0 - w.units.hp[hero]).toBe(8);
  });

  it('Shield Wall cuts damage from the front arc by 80% only', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'soundHorn' });
    const u = w.units,
      h = w.hero.unit;
    cmd(w, { t: 'heroAim', x: u.x[h] + 5, y: u.y[h] });
    cmd(w, { t: 'ability', slot: 0 });
    expect(w.hero.shieldT).toBeGreaterThan(0);
    const hp0 = u.hp[h];
    hitUnit(w, h, 103, false, SRC.ENEMY, u.x[h] + 1, u.y[h]); // front: (103−3) × 0.2 = 20
    expect(hp0 - u.hp[h]).toBeCloseTo(20, 4);
    hitUnit(w, h, 103, false, SRC.ENEMY, u.x[h] - 1, u.y[h]); // behind: full 100
    expect(hp0 - u.hp[h]).toBeCloseTo(120, 4);
    // cooldown: a second cast is rejected
    w.stats.rejects = 0;
    cmd(w, { t: 'ability', slot: 0 });
    expect(w.stats.rejects).toBe(1);
  });

  it('a sapper lights a 2.5 s fuse at a wall and blasts 120 into it (plus 25 to nearby units)', () => {
    const w = createWorld({ seed: 2 });
    cmd(w, { t: 'placeLine', b: 'stone', x0: 33, y0: 22, x1: 33, y1: 25 });
    cmd(w, { t: 'soundHorn' });
    w.director.t.fill(1 << 30); // hold the scripted plan back: the night stays open
    const i = spawnEnemy(w, ARCH.SAPPER, 0);
    const u = w.units;
    let lit = -1;
    for (let t = 0; t < 30 * 20 && u.alive[i] && !u.dead[i]; t++) {
      step(w);
      if (lit < 0 && u.state[i] === USTATE.FUSE) lit = w.tick;
    }
    expect(lit).toBeGreaterThan(0);
    const exploded = w.tick;
    expect((exploded - lit) / 30).toBeCloseTo(2.5, 1);
    const hit = w.structures.filter((s) => s.kind === KIND.STONE && s.hp < s.maxHp);
    const touched = hit.find((s) => s.hp === 400 - 120);
    expect(touched).toBeTruthy();
  });

  it('a sapper killed during its fuse fizzles: no structure damage', () => {
    const w = createWorld({ seed: 2 });
    cmd(w, { t: 'placeLine', b: 'stone', x0: 33, y0: 22, x1: 33, y1: 25 });
    cmd(w, { t: 'soundHorn' });
    w.director.t.fill(1 << 30); // hold the scripted plan back: the night stays open
    const i = spawnEnemy(w, ARCH.SAPPER, 0);
    const u = w.units;
    for (let t = 0; t < 30 * 20 && u.state[i] !== USTATE.FUSE; t++) step(w);
    expect(u.state[i]).toBe(USTATE.FUSE);
    hitUnit(w, i, 999, false, SRC.HERO, u.x[i], u.y[i]);
    for (let t = 0; t < 90; t++) step(w);
    expect(w.structures.every((s) => s.hp === s.maxHp)).toBe(true);
  });

  it('Goblin Raiders climb a palisade at ≤ 50% HP, one at a time', () => {
    const w = createWorld({ seed: 3 });
    cmd(w, { t: 'placeLine', b: 'palisade', x0: 33, y0: 22, x1: 33, y1: 25 });
    cmd(w, { t: 'soundHorn' });
    w.director.t.fill(1 << 30); // hold the scripted plan back: the night stays open
    for (const s of w.structures) if (s.kind === KIND.PALISADE) damageStructure(w, s.id, 100);
    step(w);
    step(w);
    const u = w.units;
    for (let k = 0; k < 6; k++) spawnEnemy(w, ARCH.GOBLIN, 0);
    let maxClimbers = 0,
      inside = 0;
    for (let t = 0; t < 30 * 15; t++) {
      step(w);
      const perWall = new Map();
      for (let i = 0; i < u.highWater; i++)
        if (u.alive[i] && u.team[i] === TEAM.ENEMY && u.state[i] === USTATE.CLIMB)
          perWall.set(u.targetS[i], (perWall.get(u.targetS[i]) || 0) + 1);
      for (const v of perWall.values()) maxClimbers = Math.max(maxClimbers, v);
    }
    for (let i = 0; i < u.highWater; i++) if (u.alive[i] && u.team[i] === TEAM.ENEMY && u.inside[i]) inside++;
    expect(maxClimbers).toBe(1);
    expect(inside + w.nightStats.kills).toBeGreaterThan(0);
  });

  it('channelled repair restores 30 HP/s, roots the hero, and cannot raise rubble', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'palisade', x: 24, y: 28 });
    cmd(w, { t: 'soundHorn' });
    w.director.t.fill(1 << 30); // hold the scripted plan back: the night stays open
    const s = structAt(w, 24, 28);
    damageStructure(w, s.id, 100);
    // hero starts at (24, 26.5): walk next to the wall
    cmd(w, { t: 'heroMove', dx: 0, dy: 1 });
    for (let t = 0; t < 8; t++) step(w);
    cmd(w, { t: 'heroMove', dx: 0, dy: 0 });
    cmd(w, { t: 'channelRepair', on: true });
    const hp0 = s.hp;
    for (let t = 0; t < 30; t++) step(w);
    expect(s.hp - hp0).toBeCloseTo(30, 0);
    // rooted: move input is ignored while channelling
    const hx = w.units.x[w.hero.unit];
    cmd(w, { t: 'heroMove', dx: 1, dy: 0 });
    for (let t = 0; t < 10; t++) step(w);
    expect(w.units.x[w.hero.unit]).toBe(hx);
    cmd(w, { t: 'heroMove', dx: 0, dy: 0 });
    damageStructure(w, s.id, 999);
    for (let t = 0; t < 30; t++) step(w);
    expect(s.state).toBe(SSTATE.RUBBLE);
    expect(s.hp).toBe(0);
  });
});

describe('hero melee (docs/12 F2)', () => {
  /** A night with the plan held back and n goblins in front of the hero. */
  function arena(n) {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'soundHorn' });
    w.director.next = w.director.n;
    w.shooters.length = 0; // the keep would shoot them too
    const u = w.units;
    const h = w.hero.unit;
    const ids = [];
    for (let k = 0; k < n; k++) {
      const i = spawnEnemy(w, ARCH.GOBLIN, 0);
      u.x[i] = u.x[h] + (k % 2 ? 0.05 : -0.05);
      u.y[i] = u.y[h] + 0.5 + k * 0.15;
      u.hp[i] = u.maxHp[i] = 1000;
      ids.push(i);
    }
    cmd(w, { t: 'heroAim', x: u.x[h], y: u.y[h] + 3 });
    return { w, u, ids };
  }

  it('the cleave hits at most maxTargets enemies, nearest first', () => {
    const cap = createWorld({ seed: 1 }).content.hero.maxTargets;
    const { w, u, ids } = arena(cap + 2);
    cmd(w, { t: 'heroAttack', on: true });
    const hit = ids.filter((i) => u.hp[i] < 1000);
    expect(hit.length).toBe(cap);
    // nearest first: the closest is hit, the farthest is not
    expect(hit).toContain(ids[0]);
    expect(hit).not.toContain(ids[ids.length - 1]);
  });

  it('every third swing in a row is a finisher: ×1.5 damage and a knockback', () => {
    const { w, u, ids } = arena(1);
    const i = ids[0];
    cmd(w, { t: 'heroAttack', on: true });
    const dmg = [];
    let last = 1000;
    for (let t = 0; t < 120 && dmg.length < 3; t++) {
      // keep the target in reach until the finisher lands
      if (dmg.length < 2) {
        u.x[i] = u.x[w.hero.unit];
        u.y[i] = u.y[w.hero.unit] + 0.8;
      }
      step(w);
      if (u.hp[i] < last) {
        dmg.push(last - u.hp[i]);
        last = u.hp[i];
      }
    }
    const base = w.content.hero.damage;
    expect(dmg[0]).toBeCloseTo(base, 3);
    expect(dmg[1]).toBeCloseTo(base, 3);
    expect(dmg[2]).toBeCloseTo(base * 1.5, 3);
    const d = Math.hypot(u.x[i] - u.x[w.hero.unit], u.y[i] - u.y[w.hero.unit]);
    expect(d).toBeGreaterThan(1.3);
  });
});

describe('run persistence', () => {
  it("dawn pays the supply delivery plus the night's kill bounties (a sapper's own blast pays none)", () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'soundHorn' });
    w.director.next = w.director.n;
    const g = spawnEnemy(w, ARCH.GOBLIN, 0);
    const sp = spawnEnemy(w, ARCH.SAPPER, 0);
    const sp2 = spawnEnemy(w, ARCH.SAPPER, 0);
    hitUnit(w, g, 999, true, SRC.TOWER, 0, 0); // +1
    hitUnit(w, sp, 999, true, SRC.HERO, 0, 0); // +2
    hitUnit(w, sp2, 999, true, SRC.BLAST, 0, 0); // +0
    expect(w.loot).toBe(3);
    step(w);
    expect(w.phase).toBe(PHASE.DAWN);
    expect(w.supplies).toBe(220 + 80 + 3);
    expect(w.loot).toBe(0);
    expect(w.log[0].income).toEqual({ stipend: 80, loot: 3, reward: 0, total: 83 });
  });

  it('keep HP carries across nights, heals 50 at dawn (capped), damaged walls repair free, rubble stays', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'palisade', x: 33, y: 23 });
    cmd(w, { t: 'place', b: 'palisade', x: 33, y: 24 });
    cmd(w, { t: 'soundHorn' });
    const keep = w.structures[w.keepId];
    damageStructure(w, keep.id, 300);
    damageStructure(w, structAt(w, 33, 23).id, 50);
    damageStructure(w, structAt(w, 33, 24).id, 999);
    // kill every scripted spawn instantly so the night clears
    w.director.next = w.director.n;
    for (let i = 0; i < w.units.highWater; i++)
      if (w.units.alive[i] && w.units.team[i] === TEAM.ENEMY) hitUnit(w, i, 999, true, SRC.TOWER, 0, 0);
    step(w);
    expect(w.phase).toBe(PHASE.DAWN);
    expect(keep.hp).toBe(750);
    expect(structAt(w, 33, 23).hp).toBe(150);
    expect(structAt(w, 33, 24).state).toBe(SSTATE.RUBBLE);
    expect(w.log[0].lost.length).toBe(1);
    cmd(w, { t: 'draftPick', id: w.draft.offer[0] });
    cmd(w, { t: 'threatPick', card: 0 });
    cmd(w, { t: 'continue' });
    expect(w.phase).toBe(PHASE.DAY);
    expect(w.night).toBe(2);
    expect(keep.hp).toBe(750);
    cmd(w, { t: 'soundHorn' });
    damageStructure(w, keep.id, 10);
    w.director.next = w.director.n;
    for (let i = 0; i < w.units.highWater; i++)
      if (w.units.alive[i] && w.units.team[i] === TEAM.ENEMY) hitUnit(w, i, 999, true, SRC.TOWER, 0, 0);
    step(w);
    expect(keep.hp).toBe(790);
  });

  it('defeat when the keep falls', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'soundHorn' });
    damageStructure(w, w.keepId, 5000);
    step(w);
    expect(w.phase).toBe(PHASE.DEFEAT);
  });

  it('enemy HP scales +8% per night and damage +4%', () => {
    const w = createWorld({ seed: 1 });
    w.night = 4;
    cmd(w, { t: 'soundHorn' });
    const i = spawnEnemy(w, ARCH.GOBLIN, 0);
    expect(w.units.maxHp[i]).toBeCloseTo(30 * 1.24, 4);
    expect(w.units.dmgMul[i]).toBeCloseTo(1.12, 6);
  });
});
