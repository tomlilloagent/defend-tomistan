// @ts-check
// Commands: the only way into the sim (docs/09 §3.5). Plain objects, tick-stamped and recorded.
// This module holds types and the queue only, so input/ui may import it without pulling in sim
// systems. Application lives in sim/applyCommands.js.

/**
 * @typedef {{t:'place', b:string, x:number, y:number}
 *  | {t:'placeLine', b:string, x0:number, y0:number, x1:number, y1:number}
 *  | {t:'demolish', x:number, y:number}
 *  | {t:'soundHorn'} | {t:'continue'} | {t:'draftPick', id:number} | {t:'draftReroll'}
 *  | {t:'threatPick', card:number}
 *  | {t:'heroMove', dx:number, dy:number} | {t:'heroAim', x:number, y:number}
 *  | {t:'heroAttack', on:boolean} | {t:'ability', slot:number} | {t:'channelRepair', on:boolean}
 *  | {t:'toggleBlock', x:number, y:number}} Command
 */

/** A recorded replay: seed plus tick-stamped commands. */
/** @typedef {{version:number, seed:string|number, mode?:number, perfN?:number, commands:[number, Command][]}} Replay */

export const REPLAY_VERSION = 1;

export class CommandQueue {
  constructor() {
    /** @type {Command[]} */
    this.pending = [];
    /** @type {[number, Command][]} */
    this.log = [];
  }

  /** @param {Command} cmd */
  push(cmd) {
    this.pending.push(cmd);
  }

  /**
   * Move pending commands into the world's inbox for the coming tick, recording them.
   * @param {{tick:number, inbox:Command[]}} world
   */
  drainInto(world) {
    const p = this.pending;
    if (p.length === 0) return;
    for (let k = 0; k < p.length; k++) {
      world.inbox.push(p[k]);
      this.log.push([world.tick, p[k]]);
    }
    p.length = 0;
  }

  /**
   * @param {string|number} seed @param {number} [mode] @param {number} [perfN]
   * @returns {Replay}
   */
  toReplay(seed, mode, perfN) {
    return { version: REPLAY_VERSION, seed, mode, perfN, commands: this.log.slice() };
  }
}
