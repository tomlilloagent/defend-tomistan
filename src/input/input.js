// @ts-check
// DOM → intents (docs/09 §3.1). Keyboard and mouse state is turned into sim commands for the hero
// and into build actions for the day; picking is grid math (render/picking). Input never touches
// the world: it reads the phase through `ctx` and pushes commands through `ctx.command`.
import { screenToGround } from '../render/picking.js';

/**
 * @typedef {object} InputCtx
 * @property {HTMLCanvasElement} canvas
 * @property {() => any} camera
 * @property {() => 'day'|'night'|'perf'|'other'} mode
 * @property {() => number} tick current sim tick (aim throttle)
 * @property {(cmd: import('../sim/commands.js').Command) => void} command
 * @property {(tx:number, ty:number) => void} hover tile under the cursor (or -1,-1)
 * @property {(x0:number, y0:number, x1:number, y1:number, active:boolean) => void} drag build drag preview
 * @property {(x0:number, y0:number, x1:number, y1:number) => void} dragEnd
 * @property {(tx:number, ty:number) => void} demolish
 * @property {(tx:number, ty:number) => void} perfPaint
 * @property {(i:number) => void} selectTool -1 none, 0..n build menu, 99 demolish
 * @property {() => void} cancel Esc during the day: drop the tool, else pause
 * @property {() => void} pause
 * @property {(on:boolean) => void} tactical
 * @property {(dx:number, dy:number) => void} pan day camera pan (tiles)
 * @property {(f:number) => void} zoom
 * @property {(x:number, y:number) => void} aimAt cosmetic aim point (every frame)
 */

const AIM_STEP = 0.25;

/** @param {InputCtx} ctx */
export function createInput(ctx) {
  const keys = new Set();
  const ground = { x: 0, y: 0 };
  const mouse = { sx: -1, sy: -1, inside: false };
  let dragging = false,
    dx0 = 0,
    dy0 = 0;
  let perfPainting = false;
  let lastMx = 0,
    lastMy = 0,
    lastAimX = 1e9,
    lastAimY = 1e9,
    lastAimTick = -1;
  // attack is held while Space or the left button is down (either one; the sim sees one flag)
  let attackKey = false,
    attackMouse = false,
    attackOn = false;
  function syncAttack() {
    const on = attackKey || attackMouse;
    if (on !== attackOn) {
      attackOn = on;
      ctx.command({ t: 'heroAttack', on });
    }
  }
  let repairOn = false;
  let tacticalOn = false;

  /** @param {number} sx @param {number} sy */
  function pick(sx, sy) {
    const c = ctx.canvas;
    return screenToGround(ctx.camera(), sx, sy, c.clientWidth, c.clientHeight, ground);
  }
  /** @param {MouseEvent} e */
  function local(e) {
    const r = ctx.canvas.getBoundingClientRect();
    mouse.sx = e.clientX - r.left;
    mouse.sy = e.clientY - r.top;
  }

  /** @param {KeyboardEvent} e */
  function onKeyDown(e) {
    if (e.target instanceof HTMLInputElement) return;
    const k = e.code;
    if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault();
    if (e.repeat) return;
    keys.add(k);
    const m = ctx.mode();
    if (k === 'Escape') {
      if (dragging) {
        dragging = false;
        ctx.drag(0, 0, 0, 0, false);
      } else if (m === 'day') ctx.cancel();
      else ctx.pause();
      return;
    }
    if (k === 'KeyP') return ctx.pause();
    if (m === 'day') {
      if (k >= 'Digit1' && k <= 'Digit4') ctx.selectTool(Number(k.slice(5)) - 1);
      else if (k === 'KeyX') ctx.selectTool(99);
      else if (k === 'KeyH') ctx.command({ t: 'soundHorn' });
    } else if (m === 'night') {
      if (k === 'Digit1' || k === 'KeyQ') ctx.command({ t: 'ability', slot: 0 });
      else if (k === 'Digit2' || k === 'KeyR') ctx.command({ t: 'ability', slot: 1 });
      else if (k === 'KeyE' && !repairOn) {
        repairOn = true;
        ctx.command({ t: 'channelRepair', on: true });
      } else if (k === 'Space') {
        attackKey = true;
        syncAttack();
      } else if ((k === 'ShiftLeft' || k === 'ShiftRight') && !tacticalOn) {
        tacticalOn = true;
        ctx.tactical(true);
      }
    }
  }
  /** @param {KeyboardEvent} e */
  function onKeyUp(e) {
    const k = e.code;
    keys.delete(k);
    if (k === 'KeyE' && repairOn) {
      repairOn = false;
      ctx.command({ t: 'channelRepair', on: false });
    } else if (k === 'Space') {
      attackKey = false;
      syncAttack();
    } else if ((k === 'ShiftLeft' || k === 'ShiftRight') && tacticalOn) {
      tacticalOn = false;
      ctx.tactical(false);
    }
  }
  function releaseAll() {
    keys.clear();
    if (repairOn) ctx.command({ t: 'channelRepair', on: false });
    if (attackOn) ctx.command({ t: 'heroAttack', on: false });
    if (tacticalOn) ctx.tactical(false);
    repairOn = attackOn = attackKey = attackMouse = tacticalOn = false;
  }

  /** @param {MouseEvent} e */
  function onDown(e) {
    local(e);
    if (!pick(mouse.sx, mouse.sy)) return;
    const tx = Math.floor(ground.x),
      ty = Math.floor(ground.y);
    const m = ctx.mode();
    if (m === 'day') {
      if (e.button === 2) ctx.demolish(tx, ty);
      else if (e.button === 0) {
        dragging = true;
        dx0 = tx;
        dy0 = ty;
        ctx.drag(tx, ty, tx, ty, true);
      }
    } else if (m === 'night') {
      if (e.button === 0) {
        attackMouse = true;
        syncAttack();
      }
    } else if (m === 'perf' && e.button === 0) {
      perfPainting = true;
      ctx.perfPaint(tx, ty);
    }
  }
  /** @param {MouseEvent} e */
  function onMove(e) {
    local(e);
    mouse.inside = true;
    if (!pick(mouse.sx, mouse.sy)) return ctx.hover(-1, -1);
    const tx = Math.floor(ground.x),
      ty = Math.floor(ground.y);
    ctx.hover(tx, ty);
    if (dragging) ctx.drag(dx0, dy0, tx, ty, true);
    if (perfPainting) ctx.perfPaint(tx, ty);
  }
  /** @param {MouseEvent} e */
  function onUp(e) {
    local(e);
    if (e.button === 0) {
      if (dragging) {
        dragging = false;
        const ok = pick(mouse.sx, mouse.sy);
        const tx = ok ? Math.floor(ground.x) : dx0,
          ty = ok ? Math.floor(ground.y) : dy0;
        ctx.drag(0, 0, 0, 0, false);
        ctx.dragEnd(dx0, dy0, tx, ty);
      }
      perfPainting = false;
      if (attackMouse) {
        attackMouse = false;
        syncAttack();
      }
    }
  }
  /** @param {WheelEvent} e */
  function onWheel(e) {
    e.preventDefault();
    ctx.zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1);
  }

  const c = ctx.canvas;
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', releaseAll);
  c.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  c.addEventListener('wheel', onWheel, { passive: false });
  c.addEventListener('contextmenu', (e) => e.preventDefault());
  c.addEventListener('mouseleave', () => {
    mouse.inside = false;
    ctx.hover(-1, -1);
  });

  return {
    keys,
    /**
     * Per-frame polling: WASD → heroMove (on change) at night, camera pan in the day; aim → heroAim
     * (throttled to 0.25-tile steps, at most once per sim tick, rounded so replays stay small).
     * @param {number} dt
     */
    poll(dt) {
      const m = ctx.mode();
      const up = keys.has('KeyW') || keys.has('ArrowUp');
      const down = keys.has('KeyS') || keys.has('ArrowDown');
      const left = keys.has('KeyA') || keys.has('ArrowLeft');
      const right = keys.has('KeyD') || keys.has('ArrowRight');
      const mx = (right ? 1 : 0) - (left ? 1 : 0);
      const my = (down ? 1 : 0) - (up ? 1 : 0);
      if (m === 'night') {
        if (mx !== lastMx || my !== lastMy) {
          lastMx = mx;
          lastMy = my;
          ctx.command({ t: 'heroMove', dx: mx, dy: my });
        }
        if (mouse.inside && pick(mouse.sx, mouse.sy)) {
          ctx.aimAt(ground.x, ground.y);
          const t = ctx.tick();
          if (
            t !== lastAimTick &&
            (Math.abs(ground.x - lastAimX) >= AIM_STEP || Math.abs(ground.y - lastAimY) >= AIM_STEP)
          ) {
            lastAimX = ground.x;
            lastAimY = ground.y;
            lastAimTick = t;
            ctx.command({
              t: 'heroAim',
              x: Math.round(ground.x * 100) / 100,
              y: Math.round(ground.y * 100) / 100,
            });
          }
        }
      } else {
        if (lastMx !== 0 || lastMy !== 0) {
          lastMx = lastMy = 0;
          if (m !== 'perf') ctx.command({ t: 'heroMove', dx: 0, dy: 0 });
        }
        if (mx !== 0 || my !== 0) ctx.pan(mx * 18 * dt, my * 18 * dt);
      }
    },
    releaseAll,
  };
}
