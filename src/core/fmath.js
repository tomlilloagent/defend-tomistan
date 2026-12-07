// @ts-check
// Fixed math helpers (docs/09 §3.3): built from + - * / and Math.sqrt only, so results are
// identical on the same engine. Directions are unit vectors, never angles.

export const SQRT2 = 1.4142135623730951;
export const COS45 = 0.7071067811865476;
export const COS60 = 0.5;

/** @param {number} x @param {number} y */
export function len(x, y) {
  return Math.sqrt(x * x + y * y);
}

/** @param {number} x @param {number} y */
export function len2(x, y) {
  return x * x + y * y;
}

/** @param {number} ax @param {number} ay @param {number} bx @param {number} by */
export function dist2(ax, ay, bx, by) {
  const dx = bx - ax,
    dy = by - ay;
  return dx * dx + dy * dy;
}

/** @param {number} v @param {number} lo @param {number} hi */
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** @param {number} a @param {number} b @param {number} t */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Integer ceil division for non-negative integers.
 * @param {number} a @param {number} b
 */
export function ceilDiv(a, b) {
  return Math.floor((a + b - 1) / b);
}

/**
 * Rotate the unit vector (x, y) toward (tx, ty) by at most `maxCos`-limited step, without trig:
 * returns a normalised blend. Writes into out[0], out[1].
 * @param {Float32Array|number[]} out
 * @param {number} x @param {number} y @param {number} tx @param {number} ty @param {number} t blend 0..1
 */
export function blendDir(out, x, y, tx, ty, t) {
  let nx = x + (tx - x) * t,
    ny = y + (ty - y) * t;
  const l = Math.sqrt(nx * nx + ny * ny);
  if (l < 1e-6) {
    nx = tx;
    ny = ty;
  } else {
    nx /= l;
    ny /= l;
  }
  out[0] = nx;
  out[1] = ny;
}
