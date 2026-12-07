// @ts-check
// Debug overlay (docs/09 §12): F1 toggles. fps, frame ms, sim ms, draw calls, triangles, units,
// event-ring drops, heap; sim speed ×1–×8 (keys [ and ], or the buttons); flow-field view
// (F2 cycles keep / climb / wall-seeker / off): one instanced quad per tile coloured by distance,
// with direction ticks. Dev-only: loaded by main.js in dev or with ?debug=1.
import * as THREE from 'three';
import { FIELD_KEYS, DIST_INF, DIR_NONE, DX, DY } from '../sim/constants.js';

const SPEEDS = [1, 2, 4, 8];

/** @param {any} game */
export function installDebug(game) {
  const box = document.createElement('div');
  box.id = 'debug';
  box.style.cssText =
    'position:fixed;left:8px;top:52px;z-index:10;background:rgba(0,0,0,.72);color:#cfe;font:12px/1.35 ui-monospace,monospace;padding:6px 8px;border-radius:6px;white-space:pre;pointer-events:auto';
  document.body.appendChild(box);
  const pre = document.createElement('div');
  box.appendChild(pre);
  const row = document.createElement('div');
  box.appendChild(row);
  for (const s of SPEEDS) {
    const b = document.createElement('button');
    b.textContent = '×' + s;
    b.style.cssText = 'font:11px monospace;padding:1px 6px;margin:3px 3px 0 0';
    b.onclick = () => (game.clock.debugSpeed = s);
    row.appendChild(b);
  }
  const fb = document.createElement('button');
  fb.textContent = 'flow field';
  fb.style.cssText = 'font:11px monospace;padding:1px 6px;margin:3px 3px 0 0';
  fb.onclick = () => cycleField();
  row.appendChild(fb);
  let visible = new URLSearchParams(location.search).has('debug') || import.meta.env.DEV;
  box.style.display = visible ? '' : 'none';

  // ---- flow-field view
  let fieldIdx = -1;
  const N = 48 * 48;
  const quad = new THREE.PlaneGeometry(0.92, 0.92).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false });
  const tiles = new THREE.InstancedMesh(quad, mat, N);
  tiles.setColorAt(0, new THREE.Color());
  tiles.frustumCulled = false;
  tiles.visible = false;
  tiles.renderOrder = 2;
  const tickGeo = new THREE.BoxGeometry(0.08, 0.04, 0.45).translate(0, 0, 0.22);
  const ticks = new THREE.InstancedMesh(tickGeo, new THREE.MeshBasicMaterial({ color: 0x111111 }), N);
  ticks.frustumCulled = false;
  ticks.visible = false;
  game.gfx.scene.add(tiles, ticks);
  const m4 = new THREE.Matrix4();
  const c = new THREE.Color();
  let lastVersion = -1;

  function cycleField() {
    fieldIdx = fieldIdx >= 2 ? -1 : fieldIdx + 1;
    lastVersion = -1;
  }

  function drawField() {
    const w = game.world;
    tiles.visible = ticks.visible = fieldIdx >= 0 && !!w;
    if (!tiles.visible) return;
    const f = w.fields[fieldIdx];
    const v = f.computeCount * 1000 + fieldIdx;
    if (v === lastVersion) return;
    lastVersion = v;
    const W = w.grid.W;
    let max = 1;
    for (let i = 0; i < w.grid.N; i++) if (f.dist[i] < DIST_INF && f.dist[i] > max) max = f.dist[i];
    let n = 0,
      t = 0;
    for (let i = 0; i < w.grid.N; i++) {
      const x = (i % W) + 0.5,
        z = ((i / W) | 0) + 0.5;
      const d = f.dist[i];
      if (d >= DIST_INF) continue;
      m4.makeTranslation(x, 0.04, z);
      tiles.setMatrixAt(n, m4);
      c.setHSL(0.7 * (d / max), 0.85, 0.5);
      tiles.setColorAt(n++, c);
      const dir = f.dir[i];
      if (dir !== DIR_NONE) {
        m4.makeRotationY(Math.atan2(DX[dir], DY[dir]));
        m4.setPosition(x, 0.07, z);
        ticks.setMatrixAt(t++, m4);
      }
    }
    tiles.count = n;
    ticks.count = t;
    tiles.instanceMatrix.needsUpdate = true;
    if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
    ticks.instanceMatrix.needsUpdate = true;
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'F1') {
      e.preventDefault();
      visible = !visible;
      box.style.display = visible ? '' : 'none';
    } else if (e.code === 'F2') {
      e.preventDefault();
      cycleField();
    } else if (e.code === 'BracketRight') {
      const k = SPEEDS.indexOf(game.clock.debugSpeed);
      game.clock.debugSpeed = SPEEDS[Math.min(SPEEDS.length - 1, k + 1)];
    } else if (e.code === 'BracketLeft') {
      const k = SPEEDS.indexOf(game.clock.debugSpeed);
      game.clock.debugSpeed = SPEEDS[Math.max(0, k - 1)];
    }
  });

  let acc = 0;
  let simAvg = 0;
  game.hooks.frame.push((/** @type {number} */ dt) => {
    drawField();
    const s = game.stats;
    simAvg = simAvg * 0.9 + (s.steps ? s.simMs / s.steps : 0) * 0.1;
    acc += dt;
    if (acc < 0.25 || !visible) return;
    acc = 0;
    const w = game.world;
    // @ts-ignore non-standard
    const mem = performance.memory ? (performance.memory.usedJSHeapSize / 1048576).toFixed(1) + ' MB' : 'n/a';
    pre.textContent =
      `fps      ${s.fps.toFixed(0)}  (frame ${s.frameMs.toFixed(1)} ms)\n` +
      `sim      ${simAvg.toFixed(2)} ms/tick · ${s.steps} steps/frame\n` +
      `draws    ${s.calls}   tris ${s.triangles}\n` +
      `units    ${s.units}   proj ${w ? w.proj.pool.count : 0}\n` +
      `tick     ${w ? w.tick : 0}   speed ×${game.clock.debugSpeed}${game.clock.tactical ? ' (tactical ½)' : ''}\n` +
      `events   drops ${w ? w.events.dropped : 0}   heap ${mem}\n` +
      `field    ${fieldIdx < 0 ? 'off' : FIELD_KEYS[fieldIdx]}  (F2)   F1 hide · [ ] speed`;
  });
  return { box };
}
