// @ts-check
// Procedural sound recipes (docs/12 F1): short noise and oscillator envelopes, no asset files.
// Each recipe schedules nodes on `ctx` into `out` starting at time `t`. `v` is volume 0..1,
// `p` a pitch multiplier. Nodes stop themselves; nothing is kept.

/**
 * @typedef {(ctx: AudioContext, out: AudioNode, noise: AudioBuffer, t: number, v: number, p: number) => number} Recipe
 * Returns the sound's length in seconds.
 */

/**
 * Gain envelope: 0 → peak over `a`, exponential decay to silence by `a + d`.
 * @param {AudioContext} ctx @param {AudioNode} out @param {number} t @param {number} peak
 * @param {number} a @param {number} d
 */
function env(ctx, out, t, peak, a, d) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  g.connect(out);
  return g;
}

/**
 * Filtered noise burst.
 * @param {AudioContext} ctx @param {AudioNode} out @param {AudioBuffer} noise @param {number} t
 * @param {number} dur @param {BiquadFilterType} type @param {number} f0 @param {number} f1 @param {number} q
 * @param {number} peak @param {number} [a]
 */
function noiseHit(ctx, out, noise, t, dur, type, f0, f1, q, peak, a = 0.004) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  src.connect(f);
  f.connect(env(ctx, out, t, peak, a, dur));
  const off = Math.random() * (noise.duration - dur - 0.05);
  src.start(t, Math.max(0, off), dur + a + 0.02);
}

/**
 * Pitched tone with a frequency sweep.
 * @param {AudioContext} ctx @param {AudioNode} out @param {number} t @param {number} dur
 * @param {OscillatorType} type @param {number} f0 @param {number} f1 @param {number} peak @param {number} [a]
 */
function tone(ctx, out, t, dur, type, f0, f1, peak, a = 0.004) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  o.connect(env(ctx, out, t, peak, a, dur));
  o.start(t);
  o.stop(t + a + dur + 0.02);
}

/** @type {Record<string, Recipe>} */
export const SOUNDS = {
  swing(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.13, 'bandpass', 700 * p, 2600 * p, 1.4, 0.35 * v, 0.03);
    return 0.16;
  },
  hitFlesh(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.07, 'lowpass', 1400 * p, 500, 0.7, 0.5 * v);
    tone(ctx, out, t, 0.08, 'sine', 170 * p, 70, 0.55 * v);
    return 0.1;
  },
  hitWood(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.09, 'triangle', 240 * p, 150, 0.4 * v);
    noiseHit(ctx, out, n, t, 0.05, 'bandpass', 1300 * p, 900, 2, 0.35 * v);
    return 0.1;
  },
  hitStone(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.05, 'highpass', 2600 * p, 1800, 0.8, 0.3 * v);
    tone(ctx, out, t, 0.06, 'square', 95 * p, 70, 0.12 * v);
    return 0.08;
  },
  death(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.2, 'sawtooth', 520 * p, 140 * p, 0.12 * v, 0.01);
    noiseHit(ctx, out, n, t + 0.02, 0.12, 'lowpass', 900, 300, 0.7, 0.3 * v);
    return 0.24;
  },
  boltFire(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.06, 'bandpass', 3400 * p, 1800, 3, 0.28 * v);
    tone(ctx, out, t, 0.05, 'triangle', 900 * p, 500, 0.1 * v);
    return 0.08;
  },
  boltHit(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.04, 'lowpass', 2400 * p, 900, 0.7, 0.25 * v);
    return 0.05;
  },
  arrow(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.09, 'bandpass', 2000 * p, 4200, 4, 0.18 * v, 0.01);
    return 0.1;
  },
  blast(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.9, 'lowpass', 1400 * p, 80, 0.7, 0.9 * v);
    tone(ctx, out, t, 0.7, 'sine', 70 * p, 28, 0.9 * v);
    return 0.95;
  },
  wallBreak(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.55, 'lowpass', 1600 * p, 150, 0.8, 0.7 * v);
    for (let k = 0; k < 4; k++)
      noiseHit(ctx, out, n, t + 0.05 + k * 0.07, 0.05, 'bandpass', 1100 + k * 300, 700, 2, 0.3 * v);
    tone(ctx, out, t, 0.4, 'sine', 90 * p, 40, 0.5 * v);
    return 0.6;
  },
  hurt(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.12, 'square', 200 * p, 90, 0.16 * v);
    noiseHit(ctx, out, n, t, 0.06, 'lowpass', 1200, 400, 0.7, 0.35 * v);
    return 0.14;
  },
  keepHit(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.25, 'sine', 80 * p, 45, 0.6 * v);
    noiseHit(ctx, out, n, t, 0.12, 'lowpass', 700, 200, 0.7, 0.4 * v);
    return 0.28;
  },
  horn(ctx, out, n, t, v, p) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    lp.connect(out);
    for (const [f, g] of [
      [146.8, 0.22],
      [220, 0.12],
      [293.6, 0.06],
    ]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * p * 0.97, t);
      o.frequency.linearRampToValueAtTime(f * p, t + 0.2);
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(g * v, t + 0.18);
      e.gain.setValueAtTime(g * v, t + 1.3);
      e.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
      o.connect(e);
      e.connect(lp);
      o.start(t);
      o.stop(t + 2);
    }
    return 2;
  },
  coin(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.06, 'square', 1320 * p, 1320 * p, 0.06 * v);
    tone(ctx, out, t + 0.06, 0.14, 'square', 1760 * p, 1760 * p, 0.06 * v);
    return 0.22;
  },
  dawn(ctx, out, n, t, v, p) {
    const notes = [523.3, 659.3, 784, 1046.5];
    notes.forEach((f, k) => tone(ctx, out, t + k * 0.11, 0.9, 'triangle', f * p, f * p, 0.12 * v, 0.02));
    return 1.4;
  },
  click(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.04, 'sine', 700 * p, 500, 0.15 * v);
    return 0.05;
  },
  build(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.08, 'triangle', 300 * p, 200, 0.3 * v);
    noiseHit(ctx, out, n, t, 0.05, 'bandpass', 1500, 900, 2, 0.25 * v);
    return 0.1;
  },
  card(ctx, out, n, t, v, p) {
    noiseHit(ctx, out, n, t, 0.12, 'bandpass', 1800 * p, 3500, 1.5, 0.15 * v, 0.02);
    tone(ctx, out, t + 0.05, 0.3, 'triangle', 880 * p, 880 * p, 0.08 * v, 0.01);
    return 0.35;
  },
  reject(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.12, 'square', 160 * p, 120, 0.08 * v);
    return 0.13;
  },
  rally(ctx, out, n, t, v, p) {
    tone(ctx, out, t, 0.5, 'sawtooth', 196 * p, 262 * p, 0.12 * v, 0.05);
    tone(ctx, out, t + 0.05, 0.5, 'sawtooth', 247 * p, 330 * p, 0.08 * v, 0.05);
    return 0.6;
  },
};
