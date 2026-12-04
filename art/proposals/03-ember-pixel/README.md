# 03 - Ember Pixel

**Pitch:** Low-poly 3D rendered at a quarter of the screen's pixel count, run through a 27-colour palette with Bayer dithering, and upscaled nearest-neighbour. The result looks like hand-made pixel art but is actually a live 3D scene, and it is the cheapest style on this list for a weak GPU.

Files: `index.html` (prototype, `?night=1` or `#night`, `?px=N` overrides the pixel scale), `night.html` (redirects to `index.html#night` for the screenshot tool), `day.png`, `night.png`.

## Mood references (reference points only)

- **t3ssel8r's 3D pixel-art experiments**: an orthographic camera snapped to the texel grid, depth-edge outlines and a fixed palette. This is the core technique.
- **Octopath Traveler / Eastward**: warm, crafted pixel scenes that hold up at 1080p.
- **Early PS1 strategy games**: flat-shaded low-poly shapes with no texture budget.
- **Classic DOS VGA palette cycling** (Mark Ferrari's "living worlds"): the night palette animates while the geometry stays still.
- Mood: daytime is a warm illuminated-manuscript diorama of red roofs, straw, ember-orange torches and lime goblins. At night the same palette slides toward indigo and teal, shadows slowly breathe violet, and the only white on screen is the star and the eyes of the enemies.

## Palette

Each mode has one palette, stored as a `vec3` uniform array (no texture). Every pixel on screen is one of these colours. HUD colours come from the same set.

**Day (27 entries)**

| Ramp | Hex |
|---|---|
| Ink / shadow (outline) | `#14101c` `#2a2233` `#3e3546` |
| Pine -> grass | `#1d3a2e` `#2e5a3e` `#457a45` `#6a9a4c` `#9cbf5a` |
| Wood / dirt / straw | `#4a3426` `#7a5232` `#a8763f` `#c9a15a` `#e3cf8a` |
| Stone | `#5c5a66` `#8a8790` `#b9b4ad` |
| Roof red -> ember | `#7a2f2a` `#b2493a` `#e0763c` `#ffb84a` |
| Human blue | `#2b4a7a` `#4f7fbf` |
| Goblin lime / orc olive | `#b8c43a` `#6b7a4a` |
| Sky | `#7fa8c9` `#c6dbe0` |
| Cream highlight (deliberately *not* white) | `#f0e2bc` |

**Night (25 entries)**

| Ramp | Hex |
|---|---|
| Ink -> indigo | `#07060d` `#120f1f` `#1c1a33` `#262b4a` |
| **Cycling cold ramp** (shifts toward violet `#6a3b6e` in a travelling wave) | `#2f3d5c` `#3b5468` `#4a6b74` `#5f8a86` |
| Night grass | `#14241f` `#203a30` `#33553f` |
| Wood / stone | `#2c2030` `#4a3442` `#6e5a6e` `#8a7a92` |
| Ember ramp (torches stay warm) | `#5a1f26` `#a33d2e` `#e0763c` `#ffb84a` |
| Torch-lit ground | `#4a2a2e` `#7a4a3a` `#b0603a` |
| Violet / goblin | `#3a2a5a` `#6a3b6e` `#7a8a3a` |

**The Pale: `#f4f6ff`.** This colour is in neither palette. The post pass writes it only when the scene renders an HDR pixel that is brighter than 1.6 and close to colourless (the star, enemy eyes, epic glow), so normal lit geometry can never produce it. That enforces the "pale white nowhere else" rule technically, not by convention.

## Geometry rules

Everything is built from Three.js primitives (Box, Cylinder, Cone, Icosahedron) merged into one vertex-coloured `BufferGeometry` per asset with a tiny merge helper. There are no UVs and no textures. At 240-270 internal lines, detail below roughly 0.1 world units disappears, so polygon counts stay very low.

| Asset class | Budget (tris) | Prototype |
|---|---|---|
| Goblin | 60-100 | ~70 (5 parts) |
| Orc / brute | 100-150 | ~110 |
| Hero | 150-300 | ~250 incl. selection ring |
| Tree | 40-80 | ~60 (trunk + 3 cones) |
| Rock | 20 | icosahedron, detail 0 |
| Building | 50-400 | keep ~400, house ~40 |
| Terrain patch 24x24 | 2 tris per half-tile | ~6.5k for the 37x22 prototype patch |

Rule of thumb: if a feature is smaller than 2 output texels at the battle zoom, model it as a colour instead.

## Materials and shaders

- **One scene material:** `MeshLambertMaterial({ vertexColors: true, flatShading: true })`. Per-instance variation comes from `InstancedMesh.setColorAt`. Effects use `MeshBasicMaterial` (arrows, additive light pools) and `PointsMaterial` (eyes, embers, flames).
- **Render target:** a `WebGLRenderTarget` at `ceil(screen / SCALE) + 2` pixels, `HalfFloatType` for the HDR Pale flag, `NearestFilter`, with a `DepthTexture`. `SCALE` = floor(height / 240), which gives 427x240 at 720p and 480x270 at 1080p.
- **The single full-screen pass** (`ShaderMaterial`) runs at the *low* resolution, into a canvas that is also low resolution. The browser compositor does the upscale for free through CSS `image-rendering: pixelated`. In order, the pass does:
  1. Converts linear to sRGB.
  2. Applies the HDR Pale test.
  3. Draws a 1-texel **depth outline**: if any of the 4 neighbours is at least 0.0045 deeper, the pixel is the edge of a foreground object and is darkened 50%.
  4. At night, applies **fog** (2-octave value noise, drifting west against the wind) and a vignette.
  5. Adds a **4x4 Bayer** offset (spread 0.085 by day, 0.11 at night).
  6. Picks the nearest palette entry with weighted RGB distance.
  7. For pixels with no geometry (depth = 1), draws the sky gradient and the star.

  The cost is about 105k fragments x (5 texture fetches + a 27-entry loop). On any GPU that is negligible.

## Pixel crawl and shimmer

- **Orthographic camera, snapped to the texel grid.** Each frame the camera position is projected onto its own right and up axes, rounded to whole texels, and moved back. Static geometry therefore rasterises to exactly the same pixels every frame, with zero crawl.
- **Smooth panning anyway.** The frame is rendered with a 1-texel margin. The rounding remainder (-0.5 to 0.5 texel) is applied as a whole-device-pixel CSS `translate` of the upscaled canvas, so scrolling moves in 1/3 or 1/4 texel steps without re-rasterising. This is how the t3ssel8r and *Eastward*-style cameras work.
- **World-locked dither.** The Bayer lookup is offset by the camera's integer texel position (`uOff`), so the dither pattern moves with the ground instead of swimming across it.
- **Remaining shimmer** is limited to moving and rotating units, which is expected and reads as animation. If it bothers anyone, units can be quantised to 8-direction facing.
- **Camera rotation and zoom.** Rotation breaks snapping, so keep rotation in 45° or 90° steps with a quick cut or tween. Zoom by changing `SCALE` (2/3/4/6) or the ortho height in whole-texel steps.
- **Perspective follow camera in battle.** This is supported but loses perfect snapping. Recommendation: keep orthographic in both phases and use a closer ortho height in battle. That suits this style better and removes a projection switch.

## Lighting and shadows

There is one `DirectionalLight` (the only shadow caster, `BasicShadowMap`, 1024², bias -0.0015) plus one `HemisphereLight`. A 1k hard shadow map is already sharper than the output, and hard edges look correct after quantisation. Lambert gradients turn into 2-3 dithered palette bands, which gives a hand-painted ramp at no extra cost.

**Night (wrong on purpose):** the moonlight comes from the *south*, so wall and tree shadows point north, **toward the star**, as the theme doc's "wall shadows toward the star" asks. Torches are *not* lights. Each one is an additive, vertex-coloured disc (one `InstancedMesh`) plus a 2-texel HDR flame point. The palette pass turns the soft disc into dithered ember rings.

## Fog, night and The Pale

- **The Pale** is drawn in the post pass at the projected screen position of a fixed world point in the north sky: a 1-texel core, a 5-texel cross at night, and a dithered halo. It "breathes" slowly (`uStarPulse`). Because the camera is orthographic and texel-snapped, the star never sub-pixel jitters.
- **Palette shifting (the night eeriness):** each frame the 4-entry cold ramp is lerped toward violet in a travelling sine wave. This is classic palette cycling: shadows and fog slowly pulse colour while the geometry stays still. It costs 4 `Vector3` writes per frame.
- **Enemy eyes:** one `Points` draw per enemy class. Goblins get exactly 1 output texel and orcs 2. Eyes are HDR white, so they map to Pale. At night the swarm becomes dark silhouettes with pale pinprick eyes, which is the strongest image in this proposal.
- **Fog:** dithered banks that crawl west while the banner and wind blow east. Rendered in the post pass, so it adds no draw calls or transparency.
- **Trees lean 8-12° toward the star.** The angle is baked into the instance matrices.

## VFX approach

All VFX are `Points` (1-3 texels) and tiny `InstancedMesh` primitives. Quantisation makes each one look like hand-placed pixels.

- **Arrows:** instanced 12-tri boxes on ballistic arcs.
- **Embers and sparks:** one 90-point buffer with HDR vertex colours that cool down the ember ramp.
- **Damage:** flash the instance colour to `#ffb84a` for one frame. The palette guarantees it reads.
- **Death:** a 4-6 point burst plus the corpse instance sinking.
- **Spells / epic boons:** HDR white points, which become Pale. This is the only legitimate use of white besides the star and eyes.

Transparency is not needed anywhere: dither replaces alpha.

## UI / HUD

The HUD is **plain DOM at native resolution**, so text stays perfectly crisp and is never dithered. Panels use palette colours:

- Ink `#14101c` background with a 3 px wood border, a 1 px inner highlight and a hard drop shadow.
- Monospace bold text (a bitmap pixel font in production) at integer sizes.
- Health and mana bars with a hard top/bottom bevel.
- At night, borders switch to indigo/teal and the wave title turns Pale.

World-space UI (health bars, build ghost, range rings) should be drawn into the low-res frame so it shares the pixel grid. Mixing native-res and low-res elements *inside* the world looks wrong.

## Animation for hundreds of units

Animation is CPU-driven `InstancedMesh` matrices: a bob, a waddle roll, a facing turn and a squash on attack. The 200 matrices update in well under 0.1 ms. At 4-6 output texels tall, a goblin does not need skeletal animation; a 2-frame bob reads as walking. To go further, add a vertex-shader leg swing keyed on `gl_InstanceID` and keep the CPU at one matrix per unit. No skinned meshes and no animation mixers.

## Faction differentiation

- **Humans:** blue and gold, red tile roofs, square stone keep and towers.
- **Elves:** teal and cream, tall thin cone spires, leaf-green banners. This needs 2 extra palette entries (`#3f8f7f`, `#d8e8c0`).
- **Dwarves:** dark stone with ember-orange forge glow, squat hexagonal shapes, brass `#c9a15a` trims.

Silhouette rules are as important as colour: Humans are square, Elves are vertical, Dwarves are wide.

## Readability

- The 1-texel depth outline separates every unit from the ground at any zoom.
- Palette ramps are chosen so that enemies (lime skin, rust rags) never sit on the same entry as grass.
- The hero is 1.6x scale with a gold ring.
- Night stays playable through pale eyes, warm torch pools on the wall line and the outline.
- **Weakness:** grass dither is busy at 1/3 scale. Lower the grass ramp spread (per-material dither masks are possible via the alpha channel) if playtests find the swarm hard to count.

## Performance (measured from the prototype)

| Metric | Day | Night |
|---|---|---|
| Draw calls (shadow pass + scene + post, `info.autoReset = false`) | **20** | **20** |
| Triangles (incl. shadow pass re-draw of casters) | **43,290** | **43,290** |
| Internal resolution at 1280x720 | 427x240 (x3) | 427x240 (x3) |
| Textures | 0 (plus the RT and depth) | 0 |
| SwiftShader (CPU rasteriser) fps, x3 | 49 | 52 |
| SwiftShader fps, same scene at `?px=1` (native) | 12 | 12 |

- **Draw-call breakdown:** 6 shadow casters (fort, trees, rocks, hero, goblins, orcs), 13 scene draws and 1 post draw. Adding enemy types or buildings adds about 1-2 calls each; 300 enemies costs the same calls as 200.
- **Fill rate is where this style wins.** At 1080p with x4 scale the GPU shades 482x272 ≈ 131k pixels instead of 2.07M, **about 16x fewer fragments** for the scene, the shadow-receiving Lambert and the post pass. The software-GL test shows a **4x speed-up** even with an identical CPU and draw cost. Integrated GPUs are almost always fill-rate and bandwidth bound at 1080p, so this style should hold 60 fps on very old iGPUs (Intel UHD 620 class), with headroom for a 1k shadow map.
- **What scales:**
  - Vertex count, which stays tiny.
  - CPU instance updates, linear in unit count (~0.1 ms per 300).
  - The shadow map, a fixed cost.
  - Resolution, which almost does not matter: 4K at x8 has the same internal size.
- **Not measured:** real iGPU hardware.

## Production cost (1-2 people)

**Lowest of all options.**

- There are no textures, UVs, normal maps or skinning. Every asset is 5-15 primitives in code, or a few minutes of flat-colour Blender low-poly exported with vertex colours.
- The pixel look hides imprecision, so "good enough" models look intentional.
- The main tuning work is the palette, about 2 days to get ramps right for each faction and biome.
- Engine work is roughly 1 day: the post pass, camera snapping and the CSS upscale, all already done in the prototype.

## Risks

- **Taste:** some players read pixel art as "retro/cheap". The style also caps fine detail, so small UI-like world elements (trap types, damage numbers) must be designed for 4-6 texel sizes.
- **Camera constraints:** ortho, fixed or 45°-step rotation, integer zoom steps. A free-orbiting perspective battle camera fights the style.
- **Dither noise** on large flat areas can read as grain. Mitigate with a per-material dither strength stored in RT alpha.
- **HalfFloat render target:** needs `EXT_color_buffer_half_float`. If it is missing, fall back to `UnsignedByte` and flag Pale through RT alpha instead of HDR.
- **Screenshot and marketing scaling:** always show it at integer scale.

## Scores (1-5)

| Criterion | Score | Why |
|---|---|---|
| Performance | **5** | ~16x fewer fragments, 20 calls, 43k tris, 0 textures, one cheap low-res pass |
| Readability | **4** | Outlines and palette discipline are excellent; grass dither and tiny units cost a point |
| Production cost | **5** | Primitives plus vertex colours; the style forgives everything |
| Distinctiveness | **5** | 3D pixel art with palette-cycling nights is rare in browser games and very recognisable |
| Theme fit | **4** | A 1-texel Pale star, pale-pinprick eyes, shadows toward the star and a crawling violet palette land the horror well; the high-fantasy warmth is slightly "retro" rather than "epic" |
