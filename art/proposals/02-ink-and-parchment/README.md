# 02 — Ink & Parchment

**Pitch:** the war is drawn on an old illuminated map. Cel-shaded models with bold sepia ink outlines and woodcut hatching sit on a parchment-coloured world. The only pure white is the star nobody drew.

Files: `index.html` (prototype; `?night=1` or `#night` for night, `?outline=0` to switch off outlines, `?cam=hero` or `#hero` for the close battle camera), `night.html` (the same scene with `window.NIGHT=true`, used for the screenshot), `day.png`, `night.png`, `hero.png` (battle-camera close-up, day).

## Mood references (described, not copied)
- **Medieval illuminated maps and woodcut chronicles.** Flat earth tones, ink contour lines and parallel-line hatching for shade. Marginal stars and suns are drawn as small symbols.
- **Storybook cel shading** as in *The Legend of Zelda: The Wind Waker*, *Ni no Kuni*, *Okami* (ink weight) and *Darkest Dungeon* (heavy ink, muted palette). Only the cheap parts of these are used: a 3-step ramp and a hull outline.
- **Board-game miniatures on a printed map** (*Gloomhaven*, *Root*). The 24×24 patch reads as a map sheet lying on a desk. Its edge has an inked border line.
- The horror comes from **restraint**: a warm, cosy, hand-drawn world with one cold white thing in it that the artist did not draw.

## Palette
Sepia ink replaces black. The world sits in the 25–85% value range, so the only 100% white is The Pale (the star, the eyes of changed enemies, and later epic boon glow).

| Role | Day | Night | Notes |
|---|---|---|---|
| Ink (outlines, hatching) | `#2b2118` | `#0b0d16` | never pure black |
| Map margin / sky | `#cdb98f` | `#141826` | background and fog base (day fog `#d3c196`) |
| Parchment UI | `#e9dcbc` | `#2a2f40` | HUD panels |
| Grass / grass dark | `#a3a777` / `#8b9466` | ramp + cold ambient | vertex colours |
| Road / earth / wheat | `#bfa57a` / `#8a6a44` / `#c9a85a` | | |
| Stone / stone dark | `#a59a86` / `#857b69` | | |
| Plaster / thatch / wood | `#d8c9a2` / `#a9844a` / `#6e4c30` | | plaster is the lightest non-Pale colour |
| Pine / pine light / bark | `#55664a` / `#6f7f57` / `#5a4330` | | |
| Goblin / head / rag | `#7f8c4a` / `#8f9a55` / `#5c4630` | | |
| Orc / head / iron | `#5d6b3e` / `#6b7746` / `#55575c` | | |
| Humans (madder red, gold) | `#8e3b2e`, `#b8923e` | | |
| Elves (verdigris, pale gold) | `#4f7a6a`, `#c2a95e` | | proposed |
| Dwarves (lapis, bronze) | `#3e5378`, `#9a6b3a` | | proposed |
| Torch / fire | `#e39a3b` | glow pool `#7a4a1c` additive | |
| Ambient / key light | `#cbb58c` 1.35 / `#fff0d2` 2.5 | `#4a5a86` 1.15 / `#c9d6f2` 1.35 | |
| **The Pale** | **`#ffffff`** | **`#ffffff`** + halo | star, enemy eyes, epic glow only |

## Geometry rules
Everything is built from code primitives (box, cylinder, cone, low sphere, icosahedron) and merged with vertex colours. No UVs and no textures.

| Asset class | Tris (body) | + hull | Notes |
|---|---|---|---|
| Goblin | 120 | 120 | 6–7 primitives; aim for ≤ 100 in production |
| Orc / brute | 164 | 164 | silhouette shows the class: shoulders, club |
| Hero | 256 | 244 | about 2× an orc, plus a gold ring under it |
| Tree (pine) | 62 | 62 | 3 cones + trunk; leans north toward the star (shear in the geometry) |
| Rock | 20 | 20 | flat-shaded icosahedron |
| Building | 50–400 | ≈ same | crenels are the main cost: each wall stretch has 8–12 cubes |
| Whole fort (merged) | 1,380 | 1,352 | 1 draw + 1 outline draw |
| Ground (24×24, 48 seg) | 4,608 | — | no outline; the slab under the map carries the border line |

Rules: keep silhouettes chunky, use no parts thinner than about 0.05 units (thinner parts look like solid ink), and use 5–8 radial segments. Faceting is part of the woodcut look.

## Materials and shaders
1. **`MeshToonMaterial`** with `vertexColors:true` and `gradientMap` set to a 3×1 `DataTexture` (values 70/165/255, `NearestFilter`). This is the project's only texture. Per-instance tint uses `InstancedMesh.setColorAt` (it multiplies the vertex colour).
2. **Ink patch** added with `onBeforeCompile` (about 10 lines of GLSL in `opaque_fragment`). It computes `lit = luminance(outgoingLight) / luminance(albedo)`, then:
   - applies diagonal hatching in screen space where `lit < uHatch`;
   - applies cross-hatching where `lit < uCross`;
   - adds ±3.5% paper grain from a hash of `gl_FragCoord`.

   Hatching therefore appears only in shadow and in the darkest ramp band. The look is woodcut shading, not a texture pasted on top. Thresholds are uniforms shared by all materials, so night is a 2-number change.
3. **Ground variant**: the same material plus a world-space build grid drawn into `diffuseColor`. It is a darker ink line inside the fort and fainter outside.
4. **Outlines: inverted hull** in a tiny `ShaderMaterial` with `side: BackSide`. It extrudes each vertex along a **smoothed normal**. Each part's hull is `mergeVertices`'d and recomputed, which closes the cracks at the corners of boxes. The vertex shader multiplies by `instanceMatrix` under `#ifdef USE_INSTANCING`, so **the same material outlines plain Meshes and InstancedMeshes**. The outline InstancedMesh **shares the body's `instanceMatrix` buffer** (`ol.instanceMatrix = mesh.instanceMatrix`), so outlines add no CPU cost and no extra buffer upload. The extrusion happens in world space after the instance transform, so instance scale does not change line weight. The width is scaled by `clamp(dist/30, 0.55, 1)`, which keeps it roughly constant on screen in both the build camera and the close battle camera. Fog is supported through `UniformsLib.fog`.
5. **Unlit extras**:
   - eyes: `MeshBasicMaterial`, instanced, sharing the enemy matrix buffer;
   - arrows: an ink-coloured instanced box;
   - particles: 1 `Points` draw drawing ink-diamond flecks (fire-coloured at night);
   - torch light pools: additive instanced circles. There are no real point lights.

## Lighting and shadows
There is 1 `AmbientLight` and 1 `DirectionalLight`. The directional light is the only shadow caster, using `BasicShadowMap` at 2048². Unfiltered shadow edges look like cut ink and are the cheapest option. Shadow areas automatically receive hatching.
- **Day:** the sun always comes from the south, so **every shadow points north, toward The Pale**. This is the "wall shadows toward the star" line from the theme doc, applied by default.
- **Night:** the key light *is* The Pale. It is cold and comes from the north, so the shadows flee south. Ambient turns ink-blue.

## Fog, night and The Pale
- Linear `THREE.Fog`. By day it fades distant terrain into the map margin like faded ink. At night it fades into `#141826`.
- **Hollow Fog** (night modifier): about 10 soft instanced wisps (1 draw, alpha). They drift **west, against the banner**, which streams east with the wind.
- **The Pale** is a 4-point `ShapeGeometry` star plus one halo quad (`ShaderMaterial` radial falloff, no texture), costing 2 draws.
  - *Build camera:* the steep tilt never shows the real sky, so the star is placed beyond the map's north-east corner. It reads like a star drawn in the margin of the map, never labelled. By day it carries a thin ink ring like a margin illumination. At night it gets an additive glow.
  - *Battle camera:* the star sits in the real northern sky (see `hero.png`).
- **Pale eyes:** two tiny boxes per enemy, `#ffffff`, unlit and untouched by fog. At night they are scaled 1.5× and get an additive point halo (1 `Points` draw for all 200), so the swarm reads as a field of small white eyes.

## VFX
Everything is ink-first. There are flecks, short ink-dash arrows, hit diamonds, and stamped smoke rings (planned: instanced ring quads). Fire is the only saturated warm effect. Damage is shown with ink, not light:
- a flash to the `#2b2118` silhouette for 1 frame (uniform per instance via `instanceColor`);
- a cross-hatch overlay on damaged walls (a per-vertex "damage" attribute that lowers `lit`).

There is no bloom. The night glow comes from additive sprites, so the whole style needs **zero post-processing passes**.

## UI and HUD
- Parchment panels (`#e9dcbc`) with 2 px ink borders and hard 3 px offset shadows (no blur).
- Small-caps serif text (Georgia or an IM Fell-style web font) and madder-red numerals.
- Icons drawn as 1-colour ink glyphs.
- The night HUD inverts to slate with parchment text. Pale white is used in the HUD only for the star icon and epic boons.

## Animation for hundreds of units
- All enemies of a type are one `InstancedMesh`, rebuilt from compose() each frame (200 matrices cost well under 0.5 ms of JS). The outline and eyes reuse the same buffer.
- Walk is a bob plus a yaw wiggle, with a random phase per unit. Attacks are a short forward lunge.
- Death: scale the matrix to a squashed 1.2×0.1×1.2 ink blot for 0.3 s, then swap the instance out.
- Vertex-shader skeletal-lite animation (swinging arms by vertex height) can come later. No skinning and no mixers.

## Faction differentiation
Each faction gets an ink colour pair on roofs, banners and tabards, and a **silhouette language**:
- **Humans:** madder red and gold, square keeps, pyramid roofs.
- **Elves:** verdigris and pale gold, tall thin cones, curved leaf-shaped roofs (lathe), lighter line weight (0.035).
- **Dwarves:** lapis and bronze, low wide stone, flat crenellated roofs, a heavier line weight (0.07).

Heroes get a gold ground ring and are about 2× an orc's triangle count.

## Readability
- Outlines separate every unit from the ground at top-down zoom. Goblins read as olive dots with ink rims and orcs as grey-shouldered bulks.
- Hatching sits only in shadow, so lit surfaces stay flat and readable.
- Night keeps the ramp's mid band visible: hatching thresholds drop from 0.62 to 0.26, otherwise the scene becomes a grey screen of hatching.
- The pale eyes are the main night cue.
- Risk: dark-green enemies on dark night grass have low contrast. The proposed mitigation is a +10% value lift on enemy vertex colours at night, using the same `instanceColor`.

## Performance (measured in the prototype, 1280×720, `renderer.info` with `autoReset`, full frame including the shadow pass)
| Scene | Draw calls | Triangles |
|---|---|---|
| Day, outlines on | **29** | **102,688** |
| Night, outlines on (+torches, wisps, eye halos) | **33** | **102,888** |
| Day, outlines off | 22 | 71,712 |
| Night, outlines off | 26 | 71,912 |

Breakdown, day:
- main pass: about 70.6k triangles;
- shadow pass: about 31k triangles, from 6 caster draws. Outline hulls do not cast shadows;
- goblins: 180 × 120 = 21.6k body + 21.6k hull + 21.6k shadow, about 63% of all triangles.

**Outline cost:** +7 draw calls (one per outlined batch, never per object, thanks to merging and instancing) and +31k triangles (+44% of the main pass). Fragment cost is small: hulls are back faces and mostly fail the depth test. Policy: outlines on units, hero, fort (merged), trees and rocks; **no outlines** on ground, crops, projectiles, particles and decals. Two scaling levers:
- drop rock outlines or goblin hulls at the far LOD;
- use a 60-triangle goblin hull, made by decimating the hull instead of copying the body.

**Scaling to about 300 enemies:** roughly 300 × (120 + 120 + 120) ≈ 108k triangles for enemies, about 140k in total, with draw calls unchanged at about 30. Both stay well within the 150-call and 300k-triangle budgets.

**GPU cost:** toon shading costs about as much as Lambert, plus about 10 ALU operations for hatching and grain. One 2048² basic shadow map. No post-processing, one texture. Expected to hold 60 fps comfortably on integrated GPUs. Fill rate is dominated by the ground, and the shadow pass is the biggest single cost. These are SwiftShader measurements only, not timings on real hardware. Profiling on an Intel Iris Xe laptop is the first follow-up.

What scales: instance count (linear in triangles, flat in draw calls), shadow map size, and outline count, which is per batch, not per object.

## Production cost (1–2 people)
- **Low.** All assets so far are code primitives with vertex colours. A new enemy is about 15 lines of builder calls. There is no texturing, no UV unwrapping and no rigging.
- The shader work is done and small: one `onBeforeCompile` patch and one outline material.
- Blender models also work: export with vertex colours, then run the `hull()` helper on the loaded geometry.
- Estimate: style foundations 2–3 days, then about 0.5 day per building type and 0.5–1 day per unit type including its animation.

## Risks
- **Screen-space hatching and grain "swim":** they stick to the screen, not the surface, when the camera moves. This is fine with the fixed build camera and noticeable in the follow camera. Mitigation: anchor the pattern to world xz for horizontal surfaces, or accept it as a "printed" effect.
- **Hull artefacts:** thin or open geometry such as planes and the 0.04-thick cape can poke through, and concave parts can show inner lines. Keep parts closed and chunky.
- Inverted hulls **double vertex work** for the swarm. If enemy counts grow far beyond 300, reduce goblin hulls first.
- **Night contrast** needs per-modifier tuning: hatching thresholds and enemy value lift.
- The style is distinctive but **warm and cosy**. Cosmic horror depends almost entirely on The Pale's white and on the cold night light.

## Scores (1–5, honest)
| Criterion | Score | Why |
|---|---|---|
| Performance | **4** | 29–33 calls, about 103k triangles, 1 texture, no post-processing. Outlines cost +44% triangles |
| Readability | **4** | ink rims make units and walls pop by day; night enemies are a little dark, and the eyes rescue them |
| Production cost | **5** | primitives plus vertex colours plus two small shaders; easy for 1–2 people |
| Distinctiveness | **4** | the hatched woodcut on parchment is uncommon in browser tower-defense games, but toon-plus-outline as a family is familiar |
| Theme fit | **4** | the map-margin star and the "only white" rule land well; the base mood is fantasy-cosy more than eerie |
