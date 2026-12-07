// @ts-check
// Preallocated binary min-heap of (int item, int priority). Lazy deletion: callers skip stale pops.

export class IntHeap {
  /** @param {number} capacity */
  constructor(capacity) {
    this.items = new Int32Array(capacity);
    this.prio = new Int32Array(capacity);
    this.size = 0;
  }

  clear() {
    this.size = 0;
  }

  /** @param {number} item @param {number} p */
  push(item, p) {
    let i = this.size++;
    if (i >= this.items.length) throw new Error('IntHeap overflow');
    const items = this.items,
      prio = this.prio;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (prio[parent] <= p) break;
      items[i] = items[parent];
      prio[i] = prio[parent];
      i = parent;
    }
    items[i] = item;
    prio[i] = p;
  }

  /** Priority of the top element. */
  topPrio() {
    return this.prio[0];
  }

  /** @returns {number} the item with the lowest priority */
  pop() {
    const items = this.items,
      prio = this.prio;
    const top = items[0];
    const n = --this.size;
    if (n > 0) {
      const item = items[n],
        p = prio[n];
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        if (l >= n) break;
        const r = l + 1;
        const c = r < n && prio[r] < prio[l] ? r : l;
        if (prio[c] >= p) break;
        items[i] = items[c];
        prio[i] = prio[c];
        i = c;
      }
      items[i] = item;
      prio[i] = p;
    }
    return top;
  }
}
