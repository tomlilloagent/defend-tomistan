#!/usr/bin/env node
// @ts-check
// Headless runner (docs/09 §12.1, S1 scope): runs seeded nights of the real sim with a scripted
// fort and an optional hero bot, and prints per-night results.
//
//   node tools/sim-cli.js --seed 7 --nights 1-5 --policy gapwall --hero bot
//   node tools/sim-cli.js --seeds 20 --policy gapwall --hero idle --json
import { createWorld } from '../src/sim/world.js';
import { step } from '../src/sim/tick.js';
import { hashState } from '../src/sim/hashState.js';
import { PHASE, PHASE_NAME } from '../src/sim/constants.js';
import { POLICIES, HeroBot } from './bot.js';

/** @param {string[]} argv */
function parseArgs(argv) {
  /** @type {Record<string, string>} */
  const o = {
    seed: '1',
    seeds: '',
    nights: '1-7',
    policy: 'gapwall',
    hero: 'bot',
    json: '',
    draft: 'first',
    road: 'standard',
  };
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    const next = argv[k + 1];
    if (next === undefined || next.startsWith('--')) o[key] = '1';
    else {
      o[key] = next;
      k++;
    }
  }
  return o;
}

const MAX_NIGHT_TICKS = 30 * 600;

/**
 * Draft policy for the bot: 'first' card, a seeded 'random' one, or a boon key (that boon
 * picked whenever offered, else the first card).
 * @param {any} world @param {string} policy
 */
function pickBoon(world, policy) {
  const offer = world.draft.offer;
  if (policy === 'random') return offer[(world.tick * 7 + world.night * 13) % offer.length];
  const want = world.content.boons.findIndex((/** @type {any} */ b) => b.key === policy);
  return offer.includes(want) ? want : offer[0];
}

/**
 * Run one seed. Returns per-night summaries.
 * @param {{seed:string, lastNight:number, firstNight:number, policy:string, hero:string, draft?:string, road?:string}} o
 */
export function runSeed(o) {
  const world = createWorld({ seed: o.seed });
  const policy = POLICIES[o.policy];
  if (!policy) throw new Error(`unknown policy ${o.policy} (have: ${Object.keys(POLICIES).join(', ')})`);
  const bot = o.hero === 'bot' ? new HeroBot() : null;
  /** @param {any} c */
  const push = (c) => world.inbox.push(c);
  const t0 = performance.now();
  let ticks = 0;
  while (world.phase !== PHASE.VICTORY && world.phase !== PHASE.DEFEAT && world.night <= o.lastNight) {
    if (world.phase === PHASE.DAY) {
      policy(world, push);
      step(world);
      push({ t: 'soundHorn' });
      step(world);
    } else if (world.phase === PHASE.NIGHT) {
      let n = 0;
      while (world.phase === PHASE.NIGHT && n < MAX_NIGHT_TICKS) {
        if (bot && world.tick % 3 === 0) bot.think(world, push);
        step(world);
        n++;
        ticks++;
      }
      if (n >= MAX_NIGHT_TICKS)
        throw new Error(`night ${world.night} did not end in ${MAX_NIGHT_TICKS} ticks`);
    } else if (world.phase === PHASE.DAWN) {
      if (world.night >= o.lastNight) break;
      if (world.draft && world.draft.picked < 0)
        push({ t: 'draftPick', id: pickBoon(world, o.draft ?? 'first') });
      if (world.threat && world.threat.picked < 0) {
        const road = o.road ?? 'standard';
        const card = road === 'heavy' ? 1 : road === 'random' ? (world.night * 5 + world.tick) % 2 : 0;
        push({ t: 'threatPick', card });
      }
      push({ t: 'continue' });
      step(world);
    }
  }
  const ms = performance.now() - t0;
  return {
    seed: o.seed,
    outcome: PHASE_NAME[world.phase],
    boons: world.content.boons
      .filter((/** @type {any} */ b) => world.boons[b.id])
      .map((/** @type {any} */ b) => b.key),
    nights: world.log,
    keepHp: world.structures[world.keepId].hp,
    hash: hashState(world),
    simMsPerTick: ticks ? ms / ticks : 0,
    speedup: ticks ? ticks / 30 / (ms / 1000) : 0,
  };
}

function main() {
  const o = parseArgs(process.argv.slice(2));
  const [a, b] = o.nights.split('-').map(Number);
  const lastNight = b || a;
  const seeds = o.seeds ? Array.from({ length: Number(o.seeds) }, (_, k) => String(k + 1)) : [o.seed];
  const results = seeds.map((seed) =>
    runSeed({ seed, firstNight: a, lastNight, policy: o.policy, hero: o.hero, draft: o.draft, road: o.road }),
  );
  if (o.json) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }
  for (const r of results) {
    console.log(
      `seed ${r.seed}  policy ${o.policy}  hero ${o.hero}  →  ${r.outcome}  keep ${Math.round(r.keepHp)}  hash ${r.hash}  ` +
        `(${r.simMsPerTick.toFixed(3)} ms/tick, ${Math.round(r.speedup)}× real time)`,
    );
    console.log(
      '  night  outcome  secs  spawned  peak  kills(tower/keep/hero/blast)  lost  keepDmg  keepHp  heroFalls  repaired',
    );
    for (const n of r.nights) {
      console.log(
        `  ${String(n.night).padStart(5)}  ${n.outcome.padEnd(7)}  ${n.seconds.toFixed(0).padStart(4)}  ${String(n.spawned).padStart(7)}  ` +
          `${String(n.peakEnemies).padStart(4)}  ${String(n.kills).padStart(5)} (${n.killsTower}/${n.killsKeep}/${n.killsHero}/${n.killsBlast})`.padEnd(
            30,
          ) +
          `  ${String(n.lost.length).padStart(4)}  ${String(Math.round(n.keepDamage)).padStart(7)}  ${String(Math.round(n.keepHp)).padStart(6)}  ` +
          `${String(n.heroFalls).padStart(9)}  ${String(Math.round(n.repaired)).padStart(8)}`,
      );
    }
  }
  if (results.length > 1) {
    const wins = results.filter((r) => r.outcome === 'VICTORY').length;
    console.log(`\n${wins}/${results.length} victories`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
