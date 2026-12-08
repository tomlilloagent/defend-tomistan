// @ts-check
// World creation: run state lives here (docs/09 §6.2). The world is plain data plus typed arrays;
// only sim systems mutate it, and only via step() and commands.
import { EventRing } from '../core/eventRing.js';
import { stream } from '../core/rng.js';
import { getContent } from './content.js';
import { createGrid, loadMap } from './grid.js';
import { createField } from './flowfield.js';
import { computeWorldField } from './fields.js';
import { SpatialHash } from './spatial.js';
import { Units } from './units.js';
import { Projectiles } from './projectiles.js';
import { addStructure, updateTileCost } from './structures.js';
import { createLines, traceAll } from './pathLines.js';
import { createHeroState, spawnHero } from './hero.js';
import { createNightStats, planTonight } from './phases.js';
import { FIELD_COUNT, KIND, MODE, PHASE, TEAM, USTATE, ARCH, BOON_COUNT } from './constants.js';
import { nextFloat, nextInt } from '../core/rng.js';

/**
 * Perf-scene map: open grass, a 2×2 goal in the centre, spawns on every edge tile.
 * @param {number} W
 */
function perfMap(W) {
  const rows = [];
  for (let y = 0; y < W; y++) {
    let r = '';
    for (let x = 0; x < W; x++) {
      const edge = x === 0 || y === 0 || x === W - 1 || y === W - 1;
      const keep = (x === W / 2 - 1 || x === W / 2) && (y === W / 2 - 1 || y === W / 2);
      r += keep ? 'K' : edge ? 'A' : '.';
    }
    rows.push(r);
  }
  return {
    name: 'Perf scene',
    width: W,
    height: W,
    keep: { x: W / 2 - 1, y: W / 2 - 1 },
    heroStart: { x: W / 2, y: W / 2 + 2.5 },
    gaps: {},
    routes: { A: { name: 'edges', character: 'short', gap: '' } },
    rows,
  };
}

/**
 * @param {{seed?: string|number, mode?: number, perfN?: number, map?: string}} [opts]
 */
export function createWorld(opts = {}) {
  const content = getContent();
  const rules = content.rules;
  const seed = opts.seed ?? 1;
  const mode = opts.mode ?? MODE.RUN;
  const map = mode === MODE.PERF ? perfMap(48) : content.maps[opts.map ?? 'greybox'];
  const grid = createGrid(map.width, map.height);
  const info = loadMap(grid, map, content.legend, rules);
  const spawns = info.spawns.map((list) => Int32Array.from(list));
  const gapCentres = [];
  for (const tiles of info.gapTiles) {
    let sx = 0,
      sy = 0;
    for (const t of tiles) {
      sx += (t % grid.W) + 0.5;
      sy += Math.floor(t / grid.W) + 0.5;
    }
    gapCentres.push(sx / tiles.length, sy / tiles.length);
  }
  const fields = [];
  for (let f = 0; f < FIELD_COUNT; f++) fields.push(createField(grid.N));

  const world = {
    seed,
    mode,
    content,
    rules,
    map,
    tick: 0,
    phase: /** @type {number} */ (mode === MODE.PERF ? PHASE.PERF : PHASE.DAY),
    night: /** @type {number} */ (1),
    grid,
    mapInfo: { ...info, spawns, gapNames: info.gapKeys.map((k) => map.gaps[k].name) },
    gapCentres,
    gapBreached: new Uint8Array(8),
    fields,
    fieldDirty: 0,
    fieldRR: 0,
    units: new Units(rules.unitCap),
    proj: new Projectiles(rules.projectileCap),
    spatial: new SpatialHash(grid.W, grid.H, rules.unitCap),
    events: new EventRing(rules.eventCap),
    rng: { waves: stream(seed, 'waves'), combat: stream(seed, 'combat'), drafts: stream(seed, 'drafts') },
    /** held boons (docs/12 F5), 1 = held */
    boons: new Uint8Array(BOON_COUNT),
    /** @type {{offer:number[], picked:number}|null} the dawn draft */
    draft: null,
    /** @type {any} the dawn threat draft: {cards, rewards, picked} (docs/12 F6) */
    threat: null,
    /** @type {{kind:string, supplies:number, reroll:number}|null} reward for clearing tonight */
    roadReward: null,
    /** boon draft rerolls (a run resource) */
    rerolls: 0,
    /** Crowned chests on the ground (docs/12 F7): fixed slots */
    chests: {
      x: new Float32Array(8),
      y: new Float32Array(8),
      t: new Float32Array(8), // seconds left; 0 = empty slot
      value: new Int32Array(8),
    },
    /** @type {import('./structures.js').Structure[]} */
    structures: [],
    /** @type {number[]} structure ids with an attack */
    shooters: [],
    keepId: 0,
    /** Supplies: the one build currency */
    supplies: rules.run.startSupplies,
    /** kill bounties this night, paid at dawn */
    loot: 0,
    hero: createHeroState(map.heroStart.x, map.heroStart.y),
    /** @type {import('./waves.js').NightPlan|null} tonight's plan (shown all day) */
    tonight: null,
    director: {
      t: new Int32Array(0),
      route: new Uint8Array(0),
      arch: new Uint8Array(0),
      group: new Int16Array(0),
      leader: new Int32Array(0),
      crowned: new Uint8Array(0),
      n: 0,
      next: 0,
      nightTick: 0,
    },
    enemiesAlive: 0,
    hpScale: 1,
    dmgScale: 1,
    nightStats: createNightStats(),
    /** @type {any[]} one summary per night */
    log: [],
    lines: createLines(spawns.length),
    /** @type {import('./commands.js').Command[]} */
    inbox: [],
    stats: { rejects: 0, fieldComputes: 0 },
    perfN: opts.perfN ?? 0,
  };

  for (let i = 0; i < grid.N; i++) updateTileCost(world, i);
  const keepS = addStructure(world, KIND.KEEP, map.keep.x, map.keep.y, 0);
  world.keepId = keepS.id;
  if (mode === MODE.RUN) {
    spawnHero(world);
    planTonight(world);
  }
  computeAllFields(world);
  if (mode === MODE.PERF) spawnPerfUnits(world, world.perfN);
  return world;
}

/** @param {any} world */
export function computeAllFields(world) {
  for (let f = 0; f < world.fields.length; f++) computeWorldField(world, f);
  world.fieldDirty = 0;
  traceAll(world);
}

/**
 * Perf scene: N goblin bodies that walk the keep field forever (respawning at the edges).
 * They neither attack nor take damage.
 * @param {any} world @param {number} n
 */
export function spawnPerfUnits(world, n) {
  const u = world.units;
  const sp = world.mapInfo.spawns[0];
  const W = world.grid.W;
  for (let k = 0; k < n; k++) {
    const i = u.spawn();
    if (i < 0) break;
    const t = sp[nextInt(world.rng.combat, sp.length)];
    u.arch[i] = ARCH.GOBLIN;
    u.team[i] = TEAM.ENEMY;
    // start scattered over the board so the scene is full from frame one
    u.x[i] = u.px[i] = 1 + nextFloat(world.rng.combat) * (W - 2);
    u.y[i] = u.py[i] = 1 + nextFloat(world.rng.combat) * (W - 2);
    if (k % 4 === 0) {
      u.x[i] = u.px[i] = (t % W) + 0.5;
      u.y[i] = u.py[i] = ((t / W) | 0) + 0.5;
    }
    u.hp[i] = u.maxHp[i] = 30;
    u.dmgMul[i] = 1;
    u.state[i] = USTATE.MOVE;
    world.enemiesAlive++;
  }
}
