// @ts-check
// Terrain as one merged static mesh built once per map (docs/09 §4.4), plus a day-only overlay
// (build radius tint, pre-marked gap lines). Greybox: flat palette colours, simple blocks.
import * as THREE from 'three';
import { PALETTE } from '../data/visual/palette.js';
import { TERRAIN, FLAG } from '../sim/constants.js';
import { GeoBuilder, col } from './geo.js';

/**
 * @param {any} world
 * @param {THREE.Material} litMat
 */
export function buildTerrain(world, litMat) {
  const g = world.grid;
  const W = g.W,
    H = g.H;
  const b = new GeoBuilder();
  const grassA = col(PALETTE.grassA),
    grassB = col(PALETTE.grassB),
    dirt = col(PALETTE.dirt),
    dirtDark = col(PALETTE.dirtDark),
    leaf = col(PALETTE.leaf),
    pine = col(PALETTE.pine),
    rock = col(PALETTE.rock),
    cliff = col(PALETTE.stoneDark),
    water = col(PALETTE.water),
    earth = col(PALETTE.earth2);
  const tmp = new THREE.Color();
  // deterministic per-tile jitter for heights (presentation only)
  const jit = (/** @type {number} */ i) => (((i * 2654435761) >>> 0) % 1000) / 1000;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const t = g.terrain[i];
      const f = g.flags[i];
      let c = (x + y) & 1 ? grassA : grassB;
      if (f & FLAG.GAP) c = dirt;
      else if (f & FLAG.SPAWN) c = dirtDark;
      if (t === TERRAIN.WATER) {
        b.quadUp(x, y, x + 1, y + 1, -0.15, water);
        continue;
      }
      if (t === TERRAIN.FOREST) c = tmp.copy(grassB).lerp(leaf, 0.5);
      b.quadUp(x, y, x + 1, y + 1, 0, c);
      const j = jit(i);
      if (t === TERRAIN.FOREST && j > 0.45) {
        const s = 0.18 + j * 0.12;
        b.box(x + 0.5 - s, 0, y + 0.5 - s, x + 0.5 + s, 0.5 + j * 0.4, y + 0.5 + s, leaf);
      } else if (t === TERRAIN.DENSE_FOREST) {
        b.box(x + 0.1, 0, y + 0.1, x + 0.9, 1.1 + j * 0.9, y + 0.9, pine, 0.75);
      } else if (t === TERRAIN.ROCK) {
        b.box(x + 0.05, 0, y + 0.05, x + 0.95, 0.6 + j * 0.5, y + 0.95, rock, 0.8);
      } else if (t === TERRAIN.CLIFF) {
        b.box(x, 0, y, x + 1, 1.6 + j * 0.5, y + 1, cliff, 0.75);
      }
    }
  }
  // a skirt so the map edge reads as an island diorama
  b.box(-1, -1.2, -1, W + 1, -0.16, H + 1, earth, 0.7);
  const mesh = new THREE.Mesh(b.build(), litMat);
  mesh.matrixAutoUpdate = false;
  mesh.name = 'terrain';
  return mesh;
}

/**
 * Day overlay: build-radius tint and the pre-marked gap wall lines (docs/04 §3).
 * @param {any} world
 */
export function buildDayOverlay(world) {
  const g = world.grid;
  const W = g.W,
    H = g.H;
  const b = new GeoBuilder();
  const radius = new THREE.Color(1, 1, 0.9);
  const gapC = col(PALETTE.pathLine);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const f = g.flags[y * W + x];
      if (f & FLAG.GAP) {
        const m = 0.06;
        b.quadUp(x + m, y + m, x + 1 - m, y + 1 - m, 0.02, gapC);
      } else if (f & FLAG.BUILD_RADIUS && f & FLAG.BUILDABLE)
        b.quadUp(x + 0.04, y + 0.04, x + 0.96, y + 0.96, 0.01, radius);
    }
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(b.build(), mat);
  mesh.matrixAutoUpdate = false;
  mesh.renderOrder = 1;
  mesh.name = 'dayOverlay';
  return mesh;
}
