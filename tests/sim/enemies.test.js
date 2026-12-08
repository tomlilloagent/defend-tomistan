import { describe, it, expect } from 'vitest';
import { createWorld, step } from '../helpers.js';
import { ARCH, EV, USTATE } from '../../src/sim/constants.js';
import { hitUnit, SRC } from '../../src/sim/combat.js';
import { spawnEnemy } from '../../src/sim/phases.js';
import { DT } from '../../src/sim/constants.js';

function cmd(w, c) {
  w.inbox.push(c);
  step(w);
}

/** A night with the scripted plan held back and no towers or keep shooting. */
function quietNight(setup) {
  const w = createWorld({ seed: 1 });
  if (setup) setup(w);
  cmd(w, { t: 'soundHorn' });
  w.director.next = w.director.n;
  w.shooters.length = 0;
  return w;
}

function arrowsFired(w, ticks) {
  let n = 0;
  for (let t = 0; t < ticks; t++) {
    w.events.clear();
    step(w);
    for (let k = 0; k < w.events.count; k++) if (w.events.type[k] === EV.FIRE && w.events.a[k] === -2) n++;
  }
  return n;
}

describe('Goblin Bowman (docs/06 §4.3)', () => {
  it('shoots the hero from range when it can see her', () => {
    const w = quietNight();
    const u = w.units;
    const h = w.hero.unit;
    const b = spawnEnemy(w, ARCH.ARCHER, 0);
    u.x[b] = u.x[h];
    u.y[b] = u.y[h] + 4.5;
    expect(arrowsFired(w, 45)).toBeGreaterThan(0);
    expect(u.state[b]).toBe(USTATE.ATTACK_UNIT);
    // it stands still to shoot
    const x = u.x[b],
      y = u.y[b];
    step(w);
    expect(u.x[b]).toBeCloseTo(x, 4);
    expect(u.y[b]).toBeCloseTo(y, 4);
  });

  it('cannot shoot through structures', () => {
    const w = quietNight((w) => {
      w.supplies = 999;
      w.inbox.push({ t: 'placeLine', b: 'stone', x0: 19, y0: 29, x1: 29, y1: 29 });
      step(w);
    });
    const u = w.units;
    const h = w.hero.unit;
    const b = spawnEnemy(w, ARCH.ARCHER, 0);
    u.x[b] = u.x[h];
    u.y[b] = 31.5;
    expect(arrowsFired(w, 20)).toBe(0);
  });
});

describe('Orc Shieldman (docs/06 §4.4)', () => {
  it('armour 3 cuts each hit, never below 1; blasts ignore it', () => {
    const w = quietNight();
    const u = w.units;
    const o = spawnEnemy(w, ARCH.ORC, 0);
    const hp = u.hp[o];
    expect(hitUnit(w, o, 12, false, SRC.TOWER, 0, 0)).toBe(9);
    expect(hitUnit(w, o, 2, false, SRC.TOWER, 0, 0)).toBe(1);
    expect(hitUnit(w, o, 10, true, SRC.BLAST, 0, 0)).toBe(10);
    expect(u.hp[o]).toBe(hp - 20);
  });

  it('a column keeps its leader’s pace', () => {
    const w = createWorld({ seed: 1 });
    w.tonight = { ...w.tonight, groups: [{ t: 'orcColumn', r: 0 }] };
    cmd(w, { t: 'soundHorn' });
    w.shooters.length = 0;
    const u = w.units;
    // the single group spawns in the middle of the window; give the column a moment to form
    const spawnAt = w.director.t[w.director.n - 1];
    for (let t = 0; t < spawnAt + 45; t++) step(w);
    const goblins = [];
    let orc = -1;
    for (let i = 0; i < u.highWater; i++) {
      if (!u.alive[i]) continue;
      if (u.arch[i] === ARCH.GOBLIN) goblins.push(i);
      if (u.arch[i] === ARCH.ORC && orc < 0) orc = i;
    }
    expect(goblins.length).toBe(4);
    expect(u.leader[goblins[0]]).toBe(u.handle(orc));
    const orcSpeed = w.content.arch[ARCH.ORC].speed;
    const gx = goblins.map((i) => u.x[i]),
      gy = goblins.map((i) => u.y[i]);
    step(w);
    for (let k = 0; k < goblins.length; k++) {
      const i = goblins[k];
      if (u.state[i] !== USTATE.MOVE || u.target[i] >= 0) continue;
      const d = Math.hypot(u.x[i] - gx[k], u.y[i] - gy[k]);
      // field step at the leader's speed, plus a little separation push
      expect(d).toBeLessThan(orcSpeed * DT * 1.6);
    }
  });
});

describe('wave generator (docs/07 §6)', () => {
  it('plans within the budget, always includes the debut, and is deterministic', async () => {
    const { planNight } = await import('../../src/sim/waves.js');
    for (let night = 2; night <= 7; night++) {
      const a = createWorld({ seed: 'gen' });
      const b = createWorld({ seed: 'gen' });
      const pa = planNight(a, night);
      const pb = planNight(b, night);
      expect(pa).toEqual(pb);
      const def = a.content.nights[night - 1];
      expect(pa.cost).toBeLessThanOrEqual(def.budget);
      expect(pa.cost).toBeGreaterThan(def.budget * 0.8);
      expect(pa.groups.some((g) => g.t === def.debut)).toBe(true);
    }
  });
});
