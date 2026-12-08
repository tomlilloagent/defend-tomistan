// @ts-check
// Palette (docs/11 §2). Greybox uses flat colours from this table only.
// PALE is reserved for the star and enemy eyes (theme rule, tested).
import { deepFreeze } from '../../core/schema.js';

export const PALETTE = deepFreeze({
  grassA: '#86ad55',
  grassB: '#77a14c',
  grassDark: '#5b8540',
  dirt: '#bd935f',
  dirtDark: '#946d47',
  stone: '#c2b8a5',
  stoneDark: '#958b7c',
  plaster: '#e2d1aa',
  wood: '#8a5a36',
  woodDark: '#5e3b24',
  roofRed: '#b8543c',
  leaf: '#5a9443',
  leafDark: '#3f7639',
  pine: '#356a4b',
  rock: '#a39e94',
  water: '#4f7f9a',
  earth1: '#7a5538',
  earth2: '#5a3f2b',
  lantern: '#ffbf5e',
  imperialRed: '#b8332b',
  gold: '#e0b24a',
  goblin: '#8fae3c',
  goblinDark: '#5b7029',
  goblinBow: '#a7b84a',
  orc: '#6f7d4a',
  woad: '#4d4f8c',
  soot: '#2f2a28',
  sapperKeg: '#e0762b',
  pale: '#eef2ff',
  ghostOk: '#9cbf4c',
  ghostBad: '#c43a2e',
  pathLine: '#ffae55',
  pathSeeker: '#e0762b',
  breach: '#c43a2e',
});

/** Palette keys that may use Pale white (docs/11 §2). */
export const PALE_ALLOWLIST = deepFreeze(['pale']);
