// @ts-check
// Map templates (data only). S1 has one hand-made gapped template: 48×48, the keep in the
// centre, a natural barrier ring (cliff north, dense forest west, river south and east) and
// two gaps with pre-marked wall lines. Route A is short (east road), route B is long (it
// leaves the map's north-west corner and walks around the forest to the south ford).
// The template was sketched with a one-off script and then frozen here as hand-editable ASCII.
import { deepFreeze } from '../core/schema.js';

export const MAP_LEGEND = deepFreeze({
  '.': { terrain: 'grass' },
  f: { terrain: 'forest' },
  F: { terrain: 'denseForest' },
  '^': { terrain: 'cliff' },
  '~': { terrain: 'water' },
  r: { terrain: 'rock' },
  K: { terrain: 'grass', keep: true },
  a: { terrain: 'grass', gap: 'a' },
  b: { terrain: 'grass', gap: 'b' },
  A: { terrain: 'grass', spawn: 'A' },
  B: { terrain: 'grass', spawn: 'B' },
});

export const MAPS = deepFreeze({
  greybox: {
    name: 'Castellum Greybox',
    width: 48,
    height: 48,
    keep: { x: 23, y: 23 },
    heroStart: { x: 24, y: 26.5 },
    gaps: {
      a: { name: 'East gap' },
      b: { name: 'South ford' },
    },
    routes: {
      A: { name: 'the east road', character: 'short', gap: 'a' },
      B: { name: 'the long road', character: 'long', gap: 'b' },
    },
    rows: [
      'FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF',
      'F....r.ff............rf........ff.........f...fF',
      'F.....rf........ff.............f....r..r.ff....F',
      'B..............ff....r..rff.........f...f......F',
      'B........rff.........f...f.........ff..r..r..ffF',
      'F.........f.........ff..r..r..f.............ff.F',
      'F...ff.........f...f.........ff........ff......F',
      'F...f........rff........ff............ff...r..rF',
      'F........f.............ff...r..r.ff............F',
      'F.......ff...r..r.ff............ff.........ff.rF',
      'Fr.ff............ff........ff..r......f...f....F',
      'F.ff........ff........^^^..f.........ff........F',
      'F..........ff....r..^^^^^^^.....f...f.........fF',
      'F.r..rff..........^^^^^^^^^^...ff..r.....ff....F',
      'F....ff.........^^^^^^^^^^^^^^..........ff.....F',
      'Ff...r..r..f...^^^^^^......^^^^^...ff.r........F',
      'F.........ff..^^^^^..........^^^^.ff........ff.F',
      'F....f...f....^^^^............^^^^..........f..F',
      'F...ff...r..r.^^^....f.........^^^.....rf.r....F',
      'F.............^^........f.......^^^...f........F',
      'F.......ff..rF^^................^^~.......rf.r.F',
      'F......ff....FF............f.....~~~......ff...F',
      'F.ff.........FF....f..........f..a....f........F',
      'Fff........f.FF........KK........a.............A',
      'Fr.....f...fFFF........KK........a.............A',
      'F.....ff....FFF..................a.............F',
      'Ff..rf......FFF..f..........f....~~~~...f......F',
      'Ff........f.FFFF....f...........~~~~..r......f.F',
      'F........ff..FFF.......f........~~~~........ff.F',
      'F...ff..r....FFFF......f.......~~~~...rf.r.....F',
      'F..ff.........FFFF........f...~~~~....ff.......F',
      'F.......r..r..FFFF~..........~~~~.f......r.....F',
      'F......fff.....FF~~~~......~~~~~.f........rf...F',
      'F..f...f........~~~~~bbbbb~~~~~..........ff....F',
      'F.ff........rf.r.~~~~.....~~~.......ff.......r.F',
      'Ff.........ff.....~~~.........r.....f.........fF',
      'F.....ff.......r..r...........ff.........f...ffF',
      'F..r.ff........ff.............f.........ff.....F',
      'Ff............ff.........ff.......rf...........F',
      'F........ff........rf...f.........ff........ff.F',
      'F...r..r.f.........ff........ff......r.....ff..F',
      'F..ff.........f...f...r.....ff........ff.......F',
      'F..f...r.....ff........ff............ff........F',
      'F.......f.............ff........ff.......r.....F',
      'F......ff........ff.......r.....f.........ff...F',
      'F.ff.......r....ff........ff.........f...rf.r..F',
      'Fff........ff.............r..r......ff........fF',
      'FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF',
    ],
  },
});
