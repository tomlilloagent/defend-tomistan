// @ts-check
// Sim-wide enums and constants. Plain integers; safe for ui/render to import (read-only).

export const TICK_HZ = 30;
export const DT = 1 / TICK_HZ;

export const TERRAIN = Object.freeze({
  GRASS: 0,
  FOREST: 1,
  DENSE_FOREST: 2,
  ROCK: 3,
  WATER: 4,
  CLIFF: 5,
  ROAD: 6,
});
/** Terrain key (data) → id. */
export const TERRAIN_BY_KEY = Object.freeze({
  grass: TERRAIN.GRASS,
  forest: TERRAIN.FOREST,
  denseForest: TERRAIN.DENSE_FOREST,
  rock: TERRAIN.ROCK,
  water: TERRAIN.WATER,
  cliff: TERRAIN.CLIFF,
  road: TERRAIN.ROAD,
});

/** grid.flags bits (docs/09 §5.1). */
export const FLAG = Object.freeze({
  BARRIER: 1,
  GAP: 2,
  BUILD_RADIUS: 4,
  BUILDABLE: 8,
  ROUTE: 16,
  DORMANT: 32,
  SPAWN: 64,
  KEEP: 128,
  INSIDE: 256, // inside the barrier ring (flood fill from the keep, gap lines excluded)
  PERF_BLOCK: 512, // perf scene: player-placed hard block
});

export const PHASE = Object.freeze({
  DAY: 0,
  NIGHT: 1,
  DAWN: 2,
  VICTORY: 3,
  DEFEAT: 4,
  PERF: 5,
});
export const PHASE_NAME = ['DAY', 'NIGHT', 'DAWN', 'VICTORY', 'DEFEAT', 'PERF'];

export const MODE = Object.freeze({ RUN: 0, PERF: 1 });

/** Event types for the presentation ring (docs/09 §3.5). */
export const EV = Object.freeze({
  DAMAGE: 1, // a=unit idx, b=source kind, v=amount
  DEATH: 2, // a=unit idx, b=arch
  SPAWN: 3, // a=unit idx, b=arch
  FIRE: 4, // a=structure id or -1 (hero), b=projectile idx, x,y=origin
  IMPACT: 5, // x,y
  STRUCTURE_STATE: 6, // a=structure id, b=state
  ALERT: 7, // a=structure id or -1, b=ALERT kind, v=gap id
  HORN: 8,
  PHASE: 9, // a=phase
  FUSE_LIT: 10, // a=unit idx, b=structure id
  EXPLODE: 11, // x,y, v=radius
  REJECT: 12, // a=REJECT reason
  STRUCTURE_DAMAGE: 13, // a=structure id, v=amount
  HERO_SWING: 14, // x,y = hero pos, a=hits
  HERO_FELL: 15,
  HERO_REVIVED: 16,
  KEEP_DAMAGE: 17, // v=amount
  REPAIR: 18, // a=structure id, v=amount
  ABILITY: 19, // a=slot
  CLIMB: 20, // a=unit idx, b=structure id
  BOON: 21, // a=boon id (picked)
  BURN: 22, // a=unit idx (fire tick), x,y
  CHEST_DROP: 23, // a=chest slot, x,y, v=value
  CHEST_TAKEN: 24, // a=chest slot, x,y, v=value
  CHEST_LOST: 25, // a=chest slot, x,y
});

export const ALERT = Object.freeze({
  HP50: 1,
  HP25: 2,
  RUBBLE: 3,
  GAP_BREACHED: 4,
  KEEP_HIT: 5,
  FUSE: 6,
  CHEST: 7,
  SAPPERS: 8, // a=route
});

export const REJECT = Object.freeze({
  NOT_DAY: 1,
  OUT_OF_RADIUS: 2,
  NOT_BUILDABLE: 3,
  OCCUPIED: 4,
  CANT_AFFORD: 5,
  NOT_NIGHT: 6,
  UNKNOWN: 7,
  NOTHING_TO_DEMOLISH: 8,
  PICK_FIRST: 9,
});
export const REJECT_TEXT = [
  '',
  'Only during the day',
  'Outside the build radius',
  'Not buildable',
  'Tile occupied',
  'Not enough supplies',
  'Only at night',
  'Unknown command',
  'Nothing to remove',
  'Choose a card first',
];

export const TEAM = Object.freeze({ ENEMY: 0, PLAYER: 1 });

/** Unit archetype ids (dense). */
export const ARCH = Object.freeze({ HERO: 0, GOBLIN: 1, SAPPER: 2, ARCHER: 3, ORC: 4 });
export const ARCH_COUNT = 5;
export const ARCH_KEYS = ['hero', 'goblin', 'sapper', 'goblinArcher', 'orc'];

export const USTATE = Object.freeze({
  MOVE: 0,
  ATTACK_UNIT: 1,
  ATTACK_STRUCTURE: 2,
  CLIMB: 3,
  FUSE: 4,
  DOWN: 5,
});

/** Boon ids (docs/12 F5): the key order of data/boons.js (checked at load). */
export const BOON = Object.freeze({
  BURNING_PITCH: 0,
  RICOCHET: 1,
  SECOND_WIND: 2,
  QUARTERMASTER: 3,
  BONDED_COURSES: 4,
  THOUSAND_CUTS: 5,
  OPEN_GATES: 6,
  ECHOING_HORN: 7,
});
export const BOON_KEYS = [
  'burningPitch',
  'ricochet',
  'secondWind',
  'quartermaster',
  'bondedCourses',
  'thousandCuts',
  'openGates',
  'echoingHorn',
];
export const BOON_COUNT = 8;

/** Structure kind ids (dense). */
export const KIND = Object.freeze({ KEEP: 0, PALISADE: 1, STONE: 2, GATE: 3, TOWER: 4 });
export const KIND_KEYS = ['keep', 'palisade', 'stone', 'gate', 'tower'];

export const SSTATE = Object.freeze({ INTACT: 0, DAMAGED: 1, RUBBLE: 2 });

/** Flow fields. */
export const FIELD = Object.freeze({ KEEP: 0, CLIMB: 1, SEEK: 2 });
export const FIELD_COUNT = 3;
export const FIELD_KEYS = ['keep', 'climb', 'wallSeeker'];

export const COST_BLOCKED = -1;
export const DIST_INF = 0x3fffffff;

/** 8-neighbour offsets: 0..3 orthogonal (E, W, S, N), 4..7 diagonal. */
export const DX = Int8Array.of(1, -1, 0, 0, 1, -1, 1, -1);
export const DY = Int8Array.of(0, 0, 1, -1, 1, 1, -1, -1);
/** dir code meaning "no direction". */
export const DIR_NONE = 255;
