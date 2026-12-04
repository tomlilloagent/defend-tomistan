# Art Direction — Decision Record

Status: **Recommended, pending owner sign-off.** Date: 2026-12-04.
Inputs: four prototyped proposals in `art/proposals/`, the shared brief (performance first, readable at strategy zoom, "high fantasy first, cosmic horror second"), the technical plan (`docs/tech/TECHNICAL-PLAN.md`) and the design/narrative reviews (`docs/review/`).

## The four candidates

Each proposal renders the **same** test scene: 24×24 tiles, a fort, ~60 trees and ~200 goblins and orcs, by day and by night. Every prototype is a single runnable `index.html`; open it, or open `night.html` for the night version. Draw calls and triangles come from `renderer.info` for a full frame in the headless screenshot tool. That tool uses software GL, so treat fps claims as relative, not absolute.

| | 01 Lantern Diorama | 02 Ink & Parchment | 03 Ember Pixel | 04 Pale Silhouette |
|---|---|---|---|---|
| Pitch | Flat-shaded toy fort on a floating tabletop | Toon shading + ink outlines on an illuminated map | 3D rendered at ¼ res, 27-colour palette, dithered | Fog and one star do the work; night turns the horde into silhouettes |
| Day | ![](proposals/01-lantern-diorama/day.png) | ![](proposals/02-ink-and-parchment/day.png) | ![](proposals/03-ember-pixel/day.png) | ![](proposals/04-pale-silhouette/day.png) |
| Night | ![](proposals/01-lantern-diorama/night.png) | ![](proposals/02-ink-and-parchment/night.png) | ![](proposals/03-ember-pixel/night.png) | ![](proposals/04-pale-silhouette/night.png) |
| Draw calls (day / night) | 14 / 17 | 29 / 33 | 20 / 20 | 11 / 12 |
| Triangles | ~49k | ~103k (outlines +44%) | ~43k (incl. shadow pass) | ~45k |
| Textures | 0 | 1 (toon ramp) | 0 (one low-res render target) | 0 |
| Shadows | Baked vertex AO + blob shadows | Shadow map | Shadow map at low res | Blob shadows only |
| Post-processing | None | None | 1 low-res pass (palette, dither, outline, fog) | None |
| Camera constraints | None | Hatching is screen-space, so it "swims" when the camera moves | **Orthographic, 45°/90° snaps, stepped zoom** | Needs deliberate horizon/fog band design |
| Self-scores: Perf / Read / Cost / Distinct / Theme | 5/4/5/3/4 | 4/4/5/4/4 | 5/4/5/5/4 | 5/4/5/4/5 |

All four came in an order of magnitude under the draw-call budget of 150 and well under the 400k-triangle budget (tech plan §1.5). **Performance doesn't separate them.** What does separate them is camera freedom, readability in battle, and how well each look carries the theme.

## Recommendation: 04 Pale Silhouette as the base, with 01's lighting tricks ("Pale Lantern")

**Why 04:**
1. **Best theme fit for the lowest cost.** The cosmic-horror overlay asks for "something quietly wrong with the sky", and here that's the rendering model itself: fog and sky are one gradient, the north drains of colour, the star owns the only white. The narrative review recommends that every battle happen at night, and this is the style that is strongest at night.
2. **Cheapest renderer of the four.** One custom shader (hemisphere light, two-tone key light, rim toward the star), no shadow map, no post-processing, ~11 draw calls. That leaves the most headroom for 300 enemies, particles and UI on an integrated GPU.
3. **No camera constraints.** It works with the perspective build camera, the follow camera in battle and the half-speed tactical zoom in the design review. 03 would force an orthographic camera with snapped rotation, and 02's hatching swims when the camera moves.
4. **Value-led readability.** Dark enemies with pale eyes on mid-value ground, and a warm accent for the player (fire, banners, arrows), gives the clean read a strategy game needs. Hue is a secondary cue, which also makes it naturally colour-blind tolerant.

**Borrow from 01 Lantern Diorama** (same material model, so these slot in for free):
- Fake ambient occlusion baked into vertex colours on static fort geometry, so buildings read as solid at night.
- A glow channel in the single shared material. It drives warm windows, braziers and **lantern light pools around towers and the hero**, which gives the player warm "safe ground" to defend against the cold dark. That's the core fantasy of the night battle in one visual idea.
- Instanced blob shadows for units (04 already does this).

**Keep from 03 Ember Pixel as an option, not the base:** the low-res render target belongs in the renderer as dynamic resolution (the tech plan already has it). A "retro" palette filter could be an unlockable visual mode later, but isn't core. 03 is the most distinctive look of the four. It isn't the default because units are only 4–6 px tall in the strategy view, and the camera rules conflict with the hero follow camera. **If the owner prefers 03 anyway, it's a viable alternative.** Commit to orthographic cameras in both phases and enlarge units about 1.5×.

**Not chosen: 02 Ink & Parchment.** It's charming, but it has the highest triangle cost (inverted-hull outlines), screen-space hatching that swims under a moving camera, and a cosy base mood that fights the horror. The map-margin star and the "shadows point north to the Pale" ideas are good, though; steal them.

## Rules for production (binding once accepted)

1. **One material family.** One custom `ShaderMaterial` (or `onBeforeCompile` on `MeshLambertMaterial`) per render class: static, instanced unit and FX. Colour comes from vertex colours or a 1-D palette texture row (see tech plan §4). Uniforms cover the day/dusk/night/dawn presets, the Pale direction, fog and faction palette row.
2. **Palette, not textures.** Each faction gets one accent: Humans banner red, Elves verdigris green, Dwarves forge amber. Enemies are always low-value and desaturated. **Pale white (#E8EEF5-ish) is reserved** for the star, enemy eyes, epic boons and Pale Gifts. Nothing else may use it, UI included.
3. **Value hierarchy at strategy zoom:** player light sources > enemy eyes > player structures > terrain > enemies' bodies > fog. Check every new asset in a greyscale screenshot.
4. **Geometry budgets** (triangles; style targets, tighter than the hard CI caps in tech plan §11): goblin ≤ 150, orc/brute ≤ 300, hero ≤ 400, tree ≤ 80, wall segment ≤ 120, building ≤ 600, boss ≤ 1,500. Everything repeated goes through `InstancedMesh`. Animation is vertex-shader hop, lean and squash only; no skeletons.
5. **Theme tells**, always on: trees lean toward the Pale; the north of every map is foggier and less saturated; fog drifts against the wind (scrolled noise in the fog term); the star is a sky-dome sprite with a halo, and on Clear Sky nights it's the **key light** (tech plan §4.3), so shadows and rim light fall away from it. That resolves the digest's "shadows toward the star" conflict for free.
6. **Night readability guardrails:** units get half the fog of scenery; enemy eyes get a per-instance brightness boost at distance; elites/bosses get a pale rim; damage flashes are warm white, never Pale white. For dense crowds, add a subtle per-instance tint jitter so blobs separate.
7. **Horizon:** the build camera never shows the true horizon. Map edges dissolve into a fog band, and the star is drawn on the sky backdrop above it (as in prototype 04). Design camera limits so this always holds.

## Open items to validate in the greybox slice (tech plan S1/S2)

- Night clumping with 150+ enemies at the battle camera. Tune eye brightness, rim and tint jitter.
- Fog waves ("Hollow Fog") versus readability. The modifier must reduce *range*, not the player's ability to see their own fort.
- Whether lantern pools should be gameplay (e.g. towers' light radius = vision or accuracy). It's a strong candidate; see the narrative review (03 §4, option 3) on night as the default fiction.
- A 1080p measurement on a real integrated GPU (the prototypes were only measured in software GL).

## Files

| Proposal | README | Prototype |
|---|---|---|
| 01 Lantern Diorama | [README](proposals/01-lantern-diorama/README.md) | `proposals/01-lantern-diorama/index.html` |
| 02 Ink & Parchment | [README](proposals/02-ink-and-parchment/README.md) | `proposals/02-ink-and-parchment/index.html` (`?outline=0`, `?cam=hero`) |
| 03 Ember Pixel | [README](proposals/03-ember-pixel/README.md) | `proposals/03-ember-pixel/index.html` (`?px=N`) |
| 04 Pale Silhouette | [README](proposals/04-pale-silhouette/README.md) | `proposals/04-pale-silhouette/index.html` |

The prototypes load Three.js 0.187.0 (r187) from unpkg through an import map. Serve the folder over HTTP (for example `npx serve art/proposals`) rather than opening it with `file://`. `tools/shot.js` reproduces the screenshots headlessly.
