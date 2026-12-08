// @ts-check
// Validates the data tables at load and compiles them into dense runtime tables indexed by
// archetype / structure-kind id (docs/09 §6.3). On failure it throws naming table, entry and field.
import {
  obj,
  num,
  int,
  str,
  bool,
  enumOf,
  optional,
  arr,
  ref,
  record,
  validateTable,
} from '../core/schema.js';
import { RULES } from '../data/rules.js';
import { BUILDINGS, BUILD_MENU } from '../data/buildings.js';
import { ENEMIES } from '../data/enemies.js';
import { HEROES } from '../data/heroes.js';
import { NIGHTS } from '../data/nights.js';
import { TEMPLATES } from '../data/waves.js';
import { BOONS, RARITY_WEIGHT } from '../data/boons.js';
import { MAPS, MAP_LEGEND } from '../data/maps.js';
import { ARCH, ARCH_COUNT, KIND, KIND_KEYS, FIELD, BOON_KEYS } from './constants.js';

const cost = int({ min: 0 });
const attack = obj({ damage: num({ min: 0 }), rate: num({ min: 0 }), range: num({ min: 0 }), type: str() });

const buildingSchema = obj({
  name: str(),
  hp: int({ min: 1 }),
  footprint: int({ min: 1, max: 2 }),
  buildable: bool(),
  cost: optional(cost),
  climbable: optional(bool()),
  upgradeFrom: optional(ref('buildings')),
  upgradeCost: optional(cost),
  blocksFriends: bool(),
  attack: optional(attack),
});

const enemySchema = obj({
  name: str(),
  cost: int({ min: 1 }),
  hp: num({ min: 1 }),
  armour: num({ min: 0 }),
  speed: num({ min: 0.1 }),
  dmgUnit: num({ min: 0 }),
  dmgStructure: num({ min: 0 }),
  rate: num({ min: 0 }),
  range: num({ min: 0 }),
  aggro: num({ min: 0 }),
  bounty: int({ min: 0 }),
  field: enumOf(['keep', 'climb', 'wallSeeker']),
  climbs: bool(),
  radius: num({ min: 0.05, max: 0.5 }),
  heavy: optional(bool()),
  ranged: optional(bool()),
  fuse: optional(
    obj({
      seconds: num({ min: 0 }),
      structureDamage: num({ min: 0 }),
      splashStructureDamage: num({ min: 0 }),
      unitDamage: num({ min: 0 }),
      radius: num({ min: 0 }),
    }),
  ),
});

const heroSchema = obj({
  name: str(),
  title: str(),
  role: enumOf(['vanguard', 'striker', 'steward']),
  hp: num({ min: 1 }),
  armour: num({ min: 0 }),
  speed: num({ min: 0.1 }),
  damage: num({ min: 0 }),
  maxTargets: int({ min: 1, max: 8 }),
  combo: obj({
    length: int({ min: 1 }),
    window: num({ min: 0 }),
    finisherMul: num({ min: 0 }),
    knockback: num({ min: 0 }),
    stagger: num({ min: 0 }),
    recover: num({ min: 0 }),
  }),
  damageType: str(),
  rate: num({ min: 0 }),
  range: num({ min: 0 }),
  arcCos: num({ min: -1, max: 1 }),
  radius: num({ min: 0.05, max: 0.5 }),
  repairPerSecond: num({ min: 0 }),
  channelBreakDamage: num({ min: 0 }),
  revive: obj({
    baseSeconds: num(),
    perNightSeconds: num(),
    capSeconds: num(),
    hpFrac: num({ min: 0, max: 1 }),
  }),
  abilities: obj({
    shieldWall: obj({
      name: str(),
      key: str(),
      seconds: num({ min: 0 }),
      cooldown: num({ min: 0 }),
      frontCos: num({ min: -1, max: 1 }),
      reduction: num({ min: 0, max: 1 }),
    }),
    rally: obj({
      name: str(),
      key: str(),
      seconds: num({ min: 0 }),
      cooldown: num({ min: 0 }),
      radius: num({ min: 0 }),
      rateMul: num({ min: 1 }),
    }),
  }),
});

const boonSchema = (/** @type {any} */ v, /** @type {string} */ p, /** @type {any} */ c) => {
  obj({
    name: str(),
    tags: arr(enumOf(['Wall', 'Tower', 'Trap', 'Hero', 'Soldier', 'Fire', 'Gold', 'Pale']), {
      min: 1,
      max: 2,
    }),
    rarity: enumOf(['common', 'rare', 'epic']),
    text: str(),
    flavour: str(),
  })({ name: v.name, tags: v.tags, rarity: v.rarity, text: v.text, flavour: v.flavour }, p, c);
  for (const k of Object.keys(v))
    if (!['name', 'tags', 'rarity', 'text', 'flavour'].includes(k)) num()(v[k], `${p}.${k}`, c);
};

const templateSchema = obj({
  name: str(),
  units: arr(obj({ enemy: ref('enemies'), count: int({ min: 1 }) }), { min: 1 }),
});

const nightSchema = obj({
  night: int({ min: 1 }),
  title: str(),
  debutText: str(),
  spawnWindow: num({ min: 1 }),
  routes: arr(enumOf(['A', 'B']), { min: 1 }),
  budget: int({ min: 1 }),
  fixed: optional(arr(obj({ template: ref('templates'), route: enumOf(['A', 'B']) }), { min: 1 })),
  debut: ref('templates'),
  crowned: optional(int({ min: 0, max: 3 })),
  mix: record(int({ min: 1 })),
});

/**
 * Validate every data table. Throws on the first failure.
 */
export function validateData() {
  const ctx = { tables: { buildings: BUILDINGS, enemies: ENEMIES, heroes: HEROES, templates: TEMPLATES } };
  validateTable('templates', TEMPLATES, templateSchema, ctx);
  validateTable('boons', BOONS, boonSchema, ctx);
  if (Object.keys(BOONS).join() !== BOON_KEYS.join())
    throw new Error('Data validation failed at boons: key order must match sim/constants.js BOON_KEYS');
  validateTable('buildings', BUILDINGS, buildingSchema, ctx);
  validateTable('enemies', ENEMIES, enemySchema, ctx);
  validateTable('heroes', HEROES, heroSchema, ctx);
  for (let i = 0; i < NIGHTS.length; i++) {
    nightSchema(NIGHTS[i], `nights[${i}]`, ctx);
    for (const k of Object.keys(NIGHTS[i].mix)) ref('templates')(k, `nights[${i}].mix.${k}`, ctx);
  }
  if (NIGHTS.length !== RULES.run.nights)
    throw new Error(
      `Data validation failed at nights: ${NIGHTS.length} nights but rules.run.nights = ${RULES.run.nights}`,
    );
  for (const k of BUILD_MENU) ref('buildings')(k, `BUILD_MENU.${k}`, ctx);
  for (const key of Object.keys(MAPS)) {
    const m = MAPS[key];
    if (m.rows.length !== m.height)
      throw new Error(`Data validation failed at maps.${key}.rows: height mismatch`);
    for (let y = 0; y < m.rows.length; y++) {
      if (m.rows[y].length !== m.width)
        throw new Error(`Data validation failed at maps.${key}.rows[${y}]: width`);
      for (let x = 0; x < m.width; x++)
        if (!(m.rows[y][x] in MAP_LEGEND))
          throw new Error(
            `Data validation failed at maps.${key}.rows[${y}][${x}]: unknown char '${m.rows[y][x]}'`,
          );
    }
  }
}

/**
 * @typedef {object} ArchStats
 * @property {string} key
 * @property {string} name
 * @property {number} hp
 * @property {number} armour
 * @property {number} speed
 * @property {number} dmgUnit
 * @property {number} dmgStructure
 * @property {number} rate
 * @property {number} range
 * @property {number} aggro
 * @property {number} bounty
 * @property {number} field
 * @property {boolean} climbs
 * @property {number} radius
 * @property {boolean} heavy resists knockback; leads its group
 * @property {boolean} ranged shoots arrows instead of hitting in melee
 * @property {any} fuse
 */

/**
 * @typedef {object} KindStats
 * @property {string} key
 * @property {string} name
 * @property {number} hp
 * @property {number} footprint
 * @property {number} cost in Supplies
 * @property {boolean} climbable
 * @property {number} upgradeFrom kind id or -1
 * @property {number} upgradeCost in Supplies
 * @property {boolean} blocksFriends
 * @property {{damage:number,rate:number,range:number,type:string}|null} attack
 */

const FIELD_BY_KEY = { keep: FIELD.KEEP, climb: FIELD.CLIMB, wallSeeker: FIELD.SEEK };

/** @type {any} */
let cached = null;

/**
 * Compile (once) and return the runtime content tables.
 */
export function getContent() {
  if (cached) return cached;
  validateData();
  /** @type {ArchStats[]} */
  const arch = new Array(ARCH_COUNT);
  const hero = HEROES.captain;
  arch[ARCH.HERO] = {
    key: 'hero',
    name: hero.name,
    hp: hero.hp,
    armour: hero.armour,
    speed: hero.speed,
    dmgUnit: hero.damage,
    dmgStructure: 0,
    rate: hero.rate,
    range: hero.range,
    aggro: 0,
    bounty: 0,
    field: FIELD.KEEP,
    climbs: false,
    radius: hero.radius,
    heavy: true,
    ranged: false,
    fuse: null,
  };
  for (const [key, id] of [
    ['goblin', ARCH.GOBLIN],
    ['sapper', ARCH.SAPPER],
    ['goblinArcher', ARCH.ARCHER],
    ['orc', ARCH.ORC],
  ]) {
    const e = ENEMIES[key];
    arch[/** @type {number} */ (id)] = {
      key: /** @type {string} */ (key),
      name: e.name,
      hp: e.hp,
      armour: e.armour,
      speed: e.speed,
      dmgUnit: e.dmgUnit,
      dmgStructure: e.dmgStructure,
      rate: e.rate,
      range: e.range,
      aggro: e.aggro,
      bounty: e.bounty,
      field: FIELD_BY_KEY[e.field],
      climbs: e.climbs,
      radius: e.radius,
      heavy: !!e.heavy,
      ranged: !!e.ranged,
      fuse: e.fuse ?? null,
    };
  }
  /** @type {KindStats[]} */
  const kinds = KIND_KEYS.map((key) => {
    const b = BUILDINGS[key];
    return {
      key,
      name: b.name,
      hp: b.hp,
      footprint: b.footprint,
      cost: b.cost ?? 0,
      climbable: !!b.climbable,
      upgradeFrom: b.upgradeFrom ? KIND_KEYS.indexOf(b.upgradeFrom) : -1,
      upgradeCost: b.upgradeCost ?? 0,
      blocksFriends: b.blocksFriends,
      attack: b.attack ?? null,
    };
  });
  const enemyArchByKey = {
    goblin: ARCH.GOBLIN,
    sapper: ARCH.SAPPER,
    goblinArcher: ARCH.ARCHER,
    orc: ARCH.ORC,
  };
  // templates: members in spawn order, leaders (heavy) first; cost = sum of enemy costs
  /** @type {Record<string, {key:string, name:string, cost:number, members:number[]}>} */
  const templates = {};
  for (const key of Object.keys(TEMPLATES)) {
    const tp = TEMPLATES[key];
    /** @type {number[]} */
    const members = [];
    let cost = 0;
    for (const u of tp.units) {
      const a = /** @type {Record<string, number>} */ (enemyArchByKey)[u.enemy];
      for (let k = 0; k < u.count; k++) members.push(a);
      cost += ENEMIES[u.enemy].cost * u.count;
    }
    members.sort((p, q) => (arch[q].heavy ? 1 : 0) - (arch[p].heavy ? 1 : 0));
    templates[key] = { key, name: tp.name, cost, members };
  }
  const boons = BOON_KEYS.map((key, id) => ({
    ...BOONS[key],
    key,
    id,
    weight: RARITY_WEIGHT[BOONS[key].rarity],
  }));
  cached = Object.freeze({
    templates,
    boons,
    rules: RULES,
    arch,
    kinds,
    hero,
    nights: NIGHTS,
    maps: MAPS,
    legend: MAP_LEGEND,
    buildMenu: BUILD_MENU.map((k) => KIND_KEYS.indexOf(k)),
    enemyArchByKey,
    KIND,
  });
  return cached;
}
