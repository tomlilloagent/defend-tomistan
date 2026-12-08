// @ts-check
// Camera rigs (docs/09 §4.6): day (pan/zoom, ~55° tilt), battle (follows the hero, looks ahead
// toward the aim) and tactical (day height over the hero, for the half-speed overview). A
// critically damped spring blends the look-at point and distance; it can be interrupted any time.
import * as THREE from 'three';

export const RIG = Object.freeze({ DAY: 0, BATTLE: 1, TACTICAL: 2 });

const SP = { x: 0, v: 0 };
/**
 * Critically damped spring step toward `target` (frame-rate independent); result in SP.
 * @param {number} x @param {number} v @param {number} target @param {number} omega @param {number} dt
 */
function spring(x, v, target, omega, dt) {
  const f = 1 + 2 * dt * omega;
  const hoo = dt * omega * omega;
  const det = 1 / (f + dt * hoo);
  SP.x = (f * x + dt * v + dt * hoo * target) * det;
  SP.v = (v + hoo * (target - x)) * det;
}

/**
 * @param {THREE.PerspectiveCamera} camera
 * @param {number} W map width (tiles) @param {number} H
 */
export function createCameraRig(camera, W, H) {
  const tiltDay = (55 * Math.PI) / 180;
  const tiltBattle = (58 * Math.PI) / 180;
  const state = {
    rig: /** @type {number} */ (RIG.DAY),
    // day rig free state
    panX: W / 2,
    panY: H / 2 + 1,
    dayDist: 62,
    // smoothed state
    lx: W / 2,
    ly: H / 2,
    dist: 62,
    tilt: tiltDay,
    vlx: 0,
    vly: 0,
    vdist: 0,
    vtilt: 0,
    yaw: 0,
  };
  const fwd = new THREE.Vector3();
  // screen shake (docs/12 F1): trauma 0..1 decays; offset ∝ trauma², sampled from smooth noise
  const shake = { trauma: 0, t: 0, enabled: true };

  function place() {
    const s = state;
    const cy = Math.sin(s.tilt) * s.dist;
    const back = Math.cos(s.tilt) * s.dist;
    // yaw 0: the camera sits south of the target, looking north (screen up = north)
    camera.position.set(s.lx + Math.sin(s.yaw) * back, cy, s.ly + Math.cos(s.yaw) * back);
    camera.lookAt(s.lx, 0, s.ly);
    if (shake.trauma > 0 && shake.enabled) {
      const a = shake.trauma * shake.trauma * 0.45;
      const t = shake.t * 38;
      camera.position.x += a * (Math.sin(t) + Math.sin(t * 2.31 + 1.3) * 0.5);
      camera.position.y += a * 0.6 * Math.sin(t * 1.73 + 2.1);
      camera.position.z += a * (Math.sin(t * 1.37 + 0.4) + Math.sin(t * 2.9) * 0.4);
    }
    camera.updateMatrixWorld();
  }
  place();

  return {
    state,
    shake,
    /** Add screen-shake trauma (0..1). @param {number} amount */
    addShake(amount) {
      shake.trauma = Math.min(1, shake.trauma + amount);
    },
    /** @param {number} r */
    setRig(r) {
      state.rig = r;
    },
    /** Day rig pan in tiles. @param {number} dx @param {number} dy */
    pan(dx, dy) {
      state.panX = Math.max(0, Math.min(W, state.panX + dx));
      state.panY = Math.max(0, Math.min(H + 6, state.panY + dy));
    },
    /** @param {number} f multiplicative zoom */
    zoom(f) {
      state.dayDist = Math.max(22, Math.min(90, state.dayDist * f));
    },
    /** Snap the day rig to look at a point. @param {number} x @param {number} y */
    focus(x, y) {
      state.panX = x;
      state.panY = y;
    },
    /**
     * @param {number} dt
     * @param {{x:number,y:number}|null} hero hero position (sim coords) or null
     * @param {{x:number,y:number}|null} aim
     */
    update(dt, hero, aim) {
      let tx = state.panX,
        ty = state.panY,
        td = state.dayDist,
        tt = tiltDay,
        omega = 10;
      if (state.rig === RIG.BATTLE && hero) {
        let ax = 0,
          ay = 0;
        if (aim) {
          ax = aim.x - hero.x;
          ay = aim.y - hero.y;
          const l = Math.hypot(ax, ay);
          const lim = 2.5;
          if (l > lim) {
            ax *= lim / l;
            ay *= lim / l;
          }
        }
        tx = hero.x + ax * 0.5;
        ty = hero.y + ay * 0.5;
        td = 30;
        tt = tiltBattle;
        omega = 8;
      } else if (state.rig === RIG.TACTICAL) {
        tx = hero ? hero.x * 0.35 + (W / 2) * 0.65 : W / 2;
        ty = hero ? hero.y * 0.35 + (H / 2) * 0.65 : H / 2;
        td = 66;
        tt = tiltDay;
        omega = 12; // ~0.3 s blend
      }
      spring(state.lx, state.vlx, tx, omega, dt);
      state.lx = SP.x;
      state.vlx = SP.v;
      spring(state.ly, state.vly, ty, omega, dt);
      state.ly = SP.x;
      state.vly = SP.v;
      spring(state.dist, state.vdist, td, omega, dt);
      state.dist = SP.x;
      state.vdist = SP.v;
      spring(state.tilt, state.vtilt, tt, omega, dt);
      state.tilt = SP.x;
      state.vtilt = SP.v;
      shake.t += dt;
      if (shake.trauma > 0) shake.trauma = Math.max(0, shake.trauma - dt * 1.6);
      place();
      camera.getWorldDirection(fwd);
    },
  };
}
