import { describe, it, expect } from 'vitest';
import { createWorld, step } from '../helpers.js';
import { ARCH, BOON, BOON_COUNT, KIND, PHASE, USTATE, EV, REJECT } from '../../src/sim/constants.js';
import { hitUnit, SRC, towerDamageMul } from '../../src/sim/combat.js';
import { spawnEnemy } from '../../src/sim/phases.js';
import { damageStructure } from '../../src/sim/structures.js';
import { offerDraft, pickBoon } from '../../src/sim/boons.js';

function cmd(w, c) {
  w.inbox.push(c);
  step(w);
}
function structAt(w, x, y) {
  const sid = w.grid.building[y * w.grid.W + x];
  return sid >= 0 ? w.structures[sid] : null;
}
/** Night with the scripted plan held back (the night stays open). */
function night(w) {
  cmd(w, { t: 'soundHorn' });
  w.director.t.fill(1 << 30);
  return w;
}
function rejects(w, code) {
  let n = 0;
  for (let k = 0; k < w.events.count; k++) if (w.events.type[k] === EV.REJECT && w.events.a[k] === code) n++;
  return n;
}

describe('the dawn draft (docs/08 §3)', () => {
  it('offers 3 distinct unheld boons, the same for the same seed', () => {
    const a = createWorld({ seed: 'draft' });
    const b = createWorld({ seed: 'draft' });
    a.boons[BOON.RICOCHET] = 1;
    b.boons[BOON.RICOCHET] = 1;
    offerDraft(a);
    offerDraft(b);
    expect(a.draft.offer).toEqual(b.draft.offer);
    expect(new Set(a.draft.offer).size).toBe(3);
    expect(a.draft.offer).not.toContain(BOON.RICOCHET);
    for (const id of a.draft.offer) expect(id >= 0 && id < BOON_COUNT).toBe(true);
  });

  it('dawn blocks until a card is taken; only offered cards can be taken', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'soundHorn' });
    w.director.next = w.director.n;
    for (let t = 0; t < 5 && w.phase === PHASE.NIGHT; t++) step(w);
    expect(w.phase).toBe(PHASE.DAWN);
    expect(w.draft.offer.length).toBe(3);
    w.events.clear();
    cmd(w, { t: 'continue' });
    expect(w.phase).toBe(PHASE.DAWN);
    expect(rejects(w, REJECT.PICK_FIRST)).toBe(1);
    const not = [...Array(BOON_COUNT).keys()].find((id) => !w.draft.offer.includes(id));
    cmd(w, { t: 'draftPick', id: not });
    expect(w.boons[not]).toBe(0);
    cmd(w, { t: 'draftPick', id: w.draft.offer[1] });
    expect(w.boons[w.draft.offer[1]]).toBe(1);
    cmd(w, { t: 'draftPick', id: w.draft.offer[2] }); // one pick per dawn
    expect(w.boons[w.draft.offer[2]]).toBe(0);
    cmd(w, { t: 'continue' });
    expect(w.phase).toBe(PHASE.DAWN); // the road is not chosen yet
    cmd(w, { t: 'threatPick', card: 1 });
    cmd(w, { t: 'continue' });
    expect(w.phase).toBe(PHASE.DAY);
  });

  it('a held tag doubles the weight of cards that share it', () => {
    // statistical: with Wall held, Wall cards show up more often than without
    let withTag = 0,
      without = 0;
    for (let s = 0; s < 300; s++) {
      const a = createWorld({ seed: 'w' + s });
      a.boons[BOON.BURNING_PITCH] = 1; // Wall, Fire
      offerDraft(a);
      if (a.draft.offer.includes(BOON.BONDED_COURSES)) withTag++;
      const b = createWorld({ seed: 'w' + s });
      b.boons[BOON.QUARTERMASTER] = 1; // Gold
      offerDraft(b);
      if (b.draft.offer.includes(BOON.BONDED_COURSES)) without++;
    }
    expect(withTag).toBeGreaterThan(without);
  });
});

describe('boons (docs/12 F5)', () => {
  it('Burning Pitch: enemies attacking a wall burn, faster below half HP', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'palisade', x: 24, y: 30 });
    night(w);
    w.shooters.length = 0;
    w.boons[BOON.BURNING_PITCH] = 1;
    const u = w.units;
    const s = structAt(w, 24, 30);
    const g = spawnEnemy(w, ARCH.GOBLIN, 0);
    u.x[g] = 24.5;
    u.y[g] = 31.3;
    u.hp[g] = u.maxHp[g] = 500;
    u.state[g] = USTATE.ATTACK_STRUCTURE;
    u.targetS[g] = s.id;
    u.target[g] = -1;
    u.cooldown[g] = 99; // isolate the fire damage
    for (let t = 0; t < 30; t++) {
      u.state[g] = USTATE.ATTACK_STRUCTURE;
      step(w);
    }
    expect(500 - u.hp[g]).toBeCloseTo(3, 3);
    damageStructure(w, s.id, s.maxHp * 0.6);
    const hp = u.hp[g];
    for (let t = 0; t < 30; t++) {
      u.state[g] = USTATE.ATTACK_STRUCTURE;
      step(w);
    }
    expect(hp - u.hp[g]).toBeCloseTo(6, 3);
  });

  it('Ricochet: a killing bolt bounces to a nearby enemy for half damage', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'tower', x: 24, y: 30 });
    night(w);
    w.boons[BOON.RICOCHET] = 1;
    const u = w.units;
    const keep = structAt(w, 24, 30);
    w.shooters = [keep.id]; // the tower only
    const a = spawnEnemy(w, ARCH.GOBLIN, 0);
    const b = spawnEnemy(w, ARCH.GOBLIN, 0);
    u.x[a] = keep.cx + 3;
    u.y[a] = keep.cy;
    u.x[b] = keep.cx + 4.5;
    u.y[b] = keep.cy;
    u.hp[a] = 1;
    u.hp[b] = u.maxHp[b] = 100;
    for (let t = 0; t < 60; t++) {
      u.x[a] = keep.cx + 3; // hold still
      u.x[b] = keep.cx + 4.5;
      u.y[b] = keep.cy;
      u.state[b] = USTATE.MOVE;
      step(w);
      if (w.nightStats.ricochets > 0) break;
    }
    expect(w.nightStats.ricochets).toBe(1);
    let got = 0;
    for (let t = 0; t < 30 && !got; t++) {
      u.x[b] = keep.cx + 4.5;
      u.y[b] = keep.cy;
      w.shooters.length = 0; // only the bounce may hit now
      const hp = u.hp[b];
      step(w);
      got = hp - u.hp[b];
    }
    expect(got).toBeCloseTo(w.content.kinds[KIND.TOWER].attack.damage * 0.5, 3);
  });

  it('Second Wind: repairing heals the Captain; she revives 30% sooner', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'palisade', x: 24, y: 28 });
    night(w);
    w.boons[BOON.SECOND_WIND] = 1;
    const s = structAt(w, 24, 28);
    damageStructure(w, s.id, 100);
    const h = w.hero.unit;
    w.units.hp[h] = 100;
    cmd(w, { t: 'heroMove', dx: 0, dy: 1 });
    for (let t = 0; t < 8; t++) step(w);
    cmd(w, { t: 'heroMove', dx: 0, dy: 0 });
    cmd(w, { t: 'channelRepair', on: true });
    for (let t = 0; t < 30; t++) step(w);
    expect(w.units.hp[h]).toBeGreaterThan(110);
    hitUnit(w, h, 99999, true, SRC.ENEMY, 0, 0);
    const rv = w.content.hero.revive;
    expect(w.hero.downT).toBeCloseTo(Math.min(rv.capSeconds, rv.baseSeconds + rv.perNightSeconds) * 0.7, 4);
  });

  it('Quartermaster: the horn pays 10% of unspent supplies, up to 20', () => {
    const w = createWorld({ seed: 1 });
    w.boons[BOON.QUARTERMASTER] = 1;
    w.supplies = 150;
    cmd(w, { t: 'soundHorn' });
    expect(w.supplies).toBe(165);
    const v = createWorld({ seed: 1 });
    v.boons[BOON.QUARTERMASTER] = 1;
    v.supplies = 400;
    cmd(v, { t: 'soundHorn' });
    expect(v.supplies).toBe(420);
  });

  it('Bonded Courses: damage to a stone wall is shared with up to 2 stone neighbours', () => {
    const w = createWorld({ seed: 1 });
    w.supplies = 999;
    cmd(w, { t: 'placeLine', b: 'stone', x0: 22, y0: 29, x1: 26, y1: 29 });
    w.boons[BOON.BONDED_COURSES] = 1;
    const mid = structAt(w, 24, 29);
    damageStructure(w, mid.id, 90);
    expect(mid.maxHp - mid.hp).toBeCloseTo(30, 4);
    expect(structAt(w, 23, 29).maxHp - structAt(w, 23, 29).hp).toBeCloseTo(30, 4);
    expect(structAt(w, 25, 29).maxHp - structAt(w, 25, 29).hp).toBeCloseTo(30, 4);
    expect(structAt(w, 22, 29).hp).toBe(structAt(w, 22, 29).maxHp);
  });

  it('Thousand Cuts: Captain hits stack Bleed; towers hit bleeding targets harder', () => {
    const w = night(createWorld({ seed: 1 }));
    w.boons[BOON.THOUSAND_CUTS] = 1;
    w.shooters.length = 0;
    const u = w.units;
    const h = w.hero.unit;
    const g = spawnEnemy(w, ARCH.GOBLIN, 0);
    u.hp[g] = u.maxHp[g] = 1000;
    cmd(w, { t: 'heroAim', x: u.x[h], y: u.y[h] + 3 });
    cmd(w, { t: 'heroAttack', on: true });
    for (let t = 0; t < 90; t++) {
      u.x[g] = u.x[h];
      u.y[g] = u.y[h] + 0.8;
      step(w);
    }
    expect(u.bleed[g]).toBeGreaterThanOrEqual(3);
    const tower = { kind: KIND.TOWER, x: 0, y: 0 };
    expect(towerDamageMul(w, tower, g)).toBeCloseTo(1 + 0.08 * u.bleed[g], 5);
    cmd(w, { t: 'heroAttack', on: false });
    for (let t = 0; t < 4 * 30 + 2; t++) step(w);
    expect(u.bleed[g]).toBe(0);
  });

  it('Open Gates: gates are open ground for enemies; towers by a gate hit twice as hard', () => {
    const w = createWorld({ seed: 1 });
    cmd(w, { t: 'place', b: 'gate', x: 33, y: 23 });
    cmd(w, { t: 'place', b: 'tower', x: 31, y: 23 });
    cmd(w, { t: 'place', b: 'tower', x: 27, y: 27 });
    const gate = structAt(w, 33, 23);
    expect(w.grid.solidEnemy[23 * w.grid.W + 33]).toBe(1);
    w.phase = PHASE.DAWN;
    w.draft = { offer: [BOON.OPEN_GATES], picked: -1 };
    expect(pickBoon(w, BOON.OPEN_GATES)).toBe(true);
    expect(w.grid.solidEnemy[23 * w.grid.W + 33]).toBe(0);
    expect(gate.removed).toBe(false);
    const g = 0;
    expect(towerDamageMul(w, structAt(w, 31, 23), g)).toBe(2);
    expect(towerDamageMul(w, structAt(w, 27, 27), g)).toBe(1);
  });

  it('Echoing Horn: towers fire twice as fast for the first 20 s', () => {
    const w = createWorld({ seed: 1 });
    w.boons[BOON.ECHOING_HORN] = 1;
    night(w);
    const u = w.units;
    const keep = w.structures[w.keepId];
    const g = spawnEnemy(w, ARCH.GOBLIN, 0);
    u.hp[g] = u.maxHp[g] = 9999;
    let shots = 0;
    for (let t = 0; t < 60; t++) {
      u.x[g] = keep.cx + 3;
      u.y[g] = keep.cy;
      w.events.clear();
      step(w);
      for (let k = 0; k < w.events.count; k++)
        if (w.events.type[k] === EV.FIRE && w.events.a[k] === keep.id) shots++;
    }
    expect(shots).toBeGreaterThanOrEqual(4); // 2 s at 2 shots/s (keep rate 1)
  });
});

describe('the threat draft (docs/07 §7, docs/12 F6)', () => {
  function toDawn(seed) {
    const w = createWorld({ seed });
    cmd(w, { t: 'soundHorn' });
    w.director.next = w.director.n;
    for (let t = 0; t < 5 && w.phase === PHASE.NIGHT; t++) step(w);
    return w;
  }

  it('offers a Standard and a Heavy road for the next night, both with its debut', () => {
    const w = toDawn('roads');
    const th = w.threat;
    expect(th.cards.length).toBe(2);
    const [a, b] = th.cards;
    const def = w.content.nights[1];
    expect(a.night).toBe(2);
    expect(a.mul).toBeGreaterThanOrEqual(90);
    expect(a.mul).toBeLessThanOrEqual(110);
    expect(b.mul).toBeGreaterThanOrEqual(115);
    expect(b.mul).toBeLessThanOrEqual(130);
    expect(b.cost).toBeGreaterThan(a.cost);
    for (const c of th.cards) expect(c.groups.some((g) => g.t === def.debut)).toBe(true);
    expect(th.rewards[1].supplies).toBeGreaterThan(th.rewards[0].supplies);
  });

  it('the chosen road becomes tonight; its reward is paid at the next dawn only if held', () => {
    const w = toDawn('roads');
    cmd(w, { t: 'draftPick', id: w.draft.offer[0] });
    cmd(w, { t: 'threatPick', card: 1 });
    const heavy = w.threat.cards[1];
    const reward = w.threat.rewards[1];
    cmd(w, { t: 'continue' });
    expect(w.tonight).toBe(heavy);
    cmd(w, { t: 'soundHorn' });
    expect(w.director.n).toBe(heavy.total);
    // clear the night at once
    w.director.next = w.director.n;
    const u = w.units;
    for (let i = 0; i < u.highWater; i++)
      if (u.alive[i] && u.team[i] === 0) hitUnit(w, i, 9999, true, SRC.BLAST, 0, 0);
    const before = w.supplies;
    for (let t = 0; t < 5 && w.phase === PHASE.NIGHT; t++) step(w);
    expect(w.phase).toBe(PHASE.DAWN);
    const inc = w.log[w.log.length - 1].income;
    expect(inc.reward).toBe(reward.supplies);
    expect(w.supplies - before).toBe(inc.total);
    expect(w.rerolls).toBe(reward.reroll);
  });

  it('a reroll redraws the boon offer', () => {
    const w = toDawn('reroll');
    w.rerolls = 1;
    const first = w.draft.offer.slice();
    cmd(w, { t: 'draftReroll' });
    expect(w.rerolls).toBe(0);
    expect(w.draft.offer.length).toBe(3);
    expect(w.draft.offer).not.toEqual(first);
    w.events.clear();
    cmd(w, { t: 'draftReroll' }); // none left
    expect(rejects(w, REJECT.UNKNOWN)).toBe(1);
  });
});
