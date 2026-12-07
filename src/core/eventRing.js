// @ts-check
// Allocation-free SoA event ring (docs/09 §3.5): type, a, b, x, y, v.
// The sim pushes during a tick; presentation consumes and clears once per frame.
// Overflow drops presentation events only (counted in `dropped`).

export class EventRing {
  /** @param {number} capacity */
  constructor(capacity) {
    this.cap = capacity;
    this.type = new Uint8Array(capacity);
    this.a = new Int32Array(capacity);
    this.b = new Int32Array(capacity);
    this.x = new Float32Array(capacity);
    this.y = new Float32Array(capacity);
    this.v = new Float32Array(capacity);
    this.count = 0;
    this.dropped = 0;
  }

  /**
   * @param {number} type @param {number} a @param {number} b
   * @param {number} x @param {number} y @param {number} v
   */
  push(type, a, b, x, y, v) {
    const i = this.count;
    if (i >= this.cap) {
      this.dropped++;
      return;
    }
    this.type[i] = type;
    this.a[i] = a;
    this.b[i] = b;
    this.x[i] = x;
    this.y[i] = y;
    this.v[i] = v;
    this.count = i + 1;
  }

  clear() {
    this.count = 0;
  }
}
