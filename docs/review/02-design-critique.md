# Design Critique: Fort Roguelike ("defend-tomistan")

Reviewer lens: roguelite / tower defense / action-RTS hybrid design. Scope: gameplay systems only. Lore and tech are reviewed elsewhere and appear here only where they change play. Source: docs/01–08 (02 and 10 skimmed) and docs/review/00-design-digest.md. References like "#13" point to the digest's inconsistency list in §12.

---

## 1. Executive verdict

**What's strong**

- **The core pitch is proven and good.** Build by day, defend by night, with one hero on the ground. Thronefall, Kingdom and Dome Keeper all show that this two-beat rhythm works and is readable.
- **The docs think in counters.** Enemies have one-sentence jobs (sapper = fuse on the wall, shaman = kill first, brute = gate breaker). Wave design is meant to teach. Bosses are telegraphed with a horn, a banner and an HP bar.
- **The hero roles (Vanguard / Striker / Warden) are a smart shared skeleton.** Players learn one role and can read it across factions.
- **The restraint is good.** "+20% max meta power", "no hero wins a wave alone" and "no event loses a run alone" are the right instincts.
- **The tech scope is sane.** Low-poly, pooled, one light, a 48×48 grid. A small team can build this.

**The biggest problems, in priority order**

1. **There is almost no spatial puzzle.** Walls may only sit on the edge of a fixed 12×12 fort area, and the map has generic N/E/S/W routes. Every fort ends up as the same square with towers on its corners. The wall-ring arithmetic is also broken: the perimeter is 44 tiles, not 12 (#1). Each map has to pose a different problem, or nothing else saves replayability.
2. **The roguelike layer is mostly a +10% spreadsheet.** About 80 of the 103 boons are flat stat bumps or resource gifts. Duplicates stack. On top of that, boons arrive at roughly 3× the rate the balance targets assume (#10). Nothing in the draft changes *how you play*, so runs will blur together after five or six attempts.
3. **The build timer creates APM pressure, not decision pressure.** Income ticks per wave, not per second. A shorter timer therefore only punishes slow clicking. Add worker assignment, construction timers, repair queues and tower manning, and the build phase becomes chores under a clock.
4. **The run is too long for what it contains, and failure is expensive.** The target is 45–60 minutes for 10 near-identical loops. A wave-9 loss costs 40+ minutes. Nothing persists inside the run to make the middle tense (no run-long HP), so waves 2–6 are likely filler.
5. **Systems sprawl hides an unproven core.** The design has 4 resources + a faction resource + food upkeep + workers + manning + 9 heroes with level-ups + 10 enemies + 103 boons + 8 events + renown. None of it has been playtested. The doc-09 MVP also removes the drafting entirely, so it only proves the tower-defense half, not whether the *roguelite* is fun.

Verdict: the concept is a good fit for a small team. The current design is a feature list for a sequel to a game that doesn't exist yet. Cut about 40% of the systems, put the saved effort into map puzzles, rule-changing boons and a hero with real jobs, and halve the run length.

---

## 2. Core loop & pacing

### 2.1 The fantasy and the 30-second hook

The fantasy is "lead a small fort on the edge of wild land; something comes every night". It's clear, and the pale-star overlay gives it a mood. The **30-second hook is missing** from the docs, though. A Thronefall player gets the hook the first time their hero rides out of the gate and cleaves a goblin pack while arrows fly overhead. Here, the first 30 seconds are a top-down builder with a timer, four resource counters and a worker panel, while the hero stands at the keep.

**Recommendation:** the first minute of a first run should be:

1. Place 3 wall pieces in a pre-marked gap.
2. Place 1 tower.
3. Sound the horn.
4. Drop into the hero.
5. Kill 6 goblins.
6. Watch them break on your wall.

There should be no economy screen until night 2.

### 2.2 The modal split (top-down builder vs direct-control hero)

The split itself is fine; Dome Keeper and Bad North prove that clean modes work. What doesn't work is the content of each mode.

- **Build mode is overloaded with admin** that isn't decisions:
  - assigning workers (pure slot-filling)
  - moving workers between jobs ("takes a few seconds")
  - direct gathering versus a camp
  - assigning tower crews
  - per-building construction timers
  - repair queues

  Each of these has one obvious right answer most of the time. They are chores.
- **Battle mode under-specifies what the hero does.** The doc says "where you put the hero matters more than how strong the hero is". That's correct, but the hero needs *jobs only the hero can do*, or players will park the hero at the gate and watch. The best jobs already exist in the enemy docs:
  - Sappers have a 2–3 s fuse and ignore soldiers, so the hero intercepts them.
  - Shamans heal, so the hero dives on them.
  - Wolf riders find gaps, so the hero plugs the breach.
  - Elites carry loot.

  Turn these into a deliberate **hero job list**. Add 1–2 **interactive structures** the hero operates, in the Orcs Must Die style: a ballista only the hero can fire, a gate lever that drops a portcullis for 5 s, an oil cauldron above the gate. Then the hero becomes a verb in the fort, not just a unit beside it.
- **Battle needs a fort-wide view.** A follow cam on the hero plus 3 routes means breaches happen off-screen. Required:
  - edge-of-screen alerts ("East wall 30%")
  - a minimap
  - a hold-to-zoom tactical view (hold Space: the camera pulls back to the build height, the game runs at 50% speed)

  Without these, losses will feel unfair. Doc 06 principle 5 forbids exactly that.
- **No building during battle.** Keep the modes clean. The only battle-time fort action is a **hero-channelled repair** (stand next to a wall and hold E). This resolves who repairs in battle while workers flee.

### 2.3 The build timer: delete it

The timer creates pressure only if time converts into something, such as income per second or enemies advancing. Here income is per wave, so the timer just limits how many clicks you get. Thronefall, Bad North and Into the Breach all give an untimed planning phase, and their tension comes from the scarcity of resources, not seconds.

**Change:**

- The day is untimed.
- Construction is instant during the day (no 3/5/8/10 s timers).
- A **"Sound the Horn"** button starts the night.
- An optional timer belongs in Heat levels or Daily mode, not the default.

This also resolves the "end build early?" open question, and the "panels pause the timer" confusion (#36).

### 2.4 Run length

Here is the doc's own arithmetic per wave:

| Phase | Time |
|---|---|
| Build | 60–90 s |
| Spawn window | 20–56 s (#11) |
| Walk + clear | ~30–60 s |
| Aftermath screens | ~30 s |

That totals **~2.5–4 min per wave, or 25–40 min for 10 waves**, not 45–60 (#12). So the run is already shorter on paper than the stated target. Pick the realistic number and design for it:

- **Target: a won run of 25–30 min; a typical failed run of 10–18 min** (dying on nights 4–7).
- This sits with Hades and Vampire Survivors, not Slay the Spire.

For a game whose battle content repeats every 2–3 minutes, 45–60 min is too long. A loss at night 9 after 50 minutes produces a "never again" feeling, not "one more run".

### 2.5 Decisions per phase (what the player should be thinking)

| Phase | Current | Target decision |
|---|---|---|
| Dawn | Read summary, repair, boon, maybe event | **One draft pick** + **choose next night's threat** (see §6). 15–30 s. |
| Day | Place, assign, repair, manning, queue, upgrades, under a timer | "Where will they hit, and do I spend on walls, towers, economy, or an outpost to claim a node?" Untimed. Answers should be visible as path lines. |
| Night | Hero roams, abilities, unit orders | "Which hero job right now: sapper, shaman, breach, elite?" plus 1–2 interactive structures. |

---

## 3. Economy

### 3.1 Cognitive load vs decisions

The design has five run currencies (wood, stone, food, gold, faction resource), plus worker count, worker cap, soldier cap (undefined, #27), food upkeep, starvation, tower-manning gold (#26) and direct gathering versus camps. For a 25-minute action roguelite, that's about twice the needed load. Ask of each currency: *does it create a decision no other currency creates?*

- **Wood vs stone:** yes. Cheap and fast versus durable, palisade versus stone wall. Keep both.
- **Gold:** yes. It is the "combat economy" (loot, units, upgrades, merchant). Keep it.
- **Food:** no. It is a delayed tax on army size, and starvation (half damage, slow) is a textbook **death spiral**:
  1. You lose a fight.
  2. You lose farm workers.
  3. You starve.
  4. You deal half damage.
  5. You lose the next fight.

  Its arithmetic doesn't close either (#3). **Cut food.** Population is capped by houses (workers) and barracks (soldiers). Dwarf identity moves to "expensive units, cheap stone" (see §7).
- **Faction resource:** currently it is just mana for hero abilities under three different names, double-gated with cooldowns. Keep it, but make each faction's resource a *different mechanic* (see §7). Abilities go on cooldown only.
- **Workers:** keep them as a visible population (they flee, they die, they repair), but **auto-assign** them. Players set priorities with a single toggle per building ("idle/working"). Cut direct node gathering and manual reassign timers.
- **Tower manning:** cut. Towers fire on their own. The optional verb is the hero manning a ballista.

### 3.2 Snowball and death spiral

- **Death spiral sources:** starvation, repair costs after a bad wave, lost workers reducing income, destroyed income buildings outside the walls. Combined, a bad night 4 makes night 5 worse, and so on.
- **Snowball sources:** flawless bonus gold, a flawless bonus boon (via events), and compounding income buildings with 2–3 wave payback.
- **Contradiction:** 01 says flawless means the next wave is harder (#31), and 03 says flawless means a bonus. Pick one.

**Fix: Thronefall's dawn rule plus a persistent keep HP.**

- At dawn, every *damaged* structure is restored to full for free. *Destroyed* structures become rubble, and rebuilding costs 50% of the original cost. A destroyed income building also produces nothing for the night it fell.
- **Keep HP (1000) persists across the whole run.** Dawn heals 50 HP. Some boons and events heal more, at the cost of power.

This is the Slay the Spire HP model. Every leak through your defence has a lasting, visible cost and creates mid-run tension. Repair micromanagement and its arithmetic disappear. One bad night hurts but doesn't compound. Comeback comes from choice (take a safer threat, take a heal), not from rubber-banding.

Drop the "flawless makes the next wave harder" rule. Reward flawless play with a small gold bonus (+10 G), and let the player choose difficulty explicitly through the threat draft (§6).

### 3.3 Fixing the arithmetic (decided numbers)

Proposed v1.0 economy. Starting points, but internally consistent.

| Item | Cost | Yield / effect | Payback |
|---|---|---|---|
| Start (Humans) | 150 W / 60 S / 40 G | 4 workers, 2 militia, 1 tower | — |
| Lumber camp | 30 W | 15 W/night (worker) | 2 nights |
| Quarry | 40 W | 10 S/night (worker) | ~3 nights (via stone value) |
| Market | 50 W / 20 S | 15 G/night (no worker) | ~3–4 nights |
| House | 40 W | +2 worker cap (max 12 workers) | — |
| Palisade (1 tile) | 6 W | 150 HP, goblins can climb at ≤50% | — |
| Stone wall (upgrade palisade) | +10 S | 400 HP, not climbable | — |
| Gate | 15 W / 20 S | 500 HP | — |
| Tower | 40 W / 25 S | auto-fire | — |
| Spike trap | 10 W / 5 G | one use | — |
| Upgrade rule | 50% of base | +50% effect (applies to all, fixes #8) | — |

**Wall ring fix (#1):** the map generator guarantees that natural barriers (cliffs, water, dense forest, ruins) close most of the perimeter. The player only walls **3–4 gaps of 2–5 tiles: 9–16 tiles in total.**

- Palisade for the whole set costs ~55–95 W, so it is affordable on night 1–2.
- Stone upgrade costs 90–160 S, so it is affordable by night 3–4 with a quarry.

This preserves the doc's "affordable by W3" intent.

**Loot (#2):** use doc 06's lower values (goblin 1, orc 2, brute 5, shaman 8, mini-bosses 30/40, final 100). They're the ones the wave table already sums from. Loot auto-collects at dawn (#17), **except** elite chests and boss drops, which the hero must walk over during the night. That gives the hero a reason to move without the pickup chore.

---

## 4. Buildings & spatial decisions

### 4.1 Does placement matter today? Mostly no

- Interior placement (houses, farms, barracks) has no adjacency effects and no threat exposure inside the ring. It's cosmetic.
- Walls go on a fixed edge.
- Towers go on the edge.
- Traps go within 6 tiles on routes.

The only real spatial choices are which edge tiles get towers and gates, and whether node buildings outside the walls are worth the risk. That last one is the best spatial idea in the docs, and it should become the centrepiece.

### 4.2 Make every map a different puzzle

Use a **template-driven generator** (tech-cheap, design-rich):

1. **Keep site on a plateau.** Generated barriers (cliff, river, thick forest, ruins) leave **3–4 gaps**, which are the chokes. Gap widths vary (2–5 tiles). The gap count is the map's primary difficulty knob.
2. **Routes 2–4 per map, each tied to a gap**, with personalities: short/steep (fast arrival, short for towers), long/open (big killing field, good for traps), narrow (cheap to wall, but wolf riders and sappers love it). This finally delivers doc 01's route idea and resolves #13: routes are procedural, 2–4 per map, and are **not** N/E/S/W.
3. **Dormant routes, telegraphed:** "The north pass opens on night 4" is shown on the map from night 1. This creates planned escalation instead of surprise.
4. **Resource nodes outside the walls**, on purpose. The best quarry is past the east gap. You can:
   - expand the wall line to enclose it (more wall tiles),
   - build an **outpost tower** to protect it, or
   - accept that it's raided.

   This is the Kingdom Two Crowns tension, and it is the key spatial economy decision.
5. **Terrain features with rules:** a ford slows enemies 30%, high ground gives towers +2 range, a bridge is a destructible choke, ruins are pre-built half-HP walls. Pick 2–3 per map from a pool of ~8.

**Build radius:** let walls go anywhere within ~10 tiles of the keep, not only on the 12×12 edge. Players can then choose between holding the outer gaps (cheap, few tiles, but far from the keep) and an inner ring (more tiles, but towers overlap).

### 4.3 Wall rings vs mazing vs chokepoints

Doc 01 says enemies attack "the weakest wall", doc 06 says "the nearest wall" (#16). **Resolve with one weighted flow field.**

- Compute one Dijkstra field from the keep.
- Wall tiles are passable at cost = `wallHP / typicalDPS` (in tile-equivalents).
- Enemies follow the gradient. They will detour around a strong wall if walking is cheaper than breaking it, and they will hit thin walls on their way.

This produces "weakest wall *near my route*" naturally. It's readable, and it's cheap: one field per wall change, shared by all enemies. Brutes and sappers can use a second field with lower wall costs ("wall-seekers").

- **Mazing** emerges in a limited way (they walk around if it's cheaper). That is fine because the build radius and the gap geometry cap it. Deliberately leaving a gap as a killing funnel is a *good* strategy and should be viable (They Are Billions, Thronefall).
- **Show the result:** in the day phase, draw the predicted path lines from each active route to the keep, and update them live as you place walls. This one feature makes the spatial game legible, Into the Breach style. It costs a few line segments.

---

## 5. Enemies & waves

### 5.1 Roster readability

Ten types, but several are the same job at a different size:

- goblin vs orc sapper
- goblin vs orc shaman
- goblin grunt vs orc grunt

Counters are also generic: almost every entry says "towers, archers, a Striker hero". Distinct silhouettes with distinct *answers* matter more than count.

**v1.0 roster (7 + elite + 3 bosses):**

| Enemy | Job | Unique counterplay |
|---|---|---|
| Goblin | Swarm, climbs walls at ≤50% | AoE; keep walls healthy or stone-upgraded |
| Goblin Archer | Snipes soldiers and workers from 6 tiles | Hero dive; walls block line of sight |
| Sapper | 2.5 s visible fuse, 120 dmg vs structures; **traps DO hit sappers** (#19) | Hero intercept, traps, kill in the open |
| Wolf Rider | Fast; seeks a *different* gap than its group | Second-gap coverage, hero plug |
| Orc | Tanky line infantry | Sustained DPS |
| Brute | Wall-seeker, 3× damage vs gates, aggroes the hero | Gate HP, hero kiting, traps |
| Shaman ("Listener") | Heals 8 HP/s in an aura, buffs damage | Priority target: hero dive, tower range |
| *Elite* (modifier) | Any type: 2× HP, crown, drops a chest the hero must grab | Hero job |

Cut the orc sapper, the orc shaman and the berserker for v1.0. Reintroduce later, or as Heat additions. Add the PLAN's **battering ram** (#40) as a brute variant post-launch, because it is a clean "gate check" unit.

**Introduction pacing (#18):** one new type per night on nights 1–5, as doc 01 wants:

| Night | New type |
|---|---|
| 1 | Goblin |
| 2 | Archer |
| 3 | Orc |
| 4 | Sapper |
| 5 | Mini-boss |
| 6 | Brute |
| 7 | Shaman |
| 8 | Wolf Rider |

Each debut comes with a one-line callout card.

### 5.2 Telegraphing

Doc 01 says "you must guess, and sometimes guess wrong". Doc 07 says there is a full preview. **Full preview wins.** Guess-wrong losses feel random in a game where you can't move your fort. During the day, show:

- active routes (with path lines),
- the composition summary per route (icons × counts),
- modifiers.

Uncertainty comes from **"?" groups** (one hidden group on nights 7+, route shown, contents hidden), elites, and wolf riders choosing gaps. The Lost Scout / Goblin Spy events, whose only reward was a preview, become "reveal the ? group" or get cut.

### 5.3 Variety curve and scaling

The wave table is hand-authored and linear: every night is "previous night + some". Replace it with a **threat budget** plus templates (numbers in §11). This gives you:

- the threat draft (two different next nights),
- daily seeds,
- endless mode,

all from one generator, with hand-authored *templates* ("goblin rush", "orc column", "sapper raid", "shaman escort") keeping waves composed rather than random soup.

Make modifiers part of the threat draft rather than separate dice rolls. Rain is a weak modifier (−10% speed for everyone); replace it with **Siege** (more brutes, rams post-launch) and **Calm** (half budget, half reward), which the economy doc relied on (#20). Keep Night and Fog.

### 5.4 Bosses

Three bosses is fine. Make each one *test a different part of the fort*, not just "big HP":

- **Goblin King (night 5): swarm test.** Summons 4 goblins every 15 s from the *other* active route. Checks AoE and second-gap coverage.
- **Shaman Chief / First Listener (alternative night-5 boss, v1.1): priority-target test.** Shields allies; must be dived.
- **Warlord (night 10): wall test.** Ground Slam (2 s wind-up ring) stuns soldiers. War Cry buffs everyone nearby. Every 20 s he charges the gate on a telegraphed line. Can the gate hold, and can the hero dodge?

Show boss ability wind-ups with ground decals (circles, lines), not only animation.

---

## 6. Roguelike structure & replayability

### 6.1 The boon pool today

Of the 103 boons:

- ~60 are "+X% stat" in three tiers (10/20/30%), often the same stat (archer damage ×3, tower damage ×3, plus duplicate names, #34).
- 12 are resource gifts (+20/40/60). A one-off resource gift is always worse long-term than a permanent effect, unless it's huge. It's a trap option.
- 12 are "+N income".
- About 6 change rules: Unbreakable, Double Shot, Double Traps, Endless Traps, Free Tower, Heroic Revival.

Problems:

1. **Flat percentages are invisible.** "Towers +10%" doesn't change a single decision or moment. You can't *see* +10%.
2. **Duplicate stacking** turns the draft into "pick the stat you already have". It converges to the same build each time.
3. **Rarity = magnitude** means epics are just bigger numbers, not exciting events.
4. **Too many picks.** ~9–11 picks per run against a balance target of 3–4 boons (#10). Either the targets are wrong or the boons are too weak to matter. Probably both.
5. **The faction and hero boons are copies of the hero passives** (Hold the Line, Rally, Far Shot), so they don't create new builds.

### 6.2 Proposed system: fewer, rule-changing, tagged boons plus blueprints

**Structure:**

- **Two kinds of draft, alternating:**
  - **Blueprints** (even nights) add a *new building or unit* to your build menu for this run: ballista, fire tower, oil cauldron, caltrops field, bell tower, outpost, healer tent, catapult, mercenary camp.
  - **Boons** (odd nights) change rules.

  Start each run with only a core kit (palisade/wall, gate, tower, spike trap, lumber camp, quarry, market, house, barracks). Two runs that draft different blueprints are visibly different forts. This is the single largest replayability lever: Rogue Tower, Thronefall perks, and every deckbuilder's card rewards work this way.
- **Tags:** every boon and blueprint has 1–2 tags, for example `Wall` `Tower` `Trap` `Hero` `Soldier` `Fire` `Gold` `Pale`. The draft weights toward tags you already hold (soft weight, ~2×). Builds then *cohere* without being forced.
- **Synergy ("oath") boons:** a small set that only appears once you hold 2+ items of each of two tags (Hades duo-boon logic). For example, Fire + Trap gives "Tar Pits".
- **No duplicates.** Each boon is unique per run. Magnitude scaling moves into *upgrades*: a draft option can be "upgrade a boon you own" (Tier II), at most once per boon.
- **Rarity = how much a boon changes the rules**, not how big its number is.
- **Curses with upside** (Pale-tagged): strong effect plus a persistent downside. The thematic "Pale bargain" belongs here, and it fits the lore without adding a sanity meter.
- **Hero level-ups: cut.** They are redundant with boons and hard to tune (#35). Each hero instead has a 3-item **hero-specific boon list** that can appear in boon drafts.
- **Pool size for v1.0:**
  - ~36 boons: 24 general, 3 per faction × 3, 3 Pale curses
  - 6 synergy boons
  - ~10 blueprints

  That is ~52 items. Fewer than 103, and every one is a decision.

### 6.3 Branching: the threat draft

A fort can't move across a map, so instead of a Slay-the-Spire node map, **choose the next night**. At the end of dawn the player sees 2 threat cards for the next night:

- **"Goblin Rush via the Ford"**: budget 100%, reward +1 extra boon reroll
- **"Orc Column, Fog, via North Pass"**: budget 125%, reward a Rare-guaranteed draft and +30 G

Each card shows routes, composition, modifier and reward. This adds route choice, risk/reward, telegraphing and a comeback valve (take the easier night when hurt) in one cheap UI. Every 3rd night, one card may be an **event night** (merchant arrives instead of a fight, half-budget raid). That replaces the 25%-roll event system and fixes the 120%-probability problem (#22).

### 6.4 Meta progression: sidegrades, not power

Current renown buys starting resources, +1 worker and +10% wall HP: classic power creep, and grindy. The sinks total about 4,100 renown against ~150–240 per won run (#6), which means 20–30 wins of grinding.

**Replace with:**

- **Milestone unlocks (no currency), for content:** reach night 5 with any faction to unlock faction 2; win once to unlock faction 3; win with a faction to unlock its second hero (post-launch).
- **Renown, for variety:** renown unlocks *new items into the pool* (blueprints, boons, events, map features). New players start with a smaller, curated pool, so early drafts are more coherent; that also helps onboarding. A typical cost is 40–100 renown, and earning is ~5–15 per night survived plus win bonuses. Full unlock lands around 25–35 runs, mostly as a by-product of play.
- **Starting "Charters" (loadouts) as sidegrades:**
  - *Frontier Charter*: +1 worker, −1 tower
  - *Mercenary Charter*: +60 G, no starting militia
  - *Stonewright*: start with stone walls, half wood

  These are unlocked by achievements and are never strictly better.
- **Cap stat meta at 0%.** The only "power" across runs is knowledge and options.

### 6.5 Modes

- **Heat / "Brightness" (ascension) levels 1–10**, unlocked by winning. Each adds one rule: +1 elite per night; the dawn keep heal is removed; a "?" group from night 3; the boss gains a 3rd ability; an extra active route; a 90 s day timer (the timer lives here); smaller starting resources; and so on. This is the long tail for skilled players at near-zero content cost.
- **Daily Watch:** fixed seed (map, threats, drafts via separate RNG streams), fixed faction and hero, 1 modifier. Local best score plus a copyable result string. No server needed.
- **Endless ("The Star Brightens"):** after the night-10 win, continue. Budget +15% per night and +1 stacking modifier every 2 nights; score is nights survived. Needs a higher enemy cap (see tech notes).

---

## 7. Factions & heroes

### 7.1 Are factions different play patterns or stat tables?

Today they're mostly stat tables:

- Humans are "+25% repair".
- Elves have weaker walls and better archers.
- Dwarves have tougher walls and pricier food.
- All three faction resources do the same job (pay for hero abilities), with different regen rules.

The unique buildings are all "+5 resource/wave + a small aura". A player would describe the difference as "numbers", not "how I play".

**Make each faction's resource a different mechanic:**

| Faction | Resource → mechanic | Play pattern |
|---|---|---|
| **Humans: Morale** | A bar that fills when walls hold and kills happen near the hero, and *drains when a structure is destroyed*. At 50/100 it gives fort-wide tiers (+15% fire rate / soldiers immune to fear). | **Momentum.** Clean defence snowballs within a night; a breach collapses it. Rewards tidy walls and hero presence. |
| **Elves: Mana / Living wood** | No stone walls. Living walls (palisade-cost) regrow 20% per dawn plus spend mana to regrow in battle. Mana regenerates in battle (resolve #5: +0.5/s, cap 100). | **Attrition and elasticity.** Cheap, fragile, self-healing defences; the hero manages regrowth mid-battle. Weak to sappers and fire. |
| **Dwarves: Rune ore** | Earned from kills (+1 per orc, +5 per boss) and mines. Spent at dawn to **inscribe runes** onto specific structures (a wall that reflects damage, a tower that chains, a gate that shocks). Permanent for the run. | **Crafting and investment.** Few, very strong, customised structures. Expensive units (gold), cheap stone. |

Hero abilities then run on cooldowns only. One cost dimension is enough in real time.

### 7.2 Nine heroes

Nine heroes means 18 actives, 9 passives and about 24 level-up options, all needing animation, VFX, balance and AI interplay. That is the single largest content cost in the design, and the role passives are largely "+20% walls" or "+15% towers" again.

- **v1.0: 3 heroes, one per faction, each a different role**, so the roles are all represented at launch:
  - Human **Captain** (Vanguard)
  - Elf **Ranger** (Striker)
  - Dwarf **Engineer** (Warden / traps)

  This also restores the doc-02 roster and resolves #14: Fortify stays with the Engineer and blocks sapper *damage* to the target structure for 8 s (#15).
- **Post-launch:** add the remaining roles at about 2 per update. Rename to remove collisions (#34): Elf "Warden" hero → **Thornkeeper**; Elf "Ranger" unit → **Sentinel**; Dwarf "Crossbowman" is the faction's archer (generic `Archer` boons apply to all ranged core units, #33).
- **Hero design rule:** each hero gets *one rule-bending passive*, not a stat bonus.
  - Captain: soldiers within 4 tiles never flee and gain the hero's armour.
  - Ranger: arrows pierce through the first target.
  - Engineer: may place 1 trap during the night by hand.
- **Revival (#7):** 15 s + 2 s per night, cap 35 s. It scales across the whole run.

Units: 2 core (melee, ranged) + 1 special per faction, with the special unlocked by a barracks upgrade (#23). Faction resource is never a unit cost. Base soldier cap is 6, +2 per barracks level; workers come from houses only (#27).

---

## 8. Onboarding, difficulty, failure feel

- **Onboarding:** the first run is locked to Humans/Captain on a fixed "teaching" seed with:
  - 1 route on nights 1–2,
  - pre-marked gaps,
  - no economy panel until night 2,
  - no blueprints until night 2,
  - a one-card callout per new enemy.

  The curated small pool for new players (§6.4) is onboarding by design.
- **Curve:** players outgrow nights 1–3, reach parity on 4–6 and strain on 7–9. That's correct. Make the threat draft the difficulty dial within a run, and Heat the dial across runs. No easy/normal/hard menu is needed for v1.0. Add an "Assist" toggle (keep HP ×2, no renown) for accessibility.
- **Failure feel:**
  - Shorter runs (§2.4) do most of the work.
  - Add a **"what killed you" end screen**: a breach timeline, which gap fell, which enemy did the most keep damage.
  - Pay renown per night survived, so a night-8 loss still unlocks things.
  - **Keep at 0 HP triggers a one-time "Last Stand"**: 20 s in which the hero gains +100% damage and the keep is invulnerable. If the wave ends, you survive at 1 HP. Once per run, it feels heroic, and it is a natural Heat removal.
- **Comeback mechanics:** free dawn repair, the easier threat card, Pale curses (take power now, pay later) and keep-heal drafts. There is no hidden rubber-banding.

---

## 9. Scope: what the MVP must prove

The doc-09 MVP (Humans, 5 buildings, 3 enemies, 10 waves, no boons, events, modifiers or renown) proves "can we build a tower defense in Three.js". It does **not** prove the game's three risky hypotheses.

1. **Hero + fort is more fun than either alone.** The hero has jobs only the hero can do (sapper intercept, elite chest, breach plug, ballista). The fort holds the rest.
2. **Placement matters** on a generated map: gaps, path lines, flow-field targeting of weak walls, an outer node worth fighting for.
3. **Drafting makes runs different:** blueprints plus rule-changing boons plus the threat draft.

**MVP vertical slice ("find the fun"):**

| Area | MVP content |
|---|---|
| Faction / hero | Humans / Captain (2 actives on cooldown, 1 passive) |
| Map | Generator with 2–3 gaps, 2 routes + 1 dormant, 1 outer quarry, 2 terrain features |
| Buildings | Keep, palisade→stone wall, gate, tower, spike trap, lumber camp, quarry, house, barracks (militia) |
| Blueprints | 3 (ballista [hero-operated], fire tower, outpost) |
| Enemies | Goblin, Goblin Archer, Orc, Sapper (+ elite flag) |
| Waves | **7 nights** via threat budget; night 7 = Goblin King boss |
| Drafts | 12 boons, alternating with blueprints; threat draft from night 2 |
| Systems | Persistent keep HP, free dawn repair, path-line preview, tactical zoom, alerts |
| Cut from MVP | Food, faction resource mechanic, events, merchant, modifiers, renown, level-ups |

Seven nights (~15–18 min) lets you iterate the loop twice as fast as 10. If the slice isn't fun with 12 boons and 4 enemies, more content won't fix it.

**Cut or defer:**

- **Cut:** food and upkeep, direct gathering, tower manning, construction timers, the build timer (move to Heat), hero levels, resource-gift boons, stat-only boon tiers, the orc sapper, the orc shaman, rain.
- **Defer:**
  - 6 extra heroes
  - berserker and rams
  - a second biome
  - fort editor tools beyond click-drag walls (drag-to-place walls *is* MVP; it is tiny and essential)
  - sanity / Pale systems

**v1.0 content target:**

| Content | v1.0 |
|---|---|
| Factions / heroes | 3 / 3 |
| Core buildings | 9 + keep |
| Blueprints | 10 |
| Faction structures | 3 (one each) |
| Units | 6 core (2 per faction) + 3 special |
| Enemies | 7 + elite + 3 bosses (2 interchangeable for night 5, 1 final) |
| Wave templates | ~12, budgeted |
| Boons | ~36 + 6 synergy |
| Events | 6 (as threat cards) + merchant |
| Modifiers | 4 (Night, Fog, Siege, Calm) |
| Map features | ~8, 1 biome |
| Heat levels | 10 |
| Modes | Run, Daily, Endless |
| Meta | ~30 pool unlocks + 6 charters |

---

## 10. Recommended Design Changes

Effort: S = days, M = 1–2 weeks, L = 3+ weeks (small team). **MUST** = required for the MVP slice.

| # | Problem | Change | Rationale | Effort | MVP |
|---|---|---|---|---|---|
| 1 | Placement doesn't matter; the 12-segment ring is arithmetically impossible (#1) | Terrain-gapped generator: 3–4 gaps of 2–5 tiles, build radius ~10, outer nodes | Every map is a different puzzle; ring cost becomes 9–16 tiles | L | **MUST** |
| 2 | "Weakest vs nearest" targeting (#16) | Single weighted flow field (wall cost = HP/DPS); wall-seeker variant for brutes and sappers | Emergent weak-point targeting, cheap, predictable | M | **MUST** |
| 3 | Spatial game illegible | Live path-line preview in the day phase | Into the Breach-grade clarity | S | **MUST** |
| 4 | Timer = APM tax | Untimed day, instant construction, "Sound the Horn" button; timer only as a Heat level | Pressure from scarcity, not clicking | S | **MUST** |
| 5 | Hero may be a spectator | Hero job list (sapper intercept, elite chests, breach plug, channelled repair) + 1 hero-operated structure | The hero becomes a verb in the fort | M | **MUST** |
| 6 | Off-screen breaches | Alerts, minimap, hold-to-zoom tactical view at 50% speed | Fairness | M | **MUST** |
| 7 | Repair chores and death spirals | Free dawn repair of damaged structures; rubble rebuild at 50%; **persistent keep HP** (+50/dawn) | Run-long tension without compounding | S | **MUST** |
| 8 | Flat +% boons, duplicate stacking | ~36 unique rule-changing boons with tags, Tier-II upgrades, synergy boons, Pale curses; no resource gifts | Builds that play differently | M | **MUST** (12) |
| 9 | No variety in what you build | Blueprint drafts alternate with boons; start with a core kit | Biggest replayability lever | M | **MUST** (3) |
| 10 | No route or risk choice | Threat draft: choose 1 of 2 next nights (routes, composition, modifier, reward) | Branching, risk/reward, comeback valve | M | **MUST** |
| 11 | Hand-authored linear waves | Threat-budget generator with templates | Powers the threat draft, daily and endless | M | **MUST** |
| 12 | Too many currencies; food death spiral (#3) | Cut food and upkeep; population via houses and barracks | Load ↓, spirals ↓ | S | **MUST** |
| 13 | Worker micromanagement | Auto-assign workers, priority toggle; cut direct gathering and reassign timers | Removes chores | S | **MUST** |
| 14 | Tower manning confusion (#26, #38) | Towers auto-fire; no manning cost | Removes a rule with no decision | S | **MUST** |
| 15 | Run too long (#12) | 10 nights, 25–30 min win; MVP 7 nights | "One more run" | S | **MUST** |
| 16 | Factions = stat tables | Distinct resource mechanics: Morale momentum / Living-wood regrowth / Rune inscription | Different play patterns | L | — |
| 17 | 9 heroes too costly; roster churn (#14) | v1.0 = Captain, Ranger, Engineer; others post-launch; renames (#34) | Scope | S | — |
| 18 | Hero level-ups redundant (#35) | Cut; hero-specific boons in the draft | One progression channel | S | **MUST** |
| 19 | Double gating on abilities | Cooldown only; faction resource drives the faction mechanic | Clarity | S | **MUST** |
| 20 | Redundant enemy pairs | 7-type roster, one debut per night | Readability | S | **MUST** (4) |
| 21 | Bosses are HP bags | Each boss tests one fort aspect; ground-decal telegraphs | Memorable fights | M | 1 boss |
| 22 | Events: 120% odds, overlap with merchant (#21, #22) | Events become threat cards; merchant = event night; prices from doc 08 | One system, honest odds | S | — |
| 23 | Meta = power creep, grind (#6) | Milestone content unlocks; renown buys pool variety and charters; 0% stat meta | Variety over power | M | — |
| 24 | No long tail | Heat 1–10, Daily Watch, Endless | Replayability at low content cost | M | — |
| 25 | Loss at night 9 feels bad | "What killed you" screen, renown per night, one-time Last Stand | Failure teaches | S | partial |
| 26 | No player-side combat numbers (#32) | Adopt the starter numbers below and verify time-to-kill in the debug overlay | Tunability | S | **MUST** |

**Starter player-side combat numbers (#32).** These exist to make time-to-kill checkable. At night 9 the budget is roughly 6,000 enemy HP over ~60 s, so a good fort should field about 100 DPS plus the hero.

| Unit / structure | HP | Damage | Rate | Range | Speed |
|---|---|---|---|---|---|
| Tower | 250 | 12 | 1.0/s | 6 | — |
| Ballista (hero-operated) | — | 60 pierce | 0.5/s | 10 | — |
| Militia | 80 | 6 | 1.0/s | 1 | 2.5 |
| Archer | 50 | 6 | 0.8/s | 5 | 2.5 |
| Spike trap | — | 60 AoE (3×3) | one use | — | — |
| Captain | 400 | 18 cleave (90°) | 1.25/s | 1.5 | 3.5 |
| Keep | 1000 (persistent) | 8 | 1.0/s | 5 | — |

**Resolutions to digest inconsistencies that are design decisions**

| # | Decision |
|---|---|
| 1 | Terrain gaps; 9–16 wall tiles per map; palisade 6 W, stone upgrade +10 S |
| 2 | Doc 06 loot values; auto-collect at dawn, except elite chests and boss drops (hero pickup) |
| 3, 37 | Food removed. MVP stone comes from a quarry (add to MVP) |
| 4 | Lumber camp 30 W → 15 W/night, 2-night payback |
| 5 | Elf mana +0.5/s in battle, cap 100; grove +10 per dawn |
| 6 | Renown ~5–15/night + 50 win; sinks re-priced to ~25–35 runs total; no kill-based renown |
| 7 | Revival 15 s + 2 s/night, cap 35 s |
| 8 | Upgrade = 50% of base cost for +50%, everywhere; Reinforced Gate costs 20 W/80 S |
| 9 | Hero passives are rules, not stacking %; any remaining % bonuses cap at +50% total per stat |
| 10 | ~9 draft picks per run is intended (5 boons + 4 blueprints); balance targets updated to match |
| 11 | Spawn window 20 s (night 1) to 60 s (night 9) |
| 12 | 25–30 min win |
| 13 | 2–4 procedural routes tied to gaps; no fixed compass routes; dormant routes telegraphed |
| 14 | v1.0 heroes: Captain / Ranger / Engineer (Fortify stays with the Engineer) |
| 15 | Fortify: target structure takes no sapper damage for 8 s; the sapper still explodes |
| 16 | Weighted flow field |
| 17 | See #2 |
| 18 | One new type per night (§5.1); doc 06 first-wave values are overridden |
| 19 | Traps hit sappers |
| 20 | Modifiers: Night, Fog, Siege, Calm, delivered via threat cards; no random rolls |
| 21–22 | Events as threat cards; merchant = event night; doc 08 prices |
| 23 | Special unit via barracks L2; faction resource never a unit cost |
| 24 | Dwarves: cheap stone, expensive units; Elves: living walls at palisade cost |
| 25 | 2 actives + 1 passive; Marshal Supply reworked (deferred hero anyway) |
| 26 | No manning |
| 27 | Workers: max 12 from houses; soldiers: 6 + 2 per barracks level; events can't exceed caps |
| 28 | One draft per dawn; a boss replaces the normal draft with a Rare+ draft; no draft after night 10; level-up panel removed |
| 29 | Content unlocks by milestone only; renown never buys heroes or factions |
| 30 | Dawn repair is free; rubble rebuild at 50% |
| 31 | No dynamic difficulty; the threat draft gives the choice |
| 33 | `Archer` tag = all ranged core units |
| 35 | No hero levels |
| 39 | MVP Captain abilities on cooldown only |
| 40 | Trolls, rams and armoured orcs are post-launch |
| 43 | Every night is "night" in fiction; the "Pale Night" modifier is the *deep* night |

---

## 11. Revised run structure

**Run:** 10 nights. Target 25–30 min for a win; failures cluster on nights 4–7 (10–18 min).

| Phase | Length | Content |
|---|---|---|
| Dawn | 15–30 s, untimed | Loot tally, free repairs, keep +50 HP, **draft** (boon on odd nights, blueprint on even), **threat draft** (2 cards) from night 1 onward |
| Day | Untimed (expected 40–90 s) | Instant construction, path lines, horn button |
| Night | 60–150 s | Spawn window 20 s → 60 s; hero jobs; tactical zoom |

**Budget per night** (enemy cost: goblin 4, archer 5, sapper 8, wolf 8, orc 10, shaman 20, brute 25). Threat cards scale it ×0.5 (Calm) to ×1.3.

| Night | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Budget | 30 | 50 | 75 | 100 | 110 + **Goblin King** | 160 | 200 | 250 | 300 | 260 + **Warlord** |
| Active routes | 1 | 1–2 | 2 | 2 | 2 | 2–3 | 3 | 3 | 3–4 | 3 |
| Debut | Goblin | Archer | Orc | Sapper | Boss | Brute | Shaman | Wolf | "?" group | Boss |
| Draft at dawn | Boon | Blueprint | Boon | Blueprint | Rare+ boon (boss) | Blueprint | Boon | Blueprint | Boon | — |

Enemy HP scales +8% per night, and enemy damage +4% per night. Peak simultaneous enemies: ~45 on night 9 in normal play, up to ~120 on Heat and Endless. Elites: 1 per night from night 6 (Heat adds more).

**Twelve sample boons (new philosophy: every one changes a decision or a moment)**

| Boon | Tags | Rarity | Effect |
|---|---|---|---|
| **Kill Box** | Tower, Wall | Common | Towers deal +50% damage to enemies that are attacking a wall or gate, and −25% to all others. *Changes where you put towers.* |
| **Burning Pitch** | Wall, Fire | Common | Enemies attacking a wall take 4 fire damage per second. Below 50% wall HP, they take 8. |
| **Ricochet** | Tower | Common | A tower bolt that kills its target bounces to the next enemy within 3 tiles for 50% damage. |
| **Salvage** | Trap, Gold | Common | Triggered traps refund 50% at dawn. Traps can be placed 3 tiles farther out. |
| **Bounty Board** | Hero, Gold | Common | Elites drop a 25 G chest that the hero must grab before dawn. |
| **Sappers' Bane** | Trap | Rare | A sapper killed by a trap detonates on its own group (120 AoE). *Flips the sapper threat into a resource.* |
| **Thousand Cuts** | Hero, Tower | Rare | Hero hits apply Bleed (max 5 stacks). Towers deal +8% damage per stack. *Hero and tower synergy.* |
| **Veteran's Oath** | Soldier, Hero | Rare | The hero's passive also applies to soldiers within 4 tiles. If the hero falls, nearby soldiers gain +50% damage for 10 s. |
| **Quartermaster** | Gold | Rare | At dusk, gain 10% interest on unspent gold (max 20). *Save vs spend.* |
| **Open Gates** | Wall, Gold | Epic | Gates never close: enemies path through them. Towers next to a gate deal +100% damage. Enemies killed inside the walls drop +2 G. *A whole new fort shape.* |
| **Echoing Horn** | Hero | Epic | When you sound the horn, cast your Ability 1 at the gate of your choice for free. |
| **Pale Bargain** | Pale (curse) | Epic | Take an epic boon of your choice now. Every remaining night spawns 1 extra elite, and dawn no longer heals the keep. |

Synergy example (unlocked by holding Fire ×2 and Trap ×2): **Tar Pits**. Spike traps leave a burning tar tile for 10 s that slows enemies 50% and deals 6 fire damage per second.

---

## Notes for the technical plan (decisions with tech impact)

- **Pathing:** one weighted Dijkstra flow field from the keep (wall cost = HP/DPS), plus a wall-seeker variant. Recompute on structure change. This replaces per-group A*. Path-line preview reads from the same field.
- **Enemy rendering:** `InstancedMesh` per enemy type. The cap is ~60 active in normal runs and ~150 in Endless and Heat. The 50-mesh pool from doc 09 is too small for Endless.
- **Boon architecture:** an event-hook system (onKill, onWallHit, onTrapTrigger, onDawn, onHornSounded, onHeroFall, onStructureDestroyed), plus tags. Not just stat multipliers. Build this in M2–M3, not M4.
- **Waves:** a data-driven threat-budget generator with templates and **separate seeded RNG streams** (map, threats, drafts, loot) for Daily reproducibility.
- **Map generator:** barrier and gap templates, terrain feature flags on tiles (ford, high ground, rubble), dormant routes.
- **Removed systems** (less code): food, manning, construction timers, the build timer, hero levels, worker pathing for gathering (workers can be visual-only walkers to their buildings).
- **Added UI:** threat cards, a blueprint/boon draft, path lines, alerts, minimap, tactical zoom with time scale, keep HP across the run, an end-of-run breach timeline (requires logging damage events per night).
- **State:** keep HP persists across nights. Structures have damaged, rubble and intact states. Night time scale must be supported for the tactical view.
