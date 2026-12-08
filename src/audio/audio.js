// @ts-check
// WebAudio mixer (docs/12 F1): master → limiter, with sfx and ui buses. The context is created on
// the first key or click (browsers refuse to start audio before a gesture). Each sound has a
// voice cap and a minimum retrigger interval, so a hundred goblin deaths in one frame make at most
// a handful of sounds. Positional sounds are attenuated by distance and panned left/right.
import { SOUNDS } from './sounds.js';

/** Per-sound limits: [max simultaneous voices, min seconds between starts]. */
const LIMITS = /** @type {Record<string, [number, number]>} */ ({
  swing: [2, 0.05],
  hitFlesh: [4, 0.03],
  hitWood: [3, 0.06],
  hitStone: [3, 0.06],
  death: [5, 0.03],
  boltFire: [4, 0.04],
  boltHit: [4, 0.03],
  arrow: [4, 0.05],
  blast: [3, 0.05],
  wallBreak: [2, 0.1],
  hurt: [2, 0.08],
  keepHit: [2, 0.25],
  horn: [1, 1],
  coin: [3, 0.05],
  dawn: [1, 1],
  click: [2, 0.03],
  build: [3, 0.03],
  card: [2, 0.05],
  reject: [1, 0.15],
  rally: [1, 0.5],
});

export function createAudio() {
  /** @type {AudioContext|null} */
  let ctx = null;
  /** @type {GainNode|null} */
  let master = null;
  /** @type {GainNode|null} */
  let sfx = null;
  /** @type {GainNode|null} */
  let ui = null;
  /** @type {AudioBuffer|null} */
  let noise = null;
  const settings = { volume: 0.7, muted: false };
  /** @type {Record<string, number[]>} end times of live voices */
  const voices = {};
  /** @type {Record<string, number>} */
  const lastStart = {};
  const listener = { x: 0, y: 0, range: 34 };

  function applyVolume() {
    if (master && ctx)
      master.gain.setTargetAtTime(settings.muted ? 0 : settings.volume, ctx.currentTime, 0.02);
  }

  /** Create the context (call from a user gesture). */
  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;
    limiter.connect(ctx.destination);
    master = ctx.createGain();
    master.connect(limiter);
    sfx = ctx.createGain();
    sfx.gain.value = 0.8;
    sfx.connect(master);
    ui = ctx.createGain();
    ui.gain.value = 0.7;
    ui.connect(master);
    const len = ctx.sampleRate * 2;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    applyVolume();
  }
  window.addEventListener('keydown', unlock);
  window.addEventListener('mousedown', unlock);

  /**
   * @param {string} name
   * @param {number} [vol] 0..1
   * @param {number} [pan] -1..1
   * @param {boolean} [isUi]
   * @param {number} [pitch]
   */
  function play(name, vol = 1, pan = 0, isUi = false, pitch = 1) {
    if (!ctx || !noise || !sfx || !ui || settings.muted || ctx.state !== 'running') return;
    const recipe = SOUNDS[name];
    if (!recipe || vol < 0.02) return;
    const now = ctx.currentTime;
    const [cap, gap] = LIMITS[name] || [3, 0.03];
    if (now - (lastStart[name] ?? -1) < gap) return;
    const live = (voices[name] ||= []);
    for (let k = live.length - 1; k >= 0; k--) if (live[k] <= now) live.splice(k, 1);
    if (live.length >= cap) return;
    lastStart[name] = now;
    let out = /** @type {AudioNode} */ (isUi ? ui : sfx);
    if (pan !== 0 && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      p.connect(out);
      out = p;
    }
    const jitter = pitch * (0.94 + Math.random() * 0.12);
    const len = recipe(ctx, out, noise, now + 0.005, vol, jitter);
    live.push(now + len);
  }

  return {
    settings,
    unlock,
    /** @param {number} x @param {number} y @param {number} range */
    setListener(x, y, range) {
      listener.x = x;
      listener.y = y;
      listener.range = range;
    },
    play,
    /**
     * A sound at a world position: quieter with distance, panned by x offset.
     * @param {string} name @param {number} x @param {number} y @param {number} [vol] @param {number} [pitch]
     */
    at(name, x, y, vol = 1, pitch = 1) {
      const dx = x - listener.x,
        dy = y - listener.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      const f = 1 - d / listener.range;
      if (f <= 0) return;
      play(name, vol * (0.25 + 0.75 * f * f), dx / (listener.range * 0.6), false, pitch);
    },
    /** @param {string} name @param {number} [vol] */
    ui(name, vol = 1) {
      play(name, vol, 0, true);
    },
    /** @param {number} v */
    setVolume(v) {
      settings.volume = Math.max(0, Math.min(1, v));
      applyVolume();
    },
    /** @param {boolean} m */
    setMuted(m) {
      settings.muted = m;
      applyVolume();
    },
  };
}
