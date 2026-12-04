# 01 — Lantern Diorama

**Pitch:** The fort is a hand-painted tabletop diorama: chunky flat-shaded low-poly, one palette, every colour baked into the vertices, and at night it survives on little pools of lantern light under a single star that should not be there.

Files: `index.html` (prototype; `?night=1` or `#night` for night), `night.html` (identical copy that sets `window.NIGHT=true`, used for screenshots), `day.png`, `night.png`.

---

## 1. Mood references (words, not assets)

- **Thronefall / Bad North:** a readable board seen from above at a slight angle. Units are simple shapes in strong colours. No texture noise.
- **Townscaper:** friendly, toy-like proportions, slightly too-big roofs, warm windows at night.
- **Painted wargaming terrain tiles:** the map is a slab with layered earth sides (grass lip, soil, bedrock) floating in a soft gradient void. That gives the look its "diorama" name and lets The Pale hang in the void above the board's north edge.
- **The horror note:** comfort first (warm lanterns, thatch, crops), then something slightly wrong. Every tree leans north toward the star. The only star in the night sky is the pale one. In the dark, the swarm shows up mostly as pairs of pale eyes.

## 2. Palette (single palette; all colours are vertex colours)

| Role | Hex | Role | Hex |
|---|---|---|---|
| Grass A / B / C | `#86ad55` `#77a14c` `#94b95f` | Grass dark (lip, shade) | `#5b8540` |
| Courtyard | `#a7a768` | Dirt / dirt dark | `#bd935f` `#946d47` |
| Earth 1 / 2 / bedrock (board sides) | `#7a5538` `#5a3f2b` `#4b4744` | Field soil | `#9c6f42` |
| Stone / stone dark | `#bfb5a3` `#958b7c` | Plaster | `#e2d1aa` |
| Wood / wood dark | `#8a5a36` `#5e3b24` | Thatch | `#d4a957` |
| Roof red / roof blue | `#b8543c` `#4f6a8c` | Banner | `#c84a3a` |
| Leaf / leaf dark / pine / trunk | `#5a9443` `#3f7639` `#356a4b` `#6a4630` | Crop ripe / green | `#dcbc4c` `#9cbf4c` |
| Goblin / goblin dark / leather | `#8fae3c` `#5b7029` `#7a5232` | Orc / orc dark / orc armour | `#6d7f55` `#3f4a36` `#4f4944` |
| Hero blue / gold / cape / skin | `#2e63c4` `#f0bd45` `#c43a2e` `#e6b68a` | Metal / bone | `#a5adb2` `#d6c9a4` |
| Lantern (warm emissive) | `#ffbf5e` / light `#ffae55` | **The Pale (reserved)** | **`#eef2ff`** |

**Lighting rigs.** Day and night use the same vertex colours. Only the lights change.
- **Day:** hemisphere sky `#eef0ff` / ground `#6d5f48` (1.9), warm sun `#fff0d2` (2.4) from the south-west, CSS backdrop `#e9e4d2 → #93a9a6`, fog `#b9c7bd`.
- **Night (Pale Night):** hemisphere `#6272a8` / `#1d1d2c` (1.25), a cold key light `#a9b8e6` (0.85) shining from the north, i.e. from the star, backdrop `#26304f → #06080d`, fog `#0c1120`.

**Pale rule.** `#eef2ff` appears only on the star, enemy eyes and (later) epic glows. Nothing else in the palette comes near it: the lightest stone is `#bfb5a3` and plaster is a warm `#e2d1aa`.

## 3. Geometry rules

- Build from primitives in code: boxes, 4–8-sided cylinders and cones, icosahedra and dodecahedra at detail 0, and triangular prisms for roofs. No UVs and no textures. A tiny Blender pass is optional and only needs vertex paint.
- **Silhouette first.** Each unit class gets one exaggerated feature: goblins have huge sideways ears and a spear; orcs have shoulder slabs and a cleaver; the hero has a cape, a plume, a raised sword and a gold ring under him. Roofs are oversized (about 1.2× the footprint).
- Poly budgets (prototype actuals in brackets):
  - Goblin ≤ 160 tris [140]. Orc / brute ≤ 220 [172]. Hero ≤ 400 [176]. Shaman / sapper ≤ 200.
  - Tree ≤ 90 [pine 56, oak 80]. Rock ≤ 80 [72].
  - Building ≤ 1,500 each. The keep plus all walls in the prototype total 6.5k for the whole fort.
  - Terrain: 2 triangles per half-tile. The 24×24 patch with its sides is 6.1k; the full 48×48 map would be about 19k.
- **Flat shading.** All geometry is non-indexed with face normals, and each triangle gets a ±3.5% brightness jitter baked into its colour. That jitter supplies the hand-painted, faceted feel that textures would otherwise give.

## 4. Materials / shaders

- **One lit material for everything.** It is a single `THREE.MeshLambertMaterial({vertexColors:true, flatShading:true})`, extended with `onBeforeCompile` with one extra vertex attribute, `glow` (vec3):
  - `glow.x` adds pale emissive (`uPale * uPaleK`): enemy eyes.
  - `glow.y` adds warm emissive with flicker (`uWarm * uWarmK`): lantern bodies, braziers, windows, fire-arrow tips.
  - `glow.z` adds albedo × warm light: **baked lantern light pools** on the ground and on building faces.
- Day/night is a change of three uniforms (`uPaleK`, `uWarmK`, `uTime`) plus the light colours. **No shader permutations and no second material.**
- Instanced meshes use the same material. Per-instance colour variation (±10% value) comes from `InstancedMesh.instanceColor`.
- **Baked fake AO**, written into the vertex colours at build time:
  1. Height-based darkening on every primitive: the base is darker, fading out over `aoH`. This gives contact darkening at feet, wall plinths and the inside of tree canopies.
  2. Ground occlusion. Walls, the keep, houses, towers, trees and rocks register rectangle or circle occluders. Each terrain vertex is darkened by its distance to them, giving soft dark skirts at the foot of walls and soft shade under trees.
- **Three tiny `ShaderMaterial`s**, each one instanced draw call, all procedural (radial falloff in the fragment shader, no texture):
  - **Blob shadows** (alpha blend).
  - **Warm light-pool decals** (additive). These are only for *dynamic* light: the hero's lantern and the flickering gate torches.
  - **Pale eye glints** (additive, camera-facing, two Gaussian dots per quad, night only).
- **Textures in the whole style: zero.**

## 5. Lighting and shadows: decision = blob shadows + baked AO, **no shadow map**

Justification:
1. A shadow map re-renders every caster into a depth pass. With 300 instanced enemies, the forest and the fort, that roughly doubles triangle throughput. It also adds a per-fragment PCF sample on an integrated GPU, which typically costs 2–4 ms at 1080p.
2. In this camera, static objects never move relative to the sun, so their shadows can simply be baked into the ground's vertex colours, where they show up as AO skirts.
3. Units only need a grounding cue. A soft dark ellipse under each one (one instanced quad call for all 200) reads better at top-down zoom than a crisp, aliased shadow-map shadow.
4. Night has no real sun, so a shadow map would add nothing exactly when readability matters most.

The trade-off: there are no long dramatic cast shadows, and buildings do not shadow units. If the owner wants that later, a single tight orthographic shadow map covering only the fort (static, rendered once on build changes) is the upgrade path. It costs nothing per frame for static content.

**Lights:** one `HemisphereLight` and one `DirectionalLight`, neither casting shadows. Lanterns are **not lights.** They are baked `glow.z` values, plus up to a handful of additive decals for moving lights.

## 6. Fog, night and The Pale

- **Night.** Lights drop to cold blue and the warm-glow uniform turns on. The courtyard and gate become warm islands, the treeline sinks to dark teal, and the swarm becomes a field of pale eye pairs (one glint quad per enemy).
  - The hero carries a lantern: a warm decal follows him, so the player's eye always finds him.
  - Walls stay readable because their tops pick up the cold key light from the north and their feet sit in lantern pools.
- **The Pale.** It is a single `IcosahedronGeometry` (`MeshBasicMaterial`, no fog) plus one additive billboard with a core, a halo and faint cross rays.
  - It is placed in the void above the board's north-west edge. It is the **only** star.
  - By day it is still faintly there (55% opacity) — "it was still there in the morning".
  - The night key light comes from its direction, so wall tops and tree crowns are lit by the star itself.
- **Trees lean toward the star.** Every instance is tilted about 10° to the north. The effect is subtle until you notice it.
- **Fog (wave modifier).** The prototype uses three.js linear `Fog` only. The production plan adds 10–20 large, low, vertex-coloured fog cards (one instanced call) whose UV-free alpha is computed from world position, scrolling *against* the wind direction used by banners and particles.

## 7. VFX approach

Everything uses the same material or a single instanced call:
- **Arrows:** instanced, 22 in the prototype. Their tips use `glow.y`, so they become fire arrows at night for free.
- **Embers and dust:** instanced octahedra.
- **Hit flashes:** a per-instance colour pulse via `instanceColor`.
- **Deaths:** the unit shrinks, and a puff of 6 octahedra spawns from a shared pool.
- **Wall damage:** a vertex-colour swap plus height steps (the prototype's south wall has a broken, darkened section with rubble), and later 2–3 damage meshes per segment type.
- **Magic:** pale-white is reserved, so shaman spells use a sickly violet or green that never touches `#eef2ff`.

## 8. UI / HUD styling

Chunky carved-wood chips in the palette's wood tones with a 3 px dark outline and a hard 3 px drop "bevel". Text uses a serif face in parchment `#f3e3c0`, and resource icons are flat swatches of the resource's world colour. Wave/phase banners use roof blue by day and drop to `#2c3550` at night, so the HUD dims with the world instead of glaring. It is plain HTML/CSS overlay, so it costs the GPU nothing. The prototype shows a mock.

## 9. Animating hundreds of units

The prototype uses CPU-updated instance matrices, which is fine for 200–300 units. The motion is a hop bob, yaw wobble and an attack rock at the wall line, and each unit's blob and eye glint follow it.

For production at 300+, move this to the vertex shader: per-instance `phase` and `state` attributes, a hop computed as `abs(sin(t*speed+phase))`, and attack and hit tilts. The CPU then writes only position and yaw (a `vec4` per unit), not a full matrix.

No skeletal animation. Units are rigid "toy soldiers" that hop, which fits the diorama look and costs almost nothing. The hero can have 3–4 rigid parts (body, sword arm, shield arm, cape) animated by code.

## 10. Faction differentiation (same rules, different colour and silhouette keys)

- **Humans:** blue roofs, red banners, plaster and timber, square crenellated stone. The hero is blue and gold with a red cape.
- **Elves:** teal/sage roofs (`#5f9a8a`), curved prism roofs (a 5-sided cylinder half), pale-birch wood (`#cdbb94`, kept warm so it stays clearly off-Pale), tall thin towers and leaf-shaped banners. The hero is green with a long bow silhouette.
- **Dwarves:** squat geometry, dark slate (`#5b5f66`) and copper (`#b86b3a`), heavy plinths, brass lanterns with *stronger* glow (warm pools are their visual signature) and an anvil-shaped keep. The hero is broad, with a huge square shield.
- **Enemies:** goblins are lime-olive and small with big ears. Orcs are desaturated grey-green with dark metal and are about twice the goblin's mass. Brutes are bigger orcs with bone accents. Shamans ("Listeners") have hoods and a staff with a violet tip. Sappers carry an orange keg (a readable threat colour). All enemies share pale eyes.

## 11. Readability notes

- Value separation: units are mid-high value on mid-value grass, and the trampled approach ground is browner. Orcs are darker and larger than goblins. The hero is the only saturated blue and has a gold ring.
- At night the pale-eye glints, the warm courtyard and the hero's lantern are the three brightest things on screen, in that priority. Darkness never goes below about 15% value, so the board is still playable.
- Damage is shown by a value drop plus a missing silhouette (broken crenels, lower wall height). It never relies on colour alone.

## 12. Performance (measured in the prototype, SwiftShader, `renderer.info` full frame)

| Scene | Draw calls | Triangles |
|---|---|---|
| Day | **14** | **48.5k** |
| Night | **17** | **49.0k** |

**Breakdown.**
- Terrain + board sides: 6.1k (1 call).
- Merged fort: 6.5k (1 call).
- Pines: 31 × 56 (1 call).
- Oaks: 31 × 80 (1 call).
- Rocks: 16 × 72 (1 call).
- Goblins: 182 × 140 = 25.5k (1 call).
- Orcs: 18 × 172 = 3.1k (1 call).
- Hero: 176 (1 call).
- Blobs: 201 quads (1 call).
- Arrows: 22 × 32 (1 call).
- Particles: 70 × 8 (1 call).
- Ring: 1 call.
- Star: 2 calls.
- Night only: eye glints (200 quads), light pools and the hero lantern, 1 call each.

**Expected GPU cost.**
- Lambert is computed per-fragment. There is no shadow map and no post-processing.
- Overdraw is small: only the blob, pool, glint and halo quads blend.
- On an integrated laptop GPU at 1080p this should sit well under 4 ms per frame. Fill rate is the main cost, with MSAA as the biggest single item. MSAA can be dropped for a 1.25× pixel ratio, because flat shading hides aliasing well.
- CPU cost is about 200 `compose()` calls per frame, roughly 0.1 ms.

**What scales.**
- Draw calls are constant in unit count: one call per unit type, plus one each for blobs and glints.
- Triangles grow by about 0.15k per enemy. 300 enemies plus a full 48×48 map with roughly 500 trees and all buildings comes to about 130–160k triangles and about 25–30 calls, far inside the budget.
- The merged fort must be re-merged when the player builds. Merging per building type with `InstancedMesh`, or per 12×12 chunk, keeps that under 1 ms.

## 13. Production cost (1–2 people)

**Very low.** The whole prototype is about 550 lines of code: one geometry builder, one material and no asset pipeline. A new building is about 20 lines of primitive calls. A new enemy is about 12. Recolouring for factions or damage is a palette change.
- An artist can optionally author pieces in Blender with vertex paint only and export glTF (no UVs). AO baking stays in code.
- Estimate: 2–3 weeks for one person to cover all MVP buildings, 3 heroes, 5 enemy types and the VFX in this style.

## 14. Risks

- **Familiarity.** Thronefall made this look popular, so the game can read as "Thronefall-like". The diorama board, the leaning trees, the lantern pools and the single pale star are what set it apart and must be protected.
- **Merged static geometry needs rebuilding** whenever the player places or destroys something. This needs chunking.
- **Baked AO and lantern glow go stale** when buildings change. Fix: recompute the affected terrain vertices locally (cheap) on building events.
- **No real shadows.** Some players expect cast shadows. The tight static fort shadow map is the fallback.
- **Eye glints are additive quads** and can bloom into noise if 300 enemies overlap. Cap their brightness, or fade glints by depth into the swarm.
- **Very simple units** can look cheap close up in the battle follow-camera. Mitigation: give heroes slightly richer meshes and allow LOD swaps for near units.

## 15. Scores (1–5, honest)

| Criterion | Score | Note |
|---|---|---|
| Performance | **5** | 14–17 calls, ~49k tris, no shadow map, no textures, no post. |
| Readability | **4** | Excellent by day; at night the swarm reads mostly as pale-eye pairs, which is on theme but loses unit-type detail at a distance. |
| Production cost | **5** | Code-only primitives and one material, so a 1-person team can produce it. |
| Distinctiveness | **3** | Charming but close to established low-poly tabletop games; the Pale and lantern pools carry the identity. |
| Theme fit | **4** | High fantasy first (cosy toy fort), cosmic horror second (one wrong star, leaning trees, pale eyes in the dark). |
