// @ts-check
// Scripted fort policies and a simple hero bot for the headless runner (docs/09 §12.1).
// Bots are clients: they read world state and emit commands, exactly like the player's input.
import { FLAG, PHASE, SSTATE, TEAM, USTATE, KIND, KIND_KEYS } from '../src/sim/constants.js';

/**
 * @typedef {{t:string, [k:string]: any}} Cmd
 * @typedef {(world:any, push:(c:Cmd)=>void) => void} DayPolicy
 */

/** Gap wall lines and tower spots on the greybox template. */
const GREYBOX = {
  gapLines: [
    { x0: 33, y0: 22, x1: 33, y1: 25 },
    { x0: 21, y0: 33, x1: 25, y1: 33 },
  ],
  // second lines one tile inside (wood only): a breach in the first line is not yet a hole
  innerLines: [
    { x0: 32, y0: 22, x1: 32, y1: 25 },
    { x0: 21, y0: 32, x1: 25, y1: 32 },
  ],
  towers: [
    { x: 30, y: 23 },
    { x: 23, y: 30 },
    { x: 30, y: 26 },
    { x: 26, y: 30 },
    { x: 29, y: 21 },
    { x: 20, y: 29 },
  ],
  // later towers deeper in, covering the keep approach
  extraTowers: [
    { x: 28, y: 24 },
    { x: 24, y: 28 },
    { x: 28, y: 27 },
    { x: 27, y: 28 },
    { x: 29, y: 25 },
    { x: 25, y: 29 },
  ],
};

/** @type {Record<string, DayPolicy>} */
export const POLICIES = {
  /** Build nothing. */
  none() {},

  /** A new player's first day: one palisade line across each gap and one tower, nothing more. */
  thin(world, push) {
    if (world.night !== 1) return;
    for (const l of GREYBOX.gapLines) push({ t: 'placeLine', b: 'palisade', ...l });
    push({ t: 'place', b: 'tower', ...GREYBOX.towers[0] });
  },

  /**
   * Wall every gap with palisades, a tower behind each gap; later days rebuild rubble, upgrade the
   * gap lines to stone, then add towers.
   */
  gapwall(world, push) {
    for (const l of GREYBOX.gapLines) push({ t: 'placeLine', b: 'palisade', ...l });
    if (world.night === 1) {
      for (let k = 0; k < 3; k++) push({ t: 'place', b: 'tower', ...GREYBOX.towers[k] });
      return;
    }
    // rebuild rubble (placeLine above rebuilds palisade rubble; stone rubble needs 'stone')
    for (const s of world.structures)
      if (!s.removed && s.state === SSTATE.RUBBLE && s.kind !== KIND.KEEP)
        push({ t: 'place', b: KIND_KEYS[s.kind], x: s.x, y: s.y });
    for (const l of GREYBOX.gapLines) push({ t: 'placeLine', b: 'stone', ...l });
    for (const t of GREYBOX.towers) push({ t: 'place', b: 'tower', ...t });
    for (const l of GREYBOX.innerLines) push({ t: 'placeLine', b: 'palisade', ...l });
    if (world.night >= 4) {
      for (const l of GREYBOX.innerLines) push({ t: 'placeLine', b: 'stone', ...l });
      for (const t of GREYBOX.extraTowers) push({ t: 'place', b: 'tower', ...t });
    }
  },
};

/**
 * A simple hero bot (docs/09 §12.1): intercept lit sappers, fight enemies inside or near the
 * walls, channel repairs on damaged walls when idle, otherwise return to the keep.
 * Emits commands only when its decision changes.
 */
export class HeroBot {
  constructor() {
    this.mx = 0;
    this.my = 0;
    this.attack = false;
    this.repair = false;
    this.ax = 0;
    this.ay = 0;
  }

  /** Emit an aim command only when the aim point moved noticeably. @param {(c:Cmd)=>void} push @param {number} x @param {number} y */
  aim(push, x, y) {
    if (Math.abs(x - this.ax) + Math.abs(y - this.ay) < 0.25) return;
    this.ax = x;
    this.ay = y;
    push({ t: 'heroAim', x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 });
  }

  /**
   * Plug strategy: stand just inside the gap under the most pressure, kill what climbs in, kill
   * lit sappers, channel repairs on the gap's weakest wall when nothing is inside, Shield Wall
   * when hurt.
   * @param {any} world @param {(c:Cmd)=>void} push
   */
  think(world, push) {
    if (world.phase !== PHASE.NIGHT) return;
    const h = world.hero;
    const u = world.units;
    const hi = h.unit;
    if (h.down) return;
    const hx = u.x[hi],
      hy = u.y[hi];
    const kc = world.mapInfo.keepCentre;
    const gc = world.gapCentres;
    // pressure per gap: enemies within 5 tiles of the wall-line centre
    let gapBest = -1,
      gapCount = 0;
    for (let g = 0; g < gc.length; g += 2) {
      let c = 0;
      for (let i = 0; i < u.highWater; i++)
        if (
          u.alive[i] &&
          !u.dead[i] &&
          u.team[i] === TEAM.ENEMY &&
          Math.hypot(u.x[i] - gc[g], u.y[i] - gc[g + 1]) < 5
        )
          c++;
      if (c > gapCount) {
        gapCount = c;
        gapBest = g;
      }
    }
    // nearest enemy inside the walls (lit sappers first)
    let best = -1,
      bestScore = Infinity;
    for (let i = 0; i < u.highWater; i++) {
      if (!u.alive[i] || u.dead[i] || u.team[i] !== TEAM.ENEMY) continue;
      const t = Math.floor(u.y[i]) * world.grid.W + Math.floor(u.x[i]);
      const inside = (world.grid.flags[t] & FLAG.INSIDE) !== 0;
      if (!inside) continue;
      let score = Math.hypot(u.x[i] - hx, u.y[i] - hy);
      if (u.state[i] === USTATE.FUSE) score -= 20;
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    }
    let tx = kc.x,
      ty = kc.y + 2.5,
      attack = false,
      repair = false,
      slack = 0.3;
    if (gapBest >= 0) {
      const dx = kc.x - gc[gapBest],
        dy = kc.y - gc[gapBest + 1];
      const l = Math.hypot(dx, dy);
      tx = gc[gapBest] + (dx / l) * 1.6;
      ty = gc[gapBest + 1] + (dy / l) * 1.6;
    }
    // fetch a Crowned chest when nothing is inside the walls (straight line; may stall on a wall)
    let chestK = -1;
    if (best < 0 || bestScore >= 7) {
      const ch = world.chests;
      let cd = 14;
      for (let k = 0; k < ch.t.length; k++) {
        if (ch.t[k] <= 0) continue;
        const dd = Math.hypot(ch.x[k] - hx, ch.y[k] - hy);
        if (dd < cd) {
          cd = dd;
          chestK = k;
        }
      }
    }
    if (chestK >= 0) {
      tx = world.chests.x[chestK];
      ty = world.chests.y[chestK];
      slack = 0.1;
    } else if (best >= 0 && bestScore < 7) {
      tx = u.x[best];
      ty = u.y[best];
      slack = 1.0;
      attack = Math.hypot(tx - hx, ty - hy) < 1.8;
      this.aim(push, tx, ty);
    } else {
      // repair the most damaged wall within 4 tiles of where we stand
      let ws = null;
      for (const s of world.structures)
        if (
          !s.removed &&
          s.kind !== KIND.KEEP &&
          s.state === SSTATE.DAMAGED &&
          Math.hypot(s.cx - tx, s.cy - ty) < 4
        )
          if (!ws || s.hp / s.maxHp < ws.hp / ws.maxHp) ws = s;
      if (ws) {
        const dx = kc.x - ws.cx,
          dy = kc.y - ws.cy;
        const l = Math.hypot(dx, dy) || 1;
        tx = ws.cx + (dx / l) * 1.0;
        ty = ws.cy + (dy / l) * 1.0;
        repair = Math.hypot(tx - hx, ty - hy) < 0.45;
        this.aim(push, ws.cx, ws.cy);
      }
      // swing at anything in reach across the wall line
      for (let i = 0; i < u.highWater; i++)
        if (
          u.alive[i] &&
          !u.dead[i] &&
          u.team[i] === TEAM.ENEMY &&
          Math.hypot(u.x[i] - hx, u.y[i] - hy) < 1.6
        ) {
          attack = !repair;
          if (attack) this.aim(push, u.x[i], u.y[i]);
          break;
        }
    }
    if (u.hp[hi] < u.maxHp[hi] * 0.5 && h.shieldCd <= 0 && best >= 0) push({ t: 'ability', slot: 0 });
    // Rally when a crowd is near the wall we stand by
    if (h.rallyCd <= 0) {
      let near = 0;
      for (let i = 0; i < u.highWater; i++)
        if (u.alive[i] && !u.dead[i] && u.team[i] === TEAM.ENEMY && Math.hypot(u.x[i] - hx, u.y[i] - hy) < 6)
          near++;
      if (near >= 6) push({ t: 'ability', slot: 1 });
    }
    let mx = 0,
      my = 0;
    const dx = tx - hx,
      dy = ty - hy;
    const d = Math.hypot(dx, dy);
    if (d > slack && !repair) {
      mx = Math.round((dx / d) * 4) / 4;
      my = Math.round((dy / d) * 4) / 4;
    }
    if (mx !== this.mx || my !== this.my) push({ t: 'heroMove', dx: mx, dy: my });
    if (attack !== this.attack) push({ t: 'heroAttack', on: attack });
    if (repair !== this.repair) push({ t: 'channelRepair', on: repair });
    this.mx = mx;
    this.my = my;
    this.attack = attack;
    this.repair = repair;
  }
}
