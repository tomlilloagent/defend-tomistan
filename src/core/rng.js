// @ts-check
// Seeded random streams (docs/09 §3.4): sfc32 (128-bit state, serialisable),
// seeded via cyrb128(`${runSeed}:${name}`). All sim randomness comes from named streams.

/**
 * cyrb128 string hash → four 32-bit seeds.
 * @param {string} str
 * @returns {[number, number, number, number]}
 */
export function cyrb128(str) {
  let h1 = 1779033703,
    h2 = 3144134277,
    h3 = 1013904242,
    h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

/** @typedef {{ name: string, s: Uint32Array }} Rng */

/**
 * Create a named stream for a run seed. The stream state is a Uint32Array(4), so it can be
 * snapshotted, hashed and restored without allocation.
 * @param {string|number} runSeed
 * @param {string} name
 * @returns {Rng}
 */
export function stream(runSeed, name) {
  const s = new Uint32Array(cyrb128(`${runSeed}:${name}`));
  const r = { name, s };
  for (let i = 0; i < 12; i++) nextU32(r); // warm up
  return r;
}

/**
 * Next raw 32-bit unsigned integer (sfc32).
 * @param {Rng} r
 */
export function nextU32(r) {
  const s = r.s;
  let a = s[0],
    b = s[1],
    c = s[2],
    d = s[3];
  const t = (((a + b) | 0) + d) | 0;
  d = (d + 1) | 0;
  a = b ^ (b >>> 9);
  b = (c + (c << 3)) | 0;
  c = (c << 21) | (c >>> 11);
  c = (c + t) | 0;
  s[0] = a;
  s[1] = b;
  s[2] = c;
  s[3] = d;
  return t >>> 0;
}

/**
 * Float in [0, 1).
 * @param {Rng} r
 */
export function nextFloat(r) {
  return nextU32(r) / 4294967296;
}

/**
 * Integer in [0, n). Uses rejection-free multiply-shift (integer-only result for a given state).
 * @param {Rng} r
 * @param {number} n
 */
export function nextInt(r, n) {
  return Math.floor((nextU32(r) / 4294967296) * n);
}

/**
 * Float in [a, b).
 * @param {Rng} r
 * @param {number} a
 * @param {number} b
 */
export function nextRange(r, a, b) {
  return a + (b - a) * nextFloat(r);
}
