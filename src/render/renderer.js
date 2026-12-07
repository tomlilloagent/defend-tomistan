// @ts-check
// One WebGLRenderer, one scene, one perspective camera (docs/09 §4.1). Lighting is exactly one
// DirectionalLight + one HemisphereLight whose uniforms lerp between presets (§4.3). No point
// lights, no shadow map, no post: greybox.
import * as THREE from 'three';
import { LIGHTING } from '../data/visual/lighting.js';

/**
 * @param {HTMLCanvasElement} canvas
 */
export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.info.autoReset = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 400);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  const key = new THREE.DirectionalLight(0xffffff, 1);
  scene.add(hemi, key, key.target);
  scene.fog = new THREE.Fog(0x000000, 60, 140);
  scene.background = new THREE.Color();

  /** Current blended preset values. */
  const cur = {
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiIntensity: 1,
    keyColor: new THREE.Color(),
    keyIntensity: 1,
    keyDir: new THREE.Vector3(),
    fogColor: new THREE.Color(),
    fogNear: 60,
    fogFar: 140,
  };
  const from = structuredClone(LIGHTING.day);
  let to = LIGHTING.day;
  let blend = 1;
  const BLEND_SECONDS = 1.5;
  const ca = new THREE.Color(),
    cb = new THREE.Color();

  /** @param {any} a @param {any} b @param {number} t @param {string} k @param {THREE.Color} out */
  function lerpColor(a, b, t, k, out) {
    ca.set(a[k]);
    cb.set(b[k]);
    out.copy(ca).lerp(cb, t);
  }

  function applyLighting() {
    const t = blend * blend * (3 - 2 * blend);
    lerpColor(from, to, t, 'hemiSky', cur.hemiSky);
    lerpColor(from, to, t, 'hemiGround', cur.hemiGround);
    lerpColor(from, to, t, 'keyColor', cur.keyColor);
    lerpColor(from, to, t, 'fogColor', cur.fogColor);
    cur.hemiIntensity = from.hemiIntensity + (to.hemiIntensity - from.hemiIntensity) * t;
    cur.keyIntensity = from.keyIntensity + (to.keyIntensity - from.keyIntensity) * t;
    cur.fogNear = from.fogNear + (to.fogNear - from.fogNear) * t;
    cur.fogFar = from.fogFar + (to.fogFar - from.fogFar) * t;
    cur.keyDir.set(
      from.keyDir[0] + (to.keyDir[0] - from.keyDir[0]) * t,
      from.keyDir[1] + (to.keyDir[1] - from.keyDir[1]) * t,
      from.keyDir[2] + (to.keyDir[2] - from.keyDir[2]) * t,
    );
    hemi.color.copy(cur.hemiSky);
    hemi.groundColor.copy(cur.hemiGround);
    hemi.intensity = cur.hemiIntensity;
    key.color.copy(cur.keyColor);
    key.intensity = cur.keyIntensity;
    key.position.copy(cur.keyDir).multiplyScalar(40).add(key.target.position);
    const fog = /** @type {THREE.Fog} */ (scene.fog);
    fog.color.copy(cur.fogColor);
    fog.near = cur.fogNear;
    fog.far = cur.fogFar;
    /** @type {THREE.Color} */ (scene.background).copy(cur.fogColor);
  }
  key.target.position.set(24, 0, 24);
  applyLighting();

  return {
    renderer,
    scene,
    camera,
    /** Current preset name. */
    preset: 'day',
    /**
     * Blend to a lighting preset over ~1.5 s (instantly with `instant`).
     * @param {'day'|'night'} name @param {boolean} [instant]
     */
    setPreset(name, instant = false) {
      if (this.preset === name && !instant) return;
      this.preset = name;
      // start from the current blended values
      Object.assign(from, {
        hemiSky: '#' + cur.hemiSky.getHexString(),
        hemiGround: '#' + cur.hemiGround.getHexString(),
        keyColor: '#' + cur.keyColor.getHexString(),
        fogColor: '#' + cur.fogColor.getHexString(),
        hemiIntensity: cur.hemiIntensity,
        keyIntensity: cur.keyIntensity,
        fogNear: cur.fogNear,
        fogFar: cur.fogFar,
        keyDir: [cur.keyDir.x, cur.keyDir.y, cur.keyDir.z],
      });
      to = LIGHTING[name];
      blend = instant ? 1 : 0;
      applyLighting();
    },
    /** @param {number} dt seconds */
    update(dt) {
      if (blend < 1) {
        blend = Math.min(1, blend + dt / BLEND_SECONDS);
        applyLighting();
      }
    },
    /** @param {number} w @param {number} h */
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    },
    render() {
      renderer.render(scene, camera);
    },
  };
}
