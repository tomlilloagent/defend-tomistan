// @ts-check
// Boons (docs/08, docs/12 F5): the dawn draft (pick 1 of 3) and the held set. The rules each boon
// changes live next to the systems they touch (combat, structures, enemyAi, hero, phases); they
// all read `world.boons[BOON.X]`. Offers come from the `drafts` stream only.
import { nextInt } from '../core/rng.js';
import { EV, PHASE, BOON, KIND, BOON_COUNT } from './constants.js';
import { refreshStructureTiles, markFieldsDirty } from './structures.js';

/** Cards per offer (docs/08 §3.2). */
export const OFFER_SIZE = 3;

/**
 * Draw this dawn's offer: up to 3 boons not yet held, weighted by rarity × 2 when the card shares
 * a tag with one already held (docs/08 §3.2). Without replacement.
 * @param {any} world
 */
export function offerDraft(world) {
  const boons = world.content.boons;
  /** @type {Set<string>} */
  const heldTags = new Set();
  for (let b = 0; b < BOON_COUNT; b++) if (world.boons[b]) for (const t of boons[b].tags) heldTags.add(t);
  /** @type {number[]} */
  const pool = [];
  /** @type {number[]} */
  const weight = [];
  for (let b = 0; b < BOON_COUNT; b++) {
    if (world.boons[b]) continue;
    let w = boons[b].weight;
    if (boons[b].tags.some((/** @type {string} */ t) => heldTags.has(t))) w *= 2;
    pool.push(b);
    weight.push(w);
  }
  /** @type {number[]} */
  const offer = [];
  while (offer.length < OFFER_SIZE && pool.length > 0) {
    let total = 0;
    for (const w of weight) total += w;
    let roll = nextInt(world.rng.drafts, total);
    let k = 0;
    while (roll >= weight[k]) roll -= weight[k++];
    offer.push(pool[k]);
    pool.splice(k, 1);
    weight.splice(k, 1);
  }
  world.draft = { offer, picked: -1 };
}

/**
 * Take a boon from the current offer.
 * @param {any} world @param {number} id
 * @returns {boolean}
 */
export function pickBoon(world, id) {
  const d = world.draft;
  if (world.phase !== PHASE.DAWN || !d || d.picked >= 0 || d.offer.indexOf(id) < 0) return false;
  d.picked = id;
  world.boons[id] = 1;
  if (id === BOON.OPEN_GATES) {
    // gates turn into open ground for the enemy flow fields
    for (const s of world.structures) if (!s.removed && s.kind === KIND.GATE) refreshStructureTiles(world, s);
    world.grid.version++;
    markFieldsDirty(world);
  }
  world.events.push(EV.BOON, id, 0, 0, 0, 0);
  return true;
}

/** @param {any} world @param {number} id */
export function has(world, id) {
  return world.boons[id] === 1;
}
