# 01 Core Loop and Run Structure

Purpose: this document defines one run of *Defend Tomistan*: the phases, their order and timing, what the player decides in each, how a run is won and lost, the difficulty arc over ten nights, onboarding, and how failure feeds the next run. Other documents hold the details and are linked where they apply. Scope is marked **MVP** (the first playable roguelite slice, 7 nights, Humans only), **1.0** (launch) or **later**.

---

## 1. The fantasy in one sentence

You command a small fort on the northern frontier of the province of Tomistan, a fort the invasion has not reached yet. Every day you build. Every night the horde comes out of the dark to test what you built, and the pale star watches from the north. If the fort stands through the last night, a rider leaves at dawn with a dispatch for the capital. If it falls, its lamp goes out, and the next fort down the road is already lighting its own.

The setting, names and tone are in `10-narrative-and-theme.md`. In short: a tired late-imperial frontier against the *Farthiuda*, a migrating goblin and orc people with Gothic-style names, led by the war-king **Gaisawulfs the Unsleeping**. They are not raiding. They are leaving something worse behind them.

---

## 2. Design lenses

Every choice in this document is checked against three lenses.

1. **Rewarding.** The player sees and feels progress inside a run (a wall that holds, a tower that pays off, a build that comes together) and across runs (new pool items, dispatches, a growing archive).
2. **Challenging.** Every day forces a real trade-off under scarcity. No safe choice works every time. Pressure comes from resources and threats, never from a clock in the planning phase.
3. **Replayable.** No two runs play the same: a new map, different drafts, a different chosen sequence of nights. A failed run still teaches something useful for the next one.

Two further rules follow from these:

- **Every loss must be readable.** The player can always see where the enemy will come from, what is coming, and what killed them. Uncertainty is deliberate and small (hidden "?" groups, elites, wolf riders picking a gap), never a coin flip on where a wave spawns.
- **The hero is a verb in the fort, not a spectator beside it.** The hero has jobs only the hero can do. The fort holds the rest.

---

## 3. A run at a glance

1. **Select.** Choose a faction, its hero and (once unlocked) a charter. MVP: Humans and Tribune Calla Marro only. See `02-factions.md`, `05-hero-control.md` and `08-boons-events.md`.
2. **The front.** The frontier map shows the next fort in the invasion's path. Each run is a new, procedurally named fort that has not fallen yet (for example *Castellum Tarnacum*). The front advances one site per run, win or lose, and never changes enemy power. See `10-narrative-and-theme.md` §5.
3. **The map.** A seeded, terrain-gapped map: the keep on a plateau, natural barriers (cliffs, water, dense forest, ruins) closing most of the perimeter, and 3–4 gaps (MVP 2–3) that the player must hold. Routes, nodes and features are in `04-buildings.md`.
4. **Day 1.** Untimed. Place walls, towers, traps and income buildings with instant construction. Live path lines show where enemies will walk. Sound the Horn when ready.
5. **Night 1.** A fixed teaching threat. The camera drops to the hero, the horde comes along its routes, and the fort and hero hold or break.
6. **Dawn.** Income arrives, damaged structures are repaired for free, the keep heals a little, and the player makes two choices: one **draft** pick (a boon or a blueprint) and one **threat** pick (which of two nights comes next).
7. **Repeat** Day → Night → Dawn for **10 nights (MVP 7)**. The final night is a boss: Gaisawulfs the Unsleeping (MVP: Haimareiks the Wagon King).
8. **Run ends.** Victory sends a dispatch to the capital and seals the fort's Ledger page. Defeat leaves a recovered, burnt-edged Ledger page and nothing else. Both pay renown and show a run summary.

---

## 4. Run length and phase timing

| Phase | Length | Clock? | Content |
|---|---|---|---|
| **Dawn** | 15–30 s | Untimed | Loot tally, income, free repairs, keep +50 HP, draft pick, threat pick |
| **Day** | Expected 40–90 s | Untimed | Instant construction, path lines, upgrades, worker toggles, training, Sound the Horn |
| **Night** | 60–150 s | Spawn window only | Spawn window grows from 20 s (night 1) to 60 s (night 9); hero jobs; tactical view |

- **A won run takes 25–30 minutes.** A typical loss comes on nights 4–7 and takes 10–18 minutes.
- **MVP:** 7 nights, about 15–18 minutes for a win.
- The only clock in a run is the night's spawn window. Day and dawn wait for the player. Pause works in every phase.
- Short runs matter. A loss after 15 minutes says "one more run". A loss after 50 minutes says "never again".

---

## 5. Day

### 5.1 Goal

Turn what you have into a fort that survives the next night, and decide how much to invest in the nights after that. The question of every day is: *where will they hit, and do I spend on walls, towers, traps, economy, or an outpost to claim an outer node?*

### 5.2 What the player can do

1. **Place structures** on buildable tiles inside the build radius (about 10 tiles from the keep), or on resource nodes. Construction is instant. Walls can be drag-placed as a line. See `04-buildings.md` for every structure, its cost and its rules.
2. **Upgrade** a structure to Level 2, or a palisade to a stone wall.
3. **Undo** any placement made this day for a full refund, until the horn. **Demolish** an older structure for a 50% refund. See `03-resources-economy.md` §8.
4. **Rebuild rubble** at 50% of its cost.
5. **Toggle work** on an income building. Workers auto-assign to every building whose toggle is on. Turning off an exposed outer building keeps its worker safe for the night, at the cost of its income.
6. **Hire workers** to replace losses, and **train soldiers** at the barracks, within the caps.
7. **Read the next night.** The chosen threat card stays on screen: active routes (as path lines), composition (icons × counts), modifier, any dormant route and the night it opens.
8. **Watch the path lines change.** As a ghost structure is hovered, the predicted paths and the predicted breach point update before the click.
9. **Dwarves (1.0):** inscribe runes on structures, at dawn. See `02-factions.md`.
10. **Sound the Horn.** A confirm appears only if workers are outside the walls or resources are unspent.

### 5.3 What the player cannot do

1. **Control the hero.** The hero waits at the keep during the day. The modes stay clean: build by day, fight by night.
2. **Fight.** No enemies are on the map during the day.
3. **Change the terrain.** The map is fixed for the run. Only structures change it.
4. **Run out of time.** There is no build timer in normal play. An optional day timer exists only as a rule of the Watch (level IX, after 1.0; see `08-boons-events.md` §9).

### 5.4 Why the day is untimed

Pressure comes from scarcity and from the night the player chose, not from clicks per second. A timer would only limit how many clicks fit into a phase whose income is paid per night, so it would tax speed without adding decisions. An untimed day also lets new players read path lines and threat cards properly, which is where the spatial game lives.

### 5.5 Rewarding and challenging day choices

Rewarding:

1. Every structure placed changes the fort visibly, and usually changes the path lines too.
2. Closing the last gap gives a clear moment: a sound, the path lines rerouting to a predicted breach point instead of an open gap.
3. Income buildings pay back within two or three nights, and the income is shown arriving at dawn.

Challenging:

1. Wood, stone and gold are all short on day 1. The player cannot wall every gap, build towers and start an economy at once. See the reference curve in `03-resources-economy.md` §9.
2. The best stone node usually lies outside the barrier. Claiming it means more wall tiles, an outpost, or accepting raids on its workers.
3. Routes differ. A short route reaches the walls fast. A long route is a killing field for traps and towers. A narrow route is cheap to wall but loved by sappers and wolf riders. The threat card shows which routes are active; the player chooses which gaps to make strong.
4. Leaving a gap open as a deliberate killing funnel is a real strategy, not a mistake.

---

## 6. Night

### 6.1 Goal

Survive the night, protect the keep, and keep workers and soldiers alive. Every battle in the game happens at night. The question of every night is: *which hero job right now: the sapper, the Listener, the breach, or the Crowned elite's chest?*

### 6.2 How a night starts

1. The player sounds the horn. Birds go quiet just before it. A one-line banner names the night's modifier, if any ("The horn. The star is up.").
2. Workers at inner buildings walk to the keep. Workers at outer buildings stay at their posts, exposed, unless an outpost shelters them.
3. The camera drops to the hero at the keep.
4. Laager fires burn on the map edge where the routes begin. Enemies spawn in groups along the chosen card's routes over the spawn window (20 s on night 1, up to 60 s on night 9). The spawn plan is exactly what the threat card showed.

### 6.3 How a night ends

1. **Cleared:** every enemy in the spawn plan has spawned and died, and the keep stands. The run moves to dawn. The hero stays where the player left them until dawn begins.
2. **Final night cleared:** victory.
3. **Keep at 0 HP:** if the Last Stand is unspent, it fires (§8.3). Otherwise the run ends in defeat at once, even if enemies remain.

The hero falling never ends a run. The hero revives at the keep after a delay that grows with the night number (see `05-hero-control.md`).

### 6.4 What the player does in battle

- **The hero** is under direct control (WASD or click-to-move) with two abilities on cooldown and one rule-bending passive. Abilities use cooldowns only; no resource is spent on them.
- **Hero jobs** give the hero reasons to move that nothing else in the fort can cover:
  - **Sapper intercept.** Goblin Sappers light a visible 2.5 s fuse at a wall. The hero is the answer.
  - **Priority dives.** Listeners heal the warband around them. The hero dives on them.
  - **Breach plugging.** When a wall falls, the hero holds the hole.
  - **Channelled repair.** The hero stands by a damaged structure and holds a key to restore HP. Apart from the Elf Regrowth action (`02-factions.md`), this is the only battle-time repair the player directs.
  - **Elite chests.** Crowned elites and bosses drop chests that must be walked over before dawn, or they are lost. All other loot collects itself at dawn.
  - **Hero-operated structures.** Blueprints such as the ballista fire only while the hero operates them.
- **Soldiers** take simple orders (hold, follow the hero, defend the keep) and fight on their own. Towers fire on their own. Nobody mans anything except the hero.
- **The fort-wide view.** Hold the tactical-view key to pull the camera back to build height while the game runs at half speed. A minimap and edge-of-screen breach alerts ("East gap: wall 30%") make sure no breach happens unseen.
- **No building at night.** No placement, upgrades or demolition. The fort the player built is the fort they fight with.

Controls, the camera and hero abilities are in `05-hero-control.md`. Enemy behaviour is in `06-enemies.md`.

### 6.5 Rewarding and challenging battle moments

Rewarding:

1. A wall that holds against a swarm, with enemies piling up under the towers.
2. A sapper caught in the open a second before its fuse ends.
3. A Crowned elite's chest grabbed under fire.
4. A clean night (no structure reduced to rubble, no keep damage) pays a small gold bonus.

Challenging:

1. Enemies follow a flow field weighted by wall HP: they take an open gap if one exists, and otherwise hit the weakest wall near their route. Thin spots are punished.
2. Each enemy type asks a different answer: swarms climb damaged palisades, Shieldmen soak damage, Brutes hunt gates, sappers blow walls, wolf riders seek a different gap. See `06-enemies.md`.
3. Abilities are on cooldown. Spending one early leaves the hero exposed later.
4. The hero cannot be everywhere. Where the hero stands matters more than how strong the hero is.

---

## 7. Dawn

### 7.1 Goal

Recover, see what worked, and make the two choices that shape the next night.

### 7.2 Dawn resolution (always in this order)

1. **Income** from staffed buildings that are not rubble, plus all loot left on the field. A building that fell during the night produces nothing this dawn.
2. **Free repair:** every damaged structure returns to full HP. Rubble stays rubble.
3. **The keep heals 50 HP.** Keep HP otherwise persists for the whole run.
4. **Night summary:** enemies killed, structures lost (and where), workers lost, gold earned, keep damage taken.
5. **Draft:** pick one of three cards.
6. **Threat:** pick one of two cards for the next night.

Both panels block until resolved. Then the next day begins.

### 7.3 The draft

One draft per dawn, alternating:

- **Boon dawns** (after odd nights) offer rule-changing, tagged boons, Tier II upgrades of boons already held, synergy boons once their tags are met, and sometimes a **Pale Gift**: a strong effect with an explicit, lasting cost.
- **Blueprint dawns** (after even nights) add a new structure or unit to this run's build menu, on top of the core kit.
- **After a boss** the draft is a Rare-or-better boon draft.
- **After the final night** there is no draft.

A 10-night run makes 9 picks: 5 boons and 4 blueprints. The MVP's 7-night run makes 6: 3 boons and 3 blueprints. Contents, rarity, tags and rules are in `08-boons-events.md`.

### 7.4 The threat draft

The fort cannot move, so the run branches through *time* instead of space. At each dawn the player sees two threat cards for the next night. Each card shows its active routes (drawn as path lines), its composition, its modifier, and its reward (gold, a reroll, or a Rare-guaranteed draft). A harder card pays more. A hurt fort can take the easier night.

- **Night 1** is a fixed teaching threat with no choice.
- From **dawn 1** on, every next night is chosen from two cards.
- Some cards are **event nights**: a merchant visit instead of a fight, or a half-budget raid with an attached choice.
- Modifiers arrive only through threat cards: **Clear Sky** (the star is up; tower range −15%), **Hollow Fog**, **Siege** and **Calm**. MVP has Clear Sky only.

Night budgets, the card generator, modifiers, events and the merchant are in `07-waves.md`.

---

## 8. Winning, losing and the Last Stand

### 8.1 Victory

The run is won when the final night is cleared: night 10 (MVP: night 7), with its boss dead. The victory screen offers the **dispatch**: the player picks 1 of up to 3 lessons drawn from what the fort actually faced, and a lore fragment is added automatically. The fort's Ledger page is sealed. A seal goes on the frontier map.

**Endless (1.0):** after a victory the player may keep going. The budget rises 15% per night and a stacking modifier is added every 2 nights. The score is nights survived. The dispatch is sent before Endless begins, so it is never at risk.

### 8.2 Defeat

The run ends when the keep reaches 0 HP and the Last Stand is spent. The fort, its structures, boons, blueprints, resources and soldiers are gone. Nothing carries into the next run except meta progress. A defeat sends no dispatch. Its Ledger page is "recovered by a road patrol" and tells how the fort died. A char mark goes on the frontier map.

### 8.3 The Last Stand

Once per run, when the keep would fall, the **Last Stand** fires: for 20 seconds the keep cannot be damaged and the hero deals +100% damage. A hero who is down when it fires revives at the keep at once, at 50% HP. If the night is cleared in time, the keep survives at 1 HP and the run continues. If not, the run ends. The Veteran's Charter and Watch level X remove it (`08-boons-events.md`).

### 8.4 Keep HP is the run's health bar

The keep has 1000 HP that **persist across all nights**, healed only by 50 at each dawn and by a few boons or event choices that cost power elsewhere. Every leak through the defence has a lasting, visible cost. One bad night hurts the run without compounding into the next night: walls come back at dawn, the economy keeps paying, and the threat draft offers an easier night.

---

## 9. The difficulty arc

### 9.1 Nights 1 to 10 (1.0)

| Night | Debut | Shape of the night | Dawn draft after it |
|---|---|---|---|
| 1 | Goblin Raiders | Fixed teaching night, 1 route | Boon |
| 2 | Goblin Bowmen | 1–2 routes | Blueprint |
| 3 | Orc Shieldmen | 2 routes | Boon |
| 4 | Goblin Sappers | 2 routes | Blueprint |
| 5 | **Haimareiks, the Wagon King** (boss) | 2 routes; he summons raiders on the other route | Rare+ boon |
| 6 | Brutes; first Crowned elite | 2–3 routes | Blueprint |
| 7 | Listeners | 3 routes | Boon |
| 8 | Wolf Riders | 3 routes | Blueprint |
| 9 | One hidden "?" group | 3–4 routes, the largest ordinary night | Boon |
| 10 | **Gaisawulfs the Unsleeping** (final boss) | 3 routes, gate charges | — (victory) |

- **Nights 1–3, learning.** Small warbands, few routes. A new player should usually clear night 3. Players outgrow these nights as they learn.
- **Nights 4–6, pressure.** Sappers and Brutes test walls and gates. A second and third gap become active. The first boss tests second-gap coverage. The player must commit to a build.
- **Nights 7–9, strain.** Listeners, wolf riders, elites and the hidden group. Hero jobs matter most here, and losses cluster here.
- **Night 10, the wall test.** The war-king charges the gate on a telegraphed line. Victory should take a good build and good hero play.

### 9.2 MVP arc (7 nights)

| Night | MVP content |
|---|---|
| 1 | Goblin Raiders, 1 route (teaching seed) |
| 2 | Goblin Bowmen |
| 3 | Orc Shieldmen; second route active |
| 4 | Goblin Sappers |
| 5 | First Crowned elite; the dormant route opens |
| 6 | Mixed warbands on every route |
| 7 | **Haimareiks, the Wagon King** (final boss of the MVP) |

Budgets, group templates and exact compositions for both arcs are in `07-waves.md`. Enemy stats are in `06-enemies.md`.

### 9.3 Difficulty rules

1. **One new enemy type per night**, with a one-line callout card the first time it appears.
2. **Enemy HP rises 8% per night and enemy damage 4% per night**, so nights get bigger faster than they get more lethal.
3. **Everything coming is shown.** A careless fort can fall; a careful fort never falls to something it could not see.
4. **No hidden rubber-banding.** A clean night does not make the next night harder, and a bad night does not make it easier. The player sets the pace through the threat draft.
5. **No difficulty menu.** The threat draft is the dial within a run. The Watch (after 1.0) is the dial across runs. An **Assist** toggle doubles keep HP and pays no renown.

---

## 10. Failure and comeback

### 10.1 Comeback valves (all visible, all chosen)

1. **Free dawn repair** of everything damaged.
2. **Rubble at half price**, so a lost wall is a setback, not a crater in the economy.
3. **The easier threat card.** A smaller budget and a smaller reward.
4. **Pale Gifts.** Power now, paid for later.
5. **Keep-heal drafts and event choices**, at a cost in power.
6. **The Last Stand**, once.

### 10.2 What a loss teaches

- **"What killed you."** The defeat screen shows a per-night breach timeline (which gap fell, when) and the top sources of keep damage.
- **The Ledger** tells the fort's story in 4–6 sentences, in the faction's voice.
- **Renown per night survived**, so a night-8 loss still unlocks pool items.

### 10.3 What carries across runs

1. **Knowledge.** Maps, enemy behaviour, boon combinations and build orders. This is the most important carryover, and the game supports it with the Ledger, the Codex of the Road (bestiary) and path lines.
2. **Pool unlocks** bought with renown: new boons, blueprints, map features and event cards in the draft pools. A new player's pool is smaller and more coherent by design.
3. **Milestone unlocks:** factions and heroes.
4. **Charters:** sidegrade starting loadouts, never strictly better.
5. **Dispatch lessons:** information (tooltips, counter tags, true names) and, at the highest knowledge tier, a counter item added to the pool.

**Meta progression adds 0% stats.** A fully unlocked player has more options than a new player, not more power. Details: `08-boons-events.md` (renown, milestones, charters) and `10-narrative-and-theme.md` §8 (dispatches and knowledge tiers).

---

## 11. Onboarding

The first run is locked to Humans and Tribune Calla Marro on a fixed teaching seed.

**The first minute:**

1. Place 3 palisade pieces in a pre-marked gap.
2. Place 1 tower behind it.
3. Sound the horn.
4. Drop into the hero.
5. Kill a handful of Goblin Raiders.
6. Watch the rest break on the wall.

**The rest of the first run:**

- Nights 1–2 use one route, with gaps pre-marked.
- The economy panel appears on day 2.
- Blueprints appear from dawn 2.
- Each new enemy type gets a one-card callout.
- The draft pool is the small curated starting pool.

From the second run on, the player chooses freely among unlocked options.

---

## 12. Why this is replayable

1. **A new map every run:** different gaps, routes, outer nodes and terrain features.
2. **A new sequence of nights:** the threat draft makes each run's night order a choice.
3. **Different forts:** blueprints change what can be built, and boons change how it behaves.
4. **Three factions (1.0)** with different mechanics: Human morale momentum, Elf living wood, Dwarf rune inscription.
5. **Many viable fort shapes:** gap walls, killing funnels, inner rings, outposts, trap fields, hero forts.
6. **Short runs:** a failed run is a lesson, not a lost evening.
7. **The front moves on:** each run is a new fort with a new name, a new Ledger page and, if it holds, a new letter in the archive.

---

## 13. Modes

| Mode | Scope | Summary |
|---|---|---|
| **Run** | MVP | The standard 10-night run (MVP 7) |
| **Daily** | 1.0 | Fixed seed, faction and hero; leaves no mark on the frontier map; writes a Ledger page |
| **Endless** | 1.0 | Continue after a victory; scored by nights survived |
| **The Watch** | After 1.0 | Ascension ladder, levels I–X, each adding one rule and one visual tell. Unlocked by winning |

---

## 14. Scope summary

| Feature | MVP | 1.0 | Later |
|---|---|---|---|
| Nights per run | 7 | 10 | — |
| Factions / heroes | Humans / Captain | 3 / 3 (one per faction) | More heroes per faction |
| Untimed day, instant build, horn, path lines | Yes | Yes | — |
| Persistent keep HP, free dawn repair, rubble, Last Stand | Yes | Yes | — |
| Draft (boons alternating with blueprints) | 12 boons, 3 blueprints | ~36 boons + 6 synergies, ~10 blueprints | — |
| Threat draft | From dawn 1 | Plus event and merchant cards | — |
| Modifiers | Clear Sky | Clear Sky, Hollow Fog, Siege, Calm | — |
| Tactical view, minimap, breach alerts | Yes | Yes | — |
| Ledger, frontier record, victory dispatch | Simple | Full archive, lesson choice, replies | Ruins of fallen forts |
| Renown, milestones, charters | — | Yes | — |
| Daily, Endless | — | Yes | — |
| The Watch | — | Hooks only | Yes |

---

## Open questions

1. **Partial dispatch.** Should a lost run that killed the night-5 boss send a partial dispatch (report and lore, no lesson)? Default: off, kept as a playtest flag in case new players are starved of archive progress.
2. **Night 1 for veterans.** Should experienced players be able to skip the fixed teaching night 1 and take a threat card from the start?
