// @ts-check
// Floating combat text and bounty coins (docs/12 F1). A fixed pool of DOM nodes positioned with
// transforms each frame; nothing is created after start-up. Hits on the same target within
// 0.15 s merge into one number. When the pool is busy, low-priority numbers (tower hits) are
// skipped first.

const CAP = 56;
export const FLOAT = Object.freeze({ HERO_DEALT: 0, TOWER: 1, HURT: 2, KEEP: 3, COIN: 4, HEAL: 5, BIG: 6 });
const CLASS = ['fl hero', 'fl tower', 'fl hurt', 'fl keep', 'fl coin', 'fl heal', 'fl big'];

/** @param {HTMLElement} root */
export function createFloaters(root) {
  const layer = document.createElement('div');
  layer.className = 'floaters';
  root.appendChild(layer);
  /** @type {HTMLElement[]} */
  const nodes = [];
  const x = new Float32Array(CAP),
    y = new Float32Array(CAP),
    t = new Float32Array(CAP),
    dur = new Float32Array(CAP),
    val = new Float32Array(CAP),
    kind = new Uint8Array(CAP),
    key = new Int32Array(CAP),
    jx = new Float32Array(CAP);
  const shown = new Float32Array(CAP);
  for (let k = 0; k < CAP; k++) {
    const n = document.createElement('div');
    n.className = 'fl';
    n.style.display = 'none';
    layer.appendChild(n);
    nodes.push(n);
    dur[k] = 0;
    key[k] = -1;
  }
  let live = 0;
  let next = 0;
  const target = { x: 60, y: 22 };

  return {
    /** Screen position the bounty coins fly to. @param {number} sx @param {number} sy */
    setCoinTarget(sx, sy) {
      target.x = sx;
      target.y = sy;
    },
    /**
     * @param {number} k FLOAT kind @param {number} wx world x @param {number} wy world y
     * @param {number} v value @param {number} id merge key (unit index etc.), -1 for none
     */
    spawn(k, wx, wy, v, id) {
      if (id >= 0) {
        for (let s = 0; s < CAP; s++)
          if (dur[s] > 0 && key[s] === id && kind[s] === k && t[s] < 0.15) {
            val[s] += v;
            t[s] = 0;
            return;
          }
      }
      if (k === FLOAT.TOWER && live > CAP * 0.5) return;
      if (live >= CAP - 4 && k !== FLOAT.HURT && k !== FLOAT.KEEP) return;
      let s = next;
      for (let n = 0; n < CAP; n++) {
        const c = (next + n) % CAP;
        if (dur[c] <= 0) {
          s = c;
          break;
        }
      }
      next = (s + 1) % CAP;
      if (dur[s] <= 0) live++;
      x[s] = wx;
      y[s] = wy;
      t[s] = 0;
      dur[s] = k === FLOAT.COIN ? 0.7 : k === FLOAT.BIG ? 1.1 : 0.75;
      val[s] = v;
      kind[s] = k;
      key[s] = id;
      jx[s] = (Math.random() - 0.5) * 18;
      shown[s] = -1;
      nodes[s].className = CLASS[k];
    },
    /**
     * @param {number} dt
     * @param {(x:number, y:number, h:number) => {x:number, y:number, on:boolean}} project
     */
    update(dt, project) {
      for (let s = 0; s < CAP; s++) {
        if (dur[s] <= 0) continue;
        const n = nodes[s];
        t[s] += dt;
        const f = t[s] / dur[s];
        if (f >= 1) {
          dur[s] = 0;
          live--;
          n.style.display = 'none';
          continue;
        }
        const p = project(x[s], y[s], 1.2);
        if (!p.on) {
          n.style.display = 'none';
          continue;
        }
        let sx = p.x + jx[s],
          sy = p.y - 30 * f - 8;
        let op = f < 0.7 ? 1 : 1 - (f - 0.7) / 0.3;
        let sc = f < 0.12 ? 0.7 + (f / 0.12) * 0.6 : 1.3 - Math.min(0.3, (f - 0.12) * 1.5);
        if (kind[s] === FLOAT.COIN) {
          const e = f * f * (3 - 2 * f);
          sx = p.x + (target.x - p.x) * e;
          sy = p.y - 20 * Math.sin(f * Math.PI) + (target.y - p.y) * e;
          op = 1;
          sc = 1 - 0.4 * f;
        }
        if (shown[s] !== val[s]) {
          shown[s] = val[s];
          n.textContent =
            kind[s] === FLOAT.COIN
              ? `+${val[s]}`
              : kind[s] === FLOAT.HEAL
                ? `+${Math.round(val[s])}`
                : String(Math.max(1, Math.round(val[s])));
        }
        n.style.display = '';
        n.style.opacity = op.toFixed(2);
        n.style.transform = `translate(${sx.toFixed(0)}px, ${sy.toFixed(0)}px) translate(-50%, -50%) scale(${sc.toFixed(2)})`;
      }
    },
    clear() {
      for (let s = 0; s < CAP; s++) {
        dur[s] = 0;
        nodes[s].style.display = 'none';
      }
      live = 0;
    },
  };
}
