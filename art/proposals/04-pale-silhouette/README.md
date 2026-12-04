# 04 — Pale Silhouette

**Pitch:** a near-monochrome world painted by fog and a single star: silhouettes in value, not detail. The colour drains out of the land toward the north, and the horde is a dark mass with pale eyes.

![day](day.png)
![night](night.png)

Prototype: `index.html` (day), `index.html?night=1` / `#night`, or `night.html` (identical file with `window.NIGHT=true`).

---

## Mood references (reference points only)

- **Limbo / Inside**: the depth ladder. Foreground is darkest, each layer back gets paler until it becomes the sky. Shapes are read by outline, not by texture.
- **Alto's Odyssey (night)**: a sky gradient that is the fog, a flat-colour world and one luminous accent.
- **Darkwood**: the dread of a treeline at night and the "something is there" feeling, but without gore.
- **Northgard / Bad North**: proof that a strategy game can be very reductive and still read at top-down zoom. We borrow the clear separation between ground, buildings and units.

Day should feel like a cool autumn high-fantasy morning: olive meadows, warm timber, red banners. The north of the map is visibly greyer and foggier (the Pale "drains" it), and the star is a faint dot even in daylight. Night is moonlit navy. The horde turns into black cut-outs with pin-prick white eyes, and the only warm light comes from braziers, windows and arrows.

## Palette

All colours are tints multiplied by a time-of-day light rig, so the same asset colours serve day and night.

| Role | Hex | Notes |
|---|---|---|
| Grass A / B | `#7d8352` / `#6c7448` | low-frequency vertex-colour mottling |
| Road / dirt | `#9a8866` | approach path, enemies walk on the lightest ground (contrast) |
| Fort yard | `#8b8064` | |
| Stone / dark stone | `#8a847a` / `#5d5a55` | walls, plinths, posts |
| Slate roofs | `#3b3a3c` | the darkest *friendly* value |
| Timber / thatch | `#5e4c3b` / `#8f7a52` | |
| Field soil / crop | `#4a3c2e` / `#b59a4e` | |
| Pine / trunk | `#34443a` / `#2b2622` | |
| **Humans** accent | `#a33a32` | madder red: banners, tabard, cape, hero ring |
| **Elves** accent | `#5d8f6e` | pale jade |
| **Dwarves** accent | `#bf8a3c` | brass |
| Goblin / dark | `#262d25` / `#171b17` | near-black, green cast |
| Orc / dark | `#27231f` / `#171412` | near-black, brown cast |
| Warm light | `#ffb25a` | braziers, windows, arrow slits (glow only at night) |
| Projectiles | `#e3b867` | unlit, readable day and night |
| **Pale** | `#f2f5ff` | star, enemy eyes, epic glow. **Nowhere else.** |
| Day fog / sky (bottom → mid → top) | `#c7c4ae` → `#cdd0c6` → `#bfc8d0` | |
| Day sun / rim | `#fff0d2` / `#f0e2c2` | |
| Night fog / sky (bottom → mid → top) | `#1b2232` → `#222b3e` → `#0b0e17` | |
| Night moon (from the Pale) / rim | `#92a6cc` / `#b9c8e8` | the rim is cold blue-grey, never Pale white |

## Geometry rules

Everything is built from primitives in code (box, cylinder, cone, icosahedron). The geometry is non-indexed and flat-faceted, and each vertex carries `color` and `aGlow`. There is no UV and no texture.

| Asset class | Budget (tris) | Prototype |
|---|---|---|
| Swarm enemy (goblin, sapper) | ≤ 150 | goblin 134 |
| Big enemy (orc, brute, shaman) | ≤ 300 | orc 144 |
| Hero | ≤ 600 | captain 256 (incl. selection ring) |
| Tree | ≤ 80 | pine 56 (trunk + 3 cones) |
| Rock / resource node | ≤ 40 | 20 |
| Building | ≤ 600 each | whole fort (walls, gate, 2 towers, keep, 2 houses, field, traps) 2,220 |
| Terrain | ≤ 12k | 84×60 grid = 10,080 |

Silhouette is the design tool. Each class needs one unmistakable outline seen from 55° above: goblins have **long horizontal ears plus a spear**, orcs are **wide shoulder blocks**, the hero has a **red ring, cape and raised sword**, pines are **stacked cones that lean north**, and towers are **cylinder plus cone with a banner**. Avoid detail smaller than about 0.1 tile, because fog and distance will erase it.

## Materials / shaders

One `THREE.ShaderMaterial` (`worldMat`) covers all opaque geometry: terrain, fort, trees, rocks, hero and enemies. A second instance with `defines: {UNIT:1}` shares the same uniforms object. There are no lights in the scene at all: lighting is computed in the shader.

- **Hemisphere ambient:** `mix(ground, sky, n.y*.5+.5)`.
- **Two-tone key:** `smoothstep(-.02,.22, dot(n, keyDir))`. Day uses a warm sun from the south-east. Night uses cold "moonlight" coming *from the Pale* in the north.
- **Moonlight rim:** fresnel `pow(1-n·v, 2.6)`, weighted toward normals that face the star. This gives every unit a cold edge on its star side, which is what keeps black enemies readable on dark ground.
- **North desaturation:** luminance mix driven by world `z`. Day 0.72, night 0.35.
- **Glow channel** (vertex attribute `aGlow`, so no extra material or draw call):
  - `0` lit
  - `(0, .45]` unlit team accent (banners, hero ring, arrows)
  - `(.45, .9)` warm light (off by day, ×2.2 at night, partly fog-immune)
  - `≥ .9` **Pale** (eyes): always emissive, ×2.6 at night, 80% fog-immune
- **Fog = sky:** the fog colour is the **screen-space sky gradient** (`skyFog(gl_FragCoord.y/res.y)`). The background full-screen triangle uses the same function, so anything that fogs out blends seamlessly into the sky behind it.
- **Fog factor:** the maximum of:
  - distance fog (smoothstep)
  - height fog (`exp(-(y)*falloff)*density`) with an animated sine-noise term that drifts against the wind
  - extra north fog
  - a world-edge fade

  Height fog is capped at 0.92, and `UNIT` halves the fog on gameplay actors, so the horde always punches through.
- `vertexColors × instanceColor` give per-instance brightness variation. Eyes ignore `instanceColor`.
- The **sky and Pale** are one full-screen triangle (`depthTest:false`, `renderOrder:-10`) that draws the gradient, the star core, an exponential halo and a 4-point flare. The star costs no draw call of its own and stays fixed in the sky, as the lore requires. In the real game, project the star's direction to the screen and clamp it into the top band, so it stays in view in the build camera and rises properly in the battle camera.

## Lighting & shadows

- **No shadow maps** and no `Light` objects.
- **Contact blobs:** one `InstancedMesh` of quads with a radial-alpha shader covers every unit, tree and building (about 280 instances, 1 call). Opacity is 0.30 by day and 0.50 at night.
- Shape is carried by the two-tone key, the hemisphere term and the rim. Facets from flat normals give the hand-cut, papercraft quality.

## Fog / night / Pale treatment

- **Night** swaps one uniform set: sky gradient, hemisphere, key, rim, fog density, desaturation and glow strengths. There is no separate asset set.
- **Pale eyes** are geometry inside the enemy mesh, so they are always in sync with the bob animation. At night they get ×2.6 emissive plus a **halo pass**: one `THREE.Points`, additive, with a soft disc per enemy and positions refreshed from the same simulation loop.
- **"Hollow Fog" wave modifier:** raise `uFog.z` (height density) and `uNorth.x`, and lower `fogFar`. The `UNIT` fog cap keeps the horde readable.
- **"Trees grow toward the star":** every tree instance is tilted 0.1–0.24 rad toward −z.
- **"Fog moves against the wind":** the height-fog noise drifts and the Pale motes travel north-east while banners and embers would follow the wind.

## VFX approach

- **Particles:** one `THREE.Points` draw with a GPU-animated vertex shader (per-point kind/seed/speed in `aux`) and additive soft discs. There are three behaviours in a single buffer:
  - Pale motes drifting against the wind
  - impact sparks at the traps
  - brazier embers
- **Arrows:** one `InstancedMesh` of unlit warm streaks on parabolic arcs, which read on both day and night ground.
- **Future effects** (hit flash, death "whisper" puff, epic boon glow) should go in the same `Points` buffer as new `kind` values, or in a per-instance `instanceColor` flash on the enemy itself. Rule: **effects = light and value, never extra geometry detail.**

## UI / HUD

- Serif small caps with wide tracking. Ink is charcoal by day and moon-grey (`#c4cee4`) at night.
- No panels with gradients. UI sits on thin rules or translucent fog-coloured cards.
- Only the faction accent and the Pale may be saturated or bright in the UI.
- Health bars are flat, 2px high, in the team accent. Enemy health bars are pale-on-dark and appear only when damaged.
- Icons are solid silhouettes. The minimap is a two-tone value map.

## Animation for hundreds of units

The prototype animates on the CPU: per-instance matrix updates for 208 enemies, 208 blobs and 208 halos, including the hop-bob and waddle-roll. This costs roughly 0.1–0.2 ms per frame in JS at 300 units. Uploading three instance buffers per frame is trivial.

If it becomes necessary, move the bob/roll into the vertex shader. Use a per-instance phase attribute and keep the CPU work to positions only. There is no skinning: silhouettes read as moving from hop, roll and weapon tilt alone, which suits the style. Death can be a 0.3 s scale-to-flat plus a Pale mote burst.

## Faction differentiation

Each faction has the same value structure and only **one accent hue**, plus a shape language:

- **Humans (red):** square towers with conical slate roofs, tabards and capes, banners on poles.
- **Elves (pale jade):** tall slender spires and drooping leaf-shaped roofs, cloaks and long bows. Their buildings sit lighter in value (pale timber).
- **Dwarves (brass):** low, wide, stepped stone with flat roofs, square shields and horned helms. They are the darkest friendly value, which works well with brass highlights in the warm-glow channel.

The accent also tints the hero's ground ring, the HUD and the projectile colour of that faction's towers.

## Readability notes

- **Value hierarchy (day):**
  - sky/fog (lightest)
  - ground and road
  - walls
  - roofs and trees
  - enemies (darkest)
- **Value hierarchy (night):** the same order shifted down. Enemies are still darkest, but outlined by the cold rim and marked by eyes.
- Enemies walk on the lightest ground (the dirt approach), which maximises contrast.
- Gameplay actors get half fog, so a Hollow Fog wave thins the world but not the horde.
- The hero's unlit red ring is the single most saturated mark in the scene, so you find your hero in under a second.
- **Risk:** at night a dense clump becomes one black mass. The eyes give the count and the halos give the density. Damage flash should use `instanceColor` (a brief lighten), not red.

## PERFORMANCE (measured in the prototype)

Measured with `renderer.info`, full frame, SwiftShader:

| | Draw calls | Triangles |
|---|---|---|
| Day | **11** | **45,445** |
| Night | **12** (+ eye-halo points) | **45,445** |

**Call list:**
1. sky/Pale
2. terrain
3. fort (merged)
4. trees (inst.)
5. rocks (inst.)
6. hero
7. goblins (inst.)
8. orcs (inst.)
9. blobs (inst.)
10. arrows (inst.)
11. particles
12. halos (night only)

**Triangle breakdown:**
- goblins 186 × 134 ≈ 24.9k
- terrain 10.1k
- trees 3.6k
- orcs 3.2k
- fort 2.2k
- the rest under 1k

**Expected GPU cost:**
- **Fragment work** dominates. One full-screen sky pass, plus a short world shader (~40 ALU ops: one `pow`, two `exp`, two `sin`, and no texture fetches) with no overdraw-heavy transparency except small additive points and blob quads.
- **Post-processing:** none.
- **Shadow pass:** none.
- **Textures:** none.
- **Expected frame time:** around 2–4 ms on an Intel Iris Xe class iGPU at 1080p. MSAA ×4 is the largest single cost; FXAA is not needed because silhouettes are large.

**What scales:**
- **Enemies:** +134 tris and 0 calls each. 300 enemies ≈ 40k tris. Each new enemy *type* is +1 call (brute, shaman and sapper make about 15 calls total).
- **Buildings:** merge per chunk or rebuild the fort mesh on placement, for 1 call. Alternatively use one `InstancedMesh` per building type, for about 10 calls.
- **48×48 map:** chunk the terrain into four meshes for frustum culling. Forest of about 400 trees in one instanced call is about 22k tris.

Headroom against the brief: about 7× on calls and about 6× on triangles.

## Production cost (1–2 people)

**Low.** Every asset is about 10–15 lines of `part()` calls, and nothing needs UVs, textures, rigging or baking. A new enemy takes about an hour and a building about 1–2 hours. The style tolerates crude geometry because fog and silhouette do the work.

The cost is concentrated in **one shader and one uniform rig per time-of-day/weather state**. That is roughly 2–3 days to productionise, plus tuning of fog curves per camera (build camera vs battle follow camera). Tooling optional: a tiny in-game "rig tweaker" panel for the uniforms.

## Risks

- **Monotony.** A reductive palette can feel drab over a long run. Mitigate by varying the time-of-day rig per wave (dawn, overcast, dusk, Pale night) and by keeping the warm and accent lights.
- **Night clumps.** Black horde on navy ground needs the rim and eyes to work, so tune them for the battle camera too.
- **The Pale vs UI whites.** Discipline is needed so the reserved pale white does not leak into UI or VFX.
- **Fog tuning per camera.** The follow camera is closer and lower, so distance fog must be re-tuned (two presets).
- **Sky in the build camera.** At a 55° tilt the real horizon is off-screen. The prototype fakes a "world ends in fog" band with the star above it, which needs a deliberate camera/terrain-edge design in the real game.
- **Flat-shaded look** may read as "generic low-poly" by day if the fog and desaturation are tuned too weak. The style lives or dies on the fog values.

## Scores (1–5, honest)

| Criterion | Score | Why |
|---|---|---|
| Performance | **5** | 11–12 calls, 45k tris, no textures, no shadows, no post |
| Readability | **4** | strong value hierarchy and eyes at night; dense night clumps and fog waves need care |
| Production cost | **5** | primitives in code plus one shader; no art pipeline |
| Distinctiveness | **4** | fog-as-sky and the drained north are memorable; daytime alone is close to "tasteful low-poly" |
| Theme fit | **5** | the Pale literally lights the night, drains the north, bends the trees and owns the only white |
