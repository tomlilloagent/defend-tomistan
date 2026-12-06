# Section 11: Art Direction

The game's visual style is **Lantern Diorama**: a hand-painted tabletop fort of flat-shaded low-poly shapes, lit at night by small pools of lantern light under a single star that should not be there. This section is binding for all in-game art. The setting is the late-Roman frontier against a migrating Gothic-style horde (`10-narrative-and-theme.md`). Rendering budgets and the asset pipeline are in `09-technical-plan.md` (§1.5 budgets, §4 rendering, §11 assets). The reference prototype is in `art/prototype/`.

| Day (building) | Night (ordinary, moonlit) | Night (Clear Sky) |
|---|---|---|
| ![Day](../art/prototype/day.png) | ![Night](../art/prototype/night.png) | ![Clear Sky](../art/prototype/clear.png) |

**The test scene.** A late-Roman castellum on a 24×24 tile board, about 208 goblins, orcs and wolf riders coming up the imperial road from a wagon-laager, 10 soldiers on the wall walk and the hero holding the gate. Measured with `renderer.info` over a full frame in headless software GL: **17 draw calls and 61.5k triangles by day, 20 calls and 62.0k triangles at night.** The budgets are 150 calls and 400k triangles.

Two further rules of the style: the star is the key light on Clear Sky nights, and the north of the map drains of colour.

---

## 1. Pillars

1. **A toy fort worth defending.** The world is a hand-painted tabletop diorama: chunky flat-shaded low-poly shapes, oversized roofs, one palette and no textures. The board floats in a soft gradient void with layered earth sides.
2. **The empire's last lit window.** Every battle is at night. The player's fort is a small island of warm lantern light, and the dark around it belongs to the horde. Light is the player's colour.
3. **Old empire vs. a people on the move.** The forts are frontier castella of an overstretched empire: stone curtain walls, tile-laced masonry, red roofs, roads and signal towers. The horde is a migrating people: wagons, hides, furs, round shields and chieftain standards. Order against movement. You can read it in the silhouettes, not just the colours.
4. **Something is wrong with the sky (secondary).** One fixed pale star, pale enemy eyes and trees that lean toward it. The horror is quiet and never upstages the strategy read.
5. **Performance is a style rule.** If an idea needs a shadow map, a texture, a skeleton or another material, the idea changes, not the budget.

## 2. Palette

All colours are flat values from one palette. The prototype stores them as vertex colours. Production stores them as cells in the palette texture, with per-instance rows for variants (`09-technical-plan.md` §4.1). The hex values below are the source of truth either way.

**World**

| Role | Hex | Role | Hex |
|---|---|---|---|
| Grass A / B / C / dark | `#86ad55` `#77a14c` `#94b95f` `#5b8540` | Courtyard gravel | `#b0a774` |
| Dirt / dirt dark | `#bd935f` `#946d47` | Ditch (fossa) | `#6b5a3a` |
| Road paving / dark | `#a8a191` `#8b8475` | Board sides: earth 1 / 2 / bedrock | `#7a5538` `#5a3f2b` `#4b4744` |
| Stone / stone dark | `#c2b8a5` `#958b7c` | Brick lacing course | `#a65a40` |
| Plaster | `#e2d1aa` | Wood / wood dark | `#8a5a36` `#5e3b24` |
| Roof tile / ridge | `#b8543c` `#8f3d2c` | Thatch (civilian annex) | `#d4a957` |
| Leaf / leaf dark / pine / trunk | `#5a9443` `#3f7639` `#356a4b` `#6a4630` | Field / crop / green crop | `#9c6f42` `#dcbc4c` `#9cbf4c` |
| Rock | `#a39e94` | Window (unlit) | `#3a2a22` |
| Lantern body / warm light | `#ffbf5e` / `#ffae55` | Horde fire | `#d9772e` |

**Imperial peoples.** The imperial frame is shared by all three: imperial red `#b8332b` with gold `#e0b24a` on every fort's vexillum and on the HUD seal. Each faction adds one accent.

| Faction | Accent | Supporting colours |
|---|---|---|
| Humans | Imperial red `#b8332b` | gold `#e0b24a`, bronze `#b98a45`, mail `#8b9298`, undyed tunic `#c4b28b`, crimson `#9e2f28`, cloak `#c43a2e` |
| Elves | Verdigris `#5f9a8a` | birch `#cdbb94` (kept warm, clearly off-Pale), copper-green roof `#4f8a7a`, moss `#6f8f4f` |
| Dwarves | Forge amber `#e08a2e` | slate `#5b5f66`, copper `#b86b3a`, soot iron `#3e3c3a`, brass `#c9a24a` |

**The horde.** Bodies are low-value and desaturated. Their one shared colour is **woad**, a dull blue-violet that is the opposite of imperial red.

| Role | Hex | Role | Hex |
|---|---|---|---|
| Goblin / dark | `#8fae3c` `#5b7029` | Orc / dark / armour | `#6d7f55` `#3f4a36` `#4f4944` |
| **Woad** (shields, banners) | **`#4d4f8c`** | Soot (trim, horsetails) | `#2f2a28` |
| Hide / wagon cover | `#9a7a52` `#bba67a` | Fur | `#6b5a48` |
| Wagon wood | `#7a6248` | Wolf / dark | `#6a6560` `#3f3b38` |
| Bone (skulls, tusks) | `#d6c9a4` | Sapper keg (threat) | `#e0762b` |
| Listener magic (emissive FX only) | `#9a6ad6` | Iron | `#a5adb2` |

**Pale white is reserved.** `#eef2ff` appears only on the star, enemy eyes, the Listener's throat glow, elite and boss rims (including the Crowned circlet), epic boons and Pale Gifts. Nothing else may use it, UI included; the one UI exception is the Pale Gift card. The lightest legal non-Pale colours are plaster `#e2d1aa` and stone `#c2b8a5`, both clearly warm. A unit test enforces the allowlist (`09-technical-plan.md` §4.1).

## 3. Value hierarchy

From brightest to darkest at strategy zoom, at night:

1. Player light sources: the keep lamp, gate torches, the hero's lantern, beacons.
2. Enemy eyes (pale).
3. Player structures, including lantern-lit faces.
4. Terrain.
5. Enemy bodies.
6. Fog and the void.

By day the order is the same minus the light sources. Check every new asset in a greyscale screenshot of the full scene. If it changes rank, it's wrong. Faction red and horde woad are a **secondary** cue: they also separate in greyscale, because woad is darker.

## 4. Materials and shaders

- **One lit material family.** It is Lambert with flat shading and vertex/palette colour, extended through `onBeforeCompile` with a **glow channel** (a `vec3` attribute or the palette alpha):
  - `glow.x`: pale emissive (eyes, the star, Pale FX).
  - `glow.y`: warm emissive with flicker (lantern bodies, windows, braziers, fire-arrow tips).
  - `glow.z`: albedo × warm light, which bakes **lantern light pools** onto ground and walls.
  - The production `worldLit` and `unitMat` (`09-technical-plan.md` §4.2) both implement this same channel and the same uniforms. Day and night differ only in uniforms (`uPaleK`, `uWarmK`, key and hemisphere colours, fog). There are no shader permutations.
- **Baked fake AO** at build time.
  - Every primitive darkens toward its base (`ao`, `aoH`).
  - Terrain vertices darken near registered rectangle or circle occluders, so walls, buildings, trees and rocks get soft contact skirts.
  - When a structure is placed, upgraded or destroyed, recompute the affected terrain vertices locally.
- **Facet jitter.** Each triangle gets a ±3.5% brightness jitter, the "hand-painted" feel. Instances get ±10% value jitter.
- **Three tiny procedural FX shaders**, one instanced call each, no textures: blob shadows (alpha), warm pool decals (additive, dynamic lights only) and pale eye glints (additive, camera-facing, night only).
- **Never:** shadow maps (the technical plan's optional static map stays off), textures beyond the palette, normal maps, post-processing beyond the single upscale/grade pass, `PointLight`s.

## 5. Lighting presets

There is one `HemisphereLight` and one `DirectionalLight`. Presets are data rows (`data/visual/lighting.js`) and blend with 1–2 s uniform lerps.

| Preset | Hemisphere sky / ground (int.) | Key colour (int.), direction | Fog | Star | Status |
|---|---|---|---|---|---|
| **Day** | `#eef0ff` / `#6d5f48` (1.9) | `#fff0d2` (2.4), high SW sun | `#b9c7bd`, 50–95 | 55%, faint halo | prototype |
| **Dusk** (the horn) | `#c9a8a0` / `#4a3c3a` (1.4) | `#ffb27a` (1.4), low W | `#8c8aa0`, 40–85 | rising to 80% | to prototype |
| **Night** (ordinary, default) | `#55649a` / `#1a1b29` (1.05) | `#9eb0dc` (0.5), **dim moon through cloud**, high E | `#0c1120`, 44–80 | 80%, veiled halo | prototype |
| **Clear Sky** (modifier) | `#56649a` / `#16172a` (1.05) | `#cfd9ff` (1.15), **from the Pale**: low, NW | `#0d1326`, 48–88 | 100%, full halo and rays | prototype |
| **Hollow Fog** (modifier) | night values | night key | `#1a2030`, 18–46, scrolled against the wind | hidden | to prototype |
| **Dawn** | `#c8c4d8` / `#5a4c48` (1.5) | `#ffc9a0` (1.6), low E | `#a9a7b4`, 35–80 | still visible, 40% | to prototype |

- **Ordinary nights** are lit from the east and above, so the faces the camera sees stay readable, and the warm pools carry the mood.
- **Clear Sky** flips the key to the star's fixed north-western position. South faces fall dark, rim light and shadow fall south, away from the star, and banners stop moving. It should feel wrong without explanation.
- `uWarmK` ramps from 0 (day) to 0.5 (dusk) to 1 (night). `uPaleK` goes from 0.35 to 1.5.

## 6. Lantern pools

Light is the player's territory.
- **Static lights**, which is nearly all of them, are baked into `glow.z`: gate torches, tower windows, barracks doors and the signal beacon. They cost nothing per frame. Rebake them locally when a building changes.
- **Dynamic lights** get additive ground decals, capped at 16: the hero's lantern, the keep lamp, flickering gate torches and burning buildings.
- **The keep lamp** is the tripod brazier in the principia forecourt. It is the brightest thing on the board. When the keep falls, it goes out, and that is the last frame before the Ledger.
- Horde fires are smaller, redder (`#d9772e` bodies) and at most 40% of a player lantern's strength. They never outshine the fort.
- **Candidate gameplay use (to validate in S1/S2):** light radius as a mechanic. Towers and the hero project a lit radius. Inside it, defenders get vision or accuracy, and enemies lose their eye glints and show full bodies. Lanterns become something to build and protect, and the art and the rules say the same thing.

## 7. Fog and the void

- Fog is linear and shares the void colour, so board edges melt into the backdrop. The build camera never shows a true horizon. The star hangs in the void above the board's north-west edge.
- The north of every map is foggier and less saturated (a per-vertex grade toward the fog colour).
- Units get half the fog of scenery, so enemies stay legible at range.
- Hollow Fog adds 10–20 large, low fog cards in one instanced call. Their alpha is computed from world position and scrolls *against* the wind. That modifier must cut range, not the player's view of their own fort.

## 8. Geometry budgets

These are style targets in triangles. They are tighter than the hard CI caps in `09-technical-plan.md` §11. Prototype actuals are in brackets.

| Asset class | Target | Asset class | Target |
|---|---|---|---|
| Goblin (grunt, archer, sapper) | ≤ 180 [164] | Orc, brute, berserker, Listener | ≤ 260 [212] |
| Wolf rider | ≤ 280 [248] | Banner bearer prop | ≤ 120 [98] |
| Soldier, worker | ≤ 180 [160] | Hero | ≤ 400 [200] |
| Boss | ≤ 1,500 | Tree | ≤ 90 [56 / 80] |
| Rock | ≤ 60 [72: trim to one dodecahedron] | Wall piece (1 tile, with lacing and merlons) | ≤ 120 [~90] |
| Tower | ≤ 600 | Building (barracks, granary, hut) | ≤ 1,200 |
| Keep (principia) | ≤ 3,000 | Wagon / whole laager camp | ≤ 200 / ≤ 2,000 |
| Terrain + barriers (48×48) | ≤ 40k | | |

- **Build from primitives**: boxes, 4–8-sided cylinders and cones, prisms, half-tubes and icosahedra/dodecahedra at detail 0. Assets are non-indexed with face normals.
- An artist can optionally author pieces in Blender with palette UVs only (`09-technical-plan.md` §11).
- Everything repeated is instanced. The full static castellum, road, signal tower and laager is 10.1k triangles in one merged draw.

## 9. Visual vocabulary

### The empire (shared by all three peoples)
- **Fort plan:** a square castellum with a curtain wall, **projecting towers** (round at the corners, square at intervals), a twin-towered **gatehouse** with an open fighting platform, and a **ditch** (fossa) with a causeway where the road crosses.
- **Masonry:** pale ashlar with **red brick lacing courses**, two thin bands per wall and tower. This is the single strongest "late Roman" tell. Use it on every faction's stone.
- **Outer works:** a **timber palisade** around fields and civilian huts (thatch). These are the vulnerable outer nodes.
- **Infrastructure:** a paved **imperial road** with kerbs and milestones leading to the gate, and **signal towers** (two storeys, a gallery, a pyramid roof, a torch arm and a beacon pile) on high ground.
- **Standards:** the **vexillum**, a square red cloth on a crossbar with gold fringe and finial. It flanks the keep and hangs from gate towers. Later, the **draco** windsock standard for elite units.
- **Arms:** big **oval shields** with a central boss, spears, bows, mail and ridge helmets. Oval shields always mean the empire; round shields always mean the horde.

### Humans: the provincial garrison
- **Buildings:** red tile roofs, plaster over stone. The **principia** (HQ, the keep) has a temple front facing the gate, an apse for the standards and the keep lamp in its forecourt. Long **barracks** blocks with door rows, a buttressed **horreum** (granary), and a **Shrine** as a small columned aedicula.
- **Silhouette:** right angles, pitched and pyramid roofs, grids of buildings.
- **Units:** limitanei in undyed tunics, mail and red oval shields. Archers wear no shield. Knights ride horses with red saddle cloths.
- **Hero (Captain):** crimson tunic, gilded crested helmet, red cloak, red oval shield with a gold boss, gold selection ring.

### Elves: the old allied people
- **Buildings:** tall, slender, **hexagonal or round** towers with steep, curved **verdigris copper** roofs. Birch timber and pale limestone. Colonnaded walkways, and the **Grove** as a ring of trained trees. The Living Wall is a hedge-palisade of woven trunks.
- **Silhouette:** vertical and tapering; the tallest skyline of the three.
- **Units:** long bows, narrow leaf-shaped oval shields in verdigris with a birch rim, hooded cloaks.
- **Banners:** long swallow-tailed pennants on tall poles.

### Dwarves: the mountain engineers
- **Buildings:** squat, battered (sloped) plinths of dark slate. Barrel-vaulted halls (half-tube slate roofs) and a stepped, **anvil-shaped keep**. The **Forge** has a chimney stack and the strongest amber glow in the game.
- **Silhouette:** low, wide and heavy, with almost no pitched roofs.
- **Units:** broad, short, with large **rectangular** shields with riveted copper rims, and hammers and crossbows.
- **Rune traps** glow forge-amber, never Pale.
- **Banners:** metal-plated standards hanging from T-bars.

### The horde: a migrating people
- **Camp:** a **wagon-laager**, a ring of covered wagons (hide covers on half-tube hoops, disc wheels) with a gap facing the fort. Inside are hide tents, a fire pit and the **chieftain standard**.
- **Standards:** a woad cloth with a soot band and a swallow tail under a **horse skull**, with **horsetails** hanging from the crossbar. Banner bearers march with orc warbands and mark chieftains and elites.
- **Arms:** **round shields** in woad with iron bosses, spears, cleavers and bows.
- **Clothing:** fur mantles and hide.
- **Units:** goblins are small with huge ears; orcs have twice the mass and fur mantles; brutes add bone; berserkers go bare, without shields; sappers carry the orange keg (the one threat colour); Listeners are hooded with a violet staff-glow. **Wolf riders**, goblins on long grey wolves, are the horde's cavalry and run on the flanks.
- **Siege and bosses:** roofed rams and ladders built from wagon parts. Haimareiks the Wagon King rides a wagon-throne, Runahausja the First Listener carries a skull-standard staff, and Gaisawulfs the Unsleeping has a horned helm, a huge fur cloak and the largest standard.

## 10. Animation rules

- **No skeletons.** Units are rigid "toy soldiers" animated in the vertex shader. Per-vertex `part` tags (body, legs, weapon arm, head, shield, cloth, wheel) and per-archetype pivots drive the motion (`09-technical-plan.md` §4.4). The CPU writes only position, yaw and an animation state per unit.
- **Motion vocabulary:** hop-walk (`abs(sin)`), yaw wobble, attack rock, hit squash and flash, death (topple, sink, fade), climb and sapper fuse jitter. Wolves bound in a longer, lower arc; wagon wheels spin by `part`.
- **Desynchronise everything** with per-instance phase. A crowd must never bob in unison.
- **Cloth** (banners, cloaks) sways by height × wind. It **stops on Clear Sky** nights.
- **Trees** don't sway at strategy zoom, and they always lean about 10° toward the star.
- The hero may use 3–4 rigid parts animated in code.

## 11. VFX

Everything is instanced, in the shared material or one of the procedural FX shaders. Arrows have tunic-coloured fletching, and at night their tips use `glow.y` and become fire arrows. Embers and dust are octahedra. Hits flash **warm** white, never Pale. Deaths shrink the unit and puff 6 particles. Wall damage is a vertex-colour swap plus lower crenels and rubble. Explosions are `uFlash` plus a sprite. Listener spells are violet. Pale Gifts and epic boons are the only Pale FX.

## 12. UI and HUD

- **Wooden plank chips**, as in the prototype: wood `#5e3b24`, a 3 px dark border, a hard 3 px drop bevel, serif bold parchment text `#f3e3c0`, and resource dots in the resource's world colour.
- **Imperial dispatch motifs.** The phase banner is a plank with a **red wax seal**. Nights are numbered in Roman numerals ("Night VII — Clear Sky").
- **Boon and blueprint drafts** are sealed wax tablets or dispatch scrolls. Threat drafts are scraps of hide stamped with woad.
- **Pale Gift cards** are the only UI that may carry Pale white.
- At night the HUD **dims with the world**: darker planks and no glare.
- The HUD is plain HTML/CSS, so it costs the GPU nothing.

## 13. Readability rules

1. The silhouette identifies the unit class at strategy zoom. Each class gets one exaggerated feature: ears, mantle, wolf, keg, hood, crest.
2. **Empire = red and oval; horde = woad and round.** Both read in greyscale and for the common forms of colour blindness.
3. The hero is always findable: a saturated crimson and gold figure with a gold ring and its own warm lantern pool. Keep the gate mouth clear of crowd art in cinematics.
4. **At night**, enemy bodies stay at about 15% value or above. Eyes carry the swarm, boosted with distance and capped in dense overlaps. Elites and bosses get a pale rim, and per-instance tint jitter separates clumps.
5. Big saturated areas are rationed. Red roofs are the largest colour mass on the board, so faction buildings keep roofs at or below stone value in greyscale. Never add a second saturated mass.
6. Damage is shown by shape and value (missing crenels, lower height, rubble), never by hue alone.

## 14. Open items to validate (greybox slices S1 and S2)

- A real 1080p measurement on an integrated GPU. The prototype numbers are from software GL only.
- Night clumping with 150–300 enemies at the battle camera: eye brightness, rims and jitter.
- Ordinary-night brightness. The moon key is tuned for readability first; it is a playtest question.
- **Light radius** as a mechanic (§6).
- Hollow Fog readability.
- The Dusk, Dawn and Hollow Fog presets are not yet prototyped.
- Whether red roofs dominate at the tactical zoom once the fort is fully built.
- Elf and Dwarf buildings: not yet prototyped. A silhouette test is needed for all three keeps side by side.
- The production palette texture (`09-technical-plan.md` §4.1) must reproduce the prototype's vertex colours exactly, including the AO and jitter bakes.

## 15. Files

- Prototype README: [art/prototype/README.md](../art/prototype/README.md)
- Prototype: `art/prototype/index.html`. Use `?night=1` or `#night` for an ordinary night, and `?sky=clear` or `#clear` for Clear Sky. `night.html` is a copy that sets `window.NIGHT=true`, for screenshots.
- Screenshots: `day.png`, `night.png` and `clear.png` in the same folder. Regenerate them with `node tools/shot.js <html> <png> 4000`, which needs `playwright` and `three@0.187.0`, or `THREE_DIR`.
- Rendering and asset pipeline: `09-technical-plan.md` §4 and §11. Setting and story: `10-narrative-and-theme.md`.
- The prototype loads Three.js 0.187.0 from unpkg through an import map. Serve the folder over HTTP rather than opening it with `file://`.
