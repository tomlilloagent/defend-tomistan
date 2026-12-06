# Pre-production Review — Summary & Index

Date: 2026-12-04. Scope: senior review of the planning docs (`PLAN.md`, `docs/01`–`10`), a technical plan for HTML/JS/Three.js, art-style proposals optimised for performance, and critical feedback on design and narrative aimed at a game that is **fun, engaging and replayable**.

The original docs (`PLAN.md`, `docs/01`–`10`) are left untouched as the historical design record. Where this review disagrees with them, **the documents below supersede them**.

## Read in this order

| # | Document | What it is |
|---|---|---|
| 1 | **This file** | Executive summary, owner decisions, adopted decisions, open questions |
| 2 | [`00-design-digest.md`](00-design-digest.md) | A faithful ~6k-word digest of all 10 planning docs plus **43 cross-doc inconsistencies**. It's the shared base context for everything else. |
| 3 | [`02-design-critique.md`](02-design-critique.md) | Game-design critique: core loop, economy, spatial puzzle, enemies and waves, roguelite structure, factions, onboarding, scope, a numbered change list, and a revised run structure with 12 sample boons |
| 4 | [`03-narrative-critique.md`](03-narrative-critique.md) | Narrative critique: identity, story across runs (Fort Ledger), ludonarrative fit (Pale Gifts, the Watch), naming fixes, voice guide. *Superseded in part by `docs/10-narrative-and-theme.md`.* |
| 4b | [`../NARRATIVE-DIRECTION.md`](../NARRATIVE-DIRECTION.md) | **Authoritative narrative direction** (after the owner's decisions): rolling invasion, dispatches to the capital, Gothic horde naming, imperial naming, copy |
| 5 | [`../tech/TECHNICAL-PLAN.md`](../tech/TECHNICAL-PLAN.md) | **The authoritative engineering plan.** §0 lists the design decisions it assumes, §14 the roadmap, §15 the deviations from doc 09. |
| 6 | [`../../docs/11-art-direction.md`](../../docs/11-art-direction.md) | Art-style decision record: 4 prototyped proposals compared side by side, with a recommendation and production rules |

(There is no `01-` file: the digest is `00`, and the numbering follows the original sections it reviews.)

## Executive summary

**The concept is good, and a small team can build it.** "Build by day, hold by night, one hero on the ground" is a proven two-beat rhythm. The Pale is a disciplined, cheap and memorable horror motif. The original tech instincts (low-poly, pooling, one light, grid) are sound.

**The design as written is a feature list, not a game yet.** The three problems that matter most:

1. **No spatial puzzle.** Walls sit on a fixed 12×12 edge, and routes are generic N/E/S/W. Every fort would look the same. (The wall ring is also 44 tiles, not 12.) → **Terrain-gapped procedural maps**: cliffs, water and forest leave 3–4 gaps to wall off. Contested outer resource nodes. **Live enemy path lines** while you build.
2. **The roguelite layer is a +10% spreadsheet.** About 80 of the 103 boons are flat stat bumps or resource gifts, and they arrive about 3× faster than balance assumes. → About 36 **rule-changing, tagged boons** with synergies, **blueprint drafts** that add buildings for the run, **Pale Gifts** (curses with upside), and a **threat draft** that lets you pick the next night.
3. **The run is too long, and the build phase is chores under a clock.** 45–60 min runs, a build timer that taxes clicking speed, food upkeep, worker micromanagement, tower manning. → **Untimed day with instant construction and a "Sound the Horn" button**, **keep HP that persists across nights**, a **25–30 min winning run**, and food, manning, worker micro and hero levels cut.

**Narrative:** "never explain The Pale" is an asset, but "never explain" has drifted into "never develop". Story has to come through repetition. → *(owner decision, see below)* **A rolling invasion**: each run is a new frontier fort of the province of **Tomistan** in the path of a migrating Gothic-style horde. A **Fort Ledger** chronicle is generated from each run. **Forts that hold send dispatches to the capital**, carrying lessons and lore about the invaders. **Every battle happens at night**, with the star as the key light on Clear Sky nights. The Watch, an ascension ladder where the star draws nearer, comes later. "Grommash" (lifted from Warcraft) becomes **Gaisawulfs the Unsleeping**, and the name collisions are fixed.

**Tech:** Vite + plain JS with JSDoc type-checking, Three.js pinned, WebGL2. A **deterministic 30 Hz fixed-step sim** separated from rendering, with seeded RNG streams, which makes daily seeds and replays possible. Struct-of-arrays for units. **Flow fields** instead of per-agent A*. Everything repeated is instanced. One palette, vertex animation, about 50 draw calls in total. A **headless balance runner** (1,000 seeded runs in Node) and golden-replay tests. About 18 weeks to 1.0 for one engineer, with a hard **go/no-go "find the fun" playtest at week 2**.

**Art:** four styles were prototyped on the same test scene. All four came in at 11–33 draw calls and 43–103k triangles, far under budget, so performance didn't decide it. **The owner chose 01 Lantern Diorama**, and the other three proposals were removed. Lantern Diorama is a flat-shaded low-poly toy fort on a tabletop, with vertex colours only, baked AO, a glow channel for lantern pools, blob shadows, no textures and no shadow map. After a late-Roman frontier / Gothic horde pass, the prototype draws a castellum, a wagon laager and ~200 enemies in **17–20 draw calls and ~62k triangles**. The warm lantern pools against the cold star carry the game's motif: *the lamp says "still here"*.

## Decisions adopted by this review

The full table is in [`TECHNICAL-PLAN.md`](../tech/TECHNICAL-PLAN.md) §0. **Where 02 and 03 disagree with each other (or with this summary), TECHNICAL-PLAN §0 is the resolution**; the critiques are left as written review opinions. Headlines:

| Area | Decision |
|---|---|
| Run shape | DAWN → DAY → NIGHT × 10 nights (MVP: 7). A win takes 25–30 min; a loss 10–18 min |
| Day | Untimed, instant construction, Sound-the-Horn, live path lines |
| Persistence | Keep HP carries across nights. Structures are intact, damaged or rubble; free dawn repair; one Last Stand |
| Cuts | Food/upkeep, tower manning, worker micro (auto-assign), direct gathering, hero levels, resource-gift boons |
| Drafts | Alternating boon and blueprint drafts at dawn; Pale Gifts; a threat draft (1 of 2 night cards); events and the merchant become night cards |
| Waves | Budget-based generator over seeded streams; modifiers: Clear Sky, Hollow Fog, Siege, Calm |
| Maps | Seeded, terrain-gapped (9–16 wall tiles in 3–4 gaps), 2–4 routes, validated by flow-field reachability |
| Battle UX | Tactical zoom at half speed, minimap, breach alerts; the hero has jobs (sapper intercept, channelled repair, elite chests, ballista) |
| Meta | Renown buys variety (pools, charters), never raw stats; the Watch ladder after 1.0 |
| Narrative | Rolling invasion across the province of Tomistan, Fort Ledger, dispatches to the capital (lessons + lore, victories only), Gothic horde naming, every battle at night (see `docs/10-narrative-and-theme.md`) |
| Tech | Vite + JS/JSDoc, deterministic 30 Hz sim, SoA units, flow fields, instancing, event ring, commands, Vitest, headless balance runner, GitHub Pages |
| Art | **Lantern Diorama** with a late-Roman frontier / Gothic horde vocabulary; Pale white reserved for the star, eyes and epic content (see `docs/11-art-direction.md`) |
| MVP | Slice S2: 1 faction (Humans), 1 hero, 7 nights, 4 enemies + Haimareiks the Wagon King, ~9 buildings, 12 boons + 3 blueprints, threat draft, simple Ledger |

### Where the reviews disagree and how it was resolved

| Topic | 02 Design critique | 03 Narrative critique | Resolution (TECHNICAL-PLAN §0) |
|---|---|---|---|
| Night and modifiers | "Night" stays a modifier; list Night, Fog, Siege, Calm (§10, §11) | Every battle at night; old "night" modifier becomes "Clear Sky"; the others become Overcast (none), Hollow Fog, Rain (§4 opt. 3) | Every battle at night. Modifiers Clear Sky, Hollow Fog, Siege, Calm; Overcast = no modifier; Rain cut (#13, #14) |
| Modifiers in the MVP | Cut all modifiers (§9) | Clear Sky + lighting presets are MVP (§8 #3) | MVP keeps Clear Sky only (#14) |
| Ascension ladder | Heat 1–10 in v1.0 (§6.5, §9) | The Watch, after launch (§3e) | One system, the Watch, after 1.0; hooks from S4 (#16) |
| Peak enemies | ~45 normal / ~120 Heat (§11) vs ~60 / ~150 (tech notes) | — | ~60 normal, ~150 Endless/Watch; perf target 300 (#18) |
| Heroes for 1.0 | 3 heroes (§7.2, §9) | Name and voice all nine (§5, §8 #9) | 3 heroes for 1.0; the rest after launch (TECHNICAL-PLAN §14 S5) |
| Threat draft start | From night 2 (§9) vs "from night 1 onward" (§11) | — | Night 1 is a fixed teaching threat; cards from DAWN 1 on (TECHNICAL-PLAN §6.1) |
| Workers | May be visual-only walkers (tech notes) | — | Visible units that walk, flee and die, auto-assigned (TECHNICAL-PLAN §5.5) |

## Owner decisions (2026-12-04)

These override the reviews wherever they differ.

1. **Art: Lantern Diorama.** The other three proposals were cut. → `docs/11-art-direction.md`
2. **Premise: a rolling invasion.** Each run is a new fort that hasn't yet fallen. → `docs/10-narrative-and-theme.md` §1, §4
3. **The Fort Ledger is kept.** → NARRATIVE-DIRECTION §8
4. **Dispatches:** forts that hold send lessons and lore about the invaders back to the capital. Forts that are overrun send nothing. Lessons give information and sidegrades, never raw stats. → NARRATIVE-DIRECTION §7, TECHNICAL-PLAN §6.7
5. **Tone: the Gothic invasions of the late Roman Empire.** The defenders are an old empire's frontier; the horde is a migrating Gothic-style people driven south by the Pale. The warlord is **Gaisawulfs the Unsleeping**. → NARRATIVE-DIRECTION §5–6

## Remaining open questions

None of these block the S0/S1 work, and each has a recommended default.

1. **Title.** Default: *Defend Tomistan*. Tomistan is the frontier province and its capital, where the dispatches go.
2. **Relaxing the "flavour only" rule** for Pale Gifts and the Watch. Default: yes, in those two places only (03 §4).
3. **Faction scope for 1.0.** Default: all 3 factions with 1 hero each (3 heroes, not 9). Extra heroes come after 1.0.
4. **Platform.** Default: desktop browser; mobile isn't a goal for v1 but isn't ruled out.
5. **Front model.** Default: the front moves one fort per run, win or lose, and never makes enemies stronger (NARRATIVE-DIRECTION §4.1). The alternative is that victories hold the line and only losses move it.

## Recommended next steps

1. **S0 skeleton (about 1 week):** Vite, CI, Pages deploy, fixed-step loop, RNG streams, flow field, 500 instanced boxes at 60 fps on an integrated GPU.
2. **S1 "find the fun" greybox (by about day 14):** one gapped map, walls, towers and gate, path lines, the hero with repair and one ability, goblins and sappers, persistent keep HP, 5 nights. Run the **go/no-go playtest** in TECHNICAL-PLAN §14. Do not build content before this passes.
3. In parallel, write the **S2 content tables**: 12 boons, 3 blueprints, 4 enemies + the Wagon King, ~10 Ledger templates. Rewrite the docs' flavour lines into the data, following the voice guide in 03 §6 and the naming in NARRATIVE-DIRECTION §5–6. Write the first ~10 dispatch lessons.
