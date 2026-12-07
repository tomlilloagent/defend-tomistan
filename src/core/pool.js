// @ts-check
// Index pool with a free-list stack and generation counters. Handles are `index | gen << 16`,
// so a stale handle to a reused slot is detected (docs/09 §3.5).

export class IndexPool {
  /** @param {number} capacity (≤ 65536) */
  constructor(capacity) {
    this.cap = capacity;
    this.alive = new Uint8Array(capacity);
    this.gen = new Uint16Array(capacity);
    this.free = new Int32Array(capacity);
    this.freeTop = 0;
    this.highWater = 0; // one past the highest index ever allocated
    this.count = 0;
    for (let i = capacity - 1; i >= 0; i--) this.free[this.freeTop++] = i;
  }

  /** @returns {number} index, or -1 when full */
  alloc() {
    if (this.freeTop === 0) return -1;
    const i = this.free[--this.freeTop];
    this.alive[i] = 1;
    this.gen[i] = (this.gen[i] + 1) & 0xffff;
    if (i + 1 > this.highWater) this.highWater = i + 1;
    this.count++;
    return i;
  }

  /** @param {number} i */
  release(i) {
    if (!this.alive[i]) return;
    this.alive[i] = 0;
    this.free[this.freeTop++] = i;
    this.count--;
  }

  /** @param {number} i */
  handle(i) {
    return i | (this.gen[i] << 16);
  }

  /** @param {number} h @returns {number} index if the handle is live, else -1 */
  resolve(h) {
    if (h < 0) return -1;
    const i = h & 0xffff;
    return this.alive[i] && this.gen[i] === h >>> 16 ? i : -1;
  }

  reset() {
    this.alive.fill(0);
    this.freeTop = 0;
    for (let i = this.cap - 1; i >= 0; i--) this.free[this.freeTop++] = i;
    this.highWater = 0;
    this.count = 0;
  }
}
