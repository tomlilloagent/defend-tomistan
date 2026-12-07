# 12 — Fun plan: from greybox to "one more night"

Status: **plan, not built yet.** Written 2026-12-07, after S1 merged (PR #3).

S1 shows that the loop works: build by day, survive the night, take Supplies at dawn. Playing it is still flat. This doc names why, and lists the changes in the order to build them. Each change has a scope, the code it touches, and how we will know it worked.

---

## 1. Why S1 is not fun yet

| Problem | What the player feels | Root cause |
|---|---|---|
| **No feedback** | Hits, kills and wall damage are silent and almost invisible | Only a hit flash and HP bars. No numbers, no death pop, no sound, no shake |
| **Every night is the same night, bigger** | Night 3 feels like night 1 with more goblins | `src/data/nights.js` is 30→150 Raiders plus a few Sappers. That breaks docs/07 §1.2, "one new thing per night" |
| **No choices between nights** | Dawn is a receipt, not a decision | No boon draft (docs/08) and no threat draft (docs/07 §7). The only choice is where to put walls |
| **The hero barely matters, or matters too much** | Holding Space in a crowd feels samey; with an idle hero the fort dies on night 2 | Bot sweeps: idle hero 0/20, bot hero with no fort 0/20. The hero's jobs (docs/05 §6) aren't distinct yet |
| **Night 1 is a cliff** | The first night is lost before the player understands the fort | 30 Raiders on one route deal about 500 keep damage to a thin fort (smoke run) |
| **No sense of growth** | Night 5 plays like night 1 | Nothing changes except wall count. No new verbs, no build identity |

The design docs already answer most of this. The S2 scope (docs/09) brings drafts, the threat draft and the new enemies. This plan **reorders S2 so the most fun comes first**, and adds a feel pass that no doc yet owns.

---

## 2. The plan at a glance

| # | Change | Fixes | Size | Depends on |
|---|---|---|---|---|
| **F1** | Feel pass: numbers, pops, trails, shake, sound | No feedback | M (3–4 days) | — |
| **F2** | Night 1 on-ramp and hero vs fort tuning | Night 1 cliff, hero balance | S (1–2 days) | — |
| **F3** | Two new enemies: Goblin Bowman and Orc Shieldman | Same night every time | M (3–4 days) | — |
| **F4** | New night table: one debut per night, 7 nights | Same night every time | S (1 day) | F3 |
| **F5** | Dawn boon draft: pick 1 of 3 | No choices, no growth | L (5–6 days) | — |
| **F6** | Threat preview and threat draft: pick tomorrow's night | No choices, risk dial | M (3–4 days) | F4 |
| **F7** | Hero jobs: a second ability and a Crowned chest | Hero matters | M (3 days) | F4 |

**Order: F1 → F2 → F3 + F4 → F5 → F6 → F7.** Each step ends with something playable, a playtest and a DEVLOG entry. F1 and F2 are cheap and make every later playtest more honest. A fun test of drafting is meaningless if hits still feel like nothing.

Total: about 4 weeks of focused work.

---

## 3. F1 — Feel pass

**Goal:** every hit, kill and breach is visible and audible from the BATTLE camera without reading the HUD.

### Scope

| Effect | Trigger (sim event) | Look | Budget |
|---|---|---|---|
| Damage numbers | `HIT` on enemy, hero or keep | Small billboard digits that rise 0.6 tiles and fade over 0.5 s. White for the hero, yellow for crits/abilities, red on the hero and keep. Merge hits on the same target within 0.15 s | Pool of 64 sprites; skip when over 40 live |
| Death pop | `DEATH` | Body squashes, tips over and sinks over 0.4 s, plus 6–10 debris chips in faction colour | Reuse the fx pool in `overlays.js` |
| Bounty coin | `DEATH` with a bounty | A "+1" coin that flies to the Supplies display | Pool of 16 |
| Shot trails | Tower and keep projectile spawn | Thin streak behind each bolt, 0.12 s life | Line segments in the projectile instancing |
| Wall hit | `HIT` on a structure | Dust puff and a 2-frame white flash on the structure instance | Fx pool |
| Breach | `STRUCT_DESTROYED` | Bigger dust burst, camera shake 0.25 s, alert flash on the edge arrow | — |
| Sapper blast | `BLAST` | Ring shockwave, shake 0.35 s scaled by distance to camera | — |
| Hero hit-stop | Hero melee kill | Freeze **render** interpolation for 40 ms (the sim never stops) | — |
| Keep hurt | `HIT` on keep | Red vignette pulse on the screen edge, stronger below 50% HP | CSS overlay |

**Sound (new `src/audio/`).** WebAudio with a small mixer: master, sfx and ui buses, a limiter, and a voice cap per sound (at most 6 goblin deaths at once). First set, about 12 short sounds: sword swing, hit flesh, hit wood, hit stone, goblin death, bolt fire, bolt hit, blast, wall break, horn, coin, dawn sting. Use procedural synthesis (noise + envelopes) for the first pass so there are no asset blockers. Add mute/volume in the pause menu. The audio context starts on the first key or click.

### Code touchpoints
- `src/sim/*`: **no logic changes.** Check that `HIT`, `DEATH`, `BLAST` and `STRUCT_DESTROYED` events carry position, amount and target kind; add fields only where missing (the hash and goldens stay unchanged if only payloads grow).
- `src/render/overlays.js`: damage-number sprites, coin flyers, debris, trails.
- `src/render/camera.js`: `shake(strength, seconds)` as an additive offset after the spring, decayed per frame.
- `src/render/units.js`: death animation slot (a dying body stays in its instanced mesh for 0.4 s after the sim frees it).
- `src/app/game.js` `consumeEvents`: fan events out to fx and audio.
- New: `src/audio/audio.js`, `src/audio/sounds.js`.

### Done when
- Zero-alloc tests still pass (fx pools are pre-allocated).
- Perf scene with 500 units under swiftshader stays within 10% of the current 24 fps.
- Playtest question: "Without looking at the HUD, could you tell when a wall was about to break?" Most answers should be yes.
- A setting to turn off shake and hit-stop (accessibility).

---

## 4. F2 — Night 1 on-ramp and hero vs fort tuning

**Goal:** night 1 is won by most new players and teaches one thing. The fort does the steady work; the hero swings fights.

### Scope
1. **Night 1 = 18 Raiders, one route, a 25 s window** (was 30 in 20 s). Matches docs/07's budget 30 at cost 4 (about 8) more closely than now, without being trivial. Tune with the bot.
2. **First-day coaching** (night 1 only). Three dismissable hints, each shown once: "Drag to wall off the gap — enemies follow the path line", "A tower covers the gap", "Sound the horn when ready". A hint goes away when the player does the thing.
3. **Hero tuning.**
   - Melee hits up to 3 enemies in a 100° arc (cleave), so a crowd is a reward, not a trap.
   - Damage 18 → 14 per target to compensate. Target: one swing kills a Raider in 2–3 hits.
   - A 3-hit combo: the third hit knocks enemies back 0.8 tiles. It gives Space-mashing a rhythm.
   - Repair (E) is faster (+50%) but roots the hero. That makes it a real choice between fighting and fixing.
4. **Fort tuning.** Towers at 12 damage stay the backbone. A palisade should hold a Raider group for about 8 s so the hero has time to arrive.

### Code touchpoints
`src/data/nights.js`, `src/data/heroes.js`, `src/sim/hero.js` (cleave and combo), `src/sim/combat.js`, a new `src/ui/hints.js`, and persisted "hints seen" in the save.

### Done when (bot sweep over 20 seeds, `tools/sim-cli.js`)
| Setup | Target |
|---|---|
| Thin fort + idle hero, night 1 | ≥ 18/20 survive night 1 |
| Good fort + bot hero, full run | 10–14/20 wins (same as now) |
| Good fort + idle hero, full run | 2–6/20 (was 0): the fort can almost hold alone |
| No fort + bot hero | 0/20 (the hero can't solo) |

Regenerate goldens, since numbers change.

---

## 5. F3 — Goblin Bowman and Orc Shieldman

**Goal:** each enemy asks a different question, so the right answer changes night to night.

| Enemy | Question it asks | Answer |
|---|---|---|
| Raider | "Is the gap closed?" | Walls, towers |
| **Bowman** (new) | "Can you get at them?" | Hero dives; walls that block line of sight |
| **Shieldman** (new) | "Can you kill something tough?" | Sustained or explosive damage, the hero in front |
| Sapper | "Will you see it in time?" | The hero intercepts; spare walls |

### Scope (stats from docs/06 §4.1)
- **Bowman** (`goblinArcher`): 25 HP, speed 2.6, 5 damage at range 6, 0.7/s. Stops still to shoot. Targets the hero only when nothing else is in range (no soldiers yet in S1, so in practice: workers absent → hero → structures). **Cannot shoot through structures**: line of sight over the grid with a DDA walk, no allocation. Arrow projectiles reuse the projectile pool.
- **Shieldman** (`orc`): 90 HP, armour 3, speed 1.8, 10 damage vs units, 8 vs structures, 0.8/s. Leads its group: the rest of the group matches its speed (docs/06 §6.3), which makes a column read as a column.
- Armour subtracts flat damage per hit, minimum 1. Blast ignores armour. This makes cleave and towers weaker against Shieldmen and Sappers' own blasts stronger, on purpose.
- Visuals: Bowman small with a tall bow, standing still to shoot; Shieldman large with a round shield. A new archetype colour each, in the existing InstancedMesh per archetype.

### Code touchpoints
`src/data/enemies.js`, `src/sim/enemyAi.js` (ranged state, LOS check, group leader), `src/sim/combat.js` (armour), `src/sim/projectiles.js` (enemy arrows hit units), `src/render/units.js`, and new unit tests: LOS blocked by a wall, armour minimum 1, column speed.

### Done when
- Unit tests pass, zero-alloc tests pass with Bowmen and Shieldmen in the live-night test.
- A Bowman-only test night: an idle hero behind full walls takes no damage from Bowmen.

---

## 6. F4 — New night table (7 nights)

**Goal:** "one new thing per night" (docs/07 §1.2). The run grows from 5 to 7 nights, matching the MVP.

| Night | Debut | Composition (first draft) | Routes | Window |
|---|---|---|---|---|
| 1 | Raider | 18 Raiders | A | 25 s |
| 2 | **Bowman** | 24 Raiders, 6 Bowmen | A, B | 25 s |
| 3 | **Shieldman** | 28 Raiders, 6 Bowmen, 4 Shieldmen | A, B | 30 s |
| 4 | Sapper | 30 Raiders, 8 Bowmen, 4 Shieldmen, 4 Sappers | A, B | 35 s |
| 5 | **Crowned** (an elite, ×2 HP, drops a chest) | Mixed, about 140 budget | A, B (+ C if the map has it) | 40 s |
| 6 | Mixed warbands on every route | About 180 budget | all | 45 s |
| 7 | Final night: a big Shieldman column with Sapper escort (a stand-in until Haimareiks) | About 200 budget | all | 45 s |

Waves are authored as **templates** (goblin rush, bow line, orc column, sapper raid; docs/07 §6) so groups read as warbands. Counts are tuned by the bot sweep, not by hand. Crowned can slip to F7 if F4 runs long.

### Code touchpoints
`src/data/nights.js` (templates and 7 nights), `src/data/rules.js` (`nights: 7`), `src/sim/phases.js` (group spawning by template), victory text, goldens.

### Done when
- Bot sweep: 10–14/20 full-run wins with a good fort and bot hero; losses spread across nights 4–7, not all on one night.
- Playtest: players can name what was new each night.

---

## 7. F5 — Dawn boon draft

**Goal:** every dawn ends with a decision that changes how you build or fight tomorrow. This is the biggest replay lever.

### Scope (from docs/08 §3–§4, cut for now)
- After every dawn except the last: pick **1 of 3** boons. No blueprints yet (they need new buildings), no Tier II, no Pale Gifts, no rerolls. Rerolls arrive with F6.
- Offers come from the `drafts` RNG stream. Weights: rarity (common 60, rare 30, epic 10) × 2 if the card shares a tag with one you hold (docs/08 §3.2). Re-entering dawn shows the same three cards.
- **First pool: 8 boons** that work with what S1 already has. Cut those that need soldiers, traps, chests or gold rules we don't have.

| Boon | Tags | Rarity | Effect (from docs/08 §4.1, adapted) |
|---|---|---|---|
| Burning Pitch | Wall, Fire | Common | Enemies attacking a wall or gate take 4 fire damage/s, 8 below 50% HP |
| Ricochet | Tower | Common | A tower bolt that kills bounces to the nearest enemy within 3 tiles for 50% |
| Quartermaster | Gold | Rare | Sounding the horn gives 10% of unspent Supplies, up to 20 |
| Bonded Courses | Wall | Rare | Damage to a stone wall is shared with up to 2 adjacent stone walls |
| Thousand Cuts | Hero, Tower | Rare | Hero hits apply Bleed (up to 5 stacks); towers deal +8% per stack |
| Open Gates | Wall, Gold | Epic | Gates never close; towers within 2 tiles of a gate +100%; kills inside the walls give +2 loot |
| Echoing Horn | Hero | Epic | At the horn, cast the hero's ability at a chosen gap without cooldown |
| **Second Wind** *(new, S2-only)* | Hero | Common | The hero's repair also heals the hero; revive time −30% |

  Second Wind replaces Banner of the Road and Veteran's Oath, which need soldiers. Its numbers are placeholders.

- **UI.** Three cards side by side at dawn after the income line: name, tags, rarity colour, one or two lines of rules text, flavour in italics. Hover shows the effect on the map where it makes sense (Ricochet: tower ranges; Open Gates: the path line through gates). Held boons show as small icons in the HUD with tooltips.
- **Sim.** A boon is a bitset on the world plus a few hooks in combat, structures and the horn command. Boons are chosen by a new `draftPick` command, so replays and goldens cover them. Hash the held set.

### Code touchpoints
New `src/data/boons.js` (with schema validation in `content.js`), `src/sim/boons.js` (hooks), `src/sim/phases.js` (offer generation at dawn), `src/sim/commands.js` (`draftPick`), `src/sim/hashState.js`, `src/ui/hud.js` (draft panel), save/load, a new golden with draft picks.

### Done when
- Each boon has a unit test that checks its rule.
- Bot sweep with random picks: no boon moves the win rate by more than +20 points alone (docs/08 §1.7, "no card wins a night alone").
- Playtest: players can say why they picked a card, and at least once change where they build because of it.

---

## 8. F6 — Threat preview and threat draft

**Goal:** the player knows exactly what is coming and chooses how much risk to take. This makes losses readable and gives a comeback valve.

### Scope (from docs/07 §7, cut for now)
- **Preview first.** During the day the HUD shows tonight's composition per route: enemy icons × counts, with the debut highlighted. Path lines already show the routes. This alone is a big readability win, so it ships even if the draft slips.
- **Then the draft.** From dawn 1, after the boon pick, choose between two cards for the next night:
  - **Standard** (budget ×0.9–1.1): reward 15% of base budget in Supplies, rounded to 5.
  - **Heavy** (budget ×1.15–1.3, different templates or routes): reward 25% in Supplies, or a boon reroll.
  - Both contain the night's debut. They differ in at least two of routes, templates and counts.
  - Rewards pay at the next dawn only if the night is cleared.
- Hovering a card swaps the path lines and composition preview on the map.
- Modifiers (Clear Sky) and Calm cards wait for later.

### Code touchpoints
A small wave generator in `src/sim/waves.js` that turns budget + templates into a spawn plan from the `waves` RNG stream; `src/data/nights.js` becomes per-night budgets and allowed templates; `src/sim/commands.js` (`threatPick`); `src/ui/hud.js` (preview strip and threat cards); goldens.

### Done when
- Generator tests: the same seed gives the same plan; the plan's cost is within the budget band; every card contains the debut.
- Bot sweep: always-Heavy wins 4–8/20; always-Standard 10–14/20.
- Playtest: after a loss, players can say what killed them.

---

## 9. F7 — Hero jobs

**Goal:** the hero has jobs only the hero can do (docs/01 §2), so the night is a series of decisions, not one long Space-hold.

### Scope
1. **Crowned chest** (with the night-5 Crowned): a killed Crowned drops a chest outside the walls that only the hero can pick up before dawn. Worth 20 Supplies. It pulls the hero out of the fort at a moment of the player's choosing.
2. **Second ability** on key 2 (Q stays ability 1). Captain: **Rally** — a 3 s shout that makes towers and the keep within 6 tiles fire 50% faster. It is a fort-support verb, not more personal damage. Cooldown 25 s.
3. **Sapper call-outs.** When a Sapper spawns, its route's path line turns red and an alert names it, so intercepting it is a clear hero job.

### Code touchpoints
`src/data/heroes.js`, `src/sim/hero.js`, `src/sim/combat.js`, `src/sim/enemyAi.js` (chest drop), `src/render/overlays.js`, `src/input/input.js` (key 2), HUD ability slots.

### Done when
- Playtest: players leave the walls on purpose at least once per night, and can name a moment where the hero "saved" a gap.

---

## 10. How we measure fun

**Every step ends with:**
1. A bot sweep over 20 seeds with `tools/sim-cli.js`, with numbers in the DEVLOG.
2. The S1 playtest checklist plus these questions, scored 1–5:
   - "Did you want to play one more night?"
   - "Was there a moment you felt clever?"
   - "When you lost, did you know why?"
   - "Did night 4 feel different from night 2?"
3. A short screen recording or screenshots in `docs/devlog/`.

**Run-level targets for the end of this plan:**
| Metric | Target |
|---|---|
| Run length (7 nights) | 15–18 min (docs/07 §4) |
| First-run night-1 survival | ≥ 90% |
| Bot win rate, good fort + bot hero, Standard threats | 50–70% |
| Distinct boon picks in the top-3 winning bot runs | ≥ 5 of 8 boons appear |
| "One more night?" average | ≥ 4/5 |

---

## 11. Out of scope here

These stay in their slices (docs/09): soldiers, traps and blueprints (new buildings), Tier II and synergy boons, Pale Gifts, modifiers and event nights, the boss Haimareiks, meta-progression and the archive, factions and other heroes, real art and audio assets.

## 12. Risks

| Risk | Mitigation |
|---|---|
| Fx and audio cost frames on low-end machines | Pools with hard caps; a "reduced effects" setting; perf scene checked every step |
| Bowman LOS checks are expensive with many Bowmen | Check LOS every 0.5 s per Bowman, staggered by id; DDA over the grid |
| Boons break determinism or goldens | Boons only act through sim hooks; picks are commands; new goldens per boon |
| A boon is a must-pick | Random-pick bot sweeps flag any boon over +20 points; tune before shipping |
| Scope creep from the full docs | Each F-step has a cut list; anything beyond it waits for S3 |
