// @ts-check
// Structures: an InstancedMesh per kind plus rubble (docs/09 §4.4 uses a BatchedMesh; greybox
// uses instancing per kind, ≤ 6 draws). Rebuilt each frame from the structure list — a few
// hundred matrices at most. Damage darkens the instance colour; rubble is a low heap.
import * as THREE from 'three';
import { PALETTE } from '../data/visual/palette.js';
import { KIND, SSTATE, FLAG, PHASE } from '../sim/constants.js';
import { GeoBuilder, col } from './geo.js';

/** @param {number} kind */
function kindGeometry(kind) {
  const b = new GeoBuilder();
  const wood = col(PALETTE.wood),
    woodDark = col(PALETTE.woodDark),
    stone = col(PALETTE.stone),
    stoneDark = col(PALETTE.stoneDark),
    plaster = col(PALETTE.plaster),
    roof = col(PALETTE.roofRed),
    lantern = col(PALETTE.lantern);
  switch (kind) {
    case KIND.KEEP:
      b.box(0.1, 0, 0.1, 1.9, 2.2, 1.9, stone, 0.82);
      b.box(0.3, 2.2, 0.3, 1.7, 3.2, 1.7, plaster, 0.85);
      b.box(0.2, 3.2, 0.2, 1.8, 3.6, 1.8, roof, 0.8);
      b.box(0.85, 1.2, 1.9, 1.15, 1.6, 1.96, lantern, 1); // the keep lamp
      break;
    case KIND.PALISADE:
      for (let k = 0; k < 3; k++) {
        const x0 = 0.08 + k * 0.29;
        b.box(x0, 0, 0.3, x0 + 0.26, 1.0 + (k & 1) * 0.12, 0.7, k & 1 ? woodDark : wood, 0.85);
      }
      b.box(0.04, 0.55, 0.26, 0.96, 0.68, 0.74, woodDark, 0.9);
      break;
    case KIND.STONE:
      b.box(0.02, 0, 0.12, 0.98, 1.3, 0.88, stone, 0.82);
      b.box(0.02, 1.3, 0.12, 0.3, 1.5, 0.88, stoneDark, 0.9);
      b.box(0.7, 1.3, 0.12, 0.98, 1.5, 0.88, stoneDark, 0.9);
      break;
    case KIND.GATE:
      b.box(0.0, 0, 0.15, 0.2, 1.5, 0.85, stone, 0.82);
      b.box(0.8, 0, 0.15, 1.0, 1.5, 0.85, stone, 0.82);
      b.box(0.2, 0, 0.3, 0.8, 1.1, 0.7, woodDark, 0.85);
      b.box(0.0, 1.5, 0.15, 1.0, 1.7, 0.85, stoneDark, 0.9);
      break;
    case KIND.TOWER:
      b.box(0.12, 0, 0.12, 0.88, 2.1, 0.88, stone, 0.82);
      b.box(0.04, 2.1, 0.04, 0.96, 2.35, 0.96, wood, 0.9);
      b.box(0.2, 2.35, 0.2, 0.8, 2.9, 0.8, roof, 0.8);
      break;
    default:
      // rubble
      b.box(0.1, 0, 0.15, 0.55, 0.25, 0.6, stoneDark, 0.8);
      b.box(0.45, 0, 0.4, 0.9, 0.18, 0.85, col(PALETTE.earth1), 0.8);
      b.box(0.3, 0, 0.1, 0.8, 0.12, 0.4, woodDark, 0.8);
  }
  return b.build();
}

const RUBBLE = 5;
const MESH_KINDS = [KIND.KEEP, KIND.PALISADE, KIND.STONE, KIND.GATE, KIND.TOWER, RUBBLE];

/**
 * @param {THREE.Scene} scene @param {THREE.Material} mat @param {number} cap
 */
export function createStructureMeshes(scene, mat, cap) {
  /** @type {THREE.InstancedMesh[]} */
  const meshes = [];
  for (const k of MESH_KINDS) {
    const m = new THREE.InstancedMesh(kindGeometry(k), mat, k === KIND.KEEP ? 1 : cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, new THREE.Color(1, 1, 1));
    m.frustumCulled = false;
    m.count = 0;
    m.name = 'structures-' + k;
    scene.add(m);
    meshes[k] = m;
  }
  const counts = new Int32Array(MESH_KINDS.length);
  const tmp = new THREE.Color();
  const hurt = col(PALETTE.soot);
  const blockC = col(PALETTE.stoneDark);
  const white = new THREE.Color(1, 1, 1);
  // hit flash + shudder per structure id (docs/12 F1)
  const hitT = new Float32Array(cap).fill(9);
  let lastT = 0;

  /** @param {THREE.InstancedMesh} m @param {number} n @param {number} x @param {number} z @param {number} sy */
  function put(m, n, x, z, sy) {
    const e = m.instanceMatrix.array;
    const o = n * 16;
    e.fill(0, o, o + 16);
    e[o] = 1;
    e[o + 5] = sy;
    e[o + 10] = 1;
    e[o + 12] = x;
    e[o + 13] = 0;
    e[o + 14] = z;
    e[o + 15] = 1;
  }
  /** @param {THREE.InstancedMesh} m @param {number} n @param {THREE.Color} c */
  function color(m, n, c) {
    const a = /** @type {THREE.InstancedBufferAttribute} */ (m.instanceColor).array;
    a[n * 3] = c.r;
    a[n * 3 + 1] = c.g;
    a[n * 3 + 2] = c.b;
  }

  return {
    meshes,
    /** A structure was hit. @param {number} id */
    hit(id) {
      if (id >= 0 && id < cap) hitT[id] = 0;
    },
    /** @param {any} world @param {number} [time] seconds */
    update(world, time = 0) {
      let dt = time - lastT;
      lastT = time;
      if (dt < 0 || dt > 0.1) dt = 0.016;
      counts.fill(0);
      const ss = world.structures;
      for (let k = 0; k < ss.length; k++) {
        const s = ss[k];
        if (s.removed) continue;
        const mk = s.state === SSTATE.RUBBLE ? RUBBLE : s.kind;
        const m = meshes[mk];
        const n = counts[mk]++;
        if (n >= m.instanceMatrix.count) continue;
        const f = s.maxHp > 0 ? s.hp / s.maxHp : 1;
        let jx = 0;
        let fl = 0;
        if (k < cap && hitT[k] < 0.16) {
          hitT[k] += dt;
          fl = 1 - hitT[k] / 0.16;
          jx = Math.sin(hitT[k] * 90) * 0.05 * fl;
        }
        put(m, n, s.x + jx, s.y, mk === RUBBLE ? 1 : 0.75 + 0.25 * f);
        tmp.setRGB(1, 1, 1);
        if (mk !== RUBBLE && f < 1) tmp.lerp(hurt, (1 - f) * 0.65);
        if (fl > 0) tmp.lerp(white, fl * 0.6);
        color(m, n, tmp);
      }
      // perf scene: player-toggled blocks render as stone walls
      if (world.phase === PHASE.PERF) {
        const g = world.grid;
        const m = meshes[KIND.STONE];
        for (let i = 0; i < g.N; i++) {
          if (!(g.flags[i] & FLAG.PERF_BLOCK)) continue;
          const n = counts[KIND.STONE]++;
          if (n >= m.instanceMatrix.count) break;
          put(m, n, i % g.W, (i / g.W) | 0, 1);
          color(m, n, blockC);
        }
      }
      for (const k of MESH_KINDS) {
        const m = meshes[k];
        m.count = Math.min(counts[k], m.instanceMatrix.count);
        m.instanceMatrix.needsUpdate = true;
        /** @type {THREE.InstancedBufferAttribute} */ (m.instanceColor).needsUpdate = true;
      }
    },
  };
}
