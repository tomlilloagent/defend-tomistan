# Dev log

The running engineering log for Defend Tomistan: what is built, the decisions behind it, numbers picked where the docs are silent, deviations from the docs and their reasons, known issues and next steps. The newest entry comes first.

---

## 2026-12-08 · Making it fun: F1–F7 of docs/12

**Why.** Playtest verdict on S1: "not that fun". `docs/12-fun-plan.md` lists seven steps. This entry covers all of them.

**What changed.**
- **F1 Feel.**
  - Procedural WebAudio sounds (`src/audio/`), with voice caps and a limiter.
  - Damage, coin and heal numbers (`src/ui/floaters.js`).
  - Corpses that tip and sink. Debris chips, dust and shot trails.
  - Structures flash and shudder when hit. Camera shake and a 45 ms hit-stop on Captain kills.
  - A hurt vignette.
  - Settings in the pause menu: volume, mute, shake, hit-stop. They are saved in localStorage.
- **F2 On-ramp.**
  - Night 1 is a fixed, small, single-road wave.
  - First-run coaching hints; ✕ dismisses them for good.
  - The Captain's cleave hits the nearest 5 in a 100° arc. Every third swing is a finisher (×1.5, knockback, stagger).
  - Repair roots the Captain.
- **F3 Enemies.**
  - **Goblin Bowman:** stands off at 6 tiles and shoots the Captain or nearby attackers; stone blocks its line of sight.
  - **Orc Shieldman:** 90 HP, armour 3, slow. It heads a column that the others pace behind.
- **F4 Seven nights.** The night table is now seven nights. Wave groups come from templates (`src/data/waves.js`) and a budget generator (`src/sim/waves.js`).
- **F5 Boon draft.**
  - At dawn, pick 1 of 3 from 8 boons (`src/data/boons.js`). Held boons show as chips.
  - Every boon has a test in `tests/sim/boons.test.js`.
- **F6 Threat draft.**
  - At dawn, choose tomorrow's road: **Standard** (×0.9–1.1, +15% of budget as a reward) or **Heavy** (×1.15–1.3, +25%, plus a draft reroll at ×1.25 or more).
  - The day HUD previews tonight's composition per road.
- **F7 Hero jobs.**
  - **The Crowned:** nights 5–7 crown one non-sapper attacker (×2 HP, ×1.2 damage, gold, bigger). It drops a chest worth 20 that only the Captain can carry. The night waits for the chest, and it is lost after 25 s.
  - **Rally** (R / 2): towers and the keep within 6 tiles of the Captain fire ×1.5 for 6 s; 25 s cooldown. Shield Wall moves to Q / 1.
  - **Sapper call-outs:** a sapper spawn raises an alert and lights its road red for 4 s.

**Sweeps** (20 seeds, `gapwall` fort, bot Captain, nights 1–7):

| Setup | Wins | Notes |
|---|---|---|
| Standard road, first boon | 13/20 | Losses on nights 3, 4 and 7 |
| Standard road, random boon | 14/20 | All 8 boons appear in winning runs |
| Heavy road every night | 7/20 | |
| Random road | 10/20 | |
| Idle Captain | 0/20 | 15 of 20 die on night 3 |
| No fort | 0/20 | Die on nights 2–3 |
| Night 1, `thin` fort, idle Captain | 20/20 survive | |

- Average night length is 67 s, so a 7-night run is about 8 min of night plus the days.
- Per boon (forced): 11–17/20. Burning Pitch was trimmed from 4/8 to 3/6 dps after it topped the table.
- The bot picks up 21 chests and loses 32. That is intended: a chest is a risk, not free money.

**Numbers picked / deviations from docs/12.**
1. **Captain damage 16 and maxTargets 5** (plan: 14 and 3). With a 3-target cap, the bot won 0/20. The Captain's area damage is what the fort leans on.
2. **Budgets 72 / 210 / 310 / 400 / 470 / 560 / 660.** These are about 4× the scale of the docs' wave-cost units, because unit costs here are per body.
3. **Rally lasts 6 s** (plan: 3 s). At 3 s it covered about two tower volleys and did not show in sweeps or on screen.
4. **Echoing Horn** became "towers fire ×2 for the first 20 s, and abilities start ready", because S1 has no horn-time economy to hook.
5. **Second Wind** is new and not in docs/08: repair heals the Captain and a fall revives once.
6. **Idle-Captain target not met.** docs/12 wanted a good fort to survive about 4 nights with an idle Captain; it dies on night 3. The hero is still necessary. Whether that is too harsh is a playtest question.
7. The win rate (13/20, 65%) is inside the plan's 50–70% target.

**Known issues.**
- The zero-allocation test can flake once when it runs alongside golden re-recording, because of heap noise. It passes on a re-run.
- The bot fetches chests in a straight line and can stall on a wall; the chest timer bounds this.

**Next.** Run the docs/12 §10 playtest questions, plus the F7 check: do players leave the walls on purpose at least once a night?

---

## 2026-12-08 · One currency: Supplies

**Why.** Playtest feedback: building was hard to understand. Costs were small "6W 10S" text, gold did nothing in S1, and the dawn top-up was never explained.

**What changed.**
- **One currency, Supplies**, replaces wood, stone and gold. Prices are the docs' wood + stone added together, so relative costs are unchanged:

  | Structure | Old cost | Supplies |
  |---|---|---|
  | Palisade | 6 wood | **6** |
  | Stone wall | 6 wood + 10 stone | **16** (upgrading a palisade: **10**) |
  | Gate | 15 wood + 20 stone | **35** |
  | Tower | 35 wood + 20 stone | **55** |

  You start with **220** (docs/03's 160 wood + 60 stone). Rebuilding rubble costs half (rounded up); demolishing refunds half, or everything if it was built today.
- **Dawn income is explained.** Each dawn brings an **80 Supplies delivery plus the night's loot**: the kill bounties from docs/06 (goblin 1, sapper 2; a sapper's own blast pays nothing), which previously went into unused gold. The HUD shows "+80 + loot at next dawn" by day and "+N loot tonight" at night. The dawn panel spells it out, for example "Supplies +110 = 80 dawn delivery + 30 loot from kills → 166".
- **Prices are visible everywhere:**
  - each build button shows its price in large type, how many you can afford, and greys out when you can't afford one;
  - a **cost tag follows the ghost**, for example "Palisade ×4 · 24 / 196 supplies left". When short it reads "need 30, have 24 · 4 will be built"; on a bad tile it gives the reason ("Outside the build radius"). With Demolish it shows "Remove 5 / +80 supplies back".
- **Tuning.** With stone no longer a separate limit, the original 120-per-dawn delivery let the bot win 16/20. At **80 per dawn** it wins **12/20**, the same as before the change. An idle hero still loses on night 2 (20/20); no fort still loses on nights 3–4.
- **Deviation from docs/03.** The three-resource economy with workers is S2 scope. S1 tests whether *building* is fun, and one number answers that better. Resources can split again in S2 if the economy needs the trade-off.
- **Tests:** costs, refunds, upgrade and rebuild are re-expressed in Supplies, plus a new test for dawn delivery + loot (a blast pays no bounty). Goldens are re-recorded. The smoke test checks that the cost tag appears with the right price.

---

## 2026-12-08 · Space attacks; tactical view moves to Shift

- **Change:** holding **Space** now attacks (the cleave), so the game plays well on a laptop trackpad, where holding a click while moving the cursor is awkward. Holding the left button still attacks too; the sim gets one `heroAttack` flag that stays on while either is held.
- **Tactical view** moves from Space to **hold Shift**.
- **Deviation from docs/05 §8.2**, which binds attack to the left click and the tactical view to Space. Full rebinding (docs/09 §8) is v1 work; until then these are the defaults.
- `tools/smoke.js` now attacks with Space and opens the tactical view with Shift, and checks that both reach the game.

---

## 2026-12-07 · First code pass: S0 Skeleton + S1 "Find the fun" greybox

### What was built

**S0 Skeleton** (docs/09 §14).

- **Tooling.** Vite 8 with `base: '/defend-tomistan/'`, three.js pinned to exactly `0.187.0`, and JSDoc with `// @ts-check` in every source file, checked by `tsc --noEmit` (checkJs). ESLint 10 flat config plus Prettier and Vitest 5. GitHub Actions has two workflows:
  - `ci.yml` runs typecheck, lint, tests, build and a headless 5-night sim;
  - `pages.yml` runs test, build and deploy to Pages.
- **Lint-enforced architecture** (docs/09 §3.3, §3.6), in `eslint.config.js`:
  - folder import boundaries for core, data, sim, render, input, ui and app;
  - `sim/` cannot use `Math.random` or transcendental `Math.*`, `Date`, `performance`, DOM or timers, or import three;
  - `data/` holds data only (no functions);
  - `Raycaster` is banned in `render/`;
  - `ui/` cannot import three.
- **core/** has no dependencies:
  - `rng.js`: sfc32 named streams seeded by cyrb128(`seed:name`), with the state in a `Uint32Array(4)`;
  - `fmath.js`; `eventRing.js` (SoA, allocation-free, counts drops); `pool.js` (index pool with generation handles); `heap.js` (integer binary heap for Dijkstra);
  - `hash.js` (FNV-1a over numbers, arrays and strings); `schema.js` (data validation with table, entry and field paths, plus deep freeze).
- **sim/**:
  - a fixed 30 Hz `step()` in the documented order;
  - the grid as layered typed arrays (terrain, flags, building, gap, route, base cost, derived costs per field, solidity, goals);
  - units as struct-of-arrays;
  - a command queue: commands are the only way into the sim, and they are tick-stamped and recorded;
  - integer Dijkstra flow fields (8-connected, 10/14, no corner cutting) with blocked and weighted tiles;
  - a counting-sort spatial hash;
  - `hashState()` over every piece of sim state.
- **render/**:
  - one `InstancedMesh` per unit archetype, written straight into `instanceMatrix` from the SoA and interpolated prev → curr;
  - grid-math picking (camera ray ∩ ground plane, then floor to a tile);
  - camera rigs blended by a critically damped spring.
- **debug/**: an F1 overlay showing fps, frame ms, sim ms per tick, draw calls, triangles, units, projectiles, event drops and heap. F2 shows the flow field (distance heat plus direction ticks for the keep, climb or wall-seeker field). Speed is ×1–×8 via buttons or the `[` and `]` keys. It loads in dev, or with `?debug=1`.
- **Perf scene** (`?scene=perf&n=500`) has 500 goblin bodies on the keep field. Clicking or dragging places and removes blocks; the field re-routes within the same frame, and bodies respawn at the edges when they reach the keep.

**S1 greybox**: everything in the S1 row of docs/09 §14.

- **Map:** one hand-made 48×48 gapped template (`data/maps.js`). The keep sits in the centre, inside a ring of natural barriers: cliff to the north, dense forest to the west, a river to the south and east.
  - Two pre-marked gaps: the **East gap** (4 tiles, x = 33) and the **South ford** (5 tiles, y = 33).
  - Two routes: **A** is short (the east road) and **B** is long (it leaves the north-west corner and loops round the forest to the ford). Route B opens on night 2.
- **Day** is untimed. Walls are placed instantly with drag-to-place for palisade and stone (a drag lays a Bresenham line), plus tower and gate.
  - The ghost shows the total cost before release. Stone on a palisade upgrades it.
  - Undo and demolish follow docs/03 §8: a full refund on the same day, 50% for older structures, and clearing rubble is free.
  - **Live path lines** come from the flow fields: marching dashes per active route, with a red ring on the predicted breach point. The wall-seeker line (sappers) is shown on nights that have sappers.
  - While hovering or dragging a placement, the lines show the *preview* fields: the same Dijkstra runs on a scratch copy of the cost layer, so the player sees where enemies *will* go before committing.
  - **Sound the Horn** is a button or the H key.
- **Night:**
  - **Hero (Tribune Calla Marro, Captain):** WASD movement with circle-vs-tile collision, mouse aim, held-left-click cleave (90° arc), **Shield Wall** (Q, 1 or 2; 5 s, 80% frontal reduction, cooldown 20 s) and **channelled repair** (hold E next to a damaged structure: 20 HP/s, broken by hits of 10 or more, cannot raise rubble). The hero falls and revives after 15 s + 2 s per night, capped at 35 s, at 50% HP.
  - **Goblin Raiders** (30–150 per night) follow the climb field. Walls are weighted tiles that cost `ceil(HP / 10) × 28`, so raiders breach by cost. They attack the wall in front of them and climb palisades at 50% HP or less (1.5 s).
  - **Sappers** follow the wall-seeker field to the weakest structure near their path and light a **2.5 s fuse**. The blast does 120 to the touched structure, 60 splash to structures within 1.5 tiles and 25 to every unit in the radius. Killing a sapper during its fuse fizzles the blast.
  - **Towers and the keep shoot** homing projectiles at the enemy closest to the keep along its path.
  - **Tactical view:** hold Shift (Space until the 2026-12-08 rebind below) to blend the camera to day height at **half speed**. The time scale is presentation-side, so tick results never change.
  - **Breach alerts** fire at 50%, 25% and rubble, on the first enemy through a gap, when the keep is hit, and when a fuse is lit. Each shows a toast ("East gap: palisade 48%") plus an edge-of-screen arrow, at most 3 at once, newest wins, with a per-structure cooldown.
- **Persistence:** keep HP carries across nights. Structures are intact, damaged or rubble. Dawn applies a free repair to damaged structures (rubble stays, and rebuilding costs 50%), heals the keep by 50 (capped), pays a stipend and shows a night summary. **Defeat** comes when the keep falls; **victory** comes after night 5, with a per-night table.
- **Five fixed nights** (`data/nights.js`); sappers debut on night 3.
- **Greybox lighting:** day and night presets (one hemisphere light plus one directional light) blended over 1.5 s. Flat palette colours and simple boxes only.
- **HUD:** plain HTML/CSS (no Preact), written only on change at 10 Hz.
- **Headless runner:** `npm run sim` (`tools/sim-cli.js`) runs a seeded night or full run with a scripted fort and a scripted or idle hero, and prints a per-night table and the state hash. `--seeds N` runs a sweep and `--json` gives machine-readable output.

### Evidence

**Tests.** `npm test` runs 50 tests in 8 files, all green locally and in CI.

- Core:
  - RNG determinism, stream independence, serialisable state and a fixed cyrb128 vector;
  - heap order, event ring overflow, pool generation handles, hash stability, schema errors with paths.
- Flow field:
  - the 10/14 distances;
  - blocked tiles are never crossed;
  - a weighted detour wins when walking is cheaper than breaking; the cheapest structure is breached when every gap is walled;
  - no corner cutting;
  - **no allocation on recompute**;
  - the greybox map: each route reaches the keep through its own gap; walling both gaps updates the path lines in the same tick and marks the breach; a stone wall pushes the east road toward the weaker gap; the wall-seeker line reaches a wall even when a gap is open.
- Rules:
  - placement, costs and night refusal; barrier, keep and radius refusal;
  - the intact → damaged → rubble states, with alerts;
  - a damaged palisade becomes cheap on the climb field only;
  - undo and demolish refunds, upgrade and rebuild costs;
  - armour and minimum damage, explosive damage ignoring armour, the Shield Wall arc;
  - the sapper fuse and blast numbers, and the fizzle on death;
  - one climber per wall;
  - repair rate and no repair of rubble;
  - **keep HP persists across nights**, dawn heal is capped, damaged walls are repaired and rubble stays;
  - defeat when the keep falls; per-night enemy scaling.
- Data: tables validate and are frozen; the Pale theme rule; numbers match the docs; the map shape (2 gaps, 9 wall tiles, 2 routes, a 2×2 keep).
- **Determinism:** the same seed and commands give the same hash, and a different seed diverges.
- **Golden replays** (seed + commands → state hash, run in CI):
  - `perf-500`: 500 units with blocks placed and removed;
  - `s1-run-bot`: a complete scripted 5-night run, with every command recorded.
- **Zero allocation** (Node `--expose-gc`, GC observer plus heap delta):
  - the perf scene with 500 units over 1,500 ticks: **no GC**, heap growth < 64 KB (measured 18 KB, which is JIT residue);
  - a live night 4 (≈ 60 goblins fighting, sappers, towers and the hero) over 600 ticks: **no GC**, under 1 KB per tick. See the known issues for the remainder.

**Browser** (`npm run build && npm run smoke`): Chromium plus Playwright with `--use-gl=angle --use-angle=swiftshader`, at 1280×720.

- The script:
  1. starts a run from the menu;
  2. drags palisade lines across both gaps and places 2 towers;
  3. sounds the horn and plays night 1 at ×2, then ×8, with the Captain moving and swinging; uses the tactical view and Shield Wall;
  4. reaches dawn and continues to day 2;
  5. opens the perf scene and places and removes blocks.
- Result: **0 console errors**. Screenshots are in `docs/devlog/s1/`.

Two runs are shown because SwiftShader varies from run to run.

| Scene (SwiftShader, 1280×720) | fps, run 1 / run 2 | draw calls | triangles | units |
|---|---|---|---|---|
| Empty scene (menu): software-GL ceiling | 60 / 60 (vsync) | 0 | 0 | 0 |
| Perf board, **0 units** (baseline for the next row) | 27 / 32 | 4 | 5,590 | 0 |
| **Perf scene, 500 units** on the flow field | 24 / 24 | 6 | 25,710 | 500 |
| S1 day, building (path lines, ghost) | 27 / 28 | 9 | 11,066 | 1 |
| S1 night 1, battle rig | 24 / 26 | 8–10 | ~10,900 | 14–20 |

Screenshots: [day](devlog/s1/1-day.png) · [night](devlog/s1/2-night.png) · [tactical](devlog/s1/3-night-tactical.png) · [dawn](devlog/s1/4-dawn.png) · [perf scene](devlog/s1/5-perf.png) · [report.json](devlog/s1/report.json).

How to read this:

- SwiftShader is fill-rate bound, so the absolute fps says nothing about a real GPU. Relative to the same board with 0 units, **500 units cost 11–24% of frame rate**, at 6 draw calls.
- Main-thread CPU per frame (`frame ms` in the overlay) is **~1.0 ms** in the perf scene, including sim, matrices and the HUD. That leaves ~15 ms of a 60 fps budget for the GPU on real hardware. This could not be confirmed on a real GPU in this environment, so it goes on the S1 playtest checklist.
- Sim cost (Node 22, this container): perf scene with 500 units **0.085 ms per tick**; a full scripted 5-night run **0.026 ms per tick** (~1,300× real time).

**Headless balance baselines** (`npm run sim -- --seeds 20`, policy `gapwall`):

| Fort policy | Hero | Victories (of 20) | Losses on night |
|---|---|---|---|
| gapwall: walls + towers, rebuild, stone and inner lines | bot (plugs the busiest gap, repairs) | **12** | 3: 1, 4: 3, 5: 4 |
| gapwall | idle at the keep | 0 | 2: 20 |
| none (no fort) | bot | 0 | 3: 5, 4: 15 |

- There are no hero-only wins and no fort-only wins, which is the intended shape.
- Winning runs end with 13–676 keep HP.

### Decisions

- **Integer flow fields.** Costs are in tenths, with 10 orthogonal and 14 diagonal. Dijkstra runs on a typed-array binary heap with no corner cutting, so a diagonal wall line seals. All fields recompute at DAY, so path lines are live while building. At NIGHT, at most 2 fields recompute per tick, round-robin.
- **Three fields** (docs/06 §6):
  - `keep`: structures weighted by breach cost; used by tower targeting and path lines;
  - `climb`: as keep, but palisades at ≤ 50% are cheap; used by Goblin Raiders;
  - `wallSeeker`: used by sappers.
- **Wall-seeker as a multi-source field.** Every standing structure is a goal seeded with 10% of its breach cost, so sappers go for the weakest structure near their path instead of walking through an open gap to the keep.
- **Breach costs are bucketed to 10% HP.** Fields re-dirty only when a structure crosses a bucket or the climb line, which keeps night recomputes rare.
- **Projectiles home** with a fixed flight time from distance / 14 tiles/s. If the target dies, the shot lands harmlessly.
- **Time scale lives in the app loop.** The accumulator is clamped to 0.1 s and 8 steps. Tactical view (×0.5), debug ×1–×8 and pause never touch the sim, so replays need no time commands. A hidden tab pauses.
- **Hero aim commands are throttled**: sent at most once per tick, only after the aim moves ≥ 0.25 tiles, rounded to 0.01. Replays stay small (the 5-night golden is 34 KB), and facing still follows the mouse every frame.
- **Presentation reads, never writes.** The app drains commands into `world.inbox`. Render, HUD and fx consume the event ring once per frame, after which it is cleared.
- **Units render with per-instance matrices plus `instanceColor`** (hit flash, Shield Wall tint, fuse blink), written directly into the attribute arrays without an `Object3D` per unit.

### Numbers picked (not in any doc)

Every one is in `src/data/` and marked `PICKED` there.

| Number | Value | Why |
|---|---|---|
| Build radius | 10.5 tiles, Euclidean from the keep centre | docs/04 says "about 10" |
| Terrain move cost | grass 10, forest 14 (tenths) | the forest is slower but passable |
| `REF_DPS` / `MOVE_COST_PER_SECOND` | 10 / 28 | 28 ≈ goblin speed 2.8 tiles/s × 10; a 150 HP palisade costs 15 s of walking |
| Wall-seeker structure weight | 10% of breach cost | sappers prefer walls to open ground |
| **Dawn stipend** | +80 wood, +40 stone, +0 gold per dawn (since 2026-12-08: 80 Supplies + loot) | S1 has no workers or income buildings (S2). Tuned with the bot so walls, stone upgrades and towers are all affordable |
| Bounty timing | paid at dawn (docs/06: goblin 1 G, sapper 2 G) | a sapper's own blast pays no bounty |
| Alert cooldown | 4 s per structure | |
| Separation | radius 0.5, strength 2, at most 6 neighbours (docs/09) | |
| Unit radii | goblin 0.28, sapper 0.3, Captain 0.35; goblin melee 0.9 centre distance | |
| Projectile speed | 14 tiles/s | |
| Event ring | 4,096 events | |
| **One climber per wall tile** | the rest hack at the wall | simultaneous climbs leaked whole groups through one damaged palisade; one-at-a-time keeps "palisades are climbable" a pressure, not a hole |
| Night spawn windows | 20 / 25 / 30 / **45 / 70** s | docs give 20 s for night 1. Nights 4–5 were tuned with the bot so 100 and 150 raiders arrive as several waves |
| Sapper counts | night 3: 4, night 4: 4, night 5: 6 (groups of 1) | the S1 brief fixes raiders at 30–150; sapper counts are ours |
| Spawn grouping | raiders in groups of 5–10, alternating active routes, ±0.2 s jitter from the `waves` stream | |

### Deviations from the docs, with reasons

1. **One ability.** The S1 brief asks for one ability; the Captain gets **Shield Wall** (docs/05 lists it as ability 2). It is bound to Q, 1 and 2. There is no Last Stand or passive in S1, since there are no soldiers.
2. **No economy.** A dawn stipend replaces workers and income buildings (S2 scope).
3. **The hero starts each night at full HP.** It is reset at the keep at the horn. The keep is **not** repairable by channelling: keep HP is the run's persistent clock (docs/04 §8), so only the dawn heal restores it.
4. **Render deviates from docs/09 §4.** It uses `MeshLambertMaterial` with vertex colours instead of the palette texture and the four custom materials, an `InstancedMesh` per structure kind instead of a `BatchedMesh`, and per-instance matrices instead of the `iPosYaw`/`iAnim` attributes and vertex animation. There are no blob shadows, glow channel, render target or minimap. All of this is S3 art and juice work; the S0/S1 brief is greybox.
5. **Same-day undo after an upgrade.** Upgrading sets the structure's placement day to today, so undoing it the same day refunds everything paid for it, including an older palisade's original cost. That is a small exploit, listed under known issues; S2's economy pass should track today's payments separately.
6. **Night lighting is brighter than docs/11** (key 0.9 instead of 0.5, hemisphere 1.25) so that 150 goblins read on greybox boxes. Readability at night is an S1 playtest question.
7. **Hero attack** cleaves every enemy in the 90° aim arc on a held left click. "The enemy under the cursor first" is not separate yet; with a cleave it rarely matters.
8. **Click to move** (right click at night) and **Esc as a pause menu** are not built. Esc pauses and resumes; P also pauses.

### Doc contradictions resolved

- docs/05 §8.2 numbers abilities 1 and 2, while the S1 brief wants one ability. Shield Wall answers to 1, 2 and Q.
- docs/04 §2.5 says the teaching seed's second gap "opens on night 3". The greybox is not the teaching seed (that is S2), and S1 needs both routes under pressure before sappers arrive, so route B opens on **night 2**.
- docs/06 §4.1 debuts the Sapper on night 4. With only five nights, S1 debuts sappers on **night 3** (4 of them) so that two nights test the fuse.

### Known issues

- **Residual allocation in a live night: ~0.3 KB per tick.** Allocation in the perf scene is zero. In a live night, V8 boxes doubles passed to non-inlined calls (hit, damage and event pushes) and returned from them. This is proportional to *events* (hits, shots, alerts), not to units: about 20 small HeapNumbers per tick with ~60 goblins fighting. It triggers no GC within a night (the test asserts this). S3 can remove it by passing damage through typed scratch slots if profiling shows young-gen GCs at 300 enemies.
- **Night 1 is harsh for a thin fort.** In the browser smoke run, one palisade line per gap, 2 towers and a mostly passive Captain cost the keep 450–560 HP on night 1, while the bot fort (3 towers, an active Captain) takes 0. The numbers come from docs 04 and 06. Whether night 1 teaches or punishes is a playtest question.
- **The hero dominates without walls more than it should.** A no-fort run with the bot hero survives to night 3–4, while a fort with an idle hero dies on night 2. That is the "jobs without dominating" playtest question, with data.
- The 60 fps target for the perf scene is unverified on real hardware. Only SwiftShader is available here; CPU frame time is ~1 ms.
- **Upgrade-then-undo exploit:** see deviation 5.
- **Pages must be enabled once.** The deploy workflow calls `configure-pages` with `enablement: true`. If the repository token cannot enable Pages, a maintainer switches *Settings → Pages → Source* to **GitHub Actions** once, and the next push to `main` deploys.

### Next steps (S2, not started)

- The gapped generator v1 and the teaching seed.
- Economy (wood, stone, gold, workers, caps).
- The effect pipeline, drafts (12 boons, 3 blueprints), the threat draft and budget wave generator, Bowman and Shieldman.
- runLog, Ledger and minimap.
- Preact panels, the palette-texture materials and blob shadows (S3).
- Run the S1 playtests below **before** any of that.

### S1 playtest checklist (docs/09 §14 go/no-go)

Run with 5+ playtesters on the deployed build. Record a yes or no for each question with notes. **Two or more "no" answers: stop and redesign before S2.**

- [ ] **Do players change the fort after a night?** Watch dawn → day 2: do they rebuild rubble, move lines, upgrade to stone, add towers where the breach happened?
- [ ] **Do path lines change where they build?** Do they hover placements and react to the preview lines and breach rings, or do they ignore them?
- [ ] **Does the hero have jobs without dominating?** Plugging a gap, killing sappers mid-fuse, channelled repair, Shield Wall in a gap. Is the hero necessary but not sufficient? Headless data: a hero with no fort reaches night 3–4; a fort with an idle hero dies on night 2.
- [ ] **Do swarms read at night at 150?** Night 5 at the default battle and tactical cameras: can players see where the horde is and what it is attacking, on the brightened greybox night preset?
- [ ] **Is 30 Hz OK (A/B)?** Change `TICK_HZ` in `src/sim/constants.js` to 60, rebuild and compare hero feel (input to swing, movement). Goldens must be regenerated for the B build only.

Also record, per tester: nights survived, keep HP at each dawn, whether they used the tactical view, the alerts, and repair. Note real-GPU fps in the perf scene (`?scene=perf&n=500&debug=1`) on the target laptop.
