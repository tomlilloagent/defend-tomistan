// @ts-check
// Units: one InstancedMesh per archetype (docs/09 §4.4). Matrices are written straight into
// instanceMatrix from the SoA (interpolated prev → curr); no Object3D or Matrix4 per unit.
// Greybox deviation: per-instance matrices + instanceColor instead of custom iPosYaw/iAnim
// attributes and vertex animation (that is S3 work).
import * as THREE from 'three';
import { PALETTE } from '../data/visual/palette.js';
import { ARCH, ARCH_COUNT, USTATE } from '../sim/constants.js';
import { GeoBuilder, col } from './geo.js';

/** @param {number} arch */
function archGeometry(arch) {
  const b = new GeoBuilder();
  const white = new THREE.Color(1, 1, 1);
  const dark = col(PALETTE.soot);
  const pale = col(PALETTE.pale);
  if (arch === ARCH.HERO) {
    b.box(-0.28, 0, -0.22, 0.28, 0.9, 0.22, white, 0.85); // body (tinted imperial red)
    b.box(-0.17, 0.9, -0.17, 0.17, 1.2, 0.17, col(PALETTE.plaster), 0.9); // head
    b.box(-0.07, 0.35, 0.22, 0.07, 0.5, 0.75, col(PALETTE.stone), 0.9); // sword pointing forward
  } else if (arch === ARCH.ARCHER) {
    // small, a short bow taller than itself, a reed quiver (docs/06 §4.3)
    b.box(-0.17, 0, -0.15, 0.17, 0.52, 0.15, white, 0.85);
    b.box(-0.1, 0.4, 0.15, -0.04, 0.46, 0.21, pale, 1);
    b.box(0.04, 0.4, 0.15, 0.1, 0.46, 0.21, pale, 1);
    b.box(0.2, 0.05, 0.12, 0.25, 0.95, 0.18, col(PALETTE.woodDark), 1); // bow
    b.box(-0.12, 0.2, -0.3, 0.02, 0.62, -0.15, col(PALETTE.dirt), 0.9); // quiver
  } else if (arch === ARCH.ORC) {
    // large, round wagon-board shield, heavy club (docs/06 §4.4)
    b.box(-0.32, 0, -0.26, 0.32, 0.95, 0.26, white, 0.85);
    b.box(-0.18, 0.95, -0.18, 0.18, 1.2, 0.18, white, 0.8); // head
    b.box(-0.11, 1.02, 0.18, -0.04, 1.08, 0.23, pale, 1);
    b.box(0.04, 1.02, 0.18, 0.11, 1.08, 0.23, pale, 1);
    b.box(-0.42, 0.15, 0.28, 0.3, 0.9, 0.38, col(PALETTE.wood), 0.95); // shield
    b.box(-0.2, 0.4, 0.38, 0.06, 0.66, 0.41, col(PALETTE.woad), 1); // painted spiral (flat)
    b.box(0.32, 0.3, -0.05, 0.42, 0.4, 0.55, col(PALETTE.woodDark), 1); // club
  } else if (arch === ARCH.SAPPER) {
    b.box(-0.22, 0, -0.2, 0.22, 0.55, 0.2, white, 0.85);
    b.box(-0.2, 0.15, -0.42, 0.2, 0.55, -0.18, col(PALETTE.sapperKeg), 0.85); // keg on the back
    b.box(-0.11, 0.42, 0.2, -0.04, 0.48, 0.26, pale, 1); // eyes (Pale, allowlisted)
    b.box(0.04, 0.42, 0.2, 0.11, 0.48, 0.26, pale, 1);
  } else {
    b.box(-0.2, 0, -0.18, 0.2, 0.6, 0.18, white, 0.85);
    b.box(-0.11, 0.45, 0.18, -0.04, 0.51, 0.24, pale, 1);
    b.box(0.04, 0.45, 0.18, 0.11, 0.51, 0.24, pale, 1);
    b.box(0.18, 0.2, 0.0, 0.26, 0.3, 0.45, dark, 1); // blade
  }
  return b.build();
}

const BASE_COLOR = [PALETTE.imperialRed, PALETTE.goblin, PALETTE.goblinDark, PALETTE.goblinBow, PALETTE.orc];

/**
 * @param {THREE.Scene} scene @param {THREE.Material} mat @param {number} cap
 */
export function createUnitMeshes(scene, mat, cap) {
  /** @type {THREE.InstancedMesh[]} */
  const meshes = [];
  const base = [];
  for (let a = 0; a < ARCH_COUNT; a++) {
    const m = new THREE.InstancedMesh(archGeometry(a), mat, a === ARCH.HERO ? 4 : cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, new THREE.Color());
    /** @type {THREE.InstancedBufferAttribute} */ (m.instanceColor).setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.count = 0;
    m.name = 'units-' + a;
    scene.add(m);
    meshes.push(m);
    base.push(col(BASE_COLOR[a]));
  }
  const counts = new Int32Array(ARCH_COUNT);
  // corpses (docs/12 F1 death pop): a dying body stays in its archetype mesh for a moment,
  // squashes, tips over and sinks. Render-side only.
  const CORPSE_CAP = 96;
  const cX = new Float32Array(CORPSE_CAP),
    cZ = new Float32Array(CORPSE_CAP),
    cYaw = new Float32Array(CORPSE_CAP),
    cT = new Float32Array(CORPSE_CAP),
    cA = new Uint8Array(CORPSE_CAP);
  let cNext = 0;
  const CORPSE_LIFE = 0.55;
  const m4 = new THREE.Matrix4();
  const qy = new THREE.Quaternion();
  const qt = new THREE.Quaternion();
  const vp = new THREE.Vector3();
  const vs = new THREE.Vector3();
  const AX_Y = new THREE.Vector3(0, 1, 0);
  const AX_X = new THREE.Vector3(1, 0, 0);
  let lastTime = 0;
  const flash = new THREE.Color(1, 1, 1);
  const fuseC = col(PALETTE.sapperKeg);
  const shieldC = col(PALETTE.gold);
  const crownC = col(PALETTE.gold);
  const tmp = new THREE.Color();

  return {
    meshes,
    /**
     * A unit died: show its body falling.
     * @param {number} arch @param {number} x @param {number} y @param {number} fx @param {number} fy
     */
    addCorpse(arch, x, y, fx, fy) {
      const k = cNext;
      cNext = (cNext + 1) % CORPSE_CAP;
      cX[k] = x;
      cZ[k] = y;
      cYaw[k] = Math.atan2(fx, fy) + (Math.random() - 0.5) * 0.6;
      cT[k] = CORPSE_LIFE;
      cA[k] = arch;
    },
    clearCorpses() {
      cT.fill(0);
    },
    /**
     * @param {any} world @param {number} alpha interpolation factor @param {number} time seconds
     */
    update(world, alpha, time) {
      const u = world.units;
      const hw = u.highWater;
      counts.fill(0);
      const hero = world.hero;
      for (let i = 0; i < hw; i++) {
        if (!u.alive[i] || u.dead[i]) continue;
        const a = u.arch[i];
        if (a === ARCH.HERO && hero.down) continue;
        const m = meshes[a];
        const n = counts[a]++;
        if (n >= m.instanceMatrix.count) continue;
        const x = u.px[i] + (u.x[i] - u.px[i]) * alpha;
        const z = u.py[i] + (u.y[i] - u.py[i]) * alpha;
        let fx = u.fx[i],
          fz = u.fy[i];
        const fl = Math.hypot(fx, fz);
        if (fl < 1e-4) {
          fx = 0;
          fz = 1;
        } else {
          fx /= fl;
          fz /= fl;
        }
        const st = u.state[i];
        let y = 0,
          s = 1,
          jx = 0;
        if (st === USTATE.CLIMB) y = 0.9 * (1 - u.stateT[i] / 1.5);
        else if (st === USTATE.FUSE) {
          s = 0.85; // crouch
          jx = Math.sin(time * 60 + i) * 0.04;
        } else if (st === USTATE.ATTACK_STRUCTURE || st === USTATE.ATTACK_UNIT) {
          y = Math.max(0, Math.sin(time * 14 + i)) * 0.08;
        } else y = Math.abs(Math.sin(time * 10 + i * 1.3)) * 0.06;
        const crowned = u.crowned[i] === 1;
        if (crowned) s *= 1.3; // Crowned elites (docs/12 F7): bigger and gold
        const e = m.instanceMatrix.array;
        const o = n * 16;
        // rotation about Y taking local +z to (fx, fz), uniform scale s
        e[o] = fz * s;
        e[o + 1] = 0;
        e[o + 2] = -fx * s;
        e[o + 3] = 0;
        e[o + 4] = 0;
        e[o + 5] = s;
        e[o + 6] = 0;
        e[o + 7] = 0;
        e[o + 8] = fx * s;
        e[o + 9] = 0;
        e[o + 10] = fz * s;
        e[o + 11] = 0;
        e[o + 12] = x + jx;
        e[o + 13] = y;
        e[o + 14] = z;
        e[o + 15] = 1;
        tmp.copy(base[a]);
        if (a === ARCH.HERO && hero.shieldT > 0) tmp.lerp(shieldC, 0.55);
        if (crowned) tmp.lerp(crownC, 0.45 + 0.15 * Math.sin(time * 5));
        if (st === USTATE.FUSE && Math.sin(time * 18) > 0) tmp.copy(fuseC);
        const ht = u.hitT[i];
        if (ht < 0.12) tmp.lerp(flash, 1 - ht / 0.12);
        const c = /** @type {THREE.InstancedBufferAttribute} */ (m.instanceColor).array;
        c[n * 3] = tmp.r;
        c[n * 3 + 1] = tmp.g;
        c[n * 3 + 2] = tmp.b;
      }
      // corpses
      let dt = time - lastTime;
      lastTime = time;
      if (dt < 0 || dt > 0.1) dt = 0.016;
      for (let k = 0; k < CORPSE_CAP; k++) {
        if (cT[k] <= 0) continue;
        cT[k] -= dt;
        if (cT[k] <= 0) continue;
        const a = cA[k];
        const m = meshes[a];
        const n = counts[a]++;
        if (n >= m.instanceMatrix.count) continue;
        const age = CORPSE_LIFE - cT[k];
        const tip = Math.min(1, age / 0.22);
        const sink = age > 0.25 ? (age - 0.25) / (CORPSE_LIFE - 0.25) : 0;
        const pop = age < 0.06 ? 1 + age * 3 : 1.18 - Math.min(0.18, (age - 0.06) * 1.2);
        qy.setFromAxisAngle(AX_Y, cYaw[k]);
        qt.setFromAxisAngle(AX_X, -tip * 1.45);
        qy.multiply(qt);
        vp.set(cX[k], 0.05 - sink * 0.45, cZ[k]);
        vs.set(pop, pop * (1 - 0.25 * tip), pop);
        m4.compose(vp, qy, vs);
        m4.toArray(m.instanceMatrix.array, n * 16);
        tmp.copy(base[a]).multiplyScalar(0.55);
        if (age < 0.07) tmp.lerp(flash, 1 - age / 0.07);
        const c = /** @type {THREE.InstancedBufferAttribute} */ (m.instanceColor).array;
        c[n * 3] = tmp.r;
        c[n * 3 + 1] = tmp.g;
        c[n * 3 + 2] = tmp.b;
      }
      for (let a = 0; a < ARCH_COUNT; a++) {
        const m = meshes[a];
        m.count = Math.min(counts[a], m.instanceMatrix.count);
        m.instanceMatrix.needsUpdate = true;
        /** @type {THREE.InstancedBufferAttribute} */ (m.instanceColor).needsUpdate = true;
      }
    },
  };
}
