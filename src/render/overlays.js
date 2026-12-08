// @ts-check
// World-space overlays (docs/09 §4.4 "markers + path lines", §8): projectiles, live path lines
// with breach markers, the placement ghost, HP bars, the aim reticle, repair highlight and simple
// explosion / impact puffs. Each is one instanced draw.
import * as THREE from 'three';
import { PALETTE } from '../data/visual/palette.js';
import { SSTATE, ARCH, EV, PHASE } from '../sim/constants.js';
import { col, setTS, setColor, dynamicInstanced, commit } from './geo.js';

const FX_CAP = 128;
const CHIP_CAP = 192;
const TRAIL = 3; // projectile + 2 trailing copies (shot trails, docs/12 F1)

/** fx kinds */
export const FX = Object.freeze({ BLAST: 0, SWING: 1, DUST: 2, RING: 3, SPARK: 4, RALLY: 5 });

/**
 * @param {THREE.Scene} scene
 * @param {THREE.Material} litMat
 * @param {{unitCap:number, projectileCap:number}} caps
 */
export function createOverlays(scene, litMat, caps) {
  const basic = new THREE.MeshBasicMaterial({ fog: true });
  const ghostMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false });
  const fxMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false });
  const barMat = new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, fog: false });

  const proj = dynamicInstanced(
    new THREE.BoxGeometry(0.14, 0.14, 0.14),
    basic,
    caps.projectileCap * TRAIL,
    'projectiles',
  );
  const dash = dynamicInstanced(new THREE.BoxGeometry(0.34, 0.05, 0.34), basic, 1600, 'pathLines');
  const breach = dynamicInstanced(
    new THREE.TorusGeometry(0.42, 0.07, 4, 16).rotateX(Math.PI / 2),
    basic,
    16,
    'breach',
  );
  const ghost = dynamicInstanced(
    new THREE.BoxGeometry(0.96, 1.0, 0.96).translate(0, 0.5, 0),
    ghostMat,
    256,
    'ghost',
  );
  const barGeo = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0);
  const bars = dynamicInstanced(barGeo, barMat, 2 * (caps.unitCap + 256), 'bars');
  bars.renderOrder = 10;
  const reticle = dynamicInstanced(
    new THREE.TorusGeometry(0.3, 0.04, 4, 20).rotateX(Math.PI / 2),
    basic,
    4,
    'reticle',
  );
  const fx = dynamicInstanced(new THREE.IcosahedronGeometry(1, 0), fxMat, FX_CAP, 'fx');
  const ring = dynamicInstanced(
    new THREE.TorusGeometry(1, 0.08, 3, 24).rotateX(Math.PI / 2),
    fxMat,
    24,
    'rings',
  );
  const chips = dynamicInstanced(new THREE.BoxGeometry(0.09, 0.09, 0.09), litMat, CHIP_CAP, 'chips');
  // Crowned chests (docs/12 F7): a gold box with a lid band, bobbing until grabbed
  const chest = dynamicInstanced(
    new THREE.BoxGeometry(0.5, 0.36, 0.36).translate(0, 0.18, 0),
    litMat,
    8,
    'chests',
  );
  const chestBeam = dynamicInstanced(
    new THREE.CylinderGeometry(0.06, 0.06, 3, 6).translate(0, 1.5, 0),
    fxMat,
    8,
    'chestBeams',
  );
  for (const m of [proj, dash, breach, ghost, bars, reticle, fx, ring, chips, chest, chestBeam]) scene.add(m);

  const C = {
    proj: col(PALETTE.lantern),
    line: col(PALETTE.pathLine),
    seek: col(PALETTE.pathSeeker),
    chest: col(PALETTE.gold),
    breach: col(PALETTE.breach),
    ok: col(PALETTE.ghostOk),
    bad: col(PALETTE.ghostBad),
    barBg: col(PALETTE.soot),
    barEnemy: col(PALETTE.imperialRed),
    barHero: col(PALETTE.ghostOk),
    barStruct: col(PALETTE.gold),
    reticle: col(PALETTE.pathLine),
    repair: col(PALETTE.ghostOk),
    blast: col(PALETTE.sapperKeg),
    impact: col(PALETTE.lantern),
    shield: col(PALETTE.gold),
    dust: col(PALETTE.dirt),
    spark: col(PALETTE.pathLine),
    arrow: col(PALETTE.woodDark),
    rally: col(PALETTE.gold),
  };
  const tmpC = new THREE.Color();

  // fx pool (SoA)
  const fxX = new Float32Array(FX_CAP),
    fxY = new Float32Array(FX_CAP),
    fxT = new Float32Array(FX_CAP),
    fxDur = new Float32Array(FX_CAP),
    fxR = new Float32Array(FX_CAP),
    fxKind = new Uint8Array(FX_CAP);
  let fxNext = 0;
  // debris chips (SoA): simple ballistic bits for deaths and wall hits
  const chX = new Float32Array(CHIP_CAP),
    chY = new Float32Array(CHIP_CAP),
    chZ = new Float32Array(CHIP_CAP),
    chVX = new Float32Array(CHIP_CAP),
    chVY = new Float32Array(CHIP_CAP),
    chVZ = new Float32Array(CHIP_CAP),
    chT = new Float32Array(CHIP_CAP),
    chR = new Float32Array(CHIP_CAP),
    chG = new Float32Array(CHIP_CAP),
    chB = new Float32Array(CHIP_CAP);
  let chNext = 0;
  /**
   * @param {number} x @param {number} y @param {number} h height @param {number} n count
   * @param {THREE.Color} c @param {number} speed
   */
  function spawnChips(x, y, h, n, c, speed) {
    for (let k = 0; k < n; k++) {
      const i = chNext;
      chNext = (chNext + 1) % CHIP_CAP;
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.4 + Math.random() * 0.8);
      chX[i] = x;
      chZ[i] = y;
      chY[i] = h;
      chVX[i] = Math.cos(a) * sp;
      chVZ[i] = Math.sin(a) * sp;
      chVY[i] = 2 + Math.random() * 3;
      chT[i] = 0.55 + Math.random() * 0.35;
      const j = 0.8 + Math.random() * 0.3;
      chR[i] = c.r * j;
      chG[i] = c.g * j;
      chB[i] = c.b * j;
    }
  }
  /** @param {number} x @param {number} y @param {number} r @param {number} dur @param {number} kind */
  function spawnFx(x, y, r, dur, kind) {
    const k = fxNext;
    fxNext = (fxNext + 1) % FX_CAP;
    fxX[k] = x;
    fxY[k] = y;
    fxR[k] = r;
    fxT[k] = 0;
    fxDur[k] = dur;
    fxKind[k] = kind;
  }

  // billboard basis for bars
  const q = new THREE.Quaternion();
  const m4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  let barN = 0;
  /** @param {number} x @param {number} y @param {number} z @param {number} w @param {number} f @param {THREE.Color} c */
  function bar(x, y, z, w, f, c) {
    if (barN + 2 > bars.instanceMatrix.count) return;
    pos.set(x - w / 2, y, z);
    scl.set(w, 0.09, 1);
    m4.compose(pos, q, scl);
    bars.setMatrixAt(barN, m4);
    setColor(bars, barN++, C.barBg);
    scl.set(w * Math.max(0, Math.min(1, f)), 0.09, 1);
    pos.y += 0.001;
    m4.compose(pos, q, scl);
    bars.setMatrixAt(barN, m4);
    setColor(bars, barN++, c);
  }

  const chipCols = [
    col(PALETTE.imperialRed),
    col(PALETTE.goblinDark),
    col(PALETTE.sapperKeg),
    col(PALETTE.goblinBow),
    col(PALETTE.wood),
  ];
  /** @param {number} arch */
  function chipColor(arch) {
    return chipCols[arch] || chipCols[1];
  }

  return {
    meshes: { proj, dash, breach, ghost, bars, reticle, fx, ring, chips },
    /** Extra chip colours by archetype (set by the app once content is known). @param {THREE.Color[]} cs */
    setChipColors(cs) {
      for (let k = 0; k < cs.length; k++) chipCols[k] = cs[k];
    },
    /**
     * Turn sim events into presentation fx (called before the ring is cleared).
     * @param {any} ev EventRing
     */
    consume(ev) {
      for (let k = 0; k < ev.count; k++) {
        const t = ev.type[k];
        if (t === EV.EXPLODE) {
          spawnFx(ev.x[k], ev.y[k], ev.v[k], 0.45, FX.BLAST);
          spawnFx(ev.x[k], ev.y[k], ev.v[k] * 1.6, 0.5, FX.RING);
          spawnChips(ev.x[k], ev.y[k], 0.3, 14, C.blast, 4);
        } else if (t === EV.HERO_SWING) spawnFx(ev.x[k], ev.y[k], ev.v[k] > 0 ? 1.7 : 1.2, 0.2, FX.SWING);
        else if (t === EV.DEATH) spawnChips(ev.x[k], ev.y[k], 0.4, 7, chipColor(ev.b[k]), 2.2);
        else if (t === EV.STRUCTURE_DAMAGE) {
          if (Math.random() < 0.5)
            spawnFx(ev.x[k] + (Math.random() - 0.5) * 0.6, ev.y[k] + 0.3, 0.32, 0.4, FX.DUST);
        } else if (t === EV.STRUCTURE_STATE && ev.b[k] === SSTATE.RUBBLE) {
          spawnFx(ev.x[k], ev.y[k], 1.4, 0.7, FX.DUST);
          spawnFx(ev.x[k], ev.y[k], 1.8, 0.45, FX.RING);
          spawnChips(ev.x[k], ev.y[k], 0.8, 16, C.dust, 3);
        } else if (t === EV.IMPACT) spawnFx(ev.x[k], ev.y[k], 0.18, 0.15, FX.SPARK);
        else if (t === EV.BURN) spawnFx(ev.x[k], ev.y[k], 0.35, 0.3, FX.SPARK);
        else if (t === EV.ABILITY && ev.a[k] === 1) spawnFx(ev.x[k], ev.y[k], ev.v[k], 0.6, FX.RALLY);
      }
    },
    /**
     * @param {any} view
     *  {world, alpha, time, dt, camera, showLines, lines, ghostTiles, ghostCount, ghostOk, aim, linesSeek}
     */
    update(view) {
      const w = view.world;
      const u = w.units;
      const alpha = view.alpha;
      // ---- projectiles (arc)
      const p = w.proj;
      let n = 0;
      const pe = proj.instanceMatrix.array;
      for (let k = 0; k < p.highWater; k++) {
        if (!p.alive[k]) continue;
        const x = p.px[k] + (p.x[k] - p.px[k]) * alpha;
        const z = p.py[k] + (p.y[k] - p.py[k]) * alpha;
        const f = p.flight[k] > 0 ? Math.min(1, p.t[k] / p.flight[k]) : 1;
        const enemy = p.kind[k] === 2;
        const h0 = p.kind[k] === 1 ? 2.6 : enemy ? 0.6 : 2.2;
        const h = h0 * (1 - f) + 0.5 + Math.sin(f * Math.PI) * 0.8;
        const c = enemy ? C.arrow : C.proj;
        setTS(pe, n, x, h, z, 1, 1, 1);
        setColor(proj, n++, c);
        // trail: two shrinking copies at earlier points of the flight
        const dx = p.x[k] - p.px[k],
          dz = p.y[k] - p.py[k];
        for (let j = 1; j < TRAIL; j++) {
          const ff = f - j * 0.06;
          if (ff <= 0) break;
          const hh = h0 * (1 - ff) + 0.5 + Math.sin(ff * Math.PI) * 0.8;
          const sc = 1 - j * 0.3;
          setTS(pe, n, x - dx * j * 0.9, hh, z - dz * j * 0.9, sc, sc, sc);
          setColor(proj, n++, c);
        }
      }
      commit(proj, n);

      // ---- path lines (marching dashes) + breach markers
      let d = 0,
        b = 0;
      if (view.showLines && view.lines) {
        const de = dash.instanceMatrix.array;
        const be = breach.instanceMatrix.array;
        const W = w.grid.W;
        const phase = (view.time * 2.2) % 1;
        const sets = view.alarm
          ? [view.lines.seek]
          : view.linesSeek
            ? [view.lines.keep, view.lines.seek]
            : [view.lines.keep];
        for (let s = 0; s < sets.length; s++) {
          const list = sets[s];
          const seekSet = view.alarm || s === 1;
          const c = seekSet ? C.seek : C.line;
          const off = seekSet ? 0.12 : 0;
          for (let r = 0; r < list.length; r++) {
            const L = list[r];
            if (L.len < 2 || !(view.routeMask & (1 << r))) continue;
            for (let k = 0; k + 1 < L.len && d < dash.instanceMatrix.count; k++) {
              const a = L.tiles[k],
                bb = L.tiles[k + 1];
              const ax = (a % W) + 0.5 + off,
                ay = ((a / W) | 0) + 0.5 + off,
                bx = (bb % W) + 0.5 + off,
                by = ((bb / W) | 0) + 0.5 + off;
              setTS(de, d, ax + (bx - ax) * phase, 0.06 + s * 0.01, ay + (by - ay) * phase, 1, 1, 1);
              setColor(dash, d++, c);
            }
            if (L.breach >= 0 && b < breach.instanceMatrix.count) {
              const pulse = 1 + Math.sin(view.time * 6) * 0.12;
              setTS(be, b, (L.breach % W) + 0.5, 1.75 + s * 0.3, ((L.breach / W) | 0) + 0.5, pulse, 1, pulse);
              setColor(breach, b++, s === 0 ? C.breach : C.seek);
            }
          }
        }
      }
      commit(dash, d);
      commit(breach, b);

      // ---- Crowned chests
      let chn = 0;
      const ch = w.chests;
      const che = chest.instanceMatrix.array;
      const cbe = chestBeam.instanceMatrix.array;
      for (let k = 0; k < ch.t.length; k++) {
        if (ch.t[k] <= 0) continue;
        // blink in the last 5 seconds
        const blink = ch.t[k] < 5 && Math.sin(view.time * 14) < 0;
        const bob = 0.08 + Math.sin(view.time * 3 + k) * 0.06;
        const sc = blink ? 0.85 : 1;
        setTS(che, chn, ch.x[k], bob, ch.y[k], sc, sc, sc);
        setColor(chest, chn, C.chest);
        setTS(cbe, chn, ch.x[k], 0, ch.y[k], 1, 1, 1);
        setColor(chestBeam, chn, C.chest);
        chn++;
      }
      commit(chest, chn);
      commit(chestBeam, chn);

      // ---- ghost
      let g = 0;
      if (view.ghostCount > 0) {
        const ge = ghost.instanceMatrix.array;
        const W = w.grid.W;
        for (let k = 0; k < view.ghostCount && g < ghost.instanceMatrix.count; k++) {
          const t = view.ghostTiles[k];
          setTS(ge, g, (t % W) + 0.5, 0, ((t / W) | 0) + 0.5, 1, view.ghostHeight || 1, 1);
          setColor(ghost, g++, view.ghostOk ? C.ok : C.bad);
        }
      }
      commit(ghost, g);

      // ---- HP bars (damaged enemies, the hero at night, damaged structures)
      barN = 0;
      q.copy(view.camera.quaternion);
      if (w.phase === PHASE.NIGHT || w.phase === PHASE.DAY || w.phase === PHASE.DAWN) {
        for (let i = 0; i < u.highWater; i++) {
          if (!u.alive[i] || u.dead[i]) continue;
          const isHero = u.arch[i] === ARCH.HERO;
          if (isHero && (w.hero.down || w.phase !== PHASE.NIGHT)) continue;
          if (!isHero && u.hp[i] >= u.maxHp[i]) continue;
          const x = u.px[i] + (u.x[i] - u.px[i]) * alpha;
          const z = u.py[i] + (u.y[i] - u.py[i]) * alpha;
          bar(
            x,
            isHero ? 1.55 : 0.95,
            z,
            isHero ? 0.9 : 0.6,
            u.hp[i] / u.maxHp[i],
            isHero ? C.barHero : C.barEnemy,
          );
        }
        const ss = w.structures;
        for (let k = 0; k < ss.length; k++) {
          const s = ss[k];
          if (s.removed || s.state === SSTATE.RUBBLE || s.hp >= s.maxHp || k === w.keepId) continue;
          bar(s.cx, 2.0, s.cy, 0.8, s.hp / s.maxHp, C.barStruct);
        }
      }
      commit(bars, barN);

      // ---- reticle + repair target
      let r = 0;
      const re = reticle.instanceMatrix.array;
      if (view.aim) {
        setTS(re, r, view.aim.x, 0.05, view.aim.y, 1, 1, 1);
        setColor(reticle, r++, C.reticle);
      }
      const h = w.hero;
      if (w.phase === PHASE.NIGHT && h.repairTarget >= 0 && h.repairing) {
        const s = w.structures[h.repairTarget];
        const pulse = 1.4 + Math.sin(view.time * 10) * 0.15;
        setTS(re, r, s.cx, 0.1, s.cy, pulse, 1, pulse);
        setColor(reticle, r++, C.repair);
      }
      if (w.phase === PHASE.NIGHT && h.shieldT > 0 && h.unit >= 0 && !h.down) {
        const i = h.unit;
        const x = u.px[i] + (u.x[i] - u.px[i]) * alpha + u.fx[i] * 0.6;
        const z = u.py[i] + (u.y[i] - u.py[i]) * alpha + u.fy[i] * 0.6;
        setTS(re, r, x, 0.5, z, 2.2, 1, 2.2);
        setColor(reticle, r++, C.shield);
      }
      commit(reticle, r);

      // ---- fx
      let f = 0,
        rn = 0;
      const fe = fx.instanceMatrix.array;
      const ree = ring.instanceMatrix.array;
      for (let k = 0; k < FX_CAP; k++) {
        if (fxDur[k] <= 0) continue;
        fxT[k] += view.dt;
        if (fxT[k] >= fxDur[k]) {
          fxDur[k] = 0;
          continue;
        }
        const tt = fxT[k] / fxDur[k];
        const kind = fxKind[k];
        if (kind === FX.RING || kind === FX.RALLY) {
          if (rn >= ring.instanceMatrix.count) continue;
          const s = fxR[k] * (0.2 + 0.8 * Math.sqrt(tt));
          setTS(ree, rn, fxX[k], 0.15, fxY[k], s, 1, s);
          tmpC.copy(kind === FX.RALLY ? C.rally : C.blast).multiplyScalar(1 - tt);
          setColor(ring, rn++, tmpC);
          continue;
        }
        let s = fxR[k] * (0.3 + 0.7 * tt),
          sy = s,
          y = 0.2,
          c = C.impact;
        if (kind === FX.BLAST) {
          sy = s * 0.7;
          c = C.blast;
        } else if (kind === FX.SWING) sy = s * 0.15;
        else if (kind === FX.DUST) {
          y = 0.4 + tt * 0.8;
          c = C.dust;
        } else if (kind === FX.SPARK) {
          y = 0.6;
          s = fxR[k] * (1 - tt);
          sy = s;
          c = C.spark;
        }
        setTS(fe, f, fxX[k], y, fxY[k], s, sy, s);
        tmpC.copy(c).multiplyScalar(1 - tt * 0.6);
        setColor(fx, f++, tmpC);
      }
      commit(fx, f);
      commit(ring, rn);

      // ---- debris chips
      let cn = 0;
      const ce = chips.instanceMatrix.array;
      const dt = view.dt;
      for (let i = 0; i < CHIP_CAP; i++) {
        if (chT[i] <= 0) continue;
        chT[i] -= dt;
        chVY[i] -= 14 * dt;
        chX[i] += chVX[i] * dt;
        chZ[i] += chVZ[i] * dt;
        chY[i] += chVY[i] * dt;
        if (chY[i] < 0.03) {
          chY[i] = 0.03;
          chVY[i] *= -0.3;
          chVX[i] *= 0.6;
          chVZ[i] *= 0.6;
        }
        const sc = chT[i] < 0.2 ? chT[i] / 0.2 : 1;
        setTS(ce, cn, chX[i], chY[i], chZ[i], sc, sc, sc);
        tmpC.setRGB(chR[i], chG[i], chB[i]);
        setColor(chips, cn++, tmpC);
      }
      commit(chips, cn);
    },
  };
}
