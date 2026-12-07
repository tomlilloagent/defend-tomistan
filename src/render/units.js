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

const BASE_COLOR = [PALETTE.imperialRed, PALETTE.goblin, PALETTE.goblinDark];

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
  const flash = new THREE.Color(1, 1, 1);
  const fuseC = col(PALETTE.sapperKeg);
  const shieldC = col(PALETTE.gold);
  const tmp = new THREE.Color();

  return {
    meshes,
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
        if (st === USTATE.FUSE && Math.sin(time * 18) > 0) tmp.copy(fuseC);
        const ht = u.hitT[i];
        if (ht < 0.12) tmp.lerp(flash, 1 - ht / 0.12);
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
