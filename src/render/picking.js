// @ts-check
// Picking is grid math (docs/09 §4.5): intersect the camera ray with the ground plane y = 0 and
// floor to a tile. No mesh raycasts. The greybox ground is flat, so no heightAt refinement.
import * as THREE from 'three';

const _o = new THREE.Vector3();
const _d = new THREE.Vector3();

/**
 * Screen point (CSS px relative to the canvas) → world ground point (sim coordinates).
 * Writes into `out` and returns false if the ray misses the ground.
 * @param {THREE.PerspectiveCamera} camera
 * @param {number} sx @param {number} sy @param {number} w @param {number} h
 * @param {{x:number, y:number}} out
 */
export function screenToGround(camera, sx, sy, w, h, out) {
  const nx = (sx / w) * 2 - 1,
    ny = -(sy / h) * 2 + 1;
  _o.setFromMatrixPosition(camera.matrixWorld);
  _d.set(nx, ny, 0.5).unproject(camera).sub(_o).normalize();
  if (_d.y > -1e-4) return false;
  const t = -_o.y / _d.y;
  out.x = _o.x + _d.x * t;
  out.y = _o.z + _d.z * t;
  return true;
}

const _p = new THREE.Vector3();
/**
 * World (sim x, y, height) → screen CSS px. Returns false when behind the camera.
 * @param {THREE.PerspectiveCamera} camera
 * @param {number} x @param {number} y @param {number} h height
 * @param {number} w @param {number} hh
 * @param {{x:number, y:number}} out
 */
export function worldToScreen(camera, x, y, h, w, hh, out) {
  _p.set(x, h, y).project(camera);
  out.x = (_p.x * 0.5 + 0.5) * w;
  out.y = (-_p.y * 0.5 + 0.5) * hh;
  return _p.z < 1;
}

/** @param {number} x @param {number} W */
export function tileOf(x, W) {
  const t = Math.floor(x);
  return t < 0 ? -1 : t >= W ? -1 : t;
}
