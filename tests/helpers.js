// @ts-check
// Shared test helpers: replay runner and a scripted run driver.
import { createWorld } from '../src/sim/world.js';
import { step } from '../src/sim/tick.js';
import { hashState } from '../src/sim/hashState.js';
import { CommandQueue } from '../src/sim/commands.js';
import { PHASE } from '../src/sim/constants.js';
import { POLICIES, HeroBot } from '../tools/bot.js';

/**
 * Re-simulate a replay: seed + tick-stamped commands → world after `ticks` ticks.
 * @param {{seed:any, mode?:number, perfN?:number, ticks:number, commands:[number, any][]}} replay
 */
export function runReplay(replay) {
  const world = createWorld({ seed: replay.seed, mode: replay.mode, perfN: replay.perfN });
  let c = 0;
  const cmds = replay.commands;
  while (world.tick < replay.ticks) {
    while (c < cmds.length && cmds[c][0] === world.tick) world.inbox.push(cmds[c++][1]);
    step(world);
  }
  return world;
}

/**
 * Drive a full run with the gapwall policy and hero bot, recording commands.
 * @param {string} seed @param {{maxNights?:number, hero?: 'bot'|'idle'}} [o]
 */
export function recordBotRun(seed, o = {}) {
  const world = createWorld({ seed });
  const q = new CommandQueue();
  const bot = o.hero === 'idle' ? null : new HeroBot();
  const push = (c) => q.push(c);
  const maxNights = o.maxNights ?? 7;
  let guard = 0;
  while (world.phase !== PHASE.VICTORY && world.phase !== PHASE.DEFEAT && guard++ < 200000) {
    if (world.phase === PHASE.DAY) {
      if (world.night > maxNights) break;
      POLICIES.gapwall(world, push);
      q.drainInto(world);
      step(world);
      push({ t: 'soundHorn' });
    } else if (world.phase === PHASE.NIGHT) {
      if (bot && world.tick % 3 === 0) bot.think(world, push);
    } else if (world.phase === PHASE.DAWN) {
      if (world.night >= maxNights) break;
      if (world.draft && world.draft.picked < 0) push({ t: 'draftPick', id: world.draft.offer[0] });
      if (world.threat && world.threat.picked < 0) push({ t: 'threatPick', card: 0 });
      push({ t: 'continue' });
    }
    q.drainInto(world);
    step(world);
  }
  return { world, replay: { ...q.toReplay(seed), ticks: world.tick }, hash: hashState(world) };
}

export { hashState, step, createWorld };
