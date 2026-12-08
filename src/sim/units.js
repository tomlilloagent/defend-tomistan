// @ts-check
// One struct-of-arrays table for every unit: enemies and the hero's body (docs/09 §3.5).
import { IndexPool } from '../core/pool.js';

export class Units {
  /** @param {number} cap */
  constructor(cap) {
    this.cap = cap;
    this.pool = new IndexPool(cap);
    this.alive = this.pool.alive;
    this.gen = this.pool.gen;
    this.dead = new Uint8Array(cap); // died this tick; slot freed at end of tick
    this.arch = new Uint8Array(cap);
    this.team = new Uint8Array(cap);
    this.x = new Float32Array(cap);
    this.y = new Float32Array(cap);
    this.px = new Float32Array(cap);
    this.py = new Float32Array(cap);
    this.vx = new Float32Array(cap);
    this.vy = new Float32Array(cap);
    this.fx = new Float32Array(cap);
    this.fy = new Float32Array(cap);
    this.hp = new Float32Array(cap);
    this.maxHp = new Float32Array(cap);
    this.state = new Uint8Array(cap);
    this.stateT = new Float32Array(cap);
    this.target = new Int32Array(cap); // unit handle (chase) or -1
    this.targetS = new Int32Array(cap); // structure id (attack / climb / fuse) or -1
    this.cooldown = new Float32Array(cap);
    this.route = new Uint8Array(cap);
    this.dmgMul = new Float32Array(cap);
    this.passTile = new Int32Array(cap); // tile this unit may stand in although it is solid (after a climb)
    this.inside = new Uint8Array(cap); // has entered the INSIDE region
    this.hitT = new Float32Array(cap); // presentation: time since last hit
    this.leader = new Int32Array(cap); // handle of the group's leader (docs/06 §6.3) or -1
    this.bleed = new Uint8Array(cap); // Thousand Cuts stacks
    this.bleedT = new Float32Array(cap);
    this.crowned = new Uint8Array(cap); // a Crowned elite (docs/06 §4.1)
  }

  get highWater() {
    return this.pool.highWater;
  }

  get count() {
    return this.pool.count;
  }

  /** @returns {number} index or -1 */
  spawn() {
    const i = this.pool.alloc();
    if (i < 0) return -1;
    this.dead[i] = 0;
    this.state[i] = 0;
    this.stateT[i] = 0;
    this.target[i] = -1;
    this.targetS[i] = -1;
    this.cooldown[i] = 0;
    this.vx[i] = 0;
    this.vy[i] = 0;
    this.fx[i] = 0;
    this.fy[i] = 1;
    this.dmgMul[i] = 1;
    this.passTile[i] = -1;
    this.inside[i] = 0;
    this.hitT[i] = 99;
    this.leader[i] = -1;
    this.bleed[i] = 0;
    this.bleedT[i] = 0;
    this.crowned[i] = 0;
    return i;
  }

  /** @param {number} i */
  release(i) {
    this.dead[i] = 0;
    this.pool.release(i);
  }

  /** @param {number} i */
  handle(i) {
    return this.pool.handle(i);
  }

  /** @param {number} h */
  resolve(h) {
    const i = this.pool.resolve(h);
    return i >= 0 && !this.dead[i] ? i : -1;
  }
}
