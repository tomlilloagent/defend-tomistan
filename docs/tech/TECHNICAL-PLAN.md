# Technical Plan: Fort Roguelike ("defend-tomistan")

Status: authoritative engineering plan, December 2026, **revised after the design and narrative reviews** (`docs/review/02-design-critique.md`, `docs/review/03-narrative-critique.md`; digest of the original docs: `docs/review/00-design-digest.md`). **Supersedes docs/09-threejs-tech-plan.md wherever they differ** (§15). Doc 09's MVP content list is replaced by review 02 §9.

Content numbers (HP, costs, budgets) never live in this document. They live in data tables. Numbers quoted from the reviews are only there to size systems.

---

## 0. Design decisions this plan assumes

The MUST/MVP recommendations of both reviews are adopted. Where the reviews conflict, or a recommendation is costly, the choice is marked **(choice)**. "02" is the design critique and "03" is the narrative critique.

| # | Decision | Plan | Source |
|---|---|---|---|
| 1 | Run = DAWN → DAY → NIGHT, 10 nights (MVP 7). A win takes 25–30 min; a typical loss 10–18 min | §6.1 | 02 §2.4, §11 |
| 2 | **Untimed day, instant construction, a "Sound the Horn" button.** No build timer and no construction timers | §6.1 | 02 §2.3 |
| 3 | **Keep HP persists across nights** (+50 at dawn). Structures are intact, damaged or rubble. Damaged structures are repaired free at dawn; rubble is rebuilt at 50% cost. One-time Last Stand | §5.6, §6.1 | 02 §3.2, §8 |
| 4 | **Cut:** food and upkeep, tower manning, worker micromanagement (workers auto-assign; one toggle per building), direct gathering, hero levels, resource-gift boons. The effect pipeline stays general | §5.5, §6.4 | 02 §3.1, §6.2, §10 |
| 5 | Hero jobs: sapper intercept, elite chests, channelled repair, a hero-operated ballista. Abilities use cooldowns only | §5.5 | 02 §2.2, §7.2 |
| 6 | **One draft per dawn, alternating boon (odd nights) and blueprint (even nights).** Boons are unique, tagged, have Tier II upgrades and synergies. Runs start with a core kit | §6.5 | 02 §6.2 |
| 7 | **Pale Gifts:** curses with an upside, i.e. a strong effect with an explicit cost | §6.5 | 02 §6.2; 03 §4 |
| 8 | **Threat draft:** pick 1 of 2 cards for the next night. Events and the merchant become event-night cards | §6.6 | 02 §6.3 |
| 9 | **Budget-based wave generator** with templates and separate seeded streams | §3.4, §6.6 | 02 §5.3, §11 |
| 10 | **Terrain-gapped maps:** cliffs, water, forest and ruins leave 3–4 gaps, 9–16 wall tiles in total. Build radius ~10. 2–4 routes tied to gaps, one possibly dormant. Contested outer resource nodes and terrain features | §7 | 02 §4.2 |
| 11 | One weighted flow field plus a wall-seeker variant. **Live path-line preview** | §5.2 | 02 §4.3 |
| 12 | **Tactical zoom at half speed, minimap, breach alerts** | §4.6, §8 | 02 §2.2 |
| 13 | **Every battle is at night.** "Clear Sky" (the star is up, −15% tower range) is the modifier. Day, night and dawn lighting presets; **the star is the key light on Clear Sky nights** (other nights use dim moonlight) | §4.3 | 03 §4 opt. 3, §7 |
| 14 | Modifiers: Clear Sky, Hollow Fog, Siege, Calm. Rain is cut. **(choice)** We use 02's list with 03's names, and "Overcast" just means no modifier. 02 cuts modifiers from the MVP, but the MVP keeps Clear Sky: it is one card field, and it is one of 03's top three fixes | §6.6 | 02 §5.3; 03 §4, §8 |
| 15 | **Fort Ledger** built from a run event log. The last 20 runs and all wins are kept in localStorage, plus a **frontier record** (one row per fort). **Rolling invasion:** each run is a new, procedurally named fort; the front advances one site per run, win or lose, and never changes enemy power. **Dispatches:** each victory sends one to the capital archive, carrying a player-chosen *lesson* (knowledge tiers Rumour → Observed → Understood: information and counter-item pool unlocks, never stats) and a lore fragment. Defeats send nothing. The "what killed you" screen reads the same log | §6.7 | `docs/NARRATIVE-DIRECTION.md` §4, §7, §8; 02 §8 |
| 16 | **The Watch** ascension ladder. **(choice)** 02's Heat levels and 03's Watch are one system. It ships after 1.0 (03's timing); the hooks are in from S4. It also moves the star marker on the frontier map and gates 10 lore letters | §6.2, §14 | 03 §3e; 02 §6.5; NARRATIVE-DIRECTION §4.5 |
| 17 | The whisper stops when the camera pans north. Whisper and music intensity follow the number of living Listeners. Sapper hum. Birds stop before the horn | §9 | 03 §7 |
| 18 | Peak enemies ~60 in normal runs and ~150 in Endless/Watch. **The perf target stays at 300** as headroom | §1 | 02 tech notes |
| 19 | The MVP proves hero + fort, placement and drafting, so it includes a small boon/blueprint draft and the threat draft | §14 | 02 §9 |
| 20 | Meta progression: milestones unlock content; renown buys pool variety and charters; dispatch lessons unlock information and counter items; meta adds 0% stats | §6.2 | 02 §6.4; NARRATIVE-DIRECTION §7.2 |
| 21 | **Names and premise:** late-antique frontier of the province of Tomistan against a migrating goblin/orc horde with Gothic-style names. Warlord Grommash → **Gaisawulfs the Unsleeping**; Goblin King → **Haimareiks, the Wagon King**; enemy display names per the narrative doc. Design keys are unchanged | data only | NARRATIVE-DIRECTION §5–6 |

---

## 1. Goals, constraints, budgets

### 1.1 Goals

1. **60 fps with 300 enemies, 40 soldiers, 30 towers, 400 projectiles and 1,000 particles** on an integrated-GPU laptop at 1080p. The design peaks at ~60 enemies (normal) and ~150 (Endless/Watch). 300 is headroom for spikes, boss summons and future modes.
2. **A deterministic simulation.** The same seed and commands give the same run, bit for bit, on the same build and engine. That gives us Daily runs, replays, bug reports with input logs, golden tests, a reproducible Ledger and a headless balance runner.
3. **Content is data.** Enemies, wave templates, buildings, blueprints and rule-changing boons are table entries, and validation runs at load.
4. **Fast iteration:** hot reload under 1 s, sim speed x1–x8, jump to any night, and a 1,000-seed sweep in minutes.
5. **Ship to GitHub Pages** as static files.

### 1.2 Constraints and non-goals

- One or two engineers, with design and art help. We reuse Three.js and build no custom engine.
- Desktop browsers with keyboard and mouse for v1. Mobile and touch are not in scope but must stay possible: input goes through commands, the UI scales, nothing is hover-only, and the low preset suits weak GPUs.
- No multiplayer, and no promise of identical results across browser engines (§3.3).

### 1.3 Target hardware

| Tier | Reference | Preset | Target |
|---|---|---|---|
| **Target** | Intel Iris Xe / Apple M1, 8 GB, latest two versions of major browsers | 1080p "Medium" (render scale 0.85, MSAA 4x; optional 2048 static shadow map) | 60 fps at 300 enemies; 1% low ≥ 50 |
| **Min spec** | Intel UHD 620, 8 GB | "Low" (scale 0.6, optional 1024 shadows, no MSAA, half particles) | 60 fps at ≤ 150 enemies (all designed content), ≥ 40 at 300 |
| **High** | Discrete GPU, 2018+ | Native DPR ≤ 2 | 60+ fps |

WebGL2 is required. Without it the game shows a plain message.

### 1.4 Frame budget (16.6 ms, target tier)

| Slice | Budget |
|---|---|
| Simulation | ≤ 2.0 ms per 30 Hz tick (~1.0 ms/frame amortised) |
| Render CPU | ≤ 3.0 ms (no per-object `Object3D` updates for swarms) |
| GPU | ≤ 8.0 ms |
| UI (DOM, minimap at 10 Hz) | ≤ 0.7 ms |
| Audio | ≤ 0.3 ms |
| Slack (GC, browser) | ≥ 2.5 ms |

### 1.5 Resource budgets

| Resource | Budget |
|---|---|
| Draw calls | **< 150 hard cap**, ~50 typical (§4.4) |
| Triangles | < 400k (~250k at 300 enemies) |
| Shadow pass | 0 draws on most frames |
| JS heap | < 120 MB, **flat during a night**; **0 allocations** in sim and render hot loops |
| GC pauses in battle | none > 4 ms |
| Initial download | < 1.5 MB gz (JS < 450 KB); total < 6 MB without music |
| Time to menu / run start | < 2.5 s / < 400 ms (map generation < 50 ms) |
| localStorage | < 1 MB (Ledger archive ≤ ~60 KB; dispatch archive and frontier record ≤ ~40 KB) |

---

## 2. Stack and tooling

| Decision | Choice and reason |
|---|---|
| Language | **JS ES modules type-checked with JSDoc + `// @ts-check`** (`tsc --noEmit` in CI). Data stays readable for a designer, Node runs the sim with no transpile step, and typed-array fields get autocomplete. |
| Build | **Vite**: HMR, hashed assets, npm resolution, and `import.meta.env.DEV` stripping of debug code. |
| 3D | **three.js, exact version pinned**, upgraded once per milestone with replay goldens re-checked (`BatchedMesh` and shader chunks change between releases). |
| Renderer | `WebGLRenderer` (WebGL2). WebGPU later (§4.6). |
| UI | **Preact + @preact/signals** (~8 KB gz) for panels; direct DOM writes for hot HUD values. |
| Tests | **Vitest** (Node) for `core/`, `sim/`, `meta/`, `data/`. |
| Lint | ESLint flat config + Prettier, folder boundaries and `sim/` bans (§3.6). |
| Perf/assets | `stats-gl` + `renderer.info`; Blender → glTF → `@gltf-transform/cli`. |
| CI/CD | GitHub Actions: typecheck, lint, test, goldens, build, deploy to Pages; PR previews. Node 22+. |

`vite.config.js`: `base: '/defend-tomistan/'`, `build.target: 'es2022'`, manual chunks `three`, `game`, `ui`.

**Tests** (doc 09 said none; we reverse that for pure logic only, at ~10% of engineering time):

- **Golden replays** compare final state hashes; balance changes update them on purpose.
- **Mapgen property tests** run over 500 seeds (§7.2).
- **Data validation:** every reference resolves, every boon/blueprint applies, every Pale Gift cost resolves.
- **Scenario and draft tests:** one per rule-changing boon, plus draft constraints (no duplicates, synergy gating, alternation).
- **Wave generator tests:** over 1,000 seeds, plans hit budget, debuts appear, and the preview equals what spawns.

---

## 3. Architecture

### 3.1 Shape

```
   input (DOM) → Command objects (tick-stamped)
           ▼
   ┌───────────────┐   events (ring buffer)   ┌──────────────┐
   │  SIM (pure)   │ ───────────────────────▶ │ render/audio │
   │ fixed 30 Hz   │ ◀── read-only views ──── │ ui, interp.  │
   └───────────────┘                          └──────────────┘
       ▲ data tables (validated, frozen)          ▲ visual tables, palette
```

The sim knows nothing about three.js, the DOM, time or `Math.random`. Presentation reads sim state and never writes it. The only way into the sim is a command.

### 3.2 Fixed timestep, interpolation, time scale

- **Sim tick: 30 Hz.** Rendering runs at display rate and interpolates `prev`→`curr` with `alpha = acc / DT`. The accumulator is clamped (max 8 steps, 0.1 s per frame) to prevent a spiral of death. A hidden tab auto-pauses.
- **Hero feel:** facing and the reticle follow the mouse every frame (cosmetic only). The hero's rendered position is **extrapolated** by `velocity × alpha × DT`. `TICK_HZ` is one constant and S1 A/B-tests 30 vs 60 Hz. The heavy systems already run on staggered sub-rates, so 60 Hz would cost ~1.4x.
- **Time scale is presentation-side.** `clock.speed` sets how many fixed ticks run per real second. The tactical view (0.5), debug speeds and pause never change tick results, so replays need no time-scale commands.

```js
// app/loop.js (core)
if (!clock.paused) acc += Math.min(dtReal, 0.1) * clock.speed;   // 0.5 tactical, 1..8 debug
while (acc >= DT && steps < 8) { commands.drainInto(sim.inbox, sim.tick); sim.step(); acc -= DT; steps++; }
presenter.consume(sim.events); renderer.draw(sim, acc / DT); ui.update(now); sim.events.clear();
```

### 3.3 Determinism rules (`src/sim/`, enforced by ESLint and goldens)

1. No `Math.random`, `Date`, `performance.now` or DOM.
2. No transcendental `Math` functions; use `core/fmath.js` (built from `+ - * /` and `Math.sqrt`). Directions are unit vectors, not angles.
3. Explicit iteration order: index loops, `Map`/`Set` insertion order, data keys sorted first.
4. All randomness comes from **named seeded streams** (§3.4).
5. **Guarantee:** identical results on the same build and engine. For Daily fairness across browsers, only the map, threat cards and draft offers must match, and they come from integer-only code.

### 3.4 Seeded streams

```js
// core/rng.js — sfc32 (128-bit state, serialisable), seeded via cyrb128(`${runSeed}:${name}`)
export const stream = (runSeed, name) => sfc32(...cyrb128(`${runSeed}:${name}`));
// map: generation only        waves: spawn jitter inside a chosen plan
// drafts: boon/blueprint offers   loot: drops, chest contents
// combat: variance, crits, AI tie-breaks, trigger chances
// threats: per-night sub-streams  stream(runSeed, `threats:${night}:${card}`)
```

Separate streams mean that combat choices **do not change** the next draft or the next night's threat cards. Threat cards use a **fresh sub-stream per night and card**, so night 6's cards depend only on the seed, the map and deliberate inputs (such as Pale Gift costs that add threat). That keeps Daily runs fair. Draft offers are weighted by the tags you hold, so they diverge when picks diverge, as intended. Cosmetic randomness lives in `render/` and never touches the sim.

**Daily Watch:** `seed = 'daily-' + YYYY-MM-DD (UTC)`, with faction, hero and one modifier fixed by data. Seeds are shown as words (e.g. `AMBER-TROLL-41`).

### 3.5 Data layout, events and commands

**SoA typed arrays for anything numbering in the hundreds** (units, projectiles, particles, loot). **Plain objects for things counted in tens** (buildings, hero ability state, drafts, threat cards, run state). This is "ECS-lite": zero allocation, `slice()` snapshots, tight loops, and no ECS framework overhead.

**One `units` table holds enemies, soldiers, workers and the hero's body**, with a `team` field, so combat, statuses and separation are written once. The hero also has a small `hero` object (cooldowns, operated structure, channel state). There are no hero levels.

```js
// sim/units.js (excerpt) — UNIT_CAP 1024, free list, generation counters
alive: u8(), gen: u16(), arch: u16(), team: u8(), tags: i32(),
x, y, px, py, vx, vy, fx, fy: f32(),          // curr/prev position, velocity, facing vector
hp, maxHp: f32(), state: u8(), stateT: f32(), // MOVE, ATTACK, CLIMB, FUSE, STUNNED, DYING…
target: i32(), field: u8(), cooldown: f32(),  // handle = index | gen<<16
statusMask: u16(), slowT, slowMul, stunT, rootT, burnT, burnDps: f32(),
dmgMul, spdMul, healPerS: f32(),              // per-tick aura results
elite: u8(), group: u16(), hidden: u8(),      // spawn group, "?" group
```

A handle carries a generation, so a tower never shoots a reused slot. Archetype stats are compiled after modifier resolution (§6.4) into **derived per-archetype arrays** that the hot loops read.

**Events** go into a preallocated SoA ring (`type, a, b, x, y, v`). Overflow drops presentation only. Types include `DAMAGE, DEATH, SPAWN, FIRE, IMPACT, STRUCTURE_STATE, ALERT, HORN, PHASE, FUSE_LIT, LOOT_DROP, CHEST_TAKEN`. Triggers run inside the tick from a separate sim-only queue. Facts the Ledger needs go to the sim's own `runLog` (§6.7), not the ring.

**Commands** are rare plain objects, validated and recorded:

```js
/** @typedef {{t:'place', b, x, y, rot} | {t:'placeLine', b, x0, y0, x1, y1}   // drag-to-place walls
 *  | {t:'upgrade'|'demolish'|'rebuild'|'toggleWork', building}               // toggleWork: the only worker control
 *  | {t:'heroMove', dx, dy} | {t:'heroAim', x, y} | {t:'heroMoveTo', x, y} | {t:'ability', slot, x, y}
 *  | {t:'operate', building} | {t:'leaveStructure'} | {t:'channelRepair', on}  // hero jobs
 *  | {t:'order', group, order:'hold'|'keep'|'follow'}
 *  | {t:'chooseDraft', idx} | {t:'rerollDraft'} | {t:'chooseThreat', idx} | {t:'buy', idx}
 *  | {t:'soundHorn'}} Command */
```

During DAY, placement, upgrades and rebuilds complete **instantly**. Building is rejected at NIGHT; the hero's channelled repair is the only fort action then. A **replay** is `{version, buildHash, seed, settings, commands: [[tick, cmd]…]}`, well under 100 KB. "Report bug" attaches it.

### 3.6 Folder layout and dependency rules

```
src/
  core/    rng, fmath, eventRing, pool, heap, schema, hash           (no deps)
  data/    rules factions heroes buildings units enemies templates nights modifiers
           boons blueprints charters watch meta mapgen ledger lessons lore fortNames strings
           visual/ palette lighting meshes fx sfx                     (imports core/schema only)
  sim/     world tick commands phases dawn runLog grid flowfield pathLines astar spatial
           units movement combat projectiles status auras towers structures economy workers hero loot
           waves/ (director threats generate)  effects/ (modifiers hooks ops custom drafts)
           mapgen/ (generate barriers routes features validate)  snapshot hashState
  meta/    save, migrations, renown, unlocks, ledger text, frontier record, dispatches + knowledge
  app/     state machine, loop, per-phase controllers
  render/  renderer quality camera palette lighting terrain static units projectiles particles
           bars numbers markers pathLines sky post picking
  audio/   engine, voice pool, music layers, theme cues
  input/   DOM → commands, bindings      ui/  Preact panels, HUD, minimap, alerts
  debug/   overlay, cheats, replay UI (dev-only)
tools/     sim-cli.js, balance/, assets/, perf/          tests/  core sim data mapgen waves goldens
```

| Folder | May import | Never |
|---|---|---|
| `core` | — | everything |
| `data` | `core/schema` | sim, render, ui, three |
| `sim` | `core`, `data` | three, render, ui, audio, input, app, DOM |
| `meta` | `core`, `data`, `sim/snapshot`, `sim/runLog` (read) | three, render, sim systems |
| `render` | `core`, `data`, `sim` (read-only), `three` | ui, input, sim mutation |
| `audio` | `core`, `data`, `sim` event types and counters | three, render |
| `input` / `ui` | `core`, `sim/commands` types, `render/picking` / `app/store` | sim systems, three (ui) |
| `app` | all of the above | `debug` (registers itself via a hook) |

This resolves digest §12 #36: render **may read data**. What is enforced is *who may write*: only the sim, and only through commands.

---

## 4. Rendering

**Art direction: see `art/ART-DIRECTION.md`.** Adopted style (owner decision, 2026-12-04): **Lantern Diorama**. Flat-shaded low-poly built from code primitives, coloured by vertex colours from one palette, with **no textures**. A single shared Lambert-based material carries an extra **glow channel** that drives enemy eyes, warm windows, braziers and baked **lantern light pools**. Static geometry gets **fake ambient occlusion baked into vertex colours**. Units get **instanced blob shadows**. There is **no shadow map** and no post-processing. Setting: late-Roman frontier castella against a migrating Gothic-style horde (see `docs/NARRATIVE-DIRECTION.md`). The prototype (`art/proposals/01-lantern-diorama/`) measured 14–17 draw calls and ~49k triangles for the shared test scene with ~200 enemies; the numbers after the late-Roman pass are in the art direction. The techniques below assume this style.

### 4.1 Approach and colour

One `WebGLRenderer`, one scene, one perspective camera with a low FOV (~30–35°). Every repeated thing is instanced and every static thing is batched.

**All world meshes share one palette texture** (e.g. 32 colours × 8 rows, nearest filtering). Each vertex has a UV pointing into its palette cell.

- **Rows are variants:** base, Human/Elf/Dwarf tints, elite, colourblind-safe team colours, and two rows reserved for the art direction. A per-instance `iRow` attribute lets one draw call mix goblins, elites and faction units.
- **Alpha stores emissive strength:** Pale eyes, the star, Pale Gift and epic glow, runes and the keep lamp stay lit at night at no cost.
- **Theme rule:** pale white appears only on the star, enemy eyes and Pale glow. Its palette index is on an allowlist, and a unit test fails any other recipe that uses it.
- Palette `colorSpace` and `outputColorSpace` are sRGB. The final blit must include `<colorspace_fragment>`, or colours wash out.

### 4.2 Materials (four)

| Material | Used by | Notes |
|---|---|---|
| `worldLit` (Lambert + `onBeforeCompile` for emissive and flash) | terrain, barriers, buildings, walls, rubble, props | Receives the optional static shadow map (§4.3) |
| `unitMat` (custom, instanced) | units, hero | Procedural animation, fog, blob shadow |
| `fxAdditive` / `fxAlpha` | particles, trails, telegraph decals | Atlas |
| `overlay` (unlit) | HP bars, numbers, ghost, path lines, rings | |

All four share one uniforms object (`uTime`, `uKeyDir`, `uKeyColor`, `uAmbient`, `uFogColor`, `uFogDensity`, `uWind`, `uGrade`, `uFlash`, `uPalette`). **Lighting presets are uniforms, never extra lights.**

### 4.3 Lighting: day, night and dawn presets; the star as the night key light

There is exactly one `DirectionalLight` (the key) and one `HemisphereLight`. There is **no `PointLight` anywhere, ever**: no shader recompiles and no per-light cost. Presets are rows in `data/visual/lighting.js` (key direction, colour and intensity, hemisphere colours, fog, grading row, star brightness, wind).

| Preset | When | Key light |
|---|---|---|
| **Day** | DAY (building) | Warm, high sun; star faint |
| **Night** ("Overcast", default battle) | every NIGHT | Dim, cool moonlight through cloud. It is tuned for readability first (an S1 playtest question) |
| **Clear Sky** | NIGHT with that modifier | **The star is the key light**: the directional light sits at the star's fixed northern position, cold and low. Shadows and rim light fall south, away from the star, which feels wrong without the player knowing why. Banners stop moving |
| **Hollow Fog** | NIGHT with that modifier | Night key, dense fog scrolled against the wind (§16) |
| **Dawn** | DAWN | Low warm light from the east; the star is still visible |

- Transitions are 1–2 s uniform lerps, plus **one** shadow re-render at the end if the optional shadow map is on.
- **The keep lamp** is the one warm light at night: an emissive cell plus an additive ground decal. When the keep falls the lamp goes out, and that is the last frame before the Ledger.
- **Explosion flash:** a 0.1 s radial ambient bump via `uFlash` plus a sprite. It is not a light.

**Shadows:** Lantern Diorama uses no shadow map: static geometry gets baked vertex AO (art direction). **Optional fallback, off by default** (e.g. for a style with cast shadows): static casters (buildings, walls, barriers, trees) render into a 2048² map (1024² on Low) fitted to the 48×48 map. `shadowMap.autoUpdate = false`. The map is re-rendered only when a structure changes visible state or a preset transition ends, at most once per frame, so instant DAY placement coalesces. **Battle frames do no shadow pass.** Units get **blob shadows**: one instanced ellipse per unit in a single draw.

### 4.4 Instancing and units

| Entity | Technique | Draws |
|---|---|---|
| Terrain + barriers | Merged static geometry, 4 chunks, built at mapgen | 4 |
| Trees, rocks, props | `InstancedMesh` per type, static (edge trees tilted north, §7.1) | ~6 |
| Buildings, rubble, ruins | **`BatchedMesh`**, instances swapped on place, upgrade, rubble and rebuild | 1 |
| Walls | `InstancedMesh` per piece, auto-tiled from neighbour masks; damage as an instance attribute | 6 |
| Units | One `InstancedMesh` **per archetype mesh**, custom attributes | ~12 |
| Blob shadows, HP bars, damage numbers | one instanced mesh each | 3 |
| Projectiles / particles | per kind (4) / 2 quad pools | 6 |
| Markers (ghost, rings, boss telegraph decals) + **path lines** | instanced | ~6 |
| Sky dome, star, moon | | 3 |

That totals **~48 draws**, plus 0–2 for a dirty shadow pass if the optional map is on, which leaves lots of room under the 150 cap for the art direction. The minimap is a DOM canvas and costs no WebGL draws.

**Unit instance data:** no `Matrix4` per unit. `iPosYaw` (position + packed facing), `iAnim` (state, stateTime, phase, hitFlash) and `iMisc` (scale, palette row, deathT, status bits) are `DynamicDrawUsage` attributes that the vertex shader composes. The CPU copies ~15 KB per frame from the alive list. `frustumCulled = false` on swarm meshes.

**Procedural vertex animation (decided).** There is no skinning for swarms (that would mean 300 draws plus CPU skinning). Each vertex carries a `part` tag (body, legs, weapon arm, head), and per-archetype pivots are uniforms. The shader does walk, attack, hit flash and squash, death (topple, sink, fade), climb, **fuse** (sapper crouch and jitter, readable at a distance) and a desynchronised idle. GPU trig is fine here because this is presentation. VAT (baked vertex animation textures) is the upgrade path if art wants hand-keyed motion. A skinned hero, if wanted, is a single `SkinnedMesh`.

**Particles:** two pools of 2,048 quads, CPU SoA integration (< 0.2 ms), recipes in `data/visual/fx.js`, oldest overwritten. **HP bars** show only for damaged entities; the keep's persistent HP is a HUD element. **Damage numbers** show for hero hits, crits and bosses only (max 64).

### 4.5 Render target, post and picking

- The scene renders to a target at `renderScale` (MSAA 4 on Medium/High). **One fullscreen pass** upscales and applies colour conversion, vignette and preset grading (`uGrade` LUT lerp). Any style-specific screen treatment goes into this same pass. There is no `EffectComposer`, SSAO or bloom; glow comes from emissive and additive particles.
- **Dynamic resolution:** if GPU time stays > 14 ms for 2 s, render scale drops by 0.1 (down to the preset floor); it recovers after 5 s under 10 ms. Particles are cut only after that. The HTML UI ignores render scale, and DPR is capped at 2.
- **Picking is grid math:** intersect the camera ray with the ground, refine against `heightAt`, floor to a tile. Units come from the sim spatial hash. `Raycaster` against meshes is lint-banned.

### 4.6 Camera rigs and tactical view

- There is one camera and four rigs: `dayRig` (pan, zoom, ~55° tilt), `battleRig` (follows the hero, looks ahead toward the aim), `tacticalRig` and `freeRig` (hero down). A critically damped spring blends between them and can be interrupted mid-blend.
- **Tactical view** (hold Space, or a toggle in accessibility): the camera blends to day height in ~0.3 s and sets `clock.speed = 0.5` (§3.2). Hero input still works. Alerts and the minimap work in every rig.
- The camera computes **north-pan detection** for the whisper (§9) and exposes it read-only.
- **WebGPU later:** four small isolated materials and no composer make a port to `WebGPURenderer` + TSL a 1–2 week job. Not before 1.0.

---

## 5. Simulation

### 5.1 Grid: layered typed arrays

The grid is **parallel layers**, one typed array per concern (resolving digest §12 #36's "a tile stores one value"):

```js
// sim/grid.js, i = y * W + x, W = H = 48 by default (cheap up to 96²)
terrain:    Uint8Array   // GRASS, FOREST, DENSE_FOREST, ROCK, WATER, CLIFF, ROAD
feature:    Uint8Array   // NONE, FORD, HIGH_GROUND, BRIDGE, RUINS
building:   Int16Array   // structure id incl. rubble (-1 none)
flags:      Uint16Array  // BARRIER | GAP | BUILD_RADIUS | BUILDABLE | ROUTE | DORMANT | NODE_* | NODE_OUTER | SPAWN
route, gap: Uint8Array   // route id, gap id
passCost, breachCost: Uint16Array  // DERIVED
version: number          // bumped on structural change → fields dirty
```

- **Barrier tiles** (cliff, water without a ford, dense forest) are **blocked** for every field, so enemies enter only through gaps and player structures.
- **Features are rules on tiles:**
  - A ford adds move cost and a slow.
  - High ground gives a tower on it extra range (stat filter `onFeature`).
  - A bridge is a structure; destroying it makes its tiles impassable.
  - Ruins are pre-built half-HP walls.
- The grid is the single source of truth. Render rebuilds static batches incrementally from `EV.STRUCTURE_STATE`.

### 5.2 Flow fields (no per-agent pathfinding for enemies)

**Shared Dijkstra flow fields** cover the whole grid. Each tile stores the integer distance to the goal and the best direction, so an enemy's move is O(1) per tick.

| Field | Goal | Structures | Used by |
|---|---|---|---|
| `keep` | keep | **passable at breach cost** | default enemies, bosses, path lines |
| `keepClimb` | keep | damaged palisades cheap | goblins while rule `wall.climbable` holds |
| `wallSeeker` | keep | structures cheap | brutes, sappers |
| `gap[k]` (≤ 4) | gap k | breach cost | wolf riders: a gap other than their group's, then `keep` |
| `economy` | outer-node buildings, outposts | breach cost | raider templates |

- **"Weakest wall near my route" emerges** (digest §12 #16). Breach cost = `ceil(HP / REF_DPS) × MOVE_COST_PER_SECOND`, so enemies take an open gap if one exists, and otherwise the least total effort. Doc 06's "nearest wall/soldier" is the local aggro override (§5.3). Rubble is passable: a fallen wall is a hole.
- **Recompute policy:**
  - **DAY:** each placement recomputes `keep` and `wallSeeker` **in the same tick** (≤ 0.4 ms), so path lines update live. Other fields recompute at the horn.
  - **NIGHT:** a field is dirty when `grid.version` changes or a structure crosses a 10% HP bucket. Dirty fields recompute next tick, **at most 2 per tick**, round-robin.
  - A 48² Dijkstra with a typed heap costs ~0.1–0.2 ms, so incremental D*-Lite is unnecessary.
- 8-connected, integer costs 10 and 14, no corner cutting. Movement follows the bilinear gradient of the distance field.

```js
// sim/flowfield.js — preallocated heap and arrays, no allocation
export function computeField(f, grid, goalMask, costFn) {
  f.dist.fill(INF); f.heap.clear();
  for (let i = 0; i < grid.N; i++) if (goalMask[i]) { f.dist[i] = 0; f.heap.push(i, 0); }
  while (f.heap.size) {
    const i = f.heap.pop(), d = f.dist[i], x = i % grid.W, y = (i / grid.W) | 0;
    for (let k = 0; k < 8; k++) {
      const nx = x + DX[k], ny = y + DY[k];
      if (nx < 0 || ny < 0 || nx >= grid.W || ny >= grid.H) continue;
      const j = ny * grid.W + nx;
      if (k >= 4 && (blockedFor(grid, i + DX[k]) || blockedFor(grid, i + DY[k] * grid.W))) continue;
      const c = costFn(grid, j); if (c === BLOCKED) continue;
      const nd = d + (k < 4 ? 10 : 14) * c / 10;
      if (nd < f.dist[j]) { f.dist[j] = nd; f.dir[j] = REVERSE[k]; f.heap.push(j, nd); }
    }
  }
  f.version = grid.version;
}
```

**Live path-line preview** (02 §4.3, MUST). `sim/pathLines.js` traces `dir` from each active route's spawn to the keep, with ≤ ~150 integer steps and no allocation.

- A fainter `wallSeeker` line is added when the next night has sappers or brutes.
- The first structure tile on each line is marked as the **predicted breach point**.
- Dormant routes are drawn faded, labelled with their opening night.
- While the player hovers a placement ghost, a **scratch field** with the hypothetical structure is computed once per hovered-tile change (~0.2 ms), so the lines show the effect before the click.

Threat cards reuse the same traces. Render draws them as one instanced dash mesh.

### 5.3 Per-agent behaviour and spatial hash

- Each enemy runs a small state machine: `MOVE → ATTACK_UNIT | ATTACK_STRUCTURE | CLIMB | FUSE`, plus `STUNNED` and `DYING`.
- **Targeting:** every 6 ticks, staggered, each enemy queries its aggro radius by archetype preference (soldier, hero, worker). It steers to a target if it finds one; otherwise it follows its field.
- **Structure contact:** an enemy whose next field step enters a structure attacks that structure. Climbers enter `CLIMB` when the rule and HP allow. Sappers light a visible **2.5 s fuse** (`EV.FUSE_LIT`), which is the hero's intercept window.
- **Steering:** field direction plus separation from up to 6 neighbours plus wall repulsion. No RVO: crowding at walls reads as a siege.
- **Leaders:** if a group's leader dies, the group is `confused` for a data-defined time.
- **Spatial hash:** 1-tile cells, rebuilt every tick by counting sort (count, prefix sum, scatter): zero allocation, ~20 µs for 400 units. Buildings are looked up via `grid.building`.

### 5.4 Combat, projectiles, statuses

```
raw   = source.damage[targetClass] × source.dmgMul × conditionalMul(source, target) × typeVs(armor, damageType)
final = max(minDamage, raw − armorFlat) × target.damageTakenMul
```

- `conditionalMul` applies the `when` stats from §6.4 (e.g. "target is attacking a wall"). Variance and crits use the `combat` stream.
- **Death:** `EV.DEATH`, an `enemyKilled` hook, loot from the `loot` stream, and the slot freed at the end of the tick.
- **Projectiles** (SoA pool, cap 1,024):
  - Tower and archer shots are **homing with a fixed flight time**. If the target died, the shot lands harmlessly or retargets (a rule, e.g. Ricochet).
  - AoE shots travel to a ground point, then query a radius.
  - Line shots (ballista pierce, hero skill shots) sweep a circle against the hash.
  - The damage payload is snapshotted when the shot is fired.
- **Statuses:** fixed SoA slots (slow, stun, root, burn, plus 4 generic) with a data-defined stacking rule. **Auras** (Listener heal, Captain's passive, Morale tiers) run every 3 ticks and write the per-tick `dmgMul/spdMul/healPerS` fields. The strongest aura of each id wins.

### 5.5 Hero, workers, soldiers

- **Hero movement:** WASD moves the hero directly with circle-vs-tile collision and overrides click-to-move at once. Click-to-move uses **A\*** (octile heuristic, preallocated, ≤ 2,304 expansions, string-pulled). A* is used only for this and for worker walk paths.
- **Hero jobs** (02 §2.2) are sim features:
  - **`operate`** snaps the hero to a hero-operated structure (the ballista blueprint first; an oil cauldron or portcullis lever later uses the same mechanism). The aim drives the structure; WASD exits. This replaces doc 04's tower manning.
  - **`channelRepair`** restores HP per second to an adjacent damaged structure while held.
  - **Pickups:** elite chests and boss drops must be walked over during the night. Other loot auto-collects at dawn (digest §12 #17).
  - **Revival** takes 15 s + 2 s per night, capped at 35 s (data). Abilities use cooldowns only.
- **Workers** are visible units that walk, flee and die, with **no micromanagement**. At placement, the horn and dawn, `economy.js` auto-assigns them to buildings whose `toggleWork` is on, in a data priority order. Each worker's walk path is a cached A* path. At the horn, workers at outer buildings stay exposed (that is the outer-node risk); the rest go to the keep via the friendly `toKeep` field. Income is per night from staffed buildings.
- **Population:** houses cap workers and barracks levels cap soldiers (digest §12 #27). **There is no food and no upkeep.**
- **Soldiers** use friendly fields: `toKeep`, `toHero` (2 Hz while following) and `hold`.

### 5.6 Towers, traps, structure states, alerts

- **Towers auto-fire, with no manning** (digest §12 #26, #38). They retarget at 10 Hz, staggered. The policy comes from data: `first` (lowest `keep` distance), `nearest`, `strongest`, `lowestHp`. Range goes through the stat pipeline: Clear Sky −15%, Hollow Fog −20%, high ground +2.
- **Traps** are tile triggers checked when a unit changes tile. Traps hit sappers (digest §12 #19). Re-arming is a rule.
- **Structure states:** `INTACT → DAMAGED → RUBBLE` (HP 0).
  - Rubble keeps its id and footprint, so `rebuild` knows the cost (50%, data) and the Ledger knows what fell where.
  - Rubble does not block movement, and a fallen income building produces nothing that night.
- **Alerts:** a structure crossing 50%, 25% or rubble, or the first enemy getting through a gap's wall line, emits `EV.ALERT` (structure, gap, kind). Each structure has a cooldown so alerts don't spam.

### 5.7 Tick order (fixed, tested)

```
 1. apply commands (rejections → EV.REJECT)        8. projectiles → damage packets
 2. phase logic: spawn director, Last Stand,        9. apply damage, statuses, structure states
    night-cleared check                            10. trigger dispatch (in-tick, depth ≤ 4)
 3. dirty flow fields (DAY: immediate; NIGHT: ≤2)  11. deaths, loot, rubble → grid.version++, alerts
 4. spatial hash                                   12. runLog appends
 5. auras (every 3rd tick)                         13. prev ← curr at the start of the next tick
 6. targeting (1/6 per tick) → steer → integrate   14. tick++, optional state hash
 7. attacks, fuses, abilities, operated structures, channelled repair → damage packets
```

DAWN resolution (§6.1) runs once at the phase transition, not per tick.

---

## 6. Game state, phases and the effect system

### 6.1 Phases

```
MENU → SELECT (faction, hero, charter) → RUN_START (mapgen) → DAY(1)
DAY(n) ─soundHorn→ NIGHT(n) ─cleared→ DAWN(n) ─draft + threat chosen→ DAY(n+1)
event card: DAY(n) ─soundHorn→ MERCHANT(n) or half-budget NIGHT(n) → DAWN(n)
NIGHT → DEFEAT (keep HP 0, Last Stand spent)  ;  final NIGHT cleared → VICTORY → LEDGER → MENU
```

- `DAY`, `NIGHT`, `DAWN` and `MERCHANT` are **sim state**. `MENU` and `LEDGER` belong to `app`. Each phase pairs with a presentation controller (camera rig, lighting preset, panels, music).
- **DAY and DAWN are untimed.** The only clock in a run is NIGHT's spawn window. Construction is instant. The night starts with **Sound the Horn** (an optional confirm if workers are outside or gold is unspent). There is no build timer, so there is nothing to pause behind panels (digest §12 #36). Pause works in every phase.
- Night 1 has one fixed teaching threat. From DAWN 1 on, the next night is chosen from two threat cards.
- **DAWN resolution** (deterministic, in order):
  1. Income from staffed, non-rubble buildings; auto-collect loot.
  2. Every DAMAGED structure returns to full HP free; rubble stays rubble.
  3. The keep heals `rules.dawn.keepHeal` (50 by default; a Pale cost can zero it).
  4. runLog night summary.
  5. Draft offer.
  6. Threat offer.

  Both panels block until resolved.
- **Keep HP persists across the run.** At 0 HP the one-time **Last Stand** fires if the rule allows (keep invulnerable and hero +100% damage for 20 s; if the night ends in time, the keep survives at 1 HP). Otherwise the run ends in DEFEAT.

### 6.2 Run state vs meta state

| State | Lives in | Persisted |
|---|---|---|
| **Run**: grid, units, structures, resources, keep HP, hero, sources, items held, chosen threats, RNG states, night, phase, `runLog` | `sim/world` | snapshot at DAWN and at the horn (§10) |
| **Meta**: front position (`year`, `site`), renown, pool unlocks, knowledge tiers, milestones, charters, Watch reached, settings | `meta/` | localStorage |
| **Ledger archive**: frontier record, last 20 pages, all wins | `meta/ledger` | own key |
| **Dispatch archive**: dispatches, replies seen, lore index | `meta/dispatch` | own key |
| **Presentation**: camera, panels | render/ui/audio | never |

A run is created from `(seed, faction, hero, charter, poolUnlocks, watchLevel, assist, biomeBand, dataVersion)`. `biomeBand` comes from the front position (Daily runs fix it by data). Knowledge tiers are presentation inputs only, except where an *Understood* lesson adds an item to `poolUnlocks`.

- **Meta never adds stats** (02 §6.4). Milestones unlock factions and heroes. Renown unlocks *items into the draft pools* (boons, blueprints, map features, event cards), so a new player's smaller, curated pool is just a different `poolUnlocks`.
- **Charters** (sidegrade loadouts), **Watch levels** and **Assist** (keep HP ×2, no renown) are **modifier sources** at run start, in the same pipeline as boons. The Watch level also drives render parameters (star size, tree tilt, keep carvings).

### 6.3 Data tables and validation

- Tables are **frozen JS modules containing data only**. A lint rule bans functions except in the mesh recipes.
- Schemas use an in-house ~150-line validator (`obj`, `arr`, `num`, `int`, `enumOf`, `ref('enemies')`, `optional`, `oneOf`), which is cheaper than zod.
- Boot resolves every reference: template → enemy, boon → op, blueprint → building, Pale cost → effect, night → debut. **On failure the game stops with a plain message naming the table, the entry and the field.** CI runs the same check.
- **Routes are slots tied to gaps, not compass directions** (digest §12 #13). Each route is tagged `short`, `long` or `narrow`. Templates and cards ask for `routes: ['short']` or `count: 2`. The UI names the actual side.

### 6.4 The effect system

**Everything that changes numbers or rules goes through one pipeline:** boons, blueprints, Pale costs, hero passives, faction mechanics, modifiers, threat rewards, per-night enemy scaling (+8% HP, +4% damage per night), charters, Watch levels and Assist. That means one inspector and one place for caps (digest §12 #9; any % bonus caps at +50% per stat). **The cuts in §0 remove sources and content, not pipeline features.** If something returns later, it is data.

**Four effect kinds:**

1. **`stat`**: a numeric modifier filtered by tags. An optional `when` condition (`targetAttackingStructure`, `insideWalls`, `nearGate`, `onFeature`) compiles into a short per-source list checked in the damage formula.
2. **`rule`**: sets a named rule declared with a type and default in `data/rules.js`.
3. **`trigger`**: on a sim event, if a condition holds, run ops.
4. **`unlock`**: adds a building or unit to this run's build menu (blueprints).

```js
{ id: 'kill_box', rarity: 'common', tags: ['tower', 'wall'],
  effects: [{ kind: 'stat', stat: 'damage', filter: { tags: ['tower'] }, when: 'targetAttackingStructure', mul: 0.5 },
            { kind: 'stat', stat: 'damage', filter: { tags: ['tower'] }, when: '!targetAttackingStructure', mul: -0.25 }] },
{ id: 'open_gates', rarity: 'epic', tags: ['wall', 'gold'],
  effects: [{ kind: 'rule', rule: 'gate.blocksPath', set: false },
            { kind: 'stat', stat: 'damage', filter: { tags: ['tower'] }, when: 'nearGate', mul: 1.0 }] },
{ id: 'sappers_bane', rarity: 'rare', tags: ['trap'],
  effects: [{ kind: 'trigger', on: 'enemyKilled', if: { victimTags: ['sapper'], killerTags: ['trap'] },
              do: [{ op: 'explode', at: 'victim', radius: 2, damage: { explosive: 120 }, team: 'enemy' }] }] },
{ id: 'the_quiet_hour', rarity: 'epic', pale: true, tags: ['tower', 'pale'],           // Pale Gift
  effects: [{ kind: 'stat', stat: 'reload', filter: { tags: ['tower'] }, mul: -0.3 }],
  cost:    [{ kind: 'trigger', on: 'dawn', do: [{ op: 'forceNextModifier', modifier: 'clearSky', once: true }] }] },
{ id: 'bp_ballista', kind: 'blueprint', tags: ['hero', 'tower'], effects: [{ kind: 'unlock', building: 'ballista' }] },
```

**Stat resolution** happens on change, not per tick: `final = clamp((base + Σadd) × (1 + Σmul) × Π(1 + more), caps[stat])`. It compiles into the derived per-archetype arrays. Per-instance building effects (Dwarven runes on one wall) use an instance filter; buildings are objects, so this is cheap. **Rules** compile to a flat object with fixed keys (`R.gateBlocksPath`, `R.dawnKeepHeal`).

```js
// sim/effects/hooks.js
const HOOK_EVENTS = ['enemyKilled','unitDamaged','structureAttacked','structureStateChanged','projectileHit',
  'trapTriggered','hornSounded','nightStart','nightCleared','dawn','buildPlaced','heroAbilityUsed','heroFell','chestTaken','tick1s'];
export function dispatch(world, ev, ctx) {
  const list = world.hooks[ev]; if (!list.length) return;              // zero cost when unused
  if (world.hookDepth >= 4) { world.stats.hookDepthHits++; return; }   // runaway guard
  world.hookDepth++;
  for (const h of list) if (!h.cond || evalCond(world, h.cond, ctx)) for (const op of h.ops) OPS[op.op](world, ctx, op);
  world.hookDepth--;
}
```

(Iterate with indexed loops in the real file; `for…of` is shown for brevity.)

- **Ops** (closed vocabulary, each unit-tested): `grant`, `damage`, `explode`, `heal`, `healKeep`, `applyStatus`, `spawnUnit`, `spawnProjectile`, `castAbility`, `rearm`, `repair`, `addModifier`, `setRule` (both timed), `revealGroup`, `addDraftOffer`, `grantReroll`, `addThreat`, `forceNextModifier`, `loseWorker`, `fillMeter`/`drainMeter`. **Escape hatch:** `op: 'custom'` in `sim/effects/custom.js`, still deterministic sim code.
- **Conditions** are plain data with no `eval`: `chance` (combat stream), tag filters, `phase`, `nightAtLeast`, `heroHpBelow`, `keepHpBelow`, `resourceAtLeast`, `ruleIs`, `meterAtLeast`.
- **Performance:** `unitDamaged` hooks compile into per-archetype filtered lists that are skipped when empty.
- **Explainability:** every source has a `sourceId` (`boon:kill_box`, `pale:the_quiet_hour`, `mod:clearSky`), shown in tooltips and the inspector.
- **Faction mechanics (S5)** fit the same model: Human Morale is a meter with fill/drain triggers and tiered rules, Elf living walls are a rule plus a dawn `repair` trigger, and Dwarf runes are per-structure sources bought at dawn.

### 6.5 Drafts: boons, blueprints, Pale Gifts

- **One draft per dawn.** `nights.js` sets its kind: boon on odd nights, blueprint on even, Rare+ boon after a boss, none after the final night. That is ~9 picks per run (digest §12 #10, #28).
- **Offers** are 3 cards from the `drafts` stream. Weight = rarity × 2 if a tag is already held × an unseen bonus × faction soft weights (Elves lean toward Pale Gifts, 03 §5).
- **Constraints** (data-driven and tested):
  - Items are unique per run, with no duplicates.
  - A card may be a **Tier II** upgrade of an owned boon (once per boon).
  - **Synergy boons** need ≥ 2 items of each of their two tags.
  - Blueprints come only from the unlocked pool and only if not yet owned.
  - Rarity means how much a card changes the rules. There are no resource gifts.
- Runs start with a **core kit**: palisade/stone wall, gate, tower, spike trap, lumber camp, quarry, market, house, barracks. Blueprints add to it.
- **Pale Gifts** have `pale: true` and a `cost` list. Costs are ordinary sources tagged `pale`, so the card shows them in a separate block, tooltips explain them, and the runLog records the choice. A data rule can add a Pale Gift as an optional fourth card. Watch levels can make epics appear only as Pale Gifts.
- **Rerolls** are a run resource granted by threat rewards.
- **Card text** is generated from effects (`"+{mul%} {stat} for {tags}"`) with an override. Rules text and italic flavour are kept separate (03 §6).

### 6.6 Threat draft and the budget wave generator

**Data:**

- enemy costs;
- **templates** ("goblin rush", "orc column", "sapper raid", "shaman escort": weighted mixes, group sizes, leaders);
- **nights** (base budget, active routes, debut, draft kind, event slots, spawn window 20 s → 60 s);
- **modifiers** (Clear Sky, Hollow Fog, Siege, Calm: effects, lighting preset, budget multiplier).

**Card generation** at dawn, for night n, card k, uses stream `threats:n:k`. Each card holds:

- `budgetMul` (0.5 for Calm, up to 1.3);
- a modifier, or none;
- its routes (active plus newly opening);
- 2–3 templates;
- a reward (gold, a reroll, or a Rare-guaranteed draft);
- a hidden "?" group from night 7;
- `kind`: fight or event.

**Fill** (integer-only):

1. Budget = night budget × `budgetMul` + any `addThreat` from Pale costs.
2. Force in the night's debut enemy.
3. Until the budget is spent, pick a template, roll a group size that fits, and assign it to a route.
4. Mark elites (1 per night from night 6, more with the Watch) and the hidden group.
5. Emit a **spawn plan** `[(tickOffset, route, archetype, count, group, elite, hidden)]` over the spawn window, with jitter from the `waves` stream.

The card shows its routes (path lines), composition icons × counts, modifier and reward. **The chosen plan is exactly what spawns**, so the preview is the truth (02 §5.2).

**The NIGHT director** pops the plan by tick. `maxConcurrentEnemies` (data: ~80 normal, 150 Endless) **queues** spawns over the cap, so nothing is dropped and frames hold.

**Event cards:** a merchant card puts the run into `MERCHANT` instead of a fight (stock from the card's stream, doc 08 prices). Other event cards are half-budget raids with an attached choice. This replaces the 25% event roll (digest §12 #21–22) and makes merchant visits reliable (03 §3d).

The same generator serves Daily, **Endless** (after the final night: budget +15% per night and a stacking modifier every 2 nights), the Watch and the balance runner.

### 6.7 Run log, Fort Ledger, frontier map and dispatch archive

- **`world.runLog`** is an append-only SoA (cap 4,096: `type, night, tick, a, b, v`) recording:
  - `nightCleared`, `structureLost` (kind, gap), `workerDied`, `heroFell`, `bossKilled`, `chestTaken`;
  - `draftTaken` (with a Pale flag), `threatChosen`, `modifier`, `lastStand`, `runEnd` (cause);
  - `keepDamage`, aggregated per night × archetype × gap.

  It is sim state, so **a replay reproduces the Ledger.**
- **"What killed you"** (02 §8) shows a per-night breach timeline and the top keep-damage sources, both read from `runLog`.
- **Ledger text** (`meta/ledger.js`, presentation side) picks 4–6 sentences from `data/ledger.js` templates (MVP ~10, later ~40) by priority (first, worst and last events win). It fills names in the faction voice and adds one defeat or victory line by cause. The result is a ~1–2 KB record: `{year, site, fortName, seed, date, faction, hero, nights, cause, text, facts}`. Held forts get a sealed page; fallen forts a "recovered" variant (NARRATIVE-DIRECTION §8).
- **Frontier map (the Tide):** `meta.front = {year, site}` (site 1–12 per Crossing). It advances by one when a run ends, **win or lose**, and never changes enemy power; it only selects the biome band and flavour. The **frontier record** keeps one row per fort `{year, site, fortName, faction, commander, nights, outcome, cause}` (~60 bytes, capped at 1,000). Fort names are presentation-only: `fortName(year, site)` hashes into data tables (type by band, invented roots, suffixes, a deny-list), never touching sim streams. Daily runs leave no row on the map.
- **Dispatch archive (`dt.archive`, ≤ ~40 KB):** on VICTORY only, `meta/dispatch` composes `{n, year, site, fortName, date, faction, commander, lessonId, loreId, facts}` (~150 bytes; the text is regenerated from data, never stored). The victory screen offers **1 of up to 3 lessons** drawn from enemy types, bosses (only if killed) and conditions present in the `runLog`; the lore index advances automatically. Replies are keyed by dispatch count and flagged as seen.
- **Knowledge tiers:** `meta.knowledge = {[enemyOrConditionId]: 0|1|2}` (Rumour, Observed, Understood). The UI reads tiers for tooltip numbers, counter tags on threat cards, "?"-group silhouettes and Latin/true boss names. A lesson that reaches *Understood* may add one item id to `poolUnlocks`. **No tier changes a number in the sim**, and the full threat preview never depends on tiers.
- Later: lore fragments, bestiary thresholds and meta endings read the same counters and facts.

---

## 7. Procedural map generation

The generator uses the `map` stream only. It is **integer-only** (stable across engines for Daily seeds), runs under 50 ms, and never retries visibly. It implements 02 §4.2: every map is a different puzzle.

### 7.1 Pipeline

1. **Frame:** a 48×48 map with the keep plateau in the centre and a **build radius** of ~10 tiles (data). Walls may go anywhere buildable inside the radius.
2. **Barrier ring:** choose 3–4 gaps (data per difficulty; MVP 2–3) at angles with a minimum separation. Lay a 2–3-tile barrier band along a noise-perturbed ring at radius ~7–10. Each arc's material (cliff, water, dense forest, ruins) comes from a template table. Draw gap widths of 2–5 tiles, re-drawing the integers until the **total is 9–16 wall tiles**.
3. **Routes:** 2–4, one per gap. Each spawn sits on the edge in its gap's direction. The corridor comes from running the flow-field Dijkstra over an integer value-noise cost field from the gap mouth, then walking its gradient from the spawn. This reuses §5.2's code; there is no separate pathfinder. Route characters are `short`, `long` (an open killing field) and `narrow`. One route may be **dormant**: it opens on a data-defined night and is shown from night 1.
4. **Terrain fill outside:** forest density rises toward the edges, plus rock clusters and open fields along long routes. The plateau stays open and corridors are masked.
5. **Features:** 2–3 per map (MVP 2) from a data pool of ~8, each with placement rules: a ford where a route crosses water, high ground by a gap, a destructible bridge choke, ruins in or near a gap.
6. **Resource nodes:** safe inner nodes (doc 03's distance bands), plus **contested outer nodes**. At least one rich node (the "best quarry") lies outside the barrier, 4–8 tiles beyond a gap and reachable by the `economy` field. The player chooses: extend the walls, build an outpost, or accept raids.
7. **Decoration** uses a separate seed, so art changes never change gameplay maps. It includes prop variants and **edge trees tilted north**, scaled by the Watch level.

### 7.2 Validation

- With no structures, each spawn reaches the keep only through its own gap. Route lengths are ordered (`short` < `narrow` ≤ `long` by a margin).
- **Closability:** all gap tiles are buildable and inside the radius, and their total is 9–16. With every gap walled, the keep is reachable **only** at breach cost.
- The outer node is in its band and reachable. Inner resources are within their fairness bands. Features follow their rules, and the dormant route is valid.
- On failure, retry with sub-seeds up to 8 times, then fall back to a hand-authored template. A 500-seed property test keeps failures < 1%.
- The first run uses a fixed teaching seed: 1 route on nights 1–2 and pre-marked gaps (02 §8).
- **Biomes later** are mapgen data profiles (noise, barrier materials, feature pool, palette row, props). The front's band selects the profile (NARRATIVE-DIRECTION §4.2). Ruins of fallen forts become a later decoration feature fed by the frontier record.

---

## 8. UI

- An **HTML/CSS overlay** sits over the canvas. World-space UI (bars, path lines, rings, telegraphs) is WebGL. DOM elements never follow units.
- **Preact panels:**
  - build menu (core kit + blueprints, drag-to-place walls) and inspector with stat breakdown;
  - dawn summary, **draft cards** (boon, blueprint, Pale Gift), **threat cards**, merchant;
  - settings and rebinding;
  - **Ledger**, "what killed you", **the Archive at Tomistan** (frontier map, dispatches and replies, Codex of the Road = bestiary with knowledge tiers), the victory **lesson choice** (1 of 3), meta (pool unlocks, charters).
- **HUD binder:** resources, **persistent keep HP**, hero HP, cooldowns, night progress and the **Sound the Horn** button update via `bindText/bindStyle` at 10 Hz. It writes only on change and never reads layout.
- **Minimap:** a 2D `<canvas>` (~180 px). Terrain, barriers and gaps are baked once per map. Structure states repaint on events. Units are drawn as dots at 10 Hz (above 150, one dot per occupied hash cell). It also shows the camera quad and alert pings. Click to pan. < 0.3 ms per update.
- **Breach alerts:** `EV.ALERT` becomes a toast ("East gap: wall 30%") plus an **edge-of-screen arrow** at the clamped projection of the world position. At most 3 are shown and the newest wins. They never rely on colour alone.
- **Horn banner:** one line per modifier ("The horn. The star is up.").
- The UI only dispatches **commands**. `app/store.js` exposes signals derived at phase boundaries and on events. Tooltips work on hover *and* click/long-press.
- **Accessibility (v1):**
  - full rebinding, with every action also reachable by mouse;
  - the tactical view as a toggle or a hold;
  - UI scale 75–150%;
  - colourblind-safe team, rarity and danger colours, plus shapes and labels (Pale Gifts get a distinct frame);
  - shake and flash sliders and `prefers-reduced-motion`;
  - keyboard-navigable panels and real DOM text from a `strings` table (i18n-ready, written to 03 §6's style rules).

---

## 9. Audio

- A thin **WebAudio engine** (~400 lines): Opus with an `.m4a` fallback, unlocked on the first menu gesture.
- **Voice pool:** 32 source → gain → stereo-pan chains with manual pan and gain relative to the camera target.
- **Swarm control:**
  - Each sound has concurrency caps and rate limits. Excess requests raise the next voice's gain, so mass deaths sound bigger without clipping.
  - Priority stealing: horn, boss, keep damage, alerts and hero hurt outrank tower fire, which outranks the swarm.
  - A **crowd bed** follows the number of nearby enemies.
  - A master limiter.
- **Music:** synced stems (day calm, night percussion, night full, boss) crossfade by gain ramps and never restart. They stream via `<audio>`.
- **Theme cues** (03 §7) are presentation-only and read sim counters:
  - **Birdsong** in DAY. The birds stop one beat before the horn; one bird sings at dawn.
  - **Horn → 1.5 s silence → whisper.** The whisper stops when the **camera pans north**: the camera target moves ≥ N tiles north within a short window, or the north edge enters the view (§4.6). It also stops if the hero faces north.
  - **Listener coupling:** whisper gain and the night music's intensity layer follow the smoothed `aliveCount[listener]`, so the horror becomes target-priority information.
  - **Sapper hum** rises as a lit sapper nears a structure. The rune ore and Dwarven forge reuse it, quieter.
  - Changed enemies die with a whisper cut off mid-syllable.
- `audio/` maps sim events to sounds via `data/visual/sfx.js`. The sim never knows audio exists.

---

## 10. Save and meta

- **Separate keys**, so one corrupt record cannot take down another: `dt.save` (meta), `dt.settings`, `dt.ledger` (frontier record, last 20 pages, all wins; ≤ ~60 KB), `dt.archive` (dispatches, replies seen, lore index; ≤ ~40 KB), `dt.run` (suspended run).
- **Versioned migrations:** pure `n → n+1` functions, each tested with a fixture. For example, v5 adds `front`, `knowledge`, `pool`, `charters` and `watch`. A newer-than-build save is quarantined, not destroyed. An invalid save is salvaged (keep the valid parts, reset the rest, show a plain note).
- Writes are atomic (write to `.tmp`, verify, swap) and keep a `.bak`. **Export/Import** as a base64 string includes the Ledger and the dispatch archive, because private mode and storage pressure wipe localStorage. `navigator.storage.persist()` is requested once.
- **Run snapshots** (< 1 ms, ~100–300 KB) are taken at **DAWN start and at the horn**, for **suspend-on-quit**.
  - The snapshot is **deleted on load**, so permadeath survives a closed tab.
  - Offers are deterministic, so re-entering DAWN shows the same cards and there is no scumming.
  - Design can turn this off with a flag.
- Settings store keybinds, volumes, quality, render and UI scale, colourblind mode, shake and flash, tactical-view mode and the last seed.

---

## 11. Asset pipeline

- **Phase 1 (S0–S2): procedural geometry in code.** `data/visual/meshes.js` recipes (primitives with palette indices and part tags) are merged into indexed `BufferGeometry` with `position`, `normal`, `uv` and `part`. That covers the greybox and the MVP.
- **Phase 2: Blender GLB** for whatever the art direction (`art/ART-DIRECTION.md`) wants modelled.
  - Authoring rules: one `palette` material, palette-snapped UVs (script in `tools/assets/`), `part_N` vertex groups, origin at the feet, 1 unit = 1 tile.
  - `gltf-transform` runs dedup, weld, quantize and **meshopt** (no Draco), converts `part_N` into a `part` attribute, and writes a triangle manifest. CI fails over-budget assets.
  - Textures: only the palette and two small atlases. KTX2 only if the art direction adds painted textures.

| Asset | Tris | Asset | Tris |
|---|---|---|---|
| Swarm enemy (goblin, archer, sapper) | ≤ 300 | Hero / boss | ≤ 2,000 / 2,500 |
| Orc, brute, Listener, wolf rider | ≤ 600 | Building / keep | ≤ 1,200 / 3,000 |
| Soldier, worker | ≤ 400 | Wall piece | ≤ 150 |
| Tree / rock | ≤ 120 / 60 | Terrain + barriers | ≤ 40k total |

---

## 12. Debug and QA tooling

All of this lives in `src/debug/`, loads only in dev or with `?debug=1` on staging, and is stripped from production.

1. **Overlay** (F1): fps, CPU and GPU ms, `renderer.info`, sim ms per tick, pool counts, event-ring drops, hook-depth hits, heap, and time-to-kill readouts for the starter combat numbers (02 §10 #26).
2. **Visualisers:** grid flags (barriers, gaps, radius, features), every flow field (including `gap[k]` and hover scratch fields), path lines for all fields, breach costs, unit states, tower targets, the current spawn plan on a timeline.
3. **Cheats:** resources, keep HP, jump to night N (bot-built fort), pick any threat card, clear the night, god-hero, spawn at the cursor, add any boon/blueprint/Pale Gift, toggle rules, set the Watch level.
4. **Sim speed** x0–x8 and single-step.
5. **Modifier inspector**, plus a **runLog viewer with Ledger regeneration** for writers.
6. **Replays:** recording is always on. Scrub by re-simulating from periodic snapshots. A state hash every 30 ticks reports the first divergent tick.
7. **Perf scene** (`?scene=perf&n=500`): fixed seed, 500 enemies, 40 towers, maximum particles. It logs frame time, 1% low, sim ms, draws, heap delta and GC count. A Puppeteer/CDP script asserts < 1 MB heap growth over 60 s. It runs before each milestone.

### 12.1 Headless balance runner

```bash
node tools/sim-cli.js --seeds 1000 --faction humans --hero captain \
  --policy gapwall_2towers --threat safer --nights 1-10 --out reports/humans-gapwall.csv
```

- The real sim runs without rendering at ~200–1,000× real time, parallelised with `worker_threads`.
- **Bot policies:**
  - build orders: wall every gap, a kill funnel through one open gap, an outpost on the outer node, a trap field;
  - a **draft heuristic** (tag priority; take or refuse Pale Gifts);
  - a **threat policy** (always safer, always richer, alternating);
  - a **hero bot** (intercept lit sappers, grab chests, guard the most-threatened gap, channel repairs, use abilities off cooldown).
- Per-night output: survival, keep HP, structures lost per gap, peak enemy count, clear time, kills by source, resources, items held. HTML reports plot curves per policy and faction.
- **Automatic design checks:**
  - night 1 is winnable by any policy, and no night is winnable by the hero alone;
  - losses cluster on nights 4–7;
  - a win takes 25–30 sim-minutes, with ~9 picks per run;
  - the faction spread stays within its band.

---

## 13. Risks and mitigations

| # | Risk | L / I | Mitigation |
|---|---|---|---|
| 1 | The build ↔ hero loop is not fun | M / **H** | S1 fun gate with kill/pivot criteria; hero jobs built into the sim; content is data |
| 2 | The MVP is bigger (drafts, threat cards, gapped mapgen in S2) | **H** / M | Drafts and threats reuse the effect pipeline and generator; S2 content is capped; mapgen starts from templates |
| 3 | Night-only battles hurt readability | M / M | Night preset tuned for readability first; emissive eyes; grading in the final pass; S1 playtest question; colourblind checks at night |
| 4 | Too many enemies for min spec | L / M | Design peaks at ~60/150, so 300 is headroom; perf scene from S0; spawn queueing |
| 5 | Determinism breaks silently | M / M | Lint bans, `fmath`, goldens, periodic hashes; regenerating Ledgers from replays doubles as a check |
| 6 | The effect system turns into an unreadable script language | M / M | Closed ops, data conditions, reviewed `custom` hatch, inspector, a test per item |
| 7 | Flow-field routing is dumb or exploitable | M / M | Breach costs defeat mazes; gaps cap geometry; per-group cost jitter; visualisers; path lines make behaviour predictable |
| 8 | Live path lines hitch during placement | L / L | ≤ 2 fields per placement plus one scratch field per hovered tile, each < 0.5 ms; drag coalescing |
| 9 | Gapped maps come out unfair or broken | M / M | Validation, retries, template fallback, 500-seed test, fairness bands |
| 10 | 30 Hz hero control feels laggy | L / M | Extrapolation; S1 A/B; one constant |
| 11 | three.js churn; scope creep (factions, heroes, Watch) | M / H | Exact pin; slices with content caps; v1.0 has 3 heroes; the Watch comes after 1.0 |
| 12 | localStorage loss wipes meta and the Ledger | M / M | Export/import, backup keys, `storage.persist()` |
| 13 | Heavier art direction (textures, skinning) | L / M | Style-agnostic pipeline; KTX2 and VAT as planned upgrades |

---

## 14. Implementation roadmap (vertical slices)

Assumes one full-time engineer plus a part-time designer/artist. With two engineers, S3–S5 parallelise and save ~30%. Every slice ends with a **deployed, playable build**. **S2 delivers the MVP of 02 §9.**

| Slice | Weeks | Goal | Includes | Exit criteria |
|---|---|---|---|---|
| **S0 Skeleton** | 0.5–1 | Pipeline end to end | Vite, lint boundaries, typecheck, Vitest, Pages deploy; fixed-step loop; rng streams; units SoA; event ring; commands; flow field with blocked barriers; instanced units; overlay | **500 boxes on a flow field around placeable blocks at 60 fps** on the target laptop; zero-alloc check; first golden in CI |
| **S1 Find the fun** | 1–2 (by day 10–14) | Is hero + fort on a gapped map fun? | 1 gapped template (2 routes, pre-marked gaps); **untimed day, instant drag-to-place walls**, tower, gate; **live path lines**; **Sound the Horn**; greybox day/night presets; WASD hero, melee + 1 ability, **channelled repair**; goblins (30–150) breaching by cost; sappers with fuses; **persistent keep HP**, dawn repair, rubble; **tactical view at half speed**, basic alerts; 5 fixed nights | 5+ playtesters. Do players change the fort after a night? Do path lines change where they build? Does the hero have jobs without dominating? Do swarms read at night at 150? Is 30 Hz OK (A/B)? **Two or more "no" answers: stop and redesign before S2** |
| **S2 MVP: roguelite loop** | 3–6 | Prove placement + hero + **drafting** | Gapped generator v1 (2–3 gaps, 2 routes + 1 dormant, 1 outer quarry, 2 features, validation, teaching seed); wood/stone/gold, auto-assigned workers, house/barracks caps; MVP buildings (keep, palisade→stone, gate, tower, spike trap, lumber camp, quarry, house, barracks/militia); **effect pipeline**; **12 boons + 3 blueprints** (hero-operated ballista, fire tower, outpost) in **alternating drafts**; **threat draft + budget generator**; Goblin Raider, Bowman, Orc Shieldman, Sapper + Crowned elite chests; Haimareiks the Wagon King on night 7; Clear Sky with the star key light; minimap and full alerts; **runLog, simple Ledger (~10 templates), frontier record, fort names, victory dispatch (8 lore fragments, knowledge tiers stored and shown in the Codex)**, "what killed you"; validation, snapshots, replays, bug report; headless runner + 3 policies; Preact HUD | A 7-night run from menu to Ledger (15–18 min). Blind playtesters pick different drafts and threats and report clearly different runs. A 1,000-seed sweep shows losses clustering mid-run and no hero-only wins. A test per boon; goldens in CI; no sim GC in battle |
| **S3 Juice + perf** | 7–9 | Battles feel good; 10 nights | Vertex animation, particles, bars, numbers; first art pass (`art/ART-DIRECTION.md`); final lighting presets and keep lamp; audio engine, horn, birds, whisper with north-pan cut-off, Listener coupling, sapper hum; ~24 boons + Tier II + synergies; first 3 **Pale Gifts**; 10 nights + final boss | **300-enemy stress at 60 fps on Iris Xe**, < 100 draws; night readability check passes; sweeps show a 25–30 min win |
| **S4 Depth** | 10–12 | Mid-game variety | Brute, Listener, wolf rider (auras, `gap[k]`); boss telegraph decals; Hollow Fog, Siege, Calm; event and merchant cards; ~10 blueprints, ~36 boons + 6 synergies; meta (milestones, renown pool unlocks, charters), save migrations, suspend-on-quit, settings and rebinding; Ledger with ~40 templates and win/loss variants; Archive UI (frontier map, lesson choice, tiers in tooltips and threat cards, *Understood* pool unlocks, replies, 24 lore fragments); Watch hooks | Sweep meets the night curve for Humans across 3 policies; ~9 picks per run; suspend/resume round-trips |
| **S5 Factions** | 13–15 | Replayability | Elves and Dwarves with distinct mechanics (Morale, living wood, runes); 3 heroes (Captain, Ranger, Engineer); faction palettes and voices; mapgen v2 (~8 features, biome bands from the front; choose 1 of 2 forts; Winter Report) | Each faction ≥ 2 viable policies; win-rate spread within band |
| **S6 Ship 1.0** | 16–18 | Quality | Accessibility (incl. colourblind at night), music layers, Daily Watch, Endless (cap 150), bestiary, onboarding, min-spec hardening, dynamic-resolution tuning | Min spec passes; 50-run crash-free soak; load < 2.5 s; Lighthouse ≥ 90 on the menu |
| **S7 The Watch** (post-1.0) | +2–3 | Long tail | Watch I–X as data (one rule + one visual tell each), star/tree/carving parameters and the star marker on the frontier map, Watch-gated lore letters, bestiary thresholds, meta ending | Each level shows a win-rate step in sweeps; no level needs engine code |

Total: **~18 weeks to 1.0 for one engineer** (~13 with two), then 2–3 weeks for the Watch. The S1 go/no-go gate is the most important date in the plan.

---

## 15. Deviations from doc 09 (and why)

| Doc 09 | This plan | Why |
|---|---|---|
| Plain JS, no build, no tests | Vite, JSDoc types, Preact; Vitest + golden replays | Caching, debug stripping, typed SoA; determinism makes tests cheap |
| Plain-object state, no timestep | SoA swarms, fixed 30 Hz sim + interpolation + event ring | Zero GC, replays, speed control |
| A* per enemy group; walls are blocked tiles | Shared flow fields; structures passable at breach cost; barriers blocked; A* only for hero click-to-move and workers | O(1) per agent; emergent weak points; feeds path lines |
| Tile "stores one value"; render imports state only | Layered grid; render reads sim and data, writes nothing | Digest §12 #36 |
| ~50 pooled enemy meshes | Instanced per archetype; ~60 typical, ~150 Endless, 300 perf target | Draw calls are the cost, not meshes |
| Sun-only shadows, day battles, light flash | Baked vertex AO + blob shadows (optional static shadow map); every battle at night with the star as key light; uniform flash, no runtime lights | Near-zero cost; the central image on screen every night |
| FPS < 30 → cut effects | Dynamic resolution, then particles; spawns queued, never cut | Smooth and fair |
| Timed build, construction timers, panels pause the timer | Untimed day, instant construction, Sound the Horn | 02 §2.3 |
| No mid-run save | Snapshots at DAWN and horn, deleted on load | A closed tab should not end a run |
| Routes N/E/S/W | Route slots tied to generated gaps | Digest §12 #13 |
| MVP: 5 buildings, 3 enemies, 10 waves, no boons | 02 §9 MVP: 7 nights, drafts, blueprints, threat cards, 4 enemies, gapped maps, Ledger | The MVP must prove the roguelite, not just the tower defence |
| Milestones by system; flat file list | Slices S0–S7 with a fun gate; lint-enforced folders | Risk is in the fun |

---

## 16. Other tech-relevant inconsistencies resolved

Conventions: 1 world unit = 1 tile. The sim is 2D (`x`,`y` → render `x`,`z`). Data is authored in seconds and converted to ticks at load. Runtime ids are dense integers. Hot loops use no closures or per-iteration destructuring.

| Digest ref | Issue | Resolution |
|---|---|---|
| §12 #16 | Weakest vs nearest wall | Global breach-cost field + local aggro override (§5.2–5.3) |
| §12 #17 | Loot pickup | Auto-collect at dawn; the hero must grab elite chests and boss drops (§5.5) |
| §12 #9 | Stacking past caps | Caps at resolution; no duplicate boons (§6.4–6.5) |
| §12 #10–12, #20–22 | Boon count, spawn window, run length, modifiers, event odds | ~9 picks, 20→60 s, 10 nights, four modifiers, events as cards: all data (§6.5–6.6) |
| §12 #15 | Fortify vs sappers | `damageTakenMul` from sapper blasts = 0 for 8 s; the sapper still explodes |
| §12 #3, #26, #35–38 | Food, manning cost, hero levels, build-timer pausing | All removed (§5.5, §5.6, §6.1) |
| §12 #42 | Shadows toward the star | On Clear Sky nights the star is the key light, so shadows fall south, away from it (§4.3) |
| §12 #42 | Fog against the wind | Fog density from a noise texture scrolled at `−uWind` while foliage sways at `+uWind` |
| §12 #42 | Whisper "stops when the player turns" | Stops on a camera pan north, or when the hero faces north (§9) |
| §12 #42 | Pale colour exclusivity | Palette allowlist + unit test; the keep carving is allowlisted or off-white |
| §12 #43 | "Every night" vs daytime battles | Every battle is at night; Clear Sky is the deep-night modifier (§4.3) |
