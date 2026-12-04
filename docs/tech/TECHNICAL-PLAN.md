# Technical Plan: Fort Roguelike ("defend-tomistan")

Status: authoritative engineering plan, December 2026. **Supersedes docs/09-threejs-tech-plan.md wherever they differ.** Doc 09 stays useful as the record of MVP content scope (which buildings, enemies and waves exist first); this document owns *how* the game is built. Deviations from doc 09 are listed with reasons in §15.

Assumptions taken from the parallel design and art reviews (the architecture must absorb them without rewrites):

- Art direction is stylized low-poly: flat shading, a small palette, colour by palette index, possibly a low-resolution render target.
- The run may get shorter (fewer or faster waves), and waves may get much bigger: **design target is up to ~300 simultaneous enemies** so swarms feel good, not doc 09's ~50.
- Boons become data-driven effects that can change rules, not only numbers.

Everything below is sized for those assumptions. Content numbers (HP, costs, wave counts) are never in this document. They live in data tables.

---

## 1. Goals, constraints, target hardware, budgets

### 1.1 Goals

1. **60 fps with 300 enemies, 40 soldiers, 30 towers, 400 projectiles and 1,000 particles** on an integrated-GPU laptop at 1080p.
2. **A deterministic simulation.** The same seed and the same input commands give the same run, bit for bit, on the same build and browser engine. This gives us seeded and daily runs, replays, bug reports with attached input logs, golden-replay regression tests, and a headless balance runner.
3. **Content is data.** A designer can add an enemy, a wave, a building or a rule-changing boon by editing a table, with no engine change, and validation catches mistakes when the game loads.
4. **Fast iteration.** Hot reload in under 1 s, a sim speed of x1 to x8, jump to any wave, and a 1,000-seed balance sweep that runs in minutes in Node.
5. **Ship to GitHub Pages** as static files. No server.

### 1.2 Constraints and non-goals

- One developer, or two (engineer plus engineer/designer), with art help. No heavy custom engine work. The plan reuses Three.js and keeps our own code small.
- Desktop browsers, keyboard and mouse, for v1. **Mobile and touch are non-goals for v1 but must not be precluded.** Input goes through commands, the UI scales, no information is hover-only, and quality presets go down far enough for mobile GPUs.
- No multiplayer. Determinism is for replays and testing, not for lockstep networking. We do not promise identical results across different browser engines (§3.3).

### 1.3 Target hardware

| Tier | Reference hardware | Resolution / preset | Target |
|---|---|---|---|
| **Target** | Intel Iris Xe (i5-1135G7 class) or Apple M1, 8 GB RAM, Chrome/Edge/Firefox/Safari, latest two versions | 1080p, "Medium" (render scale 0.85, 2048 static shadow map, MSAA 4x on the render target) | 60 fps in a 300-enemy wave; 1% low ≥ 50 fps |
| **Min spec** | Intel UHD 620 (2017 ultrabook), 8 GB | 1080p window, "Low" (render scale 0.6, 1024 shadow map, no MSAA, particle cap halved) | 60 fps with ≤150 enemies, ≥ 40 fps at 300 |
| **High** | Any discrete GPU from 2018 on | Native DPR up to 2, "High" | 60+ fps, uncapped refresh |

The required baseline is WebGL2. If WebGL2 is missing, the game shows a plain message and does not start. There is no WebGL1 fallback.

### 1.4 Frame budget (16.6 ms at 60 fps, target-tier laptop)

| Slice | Budget (avg) | Notes |
|---|---|---|
| Simulation | **≤ 2.0 ms per tick**, about 1.0 ms per frame amortised | 30 Hz tick (§3.2), so roughly one tick every two frames. Worst-case frames run 2 ticks. |
| Render CPU (instance upload, camera, scene traversal) | ≤ 3.0 ms | No per-object `Object3D` updates for swarm entities |
| GPU | ≤ 8.0 ms | At render scale 0.85, 1080p |
| UI (DOM) | ≤ 0.7 ms | HUD throttled to 10 Hz, panels only on change |
| Audio scheduling | ≤ 0.3 ms | |
| Slack (GC, browser, compositor) | ≥ 2.5 ms | |

### 1.5 Resource budgets

| Resource | Budget | Typical estimate |
|---|---|---|
| Draw calls per frame | **< 150 hard cap**, target 60 to 90 | ~70 (see §4.11) |
| Triangles drawn | < 400k | ~250k at 300 enemies |
| Shadow pass | 0 draws on most frames | Static shadow map, re-rendered only when dirty (§4.5) |
| GPU memory | < 128 MB | Palette texture, a few atlases, render targets |
| JS heap (steady state) | < 120 MB, **flat during a wave** | Typed-array world is under 2 MB |
| Per-frame allocations in sim and render hot loops | **0** | Enforced by an allocation test in the perf scene (§12) |
| Major GC pauses during battle | none > 4 ms | |
| Initial download (to main menu) | < 1.5 MB gzipped, of which JS < 450 KB | three.js tree-shaken is about 150 to 180 KB gz |
| Total download (all content, no music) | < 6 MB | Music streams after the menu |
| Time to menu | < 2.5 s on a 50 Mbps link, warm cache < 1 s | |
| Run start (map generation + scene build) | < 400 ms | Map generation < 50 ms |

---

## 2. Stack and tooling

| Decision | Choice | Why |
|---|---|---|
| Language | **JavaScript ES modules, type-checked with JSDoc + `// @ts-check`** (`checkJs: true` in `jsconfig.json`), `tsc --noEmit` in CI. Shared types go in `.d.ts` files. | Keeps doc 09's "plain JS". Data files stay readable for a non-programmer designer. Node runs the sim with no transpile step. We still get most of TypeScript's safety, and typed-array field names get autocomplete. Moving to `.ts` later is mechanical if we want it. |
| Build | **Vite** (dev server with HMR, production build with Rollup, hashed assets) | No-build was considered. It breaks cache busting, npm dependency resolution for three.js addons, and env-based dead-code removal (`import.meta.env.DEV` strips the debug tools). Vite costs about 5 minutes to set up and nothing at runtime. |
| 3D | **three.js, exact version pinned** (`"three": "0.17x.y"`, no caret), using `three/addons/*` for loaders | We upgrade on purpose, once per milestone, and replay goldens are re-checked after each upgrade. The pin matters most for the `BatchedMesh` API and shader chunk names, which change between releases. |
| Renderer | `WebGLRenderer` (WebGL2) | `WebGPURenderer` with TSL is the future, but for v1 its WebGL2 fallback path, bundle size and shader-chunk stability are a risk. Our custom shaders are kept small and isolated (§4.7) so a port is a contained job. |
| UI | **Preact + @preact/signals** (about 8 KB gz) for menus and panels. Hot HUD numbers use direct DOM writes (§8). | Panels such as the boon draft, settings, key rebinding, tooltips, run summary and bestiary are real UI with state. Fully framework-free code becomes a hand-rolled VDOM by month two. lit was also an option. Preact wins on JSX ergonomics and size. |
| Tests | **Vitest** (Node environment) for `core/`, `sim/`, `meta/` and `data/` | See below. |
| Lint/format | ESLint (flat config) + Prettier. Folder boundary rules and bans in `sim/` (§3.7). | |
| Perf HUD | `stats-gl` (CPU/GPU ms where `EXT_disjoint_timer_query_webgl2` exists) plus `renderer.info` | |
| Asset tools | Blender to glTF, then `@gltf-transform/cli` (meshopt compression, dedup, quantize) | §11 |
| CI/CD | GitHub Actions: typecheck, lint, test, golden replays, build, deploy to Pages (`actions/upload-pages-artifact` + `actions/deploy-pages`). PR builds upload a preview artifact. | |
| Runtime | Node 22 LTS or newer for tools and tests | |

`vite.config.js` sets `base: '/defend-tomistan/'` for Pages and `build.target: 'es2022'`. Manual chunks: `three` in its own chunk (it changes rarely, so it caches well), plus `game` and `ui`.

### 2.1 Why tests, even though doc 09 said none

Doc 09 ruled out a test framework for the MVP. We reverse that **for pure logic only**. There will be no UI or render tests. The deterministic sim makes tests cheap and very valuable:

- **Golden replays.** A replay file (seed + commands) runs headless and the final sim state hash is compared with a stored hash. One test catches any unintended change in gameplay. A balance change must update the goldens on purpose (`npm run golden:update`), and the diff appears in review.
- **Map generator property tests.** Over 500 seeds: every route reaches the keep, resource fairness holds, and generation never fails.
- **Data validation.** Every table passes its schema, every reference (enemy id in a wave, boon op name) resolves, and every boon can be applied 10 times without throwing.
- **Effect pipeline tests.** Each rule-changing boon has a three-line scenario test, because these are the most bug-prone systems.
- **Balance sweeps** (§12.4) use the same harness, but they are reports, not pass/fail tests.

Cost: about 10% of engineering time. A playtest bug found late usually costs more than the whole suite.

---

## 3. Architecture

### 3.1 Shape

```
           ┌──────────── input (DOM) ────────────┐
           │ keys/mouse → Command objects (tick-stamped)
           ▼
   ┌───────────────┐   events (ring buffer)   ┌──────────────┐
   │  SIM (pure)   │ ───────────────────────▶ │ render/audio │
   │ fixed 30 Hz   │                          │ ui (present) │
   │ typed arrays  │ ◀── read-only views ──── │ interpolate  │
   └───────────────┘                          └──────────────┘
           ▲                                          ▲
       data tables (validated, frozen)          visual tables, palette
```

The sim knows nothing about three.js, the DOM, time or `Math.random`. Presentation reads sim state but never writes it. The only way into the sim is a command.

### 3.2 Fixed timestep with interpolation

- **Sim tick: 30 Hz** (`DT = 1/30`). This is plenty for a tile-scale strategy sim, and it halves sim cost compared with 60 Hz. With 300 agents, that is the difference between comfortable and tight.
- Rendering runs at display refresh rate and interpolates every entity between `prev` and `curr` positions using `alpha = acc / DT`.
- **Hero feel:** a directly controlled hero at 30 Hz plus one tick of interpolation lag can feel mushy. Mitigations:
  1. Hero *facing* and the aim reticle are drawn straight from the mouse each frame. This is cosmetic only. The sim uses the aim that was committed at the tick.
  2. The hero's rendered position is **extrapolated** from current position plus `velocity × alpha × DT`, not interpolated, which removes a tick of lag.
  3. `TICK_HZ` is a single constant. The "find the fun" slice (§14) includes a 30 vs 60 Hz A/B test. If 60 Hz is needed, the heavy systems (targeting, separation) already run on staggered sub-rates (§5.3), so cost grows by roughly 1.4x, not 2x.

```js
// app/loop.js
const DT = 1 / TICK_HZ, MAX_STEPS = 8;
let acc = 0, last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);  // clamp: tab switch, breakpoints
  last = now;
  if (!clock.paused) acc += dt * clock.speed;     // speed 1..8 (debug), 0 = paused
  let steps = 0;
  while (acc >= DT && steps < MAX_STEPS) {
    commands.drainInto(sim.inbox, sim.tick);      // stamp + hand over
    sim.step();                                   // deterministic
    acc -= DT; steps++;
  }
  if (steps === MAX_STEPS) acc = 0;               // spiral-of-death guard
  const alpha = acc / DT;
  presenter.consume(sim.events);                  // render/audio/ui react to events
  renderer.draw(sim, alpha, dt);
  ui.update(now);
  sim.events.clear();
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) clock.pauseAuto(); });
```

### 3.3 Determinism rules

These rules apply to everything under `src/sim/` and are enforced by ESLint plus the golden tests:

1. **No `Math.random`, `Date`, `performance.now`** and no DOM. ESLint `no-restricted-globals` and `no-restricted-properties` enforce this.
2. **No transcendental `Math` functions** (`sin`, `cos`, `atan2`, `exp`, `pow`, `log`). Their results are not specified bit-exactly across engines. Use `core/fmath.js`, which has polynomial or table versions built only from `+ - * /` and `Math.sqrt` (IEEE-exact). Angles in the sim are mostly avoided anyway: directions are unit vectors.
3. Iteration order must be explicit: arrays and typed arrays by index. `Map` and `Set` are fine (insertion order is specified). Never iterate an object whose keys came from data in a sort-sensitive way without sorting first.
4. All randomness comes from **named seeded streams** (§3.4).
5. Floats are stored in `Float32Array` or `Float64Array`. Both are deterministic. The mix is chosen per field and never changes at runtime.
6. **Guarantee:** identical on the same build and the same engine. This covers replays, goldens (CI runs Node/V8) and daily seeds. Daily-seed fairness across browsers only needs the map and wave content to match, and those come from integer-only generation code. Long cross-engine replays are best-effort.

### 3.4 Seeded PRNG with named streams

```js
// core/rng.js — sfc32: fast, 128-bit state, good quality, trivially serialisable
export function sfc32(a, b, c, d) { /* returns { next(): uint32, float(): [0,1), int(n), state() , setState(s) } */ }

// Derive independent streams from the run seed with a string hash (cyrb128).
export function makeStreams(runSeed) {
  const s = (name) => sfc32(...cyrb128(`${runSeed}:${name}`));
  return {
    map: s('map'),       // map generation only
    waves: s('waves'),   // wave composition, modifiers, spawn jitter
    loot: s('loot'),     // drops
    boons: s('boons'),   // draft offers
    events: s('events'), // random events, merchant stock
    combat: s('combat'), // damage variance, crits, AI tie-breaks
  };
}
```

Separate streams mean that playing differently in combat **does not change** the next boon offer or the next wave. The same seed gives the same map, the same waves and the same offers. That is what makes daily runs fair and comparable. Cosmetic randomness such as particle spread or idle animation phase uses an unseeded `fx` stream that lives in `render/`, never in the sim.

**Daily run:** `seed = 'daily-' + YYYY-MM-DD (UTC)`. Seeds are shown as short words (e.g. `AMBER-TROLL-41`) for sharing.

### 3.5 Data layout: hybrid, SoA for swarms, objects for the few

Decision: **struct-of-arrays (typed arrays) for anything that can number in the hundreds** (units, projectiles, particles on the render side, loot drops). **Plain objects for things counted in tens** (buildings, the hero's ability state, run state, boons). This is "ECS-lite": no generic component registry and no archetype machinery, only a few fixed tables with known fields.

Why not plain objects everywhere: 300 enemies × ~30 fields as objects is workable, but it gives scattered memory, hidden-class churn when fields are added later, GC pressure from per-hit temporary objects, and slow snapshot and serialisation. Why not a full ECS library: our entity kinds are few and fixed, and a generic ECS adds indirection and framework cost for flexibility we do not need. Typed arrays give zero allocation, trivial snapshots (`slice()` each buffer), and fast tight loops.

**One `units` table holds enemies, friendly soldiers, workers in the field and the hero's body**, with a `team` field. Combat, targeting, status effects and separation are then written once. The hero additionally has a plain `hero` object for abilities and level state, which points at its unit slot.

```js
// sim/units.js
export const UNIT_CAP = 1024;
export function createUnits(cap = UNIT_CAP) {
  const f32 = () => new Float32Array(cap), u8 = () => new Uint8Array(cap),
        i32 = () => new Int32Array(cap),   u16 = () => new Uint16Array(cap);
  return {
    cap, count: 0, freeList: new Int32Array(cap), freeTop: 0,
    alive: u8(), gen: u16(),            // generation counter → stale handle detection
    arch: u16(), team: u8(), tags: i32(),// archetype id (data row), tag bitmask
    x: f32(), y: f32(), px: f32(), py: f32(),  // curr + prev (for interpolation)
    vx: f32(), vy: f32(), fx: f32(), fy: f32(),// facing as unit vector, no angles
    hp: f32(), maxHp: f32(),
    state: u8(), stateT: f32(),         // IDLE, MOVE, ATTACK, CLIMB, STUNNED, DYING…
    target: i32(), targetKind: u8(),    // handle (index | gen<<16) to unit or building
    field: u8(),                        // which flow field this unit follows
    cooldown: f32(),
    // status effects: fixed slots, no arrays per unit
    statusMask: u16(), slowT: f32(), slowMul: f32(), stunT: f32(), rootT: f32(),
    burnT: f32(), burnDps: f32(),
    // per-tick aura results (reset every tick by aura system)
    dmgMul: f32(), spdMul: f32(), healPerS: f32(),
    elite: u8(), group: u16(),          // spawn group (leader logic)
  };
}
```

Handles are `index | (gen << 16)`, so a tower whose target died and whose slot was reused fails a `gen` check instead of shooting the new occupant.

Archetype stats (base HP, speed, damage by target class) live in data. After modifiers are resolved (§6.4) they are compiled into **derived per-archetype typed arrays** (`derived.speed[arch]`). The hot loops read those, not the data objects.

### 3.6 Events (sim to presentation) and commands (input to sim)

**Events** are a preallocated SoA ring, so emitting one allocates nothing:

```js
// core/eventRing.js
export class EventRing {
  constructor(cap = 8192) {
    this.cap = cap; this.n = 0; this.dropped = 0;
    this.type = new Uint8Array(cap); this.a = new Int32Array(cap); this.b = new Int32Array(cap);
    this.x = new Float32Array(cap); this.y = new Float32Array(cap); this.v = new Float32Array(cap);
  }
  push(type, a, b, x, y, v) {
    if (this.n === this.cap) { this.dropped++; return; }  // presentation-only loss; sim hooks never rely on overflow
    const i = this.n++; this.type[i] = type; this.a[i] = a; this.b[i] = b; this.x[i] = x; this.y[i] = y; this.v[i] = v;
  }
  clear() { this.n = 0; }
}
// EV.DAMAGE(a=target, b=source, v=amount), EV.DEATH, EV.SPAWN, EV.FIRE, EV.IMPACT,
// EV.BUILDING_DAMAGED, EV.BUILDING_DESTROYED, EV.PHASE, EV.WAVE_GROUP_WARN, EV.LOOT_DROP …
```

Sim-internal reactions (boon triggers, §6.4) are dispatched **inside the tick** from a separate small sim-only queue. The presentation ring is never part of sim logic, so if it overflows we lose a particle, never a gameplay outcome.

**Commands** are small plain objects. They are rare (a few per second), so allocating them is fine. They are validated by the sim and recorded:

```js
// sim/commands.js  — the ONLY mutation API from outside the sim
/** @typedef {{t:'place', b:string, x:number, y:number, rot:number}
 *          | {t:'heroMove', dx:number, dy:number}     // sent only on change
 *          | {t:'heroAim', x:number, y:number}        // quantised to 1/16 tile, sent at ≤ 15 Hz
 *          | {t:'heroMoveTo', x:number, y:number}
 *          | {t:'ability', slot:1|2, x:number, y:number}
 *          | {t:'assign', worker:number, building:number}
 *          | {t:'order', group:number, order:'hold'|'keep'|'follow'}
 *          | {t:'repair', building:number} | {t:'chooseBoon', idx:number}
 *          | {t:'eventChoice', idx:number} | {t:'startWave'} | {t:'endBuildEarly'}} Command */
```

A **replay** is `{ version, buildHash, seed, settingsThatAffectSim, commands: [[tick, cmd], …] }`. A typical full run is well under 100 KB of JSON. A "Report bug" button saves the last run's replay plus a state hash, which reproduces any sim bug exactly.

### 3.7 Folder layout and dependency rules (replaces doc 09's file list)

```
index.html               shell, canvas, #ui root
src/
  main.js                boot: feature checks, load data, create app
  core/                  no deps: rng, fmath, eventRing, pool, heap, bitset, schema, hash
  data/                  pure data tables + schemas (imports core/schema only)
    rules.js  factions.js  heroes.js  buildings.js  units.js  enemies.js
    waves.js  modifiers.js  boons.js  events.js  meta.js  mapgen.js
    visual/              palette.js, meshes.js (procedural recipes), sfx.js (no three imports)
  sim/                   deterministic; imports core + data ONLY
    world.js  tick.js  commands.js  phases.js
    grid.js  flowfield.js  astar.js  spatial.js
    units.js  movement.js  combat.js  projectiles.js  status.js  auras.js
    towers.js  buildings.js  economy.js  workers.js  waves.js  hero.js  loot.js
    effects/  modifiers.js  hooks.js  ops.js  custom.js
    mapgen/   generate.js  routes.js  validate.js
    snapshot.js  hashState.js
  meta/                  save, migrations, renown, unlocks (core + data)
  app/                   state machine, loop, controllers per phase (imports everything below)
  render/                three.js; reads sim through read-only views; imports core, data, sim/types
    renderer.js  quality.js  camera.js  palette.js  terrain.js  static.js (BatchedMesh)
    unitMaterial.js  units.js  projectiles.js  particles.js  bars.js  numbers.js
    markers.js  sky.js  post.js  picking.js
  audio/                 WebAudio engine, voice pool, music layers
  input/                 DOM → Commands; bindings, rebinding, pointer abstraction
  ui/                    Preact components, HUD binder, tooltips, i18n strings
  debug/                 dev overlay, cheats, replay UI (dev-only, stripped from prod builds)
tools/
  sim-cli.js             headless runner (Node)
  balance/               bot policies, sweep configs, report → CSV/HTML
  assets/                gltf-transform scripts, palette baker
tests/                   vitest: core, sim, data, mapgen, goldens/
```

**Dependency rules**, enforced with ESLint `no-restricted-imports` overrides per folder (no extra plugin):

| Folder | May import | Must never import |
|---|---|---|
| `core` | nothing | everything |
| `data` | `core/schema` | sim, render, ui, three |
| `sim` | `core`, `data` | `three`, `render`, `ui`, `audio`, `input`, `app`, DOM globals |
| `meta` | `core`, `data` | three, render, sim internals (only `sim/snapshot`) |
| `render` | `core`, `data`, `sim` (read-only selectors and types), `three` | `ui`, `input`, sim mutation (`sim/commands`, systems) |
| `audio` | `core`, `data`, `sim` event types | `three`, `render` |
| `input` | `core`, `sim/commands` (types), `render/picking` | sim systems |
| `ui` | `core`, `data`, `app/store`, `sim/commands` types | `three`, sim systems |
| `app` | all of the above | `debug` (debug registers itself via a hook) |

This resolves the digest's §12 #36 ("render imports state only, but builds meshes from data"). Render **may read data tables**, in particular `data/visual/*`. The rule that matters is *who may write*: only the sim writes sim state, and only through commands.

---

## 4. Rendering

### 4.1 Overall approach

One `WebGLRenderer`, one scene, one perspective camera. Every repeated thing is instanced, and every static thing is batched. A low FOV (about 30 to 35°) gives a near-orthographic, readable look for the top-down build view. The battle camera is the same camera on a different rig, blended over about 1 s (§4.12).

### 4.2 Colour: one palette texture, vertex UVs into it

Decision: **all world meshes share one palette texture** (e.g. 32 colours × 8 rows, RGBA8, nearest filtering). Each vertex carries a UV pointing at its palette cell. There are no per-mesh colours and no other textures in the world.

- **Rows are palette variants:** row 0 is the base, rows 1 to 3 are the Human/Elf/Dwarf faction tints, row 4 is elite, row 5 is the colourblind-safe team colours, row 6 is Pale Night grading. A per-instance attribute `iRow` selects the row, so one draw call can show goblins, elites and faction units together.
- **The alpha channel stores emissive strength.** Pale eyes, the star, epic boon glow and rune glow stay lit at night at no extra cost. This also enforces the theme rule that pale white appears only on the star, enemy eyes and epic glow: the pale palette index is in an allowlist, and a unit test fails if any mesh recipe outside that list uses it.
- Why not vertex colours: palette swaps (faction, colourblind, night) would need to rewrite geometry or add branches in shaders. A palette texture is also how an artist works in Blender (one image, UV-snapped faces).

Colour management: palette texture `colorSpace = SRGBColorSpace`, `renderer.outputColorSpace = SRGBColorSpace`. When rendering into a render target (§4.9), the final blit applies the output conversion (`#include <colorspace_fragment>`). This is a common trap, and it is noted here so nobody loses a day to washed-out colours.

### 4.3 Materials (exactly four world materials)

| Material | Used by | Notes |
|---|---|---|
| `worldLit` (MeshLambertMaterial + small `onBeforeCompile` for palette emissive) | terrain, buildings, walls, trees, rocks | Receives the static shadow map. Lambert is cheaper than Standard and looks right for flat shading. |
| `unitMat` (custom `ShaderMaterial`) | all units, hero | Instanced, procedural animation (§4.7), fog chunks included, **does not sample the shadow map**. Gets a blob shadow instead. |
| `fxAdditive` / `fxAlpha` (custom, instanced quads) | particles, projectiles' trails, telegraphs | Atlas texture for shapes |
| `overlay` (unlit, depthTest options) | HP bars, damage numbers, placement ghost, route markers, grid | |

All share a single global uniforms object (`uTime`, `uDayNight`, `uFogColor`, `uAmbient`, `uSunDir`, `uWind`, `uPalette`). **Day/night is uniforms, never extra lights.**

### 4.4 Lighting

- One `DirectionalLight` (sun or moon) and one `HemisphereLight` (ambient sky/ground). That is all.
- Time of day is **per phase, not continuous**: build = day, battle = day or the wave modifier's look (Pale Night, Hollow Fog, rain), aftermath = dusk. Transitions take 1 to 2 s of uniform lerps.
- An explosion "flash" (doc 09) is **not a light**. It is a 0.1 s bump of the ambient uniform near the blast (a radial term in `worldLit` driven by one `uFlash` vec4 = position + intensity) plus an additive sprite. There is no `PointLight` anywhere, ever, so shader recompiles and per-light cost cannot appear.

### 4.5 Shadows: static shadow map + blob shadows (decided)

- **Static casters** (buildings, walls, keep, trees, rocks) cast into a 2048² shadow map (1024² on Low). The ortho shadow camera is fitted tightly to the 48×48 map (about 56×56 units including tall trees), giving roughly 36 texels per tile, which is crisp at our zoom.
- `renderer.shadowMap.autoUpdate = false`. Set `needsUpdate = true` only when a building is placed, destroyed or changes visible state, or during a light-direction transition (throttled to 10 Hz). **Normal battle frames do no shadow pass at all.**
- **Units get blob shadows**: one instanced dark ellipse quad per unit in a single draw call, scaled by archetype size. They are readable from the top-down camera and they ground units better than a jagged 1-texel shadow would.
- **Theme: "wall shadows fall toward the pale star"** (digest §12 #42). We fake it with the one light we already have. On a clear Pale Night, the moon light direction is set to the star's azimuth rotated by 180° (the light comes from the south, so shadows point north toward the star), at a low elevation so shadows are long. The visible moon sprite is somewhere else in the sky. Players read shadows and the star, not light-source geometry. Cost: one shadow-map re-render at the start of the night transition.

### 4.6 Instancing strategy

| Entity | Technique | Draws |
|---|---|---|
| Terrain | Merged static geometry in 4 chunks of 24×24 tiles (flat-shaded, palette UVs, small height steps). Rebuilt only at map generation. | 4 |
| Trees, rocks, grass tufts, props | `InstancedMesh` per prop type (3 to 6 types), static matrices, `matrixAutoUpdate = false` | ~6 |
| Buildings (all types and levels) | **`BatchedMesh`**: many different geometries, few instances each, all with `worldLit`. Add or remove instances on place or destroy. | 1 (+1 for the shadow pass when dirty) |
| Wall segments | `InstancedMesh` per wall piece (straight, corner, T, cross, end, gate), auto-tiled from a neighbour mask. Damaged state uses `iRow`/per-instance damage attribute (cracks via palette row + slight sag in the vertex shader). | 6 |
| Units (enemies + friendlies + hero) | One `InstancedMesh` **per archetype mesh** with `unitMat`. Custom per-instance attributes, no `instanceMatrix` composition on the CPU (see below). | ~16 at full content |
| Blob shadows | one InstancedMesh | 1 |
| Projectiles | Instanced per projectile kind (arrow, bolt, rock, fireball) | 4 |
| Particles | 2 instanced quad pools (alpha, additive) | 2 |
| HP bars | 1 instanced billboard (bg + fill in one shader) | 1 |
| Damage numbers | 1 instanced quad pool, digit atlas | 1 |
| Markers (route arrows, placement grid, ghost, range rings, telegraphs) | instanced / single meshes | ~6 |
| Sky dome + star + moon | 1 dome, 1 sprite each | 3 |

**Unit instance data.** We do not build a `Matrix4` per enemy per frame. Each unit InstancedMesh has custom `InstancedBufferAttribute`s (`DynamicDrawUsage`):

- `iPosYaw` (vec4: x, y, z, cos/sin-packed facing)
- `iAnim` (vec4: animState, stateTime, phaseSeed, hitFlash)
- `iMisc` (vec4: scale, paletteRow, deathT, statusBits)

The vertex shader composes the transform. The CPU loop just copies interpolated floats into the attribute arrays, about 300 × 12 floats, roughly 15 KB uploaded per frame, which is trivial. `mesh.count = activeCount` and the buffer is compacted each frame (dense packing, iterated from the sim's alive list). `frustumCulled = false` on swarm meshes: the whole map is nearly always in view, so per-instance culling would cost more than it saves.

### 4.7 Animating hundreds of units: procedural vertex animation (decided)

No skeletal animation for swarm units: `SkinnedMesh` × 300 means 300 draws and CPU skinning updates. **Baked vertex animation textures (VAT)** were considered and are **deferred**. They are a good upgrade path if art wants hand-keyed motion, but they need a Blender export pipeline that we do not want before the art direction settles.

v1 uses **part-tagged procedural animation in the vertex shader.** Each vertex has a `part` attribute (0 body, 1 left leg, 2 right leg, 3 weapon arm, 4 head) and the geometry stores pivots per part (constant per archetype, passed as uniforms). The shader applies:

- **walk:** leg swing ± arm swing + body bob, at a frequency proportional to speed
- **attack:** a timed arm arc driven by `stateTime / attackDuration`, with a squash on impact
- **hit:** a white palette flash (`hitFlash`) plus 0.1 s of knockback squash
- **death:** a topple rotation + sink into the ground + fade via palette row, over 0.6 s, after which the instance is freed
- **climb:** body pitched forward + vertical offset (goblins climbing damaged walls)
- **idle:** a slow breathe. `phaseSeed` desynchronises the swarm so 300 goblins do not bob in unison.

```glsl
// unitMat vertex (excerpt)
attribute float part; attribute vec4 iPosYaw, iAnim, iMisc;
uniform vec3 uPivots[5]; uniform float uTime;
vec3 animatePart(vec3 p, float part, vec4 anim) {
  float st = anim.x, t = anim.y, ph = anim.z;
  float walk = (st == 1.0) ? sin((uTime + ph) * 9.0) : 0.0;
  if (part == 1.0) p = rotX(p - uPivots[1],  0.6 * walk) + uPivots[1];
  if (part == 2.0) p = rotX(p - uPivots[2], -0.6 * walk) + uPivots[2];
  if (part == 3.0 && st == 2.0) p = rotX(p - uPivots[3], -2.2 * attackCurve(t)) + uPivots[3];
  p.y += abs(walk) * 0.05;
  return p;
}
```

(GPU trig is fine here. This is presentation code, not sim.) The hero uses the same system with more parts and a richer shader. If the art review asks for a skinned hero, that is a single `SkinnedMesh` and costs nothing meaningful.

### 4.8 Particles, HP bars, damage numbers

- **Particles:** two fixed pools (alpha, additive), 2,048 quads each, SoA on the CPU side (`x, y, z, vx, vy, vz, life, size, row`). Integration happens on the CPU in one tight loop (still under 0.2 ms for 2k particles), uploaded as one attribute. Bursts are *recipes* in `data/visual/fx.js` (count, speed, gravity, palette row, life). The quality preset scales the count. When a pool is full, the oldest particles are overwritten, never allocated.
- **HP bars:** instanced camera-facing quads, one per *damaged* unit or building only (full-HP bars hidden), with fill fraction and colour as attributes. Bosses use the DOM top bar instead.
- **Damage numbers:** off by default for swarm hits. Shown for the hero's hits, crits and boss damage. Max 64 alive, instanced, digit-atlas quads, float and fade in the shader.

### 4.9 Render target, resolution and post-processing (budget: one pass)

- The 3D scene renders into a `WebGLRenderTarget` at `renderScale × canvas size` (`samples: 4` on Medium and High). A **single fullscreen pass** then upscales to the canvas and, in the same shader, does: output colour-space conversion, a vignette, Pale Night/fog colour grading (a 3-row LUT lerp by uniform), and an optional subtle dither or ordered "pixel" mode if the art review chooses a low-res look (render scale 0.33 to 0.5 + nearest upscale + no MSAA).
- No `EffectComposer` chain, no SSAO and no bloom. "Glow" is palette emissive plus additive particles. If bloom is ever wanted, a half-res 1-pass threshold blur is added to the same final shader, and only on High.
- **Dynamic resolution:** if the GPU frame time (stats-gl timer query, or a frame-time proxy) stays above 14 ms for 2 s, the render scale steps down by 0.1, down to the preset's floor. It steps back up after 5 s under 10 ms. This replaces doc 09's "lower particles and shadows when below 30 fps" with a smoother mechanism, and particles are cut only as a second step.
- The HTML UI is not affected by render scale. The DPR is capped at 2.

### 4.10 Picking: grid math, not mesh raycasts

- Mouse to world: build the camera ray, intersect it with the plane `y = 0`, then refine 2 to 3 iterations against the terrain height function (`grid.heightAt(x, z)`). Floor to get the tile. This costs a few hundred nanoseconds and allocates nothing (reused `Vector3`s).
- Units under the cursor: query the sim spatial hash around the hit point, pick the closest within a radius scaled by zoom.
- `Raycaster` against meshes is **banned** in game code (lint rule in `render/` and `input/`). It is slow with instancing, and the grid is the truth anyway.

### 4.11 Draw-call estimate (full content, 300-enemy wave)

Terrain 4 + props 6 + buildings 1 + walls 6 + units ~16 + blob 1 + projectiles 4 + particles 2 + bars 1 + numbers 1 + markers ~6 + sky 3 + final blit 1 ≈ **52 draws**, plus 0 to 2 for the shadow pass. That leaves headroom for the art review to add things (water, decals, banners) within the < 150 cap. `renderer.info` is shown on the dev overlay, and the perf scene fails CI-style checks (manually run) above 100.

### 4.12 Camera

- One `PerspectiveCamera`, two rigs (`buildRig`, `battleRig`) and a `freeRig` while the hero is dead. Each rig outputs a target position and look-at. The camera eases between rigs with a critically damped spring, which allows interruption mid-blend.
- The build rig pans (edge-scroll, WASD/arrows, middle-drag), zooms (wheel, clamped) and has a fixed tilt of about 55°. The battle rig follows the hero with a look-ahead toward the aim, and a hold-key "survey zoom" pulls back to show the fort (doc 05).
- **Theme: the "whisper that stops when the player turns"** (digest §12 #42). The camera has a fixed tilt, so "turn" is defined as **the hero's aim direction** swinging more than 100° away from the whisper's direction. This is handled in `audio/`, which reads the hero's aim from the sim, with no camera rotation needed.

### 4.13 WebGPU later

Our shaders are four small, isolated materials and we use no `EffectComposer`, so a port to `WebGPURenderer` + TSL is about 1 to 2 weeks when its WebGL2 fallback and performance are proven. It is not before 1.0.

---

## 5. Simulation

### 5.1 Grid: layered typed arrays

This resolves digest §12 #36 ("a tile stores one value" while listing four fields). The grid is **a set of parallel layers**, one typed array per concern, indexed `i = y * W + x`:

```js
// sim/grid.js
export function createGrid(W = 48, H = 48) {
  const N = W * H;
  return {
    W, H, N,
    terrain:   new Uint8Array(N),   // GRASS, FOREST, ROCK, WATER, ROAD, CLIFF
    height:    new Int8Array(N),    // visual + small move cost
    building:  new Int16Array(N).fill(-1), // building id occupying tile
    flags:     new Uint16Array(N),  // FORT_AREA | FORT_EDGE | TRAP_ZONE | ROUTE | BLOCKED | NODE_WOOD | NODE_STONE | SPAWN | BUILDABLE
    route:     new Uint8Array(N),   // route id (0 = none) for UI + generation checks
    passCost:  new Uint16Array(N),  // DERIVED: base movement cost; recomputed on change
    breachCost:new Uint16Array(N),  // DERIVED: cost to go *through* a structure (§5.2)
    version: 0,                     // bump on any structural change → fields dirty
  };
}
```

The grid remains the single source of truth for placement and pathing. Render never caches placement. It rebuilds its static batches from `grid.version` diffs (the sim emits `EV.BUILDING_*` events, so render applies them incrementally).

The map size is a data constant. 48×48 is the default, and everything below stays cheap up to 96×96.

### 5.2 Flow fields, not per-agent A*

With up to 300 enemies, per-agent A* is the wrong tool. Doc 09's "A* with cached group routes" breaks down when walls change mid-wave. Instead:

- **A small set of shared Dijkstra flow fields** is computed over the whole grid: each tile stores the integer distance to the goal and the best neighbour direction. Enemies just read `dir[tile]`. Cost per agent per tick is O(1).
- **Fields (initial set):**

| Field | Goal tiles | Structure cost | Used by |
|---|---|---|---|
| `keep` | keep footprint | walls/gates **passable at breach cost** | default melee, bosses |
| `keepClimb` | keep | damaged walls (≤ climb threshold) cheap: climb time | goblins with the climb tag (rule-gated, §6.4) |
| `structures` | all wall/gate tiles | — | sappers, brutes vs gates (goal filter by tag) |
| `gaps` | keep | structures impassable | wolf riders (find gaps, else fall back to `keep`) |
| `economy` | farms / outside buildings | breach cost | goblin raiders ("target farms", PLAN) |

- **"Weakest wall" falls out of the costs** (resolves digest §12 #16). A wall tile's breach cost is `ceil(currentHP / REF_DPS) × MOVE_COST_PER_SECOND`. Dijkstra therefore prefers walking around through an open gap if one exists, otherwise it goes through the structure with the least effort, which is the weakest wall *weighted by how far away it is*. Gates get the same treatment with their own HP. Doc 06's "nearest wall/gate/soldier" is then a **local** override (§5.3), and PLAN's "weakest wall or gate" is the **global** routing. Both hold.
- **Recompute policy:** a field is marked dirty when `grid.version` changes (placement, destruction) or when a structure's HP crosses a breach-cost bucket (bucketed in 10% steps, so chip damage does not cause thrash). Dirty fields are recomputed at the start of the next tick, **at most 2 fields per tick**, round-robin. A 48×48 Dijkstra with a typed-array binary heap costs about 0.1 to 0.2 ms, so worst case about 0.4 ms. An incremental (D*-Lite style) update is **not needed** at this map size, which is a deliberate simplicity call. If the map ever grows past 128², we window the recompute.
- 8-connected with integer costs 10 and 14, no corner cutting past blocked tiles. Movement samples the **gradient of the distance field** (bilinear over the 4 nearest tiles) for smooth diagonal motion instead of tile-snapping.

```js
// sim/flowfield.js — no allocation: heap & arrays preallocated per field
export function computeField(f, grid, goalMask, costFn) {
  f.dist.fill(INF); f.heap.clear();
  for (let i = 0; i < grid.N; i++) if (goalMask[i]) { f.dist[i] = 0; f.heap.push(i, 0); }
  while (f.heap.size) {
    const i = f.heap.pop(), d = f.dist[i], x = i % grid.W, y = (i / grid.W) | 0;
    for (let k = 0; k < 8; k++) {
      const nx = x + DX[k], ny = y + DY[k];
      if (nx < 0 || ny < 0 || nx >= grid.W || ny >= grid.H) continue;
      const j = ny * grid.W + nx;
      if (k >= 4 && (blockedFor(grid, i + DX[k]) || blockedFor(grid, i + DY[k] * grid.W))) continue; // no corner cut
      const c = costFn(grid, j); if (c === BLOCKED) continue;
      const nd = d + (k < 4 ? 10 : 14) * c / 10;
      if (nd < f.dist[j]) { f.dist[j] = nd; f.dir[j] = REVERSE[k]; f.heap.push(j, nd); }
    }
  }
  f.version = grid.version;
}
```

The fields also feed **gameplay UI for free**: the build-phase route preview draws the `keep` field's paths from each spawn point. Players see exactly where enemies will go and how that changes when they place a wall, which is a strong design affordance.

### 5.3 Per-agent behaviour (cheap and staggered)

Each enemy runs a tiny state machine: `MOVE → (ATTACK_UNIT | ATTACK_STRUCTURE | CLIMB) → MOVE`, plus `STUNNED` and `DYING`.

- **Targeting (local override):** every **6 ticks** (5 Hz), staggered by `index % 6`, each enemy queries the spatial hash within its aggro radius for valid targets (soldier, hero, worker, by archetype preference from data). If it finds one, it steers to it. Otherwise it follows its field.
- **Structure contact:** when the next field step leads into a structure tile, the enemy enters `ATTACK_STRUCTURE` on that building, using damage-vs-structure from data. Climbers instead enter `CLIMB` if the rule and HP threshold allow it.
- **Steering:** `desired = fieldDir * speed` + **separation** from up to 6 neighbours (spatial hash, inverse-distance push) + a small wall-repulsion term from the grid. The velocity is clamped and integrated, with a positional correction out of blocked tiles. No RVO/ORCA: crowding against walls is *desirable* (it reads as a siege), and separation keeps the blobs legible.
- **Groups/leaders** (doc 06): a group id plus a leader handle. If the leader dies, the group's units get a `confused` status (wander and retarget slowly) for N seconds, as defined in data.

### 5.4 Spatial hash

A uniform grid with 1-tile cells (48×48 = 2,304 cells), rebuilt **every tick with a counting sort**: one pass to count, a prefix sum, then a scatter of unit indices into `cellItems`. Zero allocation, about 20 µs for 400 units. Queries walk the cells overlapping the radius. Buildings do not need a hash: they are in `grid.building`.

```js
// sim/spatial.js
export function rebuild(h, units) {
  h.cellCount.fill(0);
  for (let k = 0; k < units.aliveN; k++) { const u = units.aliveList[k]; h.cellOf[u] = cellIndex(units.x[u], units.y[u]); h.cellCount[h.cellOf[u]]++; }
  let s = 0; for (let c = 0; c < h.nCells; c++) { h.cellStart[c] = s; s += h.cellCount[c]; h.cellFill[c] = h.cellStart[c]; }
  for (let k = 0; k < units.aliveN; k++) { const u = units.aliveList[k]; h.items[h.cellFill[h.cellOf[u]]++] = u; }
}
```

### 5.5 Hero movement and A*

- WASD movement is direct velocity with grid collision (circle vs blocked tiles). There is no pathfinding. **WASD overrides click-to-move at once** (doc 09).
- **A\*** is used for exactly two things: hero click-to-move, and rare special units (scouts, event characters, workers walking to a job). It runs on the same grid, uses an octile heuristic, has a preallocated open list, and is capped at 2,304 expansions. Paths are smoothed by line-of-sight string-pulling.
- Friendly soldiers use their own small flow fields: `toKeep`, `toHero` (recomputed at 2 Hz while "follow" is active), and `hold` (local seek to their post).

### 5.6 Combat, damage and armour

All numbers come from data. The pipeline is the same for every source (hero, tower, soldier, trap, enemy):

```
raw = source.damage[targetClass]            // doc 06: per-target values (soldier / wall / worker / tower)
    × source.dmgMul (auras, statuses, boons) 
    × typeVs(target.armorType, damageType)  // table: physical / pierce / fire / explosive vs light / armored / structure / shield
final = max(minDamage, raw − target.armorFlat) × target.damageTakenMul
```

- Damage types and armour types are small enums in data, so "armoured orcs" (PLAN modifier), "breaks shields" (brute) and "fire −20% in rain" are table entries plus modifiers, not code.
- Damage variance and crits draw from the `combat` stream.
- **Death:** emits `EV.DEATH` and a sim hook dispatch (`enemyKilled`), rolls loot from the `loot` stream, and frees the slot at the end of the tick (deferred, so iteration stays valid).

### 5.7 Projectiles

An SoA pool (cap 1,024): `x, y, z, vx, vy, vz, target(handle), kind, dmgPacketIndex, life`.

- **Arrows/bolts from towers and archers are homing with a fixed flight time** (lerp toward the target's current position plus an arc in render). They always hit if the target is alive on arrival. This is fair, readable, and avoids collision tests. If the target dies mid-flight, the arrow lands on the ground and does nothing (or retargets the nearest enemy within 1 tile if a boon rule says so).
- **AoE projectiles** (fireball, bomb, sapper blast) travel to a ground point, then do a spatial-hash radius query.
- **Skill shots** (hero abilities) do a swept-circle test against the spatial hash each tick.
- The damage payload is snapshotted at fire time into a small `dmgPackets` SoA, so boons such as "on hit: slow" are already attached.

### 5.8 Status effects and auras

- **Fixed slots in the unit SoA** (slow, stun, root, burn, plus 4 generic `buffN` slots), each with a timer and a magnitude. The stacking rule per status is in data: `refresh`, `max` or `add` (capped). This is cheap and has no per-unit arrays.
- **Auras** (shaman heal and damage aura, Rally, Shield Wall, Forge "damage near keep") run every 3 ticks: each aura source does a spatial-hash query and writes into the per-tick `dmgMul/spdMul/healPerS` fields, which reset at the start of the aura pass. Aura stacking: the strongest of each aura id applies, never the sum (one rule in data).

### 5.9 Towers and defenders

- Retargeting runs at 10 Hz, staggered. It keeps the current target while it is valid and in range. The policy is chosen per tower in data: `first` (lowest `keep`-field distance, which is the classic TD choice and usually the best), `nearest`, `strongest` or `lowestHp`.
- Range is modified by wave modifiers (night −15%, fog −20%) through the stat pipeline (§6.4).
- Manning (doc 04: full damage when manned, half when not) is a building state set by worker/archer/hero assignment. The hero manning a tower is a hero state that teleports the hero's unit to the tower's top and swaps the attack source.
- **Traps:** tile triggers checked when a unit's tile changes (cheap: compare the old and new tile index, then look up `grid.building`). Re-arming is a rule (`traps.rearmEachWave`) that a boon can set.

### 5.10 Tick order (fixed, documented, tested)

```
 1. apply commands (validated; rejected → EV.REJECT with reason for UI)
 2. phase logic (timers, wave director spawns from waves stream)
 3. recompute dirty flow fields (≤2)
 4. spatial hash rebuild
 5. auras (every 3rd tick)
 6. AI targeting (staggered 1/6 per tick) → steering → integrate → collide
 7. attacks & abilities resolve → damage packets
 8. projectiles step → impacts → damage packets
 9. apply damage (single place), statuses tick, deaths flagged
10. hook dispatch (boons/passives) — may enqueue more damage → processed in-tick, depth ≤ 4
11. deaths finalised, loot, slots freed; buildings destroyed → grid.version++
12. economy/worker jobs (build phase mostly)
13. copy curr→prev positions happens at the START of next tick (for interpolation)
14. tick++ ; optional state hash (debug/golden)
```

---

## 6. Game state, phases and the effect system

### 6.1 Phase state machine

```
BOOT → MENU → (FACTION/HERO SELECT) → RUN_START(mapgen) → BUILD ⇄ (PAUSE)
BUILD → BATTLE → AFTERMATH → BUILD …  ;  BATTLE → DEFEAT (keep HP ≤ 0)
AFTERMATH(final wave) → VICTORY ;  DEFEAT/VICTORY → SUMMARY → MENU
```

- Phases inside a run (`BUILD`, `BATTLE`, `AFTERMATH`) are **sim state**, because they affect determinism. Outer states (`MENU`, `SUMMARY`) belong to the `app` layer.
- Each phase is a controller object with `enter/exit/step` in the sim, and a matching presentation controller in `app/` (camera rig, UI panels, music layer).
- **Aftermath is untimed** and player-paced. The build timer starts when the player confirms "Begin build". This resolves digest §12 #36: there is no build timer to pause during aftermath. Event and boon panels simply block the transition until they are resolved.
- **Pausing:** the tech supports pausing in every phase (the Esc menu stops the sim clock). Whether the build timer may be paused in "normal" mode is a **design flag** (`rules.allowPauseInBuild`). Our recommendation is to allow it, since it is a single-player game and accessibility matters. A hidden tab **always** auto-pauses. Without that, the accumulator clamp would silently drop sim time.
- "End build early" (`endBuildEarly` command) is supported. The design can grant a reward for it in data.

### 6.2 Run state vs meta state

| | Lives in | Persisted | Notes |
|---|---|---|---|
| **Sim/run state** | `sim/world` (typed arrays + few objects): grid, units, buildings, resources, hero, modifiers, RNG states, wave index, phase, tick | Optional snapshot at phase boundaries (§10) | Fully serialisable, hashable |
| **Run meta** (stats for summary, kills by type, renown earned this run) | `sim/world.stats` | with snapshot | |
| **Meta state** | `meta/` | always (localStorage) | renown, unlocks, best wave, wins, bestiary, settings, keybinds |
| **Presentation state** | render/ui/audio | never | camera, open panels, tooltips |

A run is created from `(seed, factionId, heroId, metaBonuses, difficulty, dataVersion)`. Meta bonuses (e.g. "+20 wood start", "+10% wall HP") are applied as **modifier sources** at run start, in the same pipeline as boons, so they cannot be implemented inconsistently.

### 6.3 Data tables and validation

- Tables are **JS modules that export plain frozen objects** (not JSON). They allow comments, they can share constants (`import { TAGS } from './tags.js'`), and Vite tree-shakes and hashes them. They contain **data only**: no functions, no three.js. A lint rule bans function expressions in `data/`, except the `data/visual/meshes.js` recipe builders, which are pure geometry descriptors.
- Each table has a schema written with a tiny in-house validator (`core/schema.js`, about 150 lines: `obj`, `arr`, `num({min,max})`, `int`, `str`, `enumOf`, `ref('enemies')`, `optional`, `oneOf`). This is cheaper than adding zod (~13 KB gz) and enough for our needs.
- At boot, validation runs on every table and cross-references are resolved (wave → enemy ids, boon → op names, building → mesh recipe). **On failure the game stops with a plain message naming the table, the entry and the field** (this keeps doc 09's rule, now with precision). The same validation runs in CI as a test.
- **Wave routes refer to route slots, not compass directions** (resolves digest §12 #13). The map generator creates 2 or 3 routes and tags them by character (`short`, `long`, `narrow`). Wave data says `routes: ['short']` or `routes: ['any', 'any']`, or uses `count: 2`. The UI labels each route by its actual compass side on this map. "N/E/S/W" in doc 07 becomes presentation only.

### 6.4 The effect system: modifiers, rules and hooks

This is the system most exposed to design change ("boons that change rules"), so it is general from day one. **Everything that changes the game's numbers or rules goes through it:** boons, hero passives, level-ups, faction traits, wave modifiers (night, fog, rain, armoured orcs), events, meta starting bonuses and difficulty. That is one pipeline, one debugger view and one place to enforce caps (which resolves digest §12 #9 mechanically: caps are a data table enforced at resolution time).

**Three effect kinds:**

1. **`stat`**: a numeric modifier on a stat key, filtered by tags.
2. **`rule`**: sets or overrides a named rule value (boolean, number or enum) from `data/rules.js`, which declares every rule with a default and a type. This is how boons change *rules*.
3. **`trigger`**: on a sim event, if a condition holds, run ops from a closed vocabulary.

```js
// data/boons.js (excerpt)
export const BOONS = [
  { id: 'sharp_arrows', rarity: 'common', tags: ['tower'],
    effects: [{ kind: 'stat', stat: 'damage', filter: { tags: ['tower'] }, mul: 0.10 }] },

  { id: 'double_shot', rarity: 'epic', tags: ['archer'],
    effects: [{ kind: 'rule', rule: 'archer.projectilesPerShot', set: 2 }] },

  { id: 'unbreakable', rarity: 'epic', tags: ['wall'],
    effects: [{ kind: 'rule', rule: 'wall.climbable', set: false }] },

  { id: 'endless_traps', rarity: 'epic', tags: ['trap'],
    effects: [{ kind: 'rule', rule: 'traps.rearmEachWave', set: true }] },

  { id: 'bounty_hunter', rarity: 'rare', tags: ['hero', 'striker'],
    effects: [{ kind: 'trigger', on: 'enemyKilled', if: { killerTags: ['hero'] },
                do: [{ op: 'grant', res: 'gold', amount: 2 }] }] },

  // a genuinely rule-changing boon, composed from ops:
  { id: 'pale_harvest', rarity: 'epic', tags: ['hero'],
    effects: [{ kind: 'trigger', on: 'enemyKilled', if: { chance: 0.1, victimTags: ['goblin'] },
                do: [{ op: 'explode', at: 'victim', radius: 1.5, damage: { fire: 20 } }] }] },
];
```

**Stat resolution** (on change, not per tick):

```
final(stat, entityArchetype) = clamp( (base + Σadd) × (1 + Σmul) × Π(1 + more), caps[stat] )
```

- `add` and `mul` sum within their kind. `more` multiplies, and is rarely used (epic only). That gives a predictable, explainable result, and the tooltip can show the breakdown.
- Results compile into the `derived.*[arch]` typed arrays (§3.5). Recompilation happens only when a modifier source is added or removed. That is a few hundred array writes, which is negligible.
- Per-unit temporary effects (auras, statuses) multiply at use time through the unit SoA fields, not through the compiled stats.

**Rules** compile into a flat object with fixed keys (`R.wallClimbable`, `R.archerProjectilesPerShot`). Hot paths read a property, not a map lookup. An unknown rule key fails validation at load.

**Triggers:**

```js
// sim/effects/hooks.js
const HOOK_EVENTS = ['enemyKilled','unitDamaged','buildingDestroyed','projectileHit','waveStart',
                     'waveCleared','buildPlaced','heroAbilityUsed','heroDied','trapTriggered','tick1s'];
// world.hooks.enemyKilled = [{cond, ops, sourceId}, …]  — compiled from active sources, ordered by acquisition
export function dispatch(world, evName, ctx) {
  const list = world.hooks[evName]; if (!list.length) return;          // zero cost when unused
  if (world.hookDepth >= 4) { world.stats.hookDepthHits++; return; }   // runaway guard (explode→kill→explode…)
  world.hookDepth++;
  for (let i = 0; i < list.length; i++) {
    const h = list[i];
    if (h.cond && !evalCond(world, h.cond, ctx)) continue;            // chance uses combat stream
    for (let k = 0; k < h.ops.length; k++) OPS[h.ops[k].op](world, ctx, h.ops[k]);
  }
  world.hookDepth--;
}
```

- **Ops vocabulary** (closed, validated, each unit-tested): `grant`, `damage`, `explode`, `heal`, `applyStatus`, `spawnUnit`, `spawnProjectile`, `rearm`, `repair`, `addModifier` (a timed buff), `setRule` (timed), `revealWave`, `addBoonOffer`, `shiftTimer`. **Escape hatch:** `op: 'custom', fn: 'name'` looks up `sim/effects/custom.js`. It is still sim code, so it is deterministic and tested. It is for the 5% of boons that compose badly. Every custom op is a candidate to become a general op later.
- **Conditions:** `chance`, tag filters on killer/victim/target, `phase`, `waveAtLeast`, `heroHpBelow`, `resourceAtLeast`, `ruleIs`. Plain data, evaluated by a small interpreter. There is no `eval` and no expression strings.
- **Performance:** `enemyKilled` fires about 300 times per wave peak, with roughly 5 hooks each, which is far below budget. `unitDamaged` is the hot one (thousands per second), so its hooks are compiled into a tag-filtered list per archetype and skipped when empty.
- **Explainability:** each modifier source keeps `sourceId` (e.g. `boon:sharp_arrows#2`). The debug overlay and the tooltips can answer "why is my tower damage 23.4?".

This pipeline also delivers PLAN's missing modifiers ("double goblins", "armoured orcs", "calm wave", digest §12 #20) as data, with no code.

### 6.5 Boon draft

The draft draws from the `boons` stream, weighted by rarity × role/faction soft weights × "unseen bonus", with constraints in data (e.g. "1 defence / 1 economy / 1 hero" slot categories, per doc 01). Duplicates stack per their `stacking` rule (`additive`, `unique`, `maxStacks: n`). The number of drafts per run and the extra boss drafts are data (`waves.js` per-wave `rewards`), so the design review's call on boon count (digest §12 #10) only changes data.

---

## 7. Procedural map generation

The generator is seeded from the `map` stream only. It must be **integer-only** (cross-engine stable for daily seeds) and finish in under 50 ms, with no visible retries.

### 7.1 Pipeline

1. **Frame:** the map size and the fort area (centred, size from data, e.g. 12×12) come from `data/mapgen.js`. The keep is placed at the centre.
2. **Spawn points:** choose 2 or 3 edge sides (from data per difficulty), each with a spawn segment 3 to 5 tiles wide, and keep a minimum angular separation of 90° between them.
3. **Route carving:** for each spawn, carve a route to a fort-edge "approach tile" using a **cost-noise A\*** (A* over a value-noise cost field built with integer hash noise). Assign characters: the `short` route (direct, may cross height steps, i.e. "steep"), the `long` route (a detour through open ground, created by adding a waypoint), and the `narrow` route (corridor width 2, flanked by forest/rock). Routes get the `ROUTE` flag and a corridor of guaranteed-open tiles.
4. **Terrain fill:** forest density rises toward the edges (distance-to-edge + noise), rock clusters come from noise, and there is open ground around the fort (a ring of radius `fortRadius + 3` is kept clear). The route corridors are masked off from the fill.
5. **Resource nodes:** place wood and stone nodes with **fairness constraints**: at least N wood tiles within 3 tiles of the fort edge, at least 1 stone node within `[4, 8]` tiles of the fort edge, and no node directly on a route corridor. Distances follow doc 03's "full income ≤ 3 tiles, half ≤ 5".
6. **Decoration** (presentation-only data such as tree variants and rotation) uses a *separate* derived seed, so changing art never changes gameplay maps.

### 7.2 Validation pass

- Compute the `keep` flow field **with no player structures**. Every spawn must reach the keep. Route lengths must have the required ordering (`short` < `narrow` ≤ `long` by a configurable margin, e.g. the long route ≥ 1.3× the short one).
- Compute the `gaps` field with a hypothetical full wall ring. The ring must be closable: fort-edge tiles must be buildable, with no water or cliffs on the perimeter.
- Resource fairness counts must sit within the bands in data.
- On failure, **re-run with sub-seed `seed + ':' + attempt`, up to 8 attempts**, then fall back to a hand-authored template map with the same seed for decoration. The failure rate is tracked in the property test (target < 1%, never any visible effect).

### 7.3 Biomes later

Biomes are a `mapgen` data profile (noise parameters, terrain weights, palette row, prop set). The pipeline does not change.

---

## 8. UI

- **HTML/CSS overlay** over the canvas (`#ui`, `pointer-events: none` on the container, `auto` on panels). World-space UI (HP bars, damage numbers, range rings, route arrows) is WebGL. DOM elements never follow units.
- **Preact + signals** for panels: build menu, inspector, wave preview, aftermath, boon draft, event dialog, level-up, settings, rebinding, run summary, bestiary, meta shop.
- **HUD binder for hot values:** resources, the timer, hero HP and cooldowns are bound with a tiny `bindText(el, getter)` / `bindStyle` list that runs at **10 Hz** (cooldown sweeps animate with a CSS custom property, so smooth animation needs no 60 Hz JS). Values are compared before writing, so DOM writes only happen when a value actually changes. Layout thrash is avoided: there are no reads of layout properties in the update path.
- **Store:** `app/store.js` exposes signals derived from the sim at phase boundaries and on relevant events (`EV.RESOURCES_CHANGED` and so on). The UI dispatches **commands**, never mutating anything itself.
- **Tooltips:** one tooltip element, positioned on hover *and* on click/long-press (touch-ready). Content comes from data plus the live stat breakdown (§6.4). Boon text is generated from effect data where possible (templates such as `"+{mul%} {stat} for {tags}"`), with a hand-written override field.
- **Accessibility (v1 scope):**
  - Full key rebinding (bindings are data: `action → [codes]`, stored in meta). Default WASD + arrows. All actions are also reachable by mouse.
  - **UI scale** 75 to 150% (root font-size), separate from the render scale.
  - **Colourblind-safe palettes:** team, rarity and danger colours come from a CVD-safe palette row (§4.2), and are never conveyed by colour alone. Rarity also has a border shape and a label. Enemies and allies differ in silhouette and in blob-shadow ring colour.
  - Screen shake and flash intensity sliders (including off). A reduced-motion setting respects `prefers-reduced-motion`.
  - Hold-to-confirm is not used. Every panel is keyboard navigable, with focus rings.
  - Text in panels is real DOM text (screen-reader friendly menus, and i18n-ready via a `strings` table from day one).

---

## 9. Audio

- A thin **WebAudio engine** (about 400 lines), with no Howler. Buffers are decoded once at load (SFX as small `.ogg`/`.webm` Opus, with an `.m4a` fallback for older Safari). The `AudioContext` is unlocked on the first user gesture in the menu.
- **Voice pool** of 32 `AudioBufferSourceNode → GainNode → StereoPannerNode` chains (sources are one-shot by API, so the gain/pan chains are what gets pooled). Spatialisation is **manual**: pan from the screen-space x of the sound relative to the listener (the camera's target), and gain from the distance to the camera target plus zoom. `PannerNode` per voice is not used (cost, and HRTF is pointless for a top-down camera).
- **Swarm control** (the key part for 300 enemies):
  - Per-sound **concurrency caps** (e.g. `goblinHit` max 4 voices) and **rate limits** (max N starts per 100 ms per sound id). Excess requests are merged: we count them and raise the gain of the next voice slightly, so 30 simultaneous deaths sound *bigger* without clipping.
  - **Priority:** each sound has a priority in `data/visual/sfx.js` (horn, boss, keep damage, hero hurt > tower fire > swarm). When the pool is full, the lowest-priority, oldest voice is stolen.
  - **Crowd bed:** a looping "swarm" ambience whose gain follows the number of alive enemies near the camera. This conveys the size of the horde cheaply, instead of hundreds of footstep sounds.
  - A master bus with a `DynamicsCompressorNode` as a limiter.
- **Music layers by phase:** stems (build calm, battle percussion, battle full, boss), all looped in sync from the same start time. Crossfades are gain ramps, so a phase change never restarts the music. Music streams via `<audio>` → `MediaElementSource` to keep the initial download small.
- Theme hooks (§4.12): horn → 1.5 s of silence → whisper (positional behind the hero's aim), cut when the aim swings toward it.
- The sim emits events. `audio/` maps events to sounds through a data table, so the sim never knows audio exists.

---

## 10. Save and meta

```js
// meta/save.js
const KEY = 'dt.save';            // one key; settings separate ('dt.settings') so a corrupt save never kills settings
const CURRENT = 4;
const MIGRATIONS = {              // n → n+1, pure functions, each unit-tested with a fixture
  1: (s) => ({ ...s, v: 2, bestiary: {} }),
  2: (s) => ({ ...s, v: 3, unlocks: { heroes: s.heroUnlocks ?? [], factions: s.factions ?? ['humans'] } }),
  3: (s) => ({ ...s, v: 4, renown: Math.max(0, s.renown | 0) }),
};
export function load() {
  let s = safeParse(localStorage.getItem(KEY)) ?? fresh();
  if (s.v > CURRENT) return quarantine(s, 'newer');            // downgraded build: don't destroy
  while (s.v < CURRENT) s = MIGRATIONS[s.v](s);
  return validate(META_SCHEMA, s) ? s : salvage(s);             // keep renown/unlocks where valid, reset rest, show plain note
}
```

- Writes are atomic: write to `dt.save.tmp`, verify that it parses, then swap. A backup of the previous version (`dt.save.bak`) is kept. There is **Export/Import save** as a base64 string in settings, because localStorage is wiped by private mode and storage pressure, and players should be able to protect their progress. `navigator.storage.persist()` is requested once.
- **Run snapshot at phase boundaries:** the sim is all typed arrays and a few objects, so `snapshot()` is cheap (< 1 ms, about 100 to 300 KB as base64-packed buffers + JSON). We implement it in S2 because it is needed for debugging anyway ("load the state before wave 7"). Product use: **suspend-on-quit**. Snapshots are taken only at the start of BUILD. The snapshot is **deleted when loaded**, which keeps permadeath (no save-scumming) while surviving a closed tab. This reverses doc 09's "no mid-run save" for the shipped game (see §15). The final call belongs to the designer, behind a flag.
- The settings record stores keybinds, volumes, quality preset, render scale, UI scale, colourblind mode, shake/flash, and the last seed used.

---

## 11. Asset pipeline

**Phase 1 (S1 to S3): procedural geometry in code.** `data/visual/meshes.js` holds *recipes*: lists of boxes, cylinders and wedges with palette indices and part tags. `render/meshFactory.js` builds them into merged, indexed `BufferGeometry` with `position`, `normal` (flat), `uv` (palette cell) and `part`. This is how the greybox and the first art pass work without any DCC tool, and it is good enough to ship if the art review chooses chunky primitives.

**Phase 2: Blender GLB for hero pieces and anything organic.**

- Authoring rules: one material named `palette`, faces UV-snapped to palette cells (a Blender add-on or a "palette UV" script is provided in `tools/assets/`), vertex group `part_N` for animation parts, origin at the feet, +Y up, 1 unit = 1 tile.
- `tools/assets/build.js`: `gltf-transform` → `dedup`, `weld`, `quantize`, **`meshopt` compression** (decoder about 7 KB, faster than Draco and better for small low-poly meshes; Draco is not used). The script converts the `part_N` vertex groups into a `part` attribute and emits a manifest with triangle counts. CI fails if an asset exceeds its budget.
- Textures: none besides the palette (a 32×8 PNG) and two small atlases (particles, digits/icons). **KTX2/Basis is not needed** unless the art review introduces painted textures. If it does, use `KTX2Loader` with UASTC for UI-critical images and ETC1S for others.

**Per-asset triangle budgets:**

| Asset | Tris | Notes |
|---|---|---|
| Swarm enemy (goblin grunt/archer) | ≤ 300 | × 300 instances = 90k |
| Orc / brute / special | ≤ 600 | |
| Boss | ≤ 2,500 | 1 on screen |
| Hero | ≤ 2,000 | |
| Soldier | ≤ 400 | |
| Wall piece | ≤ 150 | ~44 to 60 segments |
| Building | ≤ 1,200 | keep ≤ 3,000 |
| Tree / rock prop | ≤ 120 / 60 | ~400 / ~150 instances |
| Terrain total | ≤ 40k | |

---

## 12. Debug and QA tooling

All of this lives in `src/debug/`, is loaded only when `import.meta.env.DEV` is true or `?debug=1` appears on a staging build, and is stripped from production.

1. **Dev overlay** (F1): stats-gl (fps, CPU ms, GPU ms), `renderer.info` (calls, tris, geometries, textures), sim ms per tick (rolling average and max), alive counts per pool, event ring high-water mark and drops, hook depth hits, and JS heap (`performance.memory` where available).
2. **Visualisers** (toggles): the grid with flags, each flow field (heatmap + arrows), the spatial hash occupancy, unit states (coloured), tower ranges and targets, A* paths, and breach costs on walls. Visualisers use the overlay material, with zero cost when off.
3. **Cheats:** give resources, jump to wave N (generates the fort with a bot build policy, §12.4), clear wave, god-hero, spawn X of an archetype at the cursor, add any boon, toggle any rule.
4. **Sim speed** x0 (pause), x0.25, x1, x2, x4, x8 and **single-step** (`.` key). At x8 the step cap rises, and render interpolation is skipped if over budget.
5. **Modifier inspector:** for a selected entity, the stat breakdown by source (§6.4).
6. **Deterministic replay:** record always on (commands are tiny). Save/load a replay, play it back at any speed, scrub by re-simulating from the nearest snapshot (snapshots every 30 s of sim time in debug). An optional **state hash every 30 ticks** is stored in the replay. On playback, the first divergent tick is reported. That pinpoints a determinism bug to a 1-second window.
7. **Perf test scene** (`?scene=perf&n=500`): a fixed seed, a fortified map, 500 enemies continuously spawning on all routes, 40 towers firing, maximum particles. It logs a 60 s summary: average and 1% low frame time, sim ms, draws, and **heap delta and GC count**. The **zero-allocation check:** in the perf scene, `performance.measureUserAgentSpecificMemory`/heap sampling via a Chrome DevTools Protocol script in `tools/perf/` (Puppeteer) asserts that the heap grows less than 1 MB over 60 s after warm-up. It runs manually before each milestone, and in nightly CI if a GPU runner becomes available (SwiftShader numbers are only useful as a relative regression signal).

### 12.4 Headless balance runner

```bash
node tools/sim-cli.js --seeds 1000 --faction humans --hero captain \
  --policy wallring_2towers --waves 1-10 --out reports/humans-wallring.csv
```

- It runs the **real sim** with no renderer, about 200 to 1,000× real time. 1,000 seeded full runs take a few minutes on a laptop, and the sweep can be parallelised with `worker_threads`.
- **Bot policies** (`tools/balance/policies/*.js`) stand in for the player: scripted build orders per faction (wall ring, tower cluster, economy-first, trap field), simple worker allocation, a boon pick heuristic (by tag priority), and a **hero bot** (stand at the most-threatened gate, attack the nearest enemy, use abilities off cooldown). They measure *fort + content* balance, not human skill. That is exactly what checks doc 07's targets ("W1 winnable by anything", "no wave winnable by hero alone", "failed runs end W4–7") and the economy maths (digest §12 #1, #3, #4, #37).
- Output per wave: survived, keep HP, wall damage, enemy count peak, time-to-clear, kills by source (hero/tower/soldier/trap), resources before/after, and boons held. An HTML report plots difficulty curves per policy and faction.
- The same harness provides **"no-hero" and "hero-only" policies** as automatic checks of the design's balance rules.

---

## 13. Risks and mitigations

| # | Risk | Likelihood / impact | Mitigation |
|---|---|---|---|
| 1 | The core loop (build ↔ hero action) is not fun, or the two halves feel disconnected | M / **H** | The "find the fun" greybox in weeks 1–2 with explicit questions and kill or pivot criteria (§14). The architecture is cheap to re-cut because content is data. |
| 2 | 300 enemies are too much for min-spec GPUs or CPUs | M / M | Budgets plus a perf scene from S0. Instanced attributes instead of matrices. Staggered AI. Dynamic resolution. Quality presets. A designer-facing `maxConcurrentEnemies` in data with spawn queueing (the wave director holds spawns back instead of dropping frames). |
| 3 | Determinism breaks silently (one `Math.random`, an engine trig difference) | M / M | Lint bans, `fmath`, golden replays in CI, periodic hashes in replays with divergence reporting. |
| 4 | The effect system becomes a scripting language nobody understands | M / M | A closed op vocabulary, data conditions with no expressions, the `custom` escape hatch limited and reviewed, an inspector view, and a test per boon. |
| 5 | Flow-field routing produces dumb or exploitable behaviour (e.g. a maze fort, all enemies picking one wall) | M / M | Breach costs make full mazing self-defeating (enemies dig through). Per-group cost jitter from the `waves` stream spreads them out. The debug field visualiser. Playtests in S1/S2. |
| 6 | Hero control at 30 Hz feels laggy | L / M | Extrapolated hero rendering + immediate facing. The A/B test in S1. Switching `TICK_HZ` is a one-constant change. |
| 7 | Three.js API churn (BatchedMesh, shader chunks) | M / L | An exact pin, upgrades once per milestone, custom shaders isolated in 4 files. |
| 8 | Scope creep from 103 boons, 9 heroes and 3 factions | **H** / H | Vertical slices with content caps per slice. Data-driven content means a backlog of data entries, not engine work. The roadmap ships 1 faction fully before adding the second. |
| 9 | localStorage loss erases meta progress | M / M | Export/import, a backup key, `storage.persist()`. |
| 10 | Audio cacophony with swarms | M / L | Caps, rate limits, priority stealing, crowd bed, limiter (§9). |
| 11 | Map generator yields unfair or broken maps | L / M | Validation pass, retries, template fallback, a 500-seed property test. |
| 12 | Art direction lands on something heavier (textures, skinned units) | L / M | The palette pipeline accepts textures via KTX2 later. VAT is the planned upgrade for richer unit animation without per-unit draws. |
| 13 | GitHub Pages limits (no headers control: no COOP/COEP, so no SharedArrayBuffer) | L / L | We do not need SAB. If we move the sim to a worker later, structured-clone or transferable messages at 30 Hz are fine. |

---

## 14. Implementation roadmap (vertical slices)

Assumes one full-time engineer plus a part-time designer/artist. With two engineers, slices S3 to S5 parallelise (content/data vs engine/presentation), saving about 30%. Each slice ends in a **deployed, playable build** on Pages.

| Slice | Weeks | Goal | Includes | Exit criteria |
|---|---|---|---|---|
| **S0 Skeleton** | 0.5 to 1 | Pipeline proven end to end | Vite, ESLint boundaries, JSDoc typecheck, Vitest, Actions → Pages; loop with fixed step + interpolation; rng streams; units SoA; event ring; commands; flow field on a flat grid; instanced unit mesh with `iPosYaw`; dev overlay | **500 boxes following a flow field around placeable blocks at 60 fps on the target laptop**; zero-alloc check passes; first golden replay in CI |
| **S1 Find the fun (greybox)** | weeks 1 to 2 (ends by day 10 to 14 from start) | Answer "is build-then-hero fun?" | Simple mapgen (1 template + seeded routes), wall/tower/gate placement with route preview, 60 s build timer, WASD hero with melee + 1 ability, goblin grunt swarm (30 to 150) attacking walls via breach cost, keep HP, 5 escalating waves, win/lose, x1 to x8 speed | Playtest with 5+ people. Questions: Do players change their fort because of the previous battle? Is the hero meaningful but not dominant? Does the swarm read and feel good at 150? Does 30 Hz hero control feel OK (A/B)? **If 2 or more answers are "no", stop and redesign before S2.** |
| **S2 Core loop MVP** | weeks 3 to 5 | A complete short run | Resources + economy, workers (abstracted jobs), the 5 MVP buildings (doc 09), 3 MVP enemies, wave director from data, aftermath (loot, repairs), data schemas + validation, snapshots, replays + bug-report button, headless runner + 2 bot policies, simple HUD (Preact) | Full run from menu to victory/defeat. 1,000-seed sweep produces difficulty curves. Goldens in CI. No sim GC during battle. |
| **S3 Boons + juice** | weeks 6 to 8 | Runs differ, battles feel good | Effect pipeline (stat/rule/trigger), 20 to 30 boons including 5 rule-changers, boon draft UI, hero levels via the same pipeline, procedural vertex animation, particles, HP bars, palette + first art pass, audio engine + core SFX + horn, damage numbers, camera rigs polish | **300-enemy wave at 60 fps on Iris Xe**, < 100 draws. A blind playtest picks different boons and reports noticeably different runs. Every boon has a scenario test. |
| **S4 Depth** | weeks 9 to 11 | Mid-game variety | Remaining enemy types (sapper, shamans, brute, wolf, berserker) + statuses/auras, mini bosses + final boss, wave modifiers (night/fog/rain + PLAN extras as data), events + merchant, meta (renown, unlocks), save/migrations, suspend-on-quit, settings + rebinding | 10-wave (or redesigned shorter) run with bosses. Balance sweep meets doc 07's targets for Humans across 3 policies. |
| **S5 Factions** | weeks 12 to 14 | Replayability | Elves + Dwarves: faction resources, unique buildings (living wall regrowth, rune traps), 9 heroes (data plus ~6 custom ops), faction palettes, mapgen v2 (biome profile hooks, fairness tuning) | Each faction ≥ 2 viable bot policies. Faction win-rate spread within the design's 55/45 rule in sweeps. |
| **S6 Ship** | weeks 15 to 17 | 1.0 quality | Accessibility pass, colourblind palette, UI scale, music layers, Pale theme assets (star, shadows toward the star, whisper), perf hardening on min spec, dynamic resolution tuning, daily seed, bestiary, onboarding | Min-spec check passes. Crash-free 50-run soak (headless + 10 manual). Load < 2.5 s. Lighthouse perf ≥ 90 on the menu. |

Total: **about 17 weeks to 1.0 for one engineer** with art and design support, or about 12 weeks with two engineers. S1's go/no-go gate is the single most important date in the plan.

---

## 15. Deviations from doc 09 (and why)

| Doc 09 says | This plan | Why |
|---|---|---|
| Plain JS, no build implied; one HTML + CSS + JS modules | Vite build, JSDoc-typed JS, Preact for panels | Hashing/caching, dev-only code stripping, npm deps, HMR. Types catch the SoA field typos that plain JS would not. Panel complexity justifies 8 KB of Preact. |
| No test framework in MVP | Vitest for sim/data/mapgen + golden replays in CI | Determinism makes tests cheap. Balance and regression checks need them (§2.1). |
| Game state in plain JS objects | SoA typed arrays for units/projectiles/particles; objects for the rest | 300 enemies, zero GC, cheap snapshots and replays (§3.5). |
| Render reads state each frame; no explicit timestep | Fixed 30 Hz sim + interpolated render + event ring | Determinism, replays, sim speed control, decoupled frame rate. |
| A* for enemies; cached routes per group; repath on change or every few seconds | Shared Dijkstra flow fields with breach costs; A* only for hero click-to-move and special units | Scales to 300+ agents at O(1) each. Makes "weakest wall" emergent. Recompute on change is about 0.2 ms. |
| Walls are blocked tiles; gates are chokes | Structures are passable at a breach cost (HP-based); blocked only in specific fields | Enemies must decide *where* to break in. Full enclosure would otherwise make every field unreachable. |
| Tile "stores one value" | Layered typed arrays per concern | Resolves the doc's own contradiction. Cache-friendly. |
| Render imports state only | Render reads sim (read-only) **and** data/visual tables; the write rule is what is enforced | Resolves digest §12 #36. Matches how meshes are built from data. |
| Enemies pooled to ~50 meshes; < 300 visible meshes | Instanced draws per archetype; ~300 enemies; < 150 draw calls budget | Swarm target from the design review. Meshes are not the unit of cost, draw calls are. |
| Real shadows from the sun (implied dynamic) | Static shadow map rendered only when dirty + blob shadows for units | Shadow pass cost goes to almost zero. Better readability top-down. |
| Explosion "brief light flash" | Uniform-driven flash + additive sprite; no runtime lights ever | No shader recompiles, no per-light cost. |
| FPS < 30 → lower particles and shadows | Dynamic resolution first, then particles; enemy count never cut, spawn queueing instead | Smoother degradation, fairness kept. |
| Panels pause build timer during aftermath | Aftermath is untimed; build timer starts on "Begin build"; pause support is a design flag | Resolves digest §12 #36 (there was no timer to pause). |
| No mid-run save | Snapshot at BUILD start; suspend-on-quit (deleted on load); always available as a debug tool | A closed browser tab should not end a run. Permadeath is kept. Design can disable it by flag. |
| Debug mode = key overlay only | Dev overlay + visualisers + replays + headless balance runner + perf scene | Balance for a 10-wave roguelike cannot be done by playing it. |
| Routes named N/E/S/W in wave data | Route slots by character (`short`/`long`/`narrow`), compass only for UI | Resolves digest §12 #13 with procedural maps. |
| Milestones 1 to 5 by system | Vertical slices S0 to S6 with a fun gate at week 2 | Risk is in the fun, not the systems. Each slice is playable. |
| File list (main.js, render.js, ai.js…) | Folder layout of §3.7 with lint-enforced boundaries | Single-file systems would be 3k-line files by S3. |

Doc 09's MVP content list (5 buildings, 3 enemies, Captain only, Humans only) is **kept** as the S2 content scope.

---

## 16. Other tech-relevant inconsistencies resolved

(Routes #13 and tile/render/aftermath #36 are covered in §15.) Conventions: 1 world unit = 1 tile; the sim is 2D (`x`,`y` → render `x`,`z`); data is authored in seconds and tiles/s and converted to ticks at load; runtime ids are dense integers assigned in sorted-id order; hot loops use no closures, `forEach`, or per-iteration destructuring.

| Digest ref | Issue | Resolution in tech |
|---|---|---|
| §12 #16 | "Weakest wall" vs "nearest wall/gate/soldier" | Global = breach-cost flow field (weakest *reachable*); local = aggro override by archetype preference (§5.2–5.3) |
| §12 #17 | Hero picks up loot vs auto-collect | Both supported via rule `loot.autoCollectAtWaveEnd` + `loot.pickupRadius`; a design call, data only |
| §12 #9 | Bonus caps exceeded by stacking | `caps` table enforced at stat resolution (§6.4); the tooltip shows the clamped value |
| §12 #10, #11, #12, #20 | Boon count, spawn duration, run length, missing modifiers | All data in waves/modifiers/rules tables. A shorter run or bigger waves need no code change. |
| §12 #15 | Fortify: sappers deal no damage vs cannot explode | Both expressible: `stat damageTakenMul tag:sapperBlast = 0` vs `rule sapper.fuseBlocked`. Design picks one. |
| §12 #26 | Tower manning gold cost | Optional `upkeep` field on buildings (per-wave resource cost), default 0 |
| §12 #42 | Shadows toward the star with sun-only shadows | Moon light placed opposite the star's azimuth on Pale Night; static shadow map re-rendered once (§4.5) |
| §12 #42 | "Fog that moves against the wind" | Fog density in `worldLit`/`unitMat` fog chunk modulated by a scrolling 2D noise texture (one sample), scrolled at `−uWind` while particles/foliage sway use `+uWind`. One uniform, one texture fetch. |
| §12 #42 | "Whisper stops when the player turns" with a fixed camera | "Turn" = hero aim swing (§4.12, §9) |
| §12 #42 | Pale colour "nowhere else" vs keep carving | Pale palette index allowlist + unit test. The keep carving is either added to the allowlist explicitly or uses an off-white. Design decides, the test enforces it. |

