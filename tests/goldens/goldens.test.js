// Golden replays (docs/09 §2): seed + commands → final state hash. Balance or sim changes that
// alter results must update these on purpose:  npm run goldens:update
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MODE } from '../../src/sim/constants.js';
import { recordBotRun, runReplay, hashState } from '../helpers.js';

const dir = fileURLToPath(new URL('.', import.meta.url));
const UPDATE = !!process.env.UPDATE_GOLDENS;

/** Golden sources: how to (re)record each replay. */
const SOURCES = {
  'perf-500': () => {
    const commands = [];
    // place a wall of blocks across the board, then remove part of it again
    for (let y = 10; y < 38; y++) commands.push([30, { t: 'toggleBlock', x: 16, y }]);
    for (let y = 20; y < 28; y++) commands.push([300, { t: 'toggleBlock', x: 16, y }]);
    return { version: 1, seed: 'golden-perf', mode: MODE.PERF, perfN: 500, ticks: 900, commands };
  },
  's1-run-bot': () => recordBotRun('golden-s1', { maxNights: 5 }).replay,
};

describe('golden replays', () => {
  for (const name of Object.keys(SOURCES)) {
    it(name, () => {
      const file = `${dir}${name}.replay.json`;
      if (!existsSync(file) && process.env.CI)
        throw new Error(`missing golden ${name}; run npm run goldens:update`);
      if (UPDATE || !existsSync(file)) {
        const replay = SOURCES[name]();
        const world = runReplay(replay);
        writeFileSync(file, JSON.stringify({ ...replay, hash: hashState(world) }) + '\n');
      }
      const golden = JSON.parse(readFileSync(file, 'utf8'));
      const world = runReplay(golden);
      expect(hashState(world)).toBe(golden.hash);
    });
  }
});
