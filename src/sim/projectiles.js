// @ts-check
// Projectile pool (SoA). Tower and keep shots are homing with a fixed flight time
// (docs/09 §5.4); if the target dies the shot lands harmlessly at its last known position.
import { IndexPool } from '../core/pool.js';

export class Projectiles {
  /** @param {number} cap */
  constructor(cap) {
    this.pool = new IndexPool(cap);
    this.alive = this.pool.alive;
    this.x = new Float32Array(cap);
    this.y = new Float32Array(cap);
    this.px = new Float32Array(cap);
    this.py = new Float32Array(cap);
    this.sx = new Float32Array(cap);
    this.sy = new Float32Array(cap);
    this.tx = new Float32Array(cap); // last known target position
    this.ty = new Float32Array(cap);
    this.target = new Int32Array(cap); // unit handle
    this.t = new Float32Array(cap);
    this.flight = new Float32Array(cap);
    this.dmg = new Float32Array(cap);
    this.src = new Int16Array(cap); // source structure id
    this.kind = new Uint8Array(cap);
  }

  get highWater() {
    return this.pool.highWater;
  }
}
