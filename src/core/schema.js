// @ts-check
// Tiny in-house schema validator for data tables (docs/09 §6.3). On failure it throws an error
// naming the table, the entry and the field.

/** @typedef {(v: any, path: string, ctx: Ctx) => void} Check */
/** @typedef {{ tables: Record<string, Record<string, any>> }} Ctx */

/** @param {string} path @param {string} msg */
function fail(path, msg) {
  throw new Error(`Data validation failed at ${path}: ${msg}`);
}

/** @param {{min?: number, max?: number}} [o] @returns {Check} */
export const num =
  (o = {}) =>
  (v, p) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) fail(p, `expected number, got ${JSON.stringify(v)}`);
    if (o.min !== undefined && v < o.min) fail(p, `${v} < min ${o.min}`);
    if (o.max !== undefined && v > o.max) fail(p, `${v} > max ${o.max}`);
  };

/** @param {{min?: number, max?: number}} [o] @returns {Check} */
export const int =
  (o = {}) =>
  (v, p, c) => {
    num(o)(v, p, c);
    if (!Number.isInteger(v)) fail(p, `expected integer, got ${v}`);
  };

/** @returns {Check} */
export const str = () => (v, p) => {
  if (typeof v !== 'string') fail(p, `expected string`);
};

/** @returns {Check} */
export const bool = () => (v, p) => {
  if (typeof v !== 'boolean') fail(p, `expected boolean`);
};

/** @param {readonly any[]} values @returns {Check} */
export const enumOf = (values) => (v, p) => {
  if (!values.includes(v)) fail(p, `${JSON.stringify(v)} not in [${values.join(', ')}]`);
};

/** @param {Check} inner @returns {Check} */
export const optional = (inner) => (v, p, c) => {
  if (v !== undefined) inner(v, p, c);
};

/** @param {Check} inner @param {{min?: number, max?: number}} [o] @returns {Check} */
export const arr =
  (inner, o = {}) =>
  (v, p, c) => {
    if (!Array.isArray(v)) fail(p, 'expected array');
    if (o.min !== undefined && v.length < o.min) fail(p, `length ${v.length} < ${o.min}`);
    if (o.max !== undefined && v.length > o.max) fail(p, `length ${v.length} > ${o.max}`);
    for (let i = 0; i < v.length; i++) inner(v[i], `${p}[${i}]`, c);
  };

/** @param {Record<string, Check>} shape @returns {Check} */
export const obj = (shape) => (v, p, c) => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) fail(p, 'expected object');
  for (const k of Object.keys(shape)) shape[k](v[k], `${p}.${k}`, c);
  for (const k of Object.keys(v)) if (!(k in shape)) fail(`${p}.${k}`, 'unknown field');
};

/** A keyed object whose every value passes `inner`. @param {Check} inner @returns {Check} */
export const record = (inner) => (v, p, c) => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) fail(p, 'expected object');
  for (const k of Object.keys(v)) inner(v[k], `${p}.${k}`, c);
};

/** @param {Check[]} options @returns {Check} */
export const oneOf = (options) => (v, p, c) => {
  /** @type {string[]} */
  const errs = [];
  for (const o of options) {
    try {
      o(v, p, c);
      return;
    } catch (e) {
      errs.push(String(e));
    }
  }
  fail(p, `matched no option: ${errs.join(' | ')}`);
};

/** @param {string} table @returns {Check} */
export const ref = (table) => (v, p, c) => {
  if (typeof v !== 'string' || !c.tables[table] || !(v in c.tables[table]))
    fail(p, `unknown reference ${JSON.stringify(v)} into table '${table}'`);
};

/**
 * Validate a keyed table: every entry against `entry`.
 * @param {string} name @param {Record<string, any>} table @param {Check} entry @param {Ctx} ctx
 */
export function validateTable(name, table, entry, ctx) {
  for (const key of Object.keys(table)) entry(table[key], `${name}.${key}`, ctx);
}

/**
 * Deep-freeze a data table.
 * @template T @param {T} o @returns {T}
 */
export function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const k of Object.keys(o)) deepFreeze(o[k]);
  }
  return o;
}
