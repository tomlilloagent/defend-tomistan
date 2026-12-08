import { describe, it, expect } from 'vitest';
import { createWorld, step } from '../helpers.js';
import { ARCH, EV, PHASE } from '../../src/sim/constants.js';
import { killUnit } from '../../src/sim/combat.js';
import { spawnEnemy, planTonight } from '../../src/sim/phases.js';

function cmd(w, c) {
  w.inbox.push(c);
  step(w);
}
function count(w, type) {
  let n = 0;
  for (let k = 0; k < w.events.count; k++) if (w.events.type[k] === type) n++;
  return n;
}
function structAt(w, x, y) {
  const sid = w.grid.building[y * w.grid.W + x];
  return sid >= 0 ? w.structures[sid] : null;
}

describe('the Crowned and its chest (docs/12 F7)', () => {
  it('a crowned night marks one non-sapper spawn with double HP', () => {
    const w = createWorld({ seed: 5 });
    w.night = 5;
    planTonight(w);
    expect(w.tonight.crowned).toBe(1);
    cmd(w, { t: 'soundHorn' });
    const d = w.director;
    let marked = 0;
    for (let k = 0; k < d.n; k++)
      if (d.crowned[k]) {
        marked++;
        expect(w.content.arch[d.arch[k]].fuse).toBeFalsy();
      }
    expect(marked).toBe(1);
    const u = w.units;
    let found = -1;
    for (let t = 0; t < 30 * 120 && found < 0; t++) {
      step(w);
      for (let i = 0; i < u.highWater; i++) if (u.alive[i] && u.crowned[i]) found = i;
    }
    expect(found).toBeGreaterThanOrEqual(0);
    const base = w.content.arch[u.arch[found]].hp;
    // night scaling applies on top; the Crowned has at least double the base
    expect(u.maxHp[found]).toBeGreaterThanOrEqual(base * w.rules.crowned.hpMul);
    expect(u.hp[found]).toBe(u.maxHp[found]);
  });

  it('drops a chest the Captain must grab; the night waits for it', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'soundHorn' });
    const d = w.director;
    d.next = d.n; // nothing else spawns
    const u = w.units;
    const i = spawnEnemy(w, ARCH.ORC, 0);
    u.crowned[i] = 1;
    const h = w.hero.unit;
    u.x[i] = u.x[h] + 3;
    u.y[i] = u.y[h];
    w.events.clear();
    killUnit(w, i, 0);
    expect(count(w, EV.CHEST_DROP)).toBe(1);
    // the night does not end while the chest is on the ground
    for (let t = 0; t < 10; t++) step(w);
    expect(w.phase).toBe(PHASE.NIGHT);
    const loot0 = w.loot;
    u.x[h] = w.chests.x[0];
    u.y[h] = w.chests.y[0];
    w.events.clear();
    step(w);
    expect(count(w, EV.CHEST_TAKEN)).toBe(1);
    // the chest is paid with tonight's loot; with it taken the night ends
    expect(w.phase).toBe(PHASE.DAWN);
    expect(w.log[w.log.length - 1].income.loot).toBe(loot0 + w.rules.crowned.chestValue);
  });

  it('an unclaimed chest is lost after its timer', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'soundHorn' });
    w.director.next = w.director.n;
    const u = w.units;
    const i = spawnEnemy(w, ARCH.GOBLIN, 0);
    u.crowned[i] = 1;
    u.x[i] = 2;
    u.y[i] = 2;
    killUnit(w, i, 0);
    let lost = 0;
    const ticks = Math.ceil(w.rules.crowned.chestSeconds * 30) + 5;
    for (let t = 0; t < ticks && w.phase === PHASE.NIGHT; t++) {
      w.events.clear();
      step(w);
      lost += count(w, EV.CHEST_LOST);
    }
    expect(lost).toBe(1);
    expect(w.nightStats.chestsLost).toBe(1);
  });
});

describe('Rally (docs/12 F7)', () => {
  it('towers near the Captain fire 1.5× faster while it lasts; then it cools down', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'tower', x: 24, y: 30 });
    cmd(w, { t: 'soundHorn' });
    w.director.t.fill(1 << 30);
    const tower = structAt(w, 24, 30);
    w.shooters = [tower.id];
    const u = w.units;
    const h = w.hero.unit;
    u.x[h] = tower.cx;
    u.y[h] = tower.cy + 1.5;
    const g = spawnEnemy(w, ARCH.ORC, 0);
    const shots = () => {
      let n = 0;
      for (let t = 0; t < 120; t++) {
        u.x[g] = tower.cx + 4;
        u.y[g] = tower.cy;
        u.hp[g] = u.maxHp[g];
        w.events.clear();
        step(w);
        n += count(w, EV.FIRE);
      }
      return n;
    };
    const plain = shots();
    cmd(w, { t: 'ability', slot: 1 });
    expect(w.hero.rallyT).toBeGreaterThan(0);
    const rallied = shots();
    expect(rallied).toBeGreaterThan(plain * 1.3);
    w.stats.rejects = 0;
    cmd(w, { t: 'ability', slot: 1 });
    expect(w.stats.rejects).toBe(1);
  });
});
