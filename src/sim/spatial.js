// @ts-check
// Spatial hash with 1-tile cells, rebuilt every tick by counting sort (count, prefix sum,
// scatter): zero allocation (docs/09 §5.3).

export class SpatialHash {
  /** @param {number} W @param {number} H @param {number} cap max items */
  constructor(W, H, cap) {
    this.W = W;
    this.H = H;
    this.cellStart = new Int32Array(W * H + 1);
    this.cellCount = new Int32Array(W * H);
    this.items = new Int32Array(cap);
    this.itemCell = new Int32Array(cap);
  }

  /**
   * Rebuild from unit positions. Units with alive[i]=0 or dead[i]=1 are skipped.
   * @param {Uint8Array} alive @param {Uint8Array} dead
   * @param {Float32Array} xs @param {Float32Array} ys @param {number} n high-water mark
   */
  rebuild(alive, dead, xs, ys, n) {
    const W = this.W,
      H = this.H,
      count = this.cellCount,
      start = this.cellStart,
      cellOf = this.itemCell;
    count.fill(0);
    for (let i = 0; i < n; i++) {
      if (!alive[i] || dead[i]) {
        cellOf[i] = -1;
        continue;
      }
      let cx = Math.floor(xs[i]),
        cy = Math.floor(ys[i]);
      if (cx < 0) cx = 0;
      else if (cx >= W) cx = W - 1;
      if (cy < 0) cy = 0;
      else if (cy >= H) cy = H - 1;
      const c = cy * W + cx;
      cellOf[i] = c;
      count[c]++;
    }
    let acc = 0;
    const NC = W * H;
    for (let c = 0; c < NC; c++) {
      start[c] = acc;
      acc += count[c];
      count[c] = 0;
    }
    start[NC] = acc;
    for (let i = 0; i < n; i++) {
      const c = cellOf[i];
      if (c < 0) continue;
      this.items[start[c] + count[c]++] = i;
    }
  }
}
