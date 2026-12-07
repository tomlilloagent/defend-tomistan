// @ts-check
// Tiny geometry builder for greybox merged meshes: flat-shaded boxes and quads with vertex colours.
import * as THREE from 'three';

export class GeoBuilder {
  constructor() {
    /** @type {number[]} */ this.pos = [];
    /** @type {number[]} */ this.nrm = [];
    /** @type {number[]} */ this.col = [];
  }

  /**
   * Axis-aligned quad facing +y at height y.
   * @param {number} x0 @param {number} z0 @param {number} x1 @param {number} z1 @param {number} y
   * @param {THREE.Color} c
   */
  quadUp(x0, z0, x1, z1, y, c) {
    this._tri(x0, y, z0, x0, y, z1, x1, y, z1, 0, 1, 0, c);
    this._tri(x0, y, z0, x1, y, z1, x1, y, z0, 0, 1, 0, c);
  }

  /**
   * Box from (x0,y0,z0) to (x1,y1,z1). Bottom face omitted. `shade` darkens the sides a little
   * (cheap fake AO, docs/11).
   * @param {number} x0 @param {number} y0 @param {number} z0
   * @param {number} x1 @param {number} y1 @param {number} z1
   * @param {THREE.Color} c @param {number} [shade]
   */
  box(x0, y0, z0, x1, y1, z1, c, shade = 0.85) {
    const s = c.clone().multiplyScalar(shade);
    this.quadUp(x0, z0, x1, z1, y1, c);
    // +z (south)
    this._tri(x0, y0, z1, x1, y0, z1, x1, y1, z1, 0, 0, 1, s);
    this._tri(x0, y0, z1, x1, y1, z1, x0, y1, z1, 0, 0, 1, s);
    // -z
    this._tri(x1, y0, z0, x0, y0, z0, x0, y1, z0, 0, 0, -1, s);
    this._tri(x1, y0, z0, x0, y1, z0, x1, y1, z0, 0, 0, -1, s);
    // +x
    this._tri(x1, y0, z1, x1, y0, z0, x1, y1, z0, 1, 0, 0, s);
    this._tri(x1, y0, z1, x1, y1, z0, x1, y1, z1, 1, 0, 0, s);
    // -x
    this._tri(x0, y0, z0, x0, y0, z1, x0, y1, z1, -1, 0, 0, s);
    this._tri(x0, y0, z0, x0, y1, z1, x0, y1, z0, -1, 0, 0, s);
  }

  /**
   * @param {number} ax @param {number} ay @param {number} az
   * @param {number} bx @param {number} by @param {number} bz
   * @param {number} cx @param {number} cy @param {number} cz
   * @param {number} nx @param {number} ny @param {number} nz
   * @param {THREE.Color} c
   */
  _tri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, c) {
    this.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    for (let k = 0; k < 3; k++) {
      this.nrm.push(nx, ny, nz);
      this.col.push(c.r, c.g, c.b);
    }
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return g;
  }
}

/**
 * A unit box geometry (1×1×1, base at y = 0) with uniform white vertex colours, so instance colours
 * tint it. Flat normals.
 * @param {number} [w] @param {number} [h] @param {number} [d]
 */
export function baseBox(w = 1, h = 1, d = 1) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  return g;
}

/** @param {string} hex */
export function col(hex) {
  return new THREE.Color(hex);
}

/**
 * Write a translate+scale (no rotation) matrix into an instanceMatrix array.
 * @param {ArrayLike<number> & {[n:number]:number}} e @param {number} n instance
 * @param {number} x @param {number} y @param {number} z
 * @param {number} sx @param {number} sy @param {number} sz
 */
export function setTS(e, n, x, y, z, sx, sy, sz) {
  const o = n * 16;
  e[o] = sx;
  e[o + 1] = 0;
  e[o + 2] = 0;
  e[o + 3] = 0;
  e[o + 4] = 0;
  e[o + 5] = sy;
  e[o + 6] = 0;
  e[o + 7] = 0;
  e[o + 8] = 0;
  e[o + 9] = 0;
  e[o + 10] = sz;
  e[o + 11] = 0;
  e[o + 12] = x;
  e[o + 13] = y;
  e[o + 14] = z;
  e[o + 15] = 1;
}

/**
 * @param {THREE.InstancedMesh} m @param {number} n @param {THREE.Color} c
 */
export function setColor(m, n, c) {
  const a = /** @type {THREE.InstancedBufferAttribute} */ (m.instanceColor).array;
  a[n * 3] = c.r;
  a[n * 3 + 1] = c.g;
  a[n * 3 + 2] = c.b;
}

/**
 * A dynamic InstancedMesh with instance colours.
 * @param {THREE.BufferGeometry} geo @param {THREE.Material} mat @param {number} cap @param {string} name
 */
export function dynamicInstanced(geo, mat, cap, name) {
  const m = new THREE.InstancedMesh(geo, mat, cap);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.setColorAt(0, new THREE.Color(1, 1, 1));
  /** @type {THREE.InstancedBufferAttribute} */ (m.instanceColor).setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.count = 0;
  m.name = name;
  return m;
}

/** @param {THREE.InstancedMesh} m @param {number} n */
export function commit(m, n) {
  m.count = Math.min(n, m.instanceMatrix.count);
  m.instanceMatrix.needsUpdate = true;
  if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
