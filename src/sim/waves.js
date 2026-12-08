// @ts-check
// The wave generator (docs/07 §6, docs/12 F4/F6): turns a night definition, a budget multiplier
// and a set of routes into a list of warband groups. Deterministic: draws only from the `waves`
// stream, integer maths only. The same generator builds tonight's plan and both threat cards.
import { nextInt } from '../core/rng.js';
import { ARCH_COUNT } from './constants.js';

/**
 * @typedef {{t:string, r:number}} PlanGroup template key, route index
 * @typedef {object} NightPlan
 * @property {number} night
 * @property {string} title
 * @property {string} debutText
 * @property {number} mul budget multiplier in percent (100 = standard)
 * @property {number} cost total enemy cost
 * @property {PlanGroup[]} groups in spawn order
 * @property {number} routeMask bit r = route r is active
 * @property {number[][]} counts counts[route][arch]
 * @property {number} total enemies
 * @property {boolean} sappers any sapper in the plan
 * @property {number} crowned how many Crowned elites (docs/06 §4.1)
 */

/**
 * @param {any} world @param {number} night 1-based
 * @param {{mul?: number, routes?: string[], heavy?: boolean}} [opts]
 * @returns {NightPlan}
 */
export function planNight(world, night, opts = {}) {
  const content = world.content;
  const def = content.nights[night - 1];
  const rng = world.rng.waves;
  const routeKeys = world.mapInfo.routeKeys;
  const T = content.templates;
  const mul = opts.mul ?? 100;
  const routes = (opts.routes ?? def.routes).map((/** @type {string} */ k) => routeKeys.indexOf(k));
  /** @type {PlanGroup[]} */
  const groups = [];
  if (def.fixed) {
    for (const f of def.fixed) groups.push({ t: f.template, r: routeKeys.indexOf(f.route) });
  } else {
    let left = Math.floor((def.budget * mul) / 100) - T[def.debut].cost;
    /** @type {string[]} */
    const picked = [def.debut];
    const keys = Object.keys(def.mix);
    for (let guard = 0; guard < 200; guard++) {
      let total = 0;
      for (const k of keys) if (T[k].cost <= left) total += def.mix[k];
      if (total === 0) break;
      let roll = nextInt(rng, total);
      for (const k of keys) {
        if (T[k].cost > left) continue;
        roll -= def.mix[k];
        if (roll < 0) {
          picked.push(k);
          left -= T[k].cost;
          break;
        }
      }
    }
    // shuffle (Fisher–Yates), then deal routes round-robin from a random start
    for (let k = picked.length - 1; k > 0; k--) {
      const j = nextInt(rng, k + 1);
      const tmp = picked[k];
      picked[k] = picked[j];
      picked[j] = tmp;
    }
    const off = nextInt(rng, routes.length);
    for (let k = 0; k < picked.length; k++)
      groups.push({ t: picked[k], r: routes[(k + off) % routes.length] });
  }
  return summarise(world, night, def, mul, groups);
}

/**
 * @param {any} world @param {number} night @param {any} def @param {number} mul @param {PlanGroup[]} groups
 * @returns {NightPlan}
 */
function summarise(world, night, def, mul, groups) {
  const T = world.content.templates;
  const nr = world.mapInfo.routeKeys.length;
  /** @type {number[][]} */
  const counts = [];
  for (let r = 0; r < nr; r++) counts.push(new Array(ARCH_COUNT).fill(0));
  let cost = 0,
    total = 0,
    routeMask = 0,
    sappers = false;
  for (const g of groups) {
    const tp = T[g.t];
    cost += tp.cost;
    routeMask |= 1 << g.r;
    for (let k = 0; k < tp.members.length; k++) {
      const a = tp.members[k];
      counts[g.r][a]++;
      total++;
      if (world.content.arch[a].fuse) sappers = true;
    }
  }
  return {
    night,
    title: def.title,
    debutText: def.debutText,
    mul,
    cost,
    groups,
    routeMask,
    counts,
    total,
    sappers,
    crowned: def.crowned ?? 0,
  };
}
