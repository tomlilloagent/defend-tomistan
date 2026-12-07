# 07 Nights

This doc covers what comes at the fort each night and how the player chooses it: the night table and budgets, the wave generator and its templates, the threat draft (pick 1 of 2 night cards), modifiers, event nights and the merchant. Every battle happens at night. Every night is previewed in full before the horn, and what the card shows is exactly what spawns.

Enemy stats are in `06-enemies.md`. The phase loop (DAWN → DAY → NIGHT), the Last Stand and run length are in `01-core-loop.md`. Drafts and Pale Gifts are in `08-boons-events.md`. Night titles and horn lines come from `10-narrative-and-theme.md` §10. Implementation is in `09-technical-plan.md` §6.6.

---

## 1. Design principles

1. **The preview is the truth.** The card shows routes, path lines, enemy types and counts per route, the modifier and the reward. The spawn plan behind the card is what spawns. Uncertainty comes only from "?" groups (route shown, contents hidden), Crowned elites and Wolf Riders picking their gap.
2. **One new thing per night.** Nights 1–8 each debut one enemy type or boss. Night 9 debuts the guaranteed unknown warband. No night is "last night plus more".
3. **The player chooses the risk.** From dawn 1 on, the player picks the next night from two cards. The threat draft is the difficulty dial inside a run; the Watch is the dial across runs (`08-boons-events.md`). There is no hidden rubber-banding.
4. **Composed, not random.** Nights are built from hand-authored templates ("orc column", "sapper raid"), so they read as warbands, not soup.
5. **Fair spawns.** Groups come in order over a spawn window, never on top of the hero. Bosses telegraph. The map shows where each route will enter all day.
6. **One generator for everything.** The run, Daily, Endless, the Watch and the headless balance runner use the same generator over seeded streams.

---

## 2. Anatomy of a night

1. **Day.** The two threat cards were picked from at dawn; the chosen night's routes, path lines and composition stay on screen all day. Laager fires burn at the map edge where each active route starts.
2. **Sound the Horn.** The player presses the horn (`01-core-loop.md`). A one-line horn banner names the condition: "The horn. The north ford." / "The horn. The star is up." / "The horn. You cannot see the laager fires."
3. **Spawn window.** The first group spawns 5 s after the horn. Groups then spawn in order over the night's spawn window (20 s on night 1, rising to 60 s on night 9). Three seconds before each group, a short horn note sounds and the route's path line pulses.
4. **The fight.** Enemies walk their routes; the hero does hero jobs (`05-hero-control.md` §6).
5. **Night cleared.** When the spawn plan is empty and no enemy is alive, the night ends. There is no night timer. A cleared night goes to DAWN.

**Expected night length:** spawn window plus 30–40 s of walking and fighting: about 60 s on night 1 and about 100 s on night 9.

**Concurrency cap.** At most about 80 enemies are alive at once in a normal run (150 in Endless and the Watch). Spawns over the cap are queued, never dropped. A normal run peaks at about 60.

---

## 3. The night table (1.0)

| Night | Title | Budget | Active routes | Debut | Spawn window | Enemies (standard card) | Crowned | "?" group | Event slot | Draft at dawn |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | The First Night | 30 (fixed) | 1 | Goblin Raider | 20 s | 7 | — | — | — | Boon |
| 2 | Arrows from the Reeds | 50 | 1–2 | Goblin Bowman | 25 s | ~11 | — | — | — | Blueprint |
| 3 | Shields on the Road | 75 | 2 | Orc Shieldman | 30 s | ~12 | — | — | yes | Boon |
| 4 | Something That Hums | 100 | 2 | Goblin Sapper | 35 s | ~15 | — | — | — | Blueprint |
| 5 | The Wagon King | 110 + **Haimareiks** | 2 | boss | 40 s | ~17 + summons | — | — | — | Rare+ boon |
| 6 | Hollow Feet | 160 | 2–3 | Brute, first Crowned | 45 s | ~21 | 1 | — | yes | Blueprint |
| 7 | They Are Listening | 200 | 3 | Listener | 50 s | ~27 | 1 | possible | — | Boon |
| 8 | Wolves at the Second Gap | 250 | 3 | Wolf Rider | 55 s | ~33 | 1 | possible | yes | Blueprint |
| 9 | The Long Night | 300 | 3–4 | "?" warband | 60 s | ~40 | 1 | always | — | Boon |
| 10 | The Unsleeping | 260 + **Gaisawulfs** | 3 | boss | 55 s | ~35 + his final group | 1 | — | — | none (victory) |

- **Budget** is spent in enemy cost points (§5). Threat cards scale it from ×0.5 to ×1.3 (§7).
- **Active routes** are route slots tied to the map's gaps, tagged `short`, `long` or `narrow`; the UI names the real side ("east ford"). A map's **dormant route** opens on a night set by map data (usually 6 or 8). It is drawn faded with its opening night from night 1, and the card for that night marks it "opens tonight".
- **Enemy counts** are typical for a ×1.0 card. Average cost is about 6–7 points per enemy.
- **Drafts:** one per dawn, boon on odd nights and blueprint on even, a Rare+ boon after the boss on night 5, nothing after night 10. That is nine picks per run. Draft content and rules are in `08-boons-events.md`.
- **Run length:** about 15 min of nights, 10 min of days and 3 min of dawns: a win takes 25–30 min. Losses cluster on nights 4–7, at 10–18 min.

### 3.1 Night notes

- **Night 1, The First Night.** A fixed teaching threat, not a card: 7 Goblin Raiders in two groups (4, then 3, 10 s apart) on the shortest route, no modifier. On the teaching seed this is the north ford, through the one pre-marked 3-tile gap; the second gap opens on night 3 (`04-buildings.md`). The lesson: walls stop them, the tower kills them, the hero finishes them.
- **Night 2, Arrows from the Reeds.** Bowmen stop and shoot over the Raiders. Lesson: walls block their line, and the hero can dive them.
- **Night 3, Shields on the Road.** The first armoured column. Towers alone are slow; traps and the hero's gap hold matter. The first event slot.
- **Night 4, Something That Hums.** Sappers. The wall-seeker path line appears in the day preview for the first time. Lesson: put a trap on that line, and intercept the one that gets through.
- **Night 5, The Wagon King.** Haimareiks summons Raiders from the other route every 15 s. Lesson: the second gap must hold without the hero. Boss chest, then a Rare+ boon draft.
- **Night 6, Hollow Feet.** Brutes go for the gate. The first Crowned elite and its chest. Siege can appear from here.
- **Night 7, They Are Listening.** Listeners heal and harden their escort; the whisper rises with each one alive. Lesson: dive. "?" groups can appear from here.
- **Night 8, Wolves at the Second Gap.** Wolf Riders split off to the gap the fort is not watching, and to outer-node workers.
- **Night 9, The Long Night.** The largest budget, every route, and a guaranteed "?" warband. The test of the whole fort before the boss.
- **Night 10, The Unsleeping.** Gaisawulfs tests the gate with charges, and at half HP calls a final group from every route. Clearing the night wins the run.

---

## 4. The MVP night table (7 nights)

The MVP (slice S2) proves the loop with Humans, the Captain, four enemy types, the Crowned and Haimareiks as the final boss. A won MVP run takes 15–18 min.

| Night | Budget | Routes | Debut | Spawn window | Crowned | "?" group | Draft at dawn |
|---|---|---|---|---|---|---|---|
| 1 | 30 (fixed) | 1 | Goblin Raider | 20 s | — | — | Boon |
| 2 | 50 | 1–2 | Goblin Bowman | 25 s | — | — | Blueprint |
| 3 | 75 | 2 | Orc Shieldman | 30 s | — | — | Boon |
| 4 | 100 | 2 | Goblin Sapper | 35 s | — | — | Blueprint |
| 5 | 140 | 2–3 (the dormant route opens) | first Crowned | 40 s | 1 | — | Boon |
| 6 | 180 | 2–3 | mixed warbands on every route | 45 s | 1 | — | Blueprint |
| 7 | 150 + **Haimareiks** | 2–3 | boss | 45 s | 1 | — | none (victory) |

MVP threat cards have no event slots, no "?" groups and only one modifier, **Clear Sky**, from night 2. Templates are limited to goblin rush, bow line, orc column and sapper raid.

---

## 5. Enemy costs

| Enemy | Cost |
|---|---|
| Goblin Raider | 4 |
| Goblin Bowman | 5 |
| Goblin Sapper | 8 |
| Wolf Rider | 8 |
| Orc Shieldman | 10 |
| Listener | 20 |
| Brute | 25 |

- Bosses are outside the budget ("+ Haimareiks"). So are their summons and Gaisawulfs's final group.
- Crowned elites are chosen after the budget is spent and cost nothing extra; their price is the chest the hero must fetch.
- Costs track threat, not HP: a Sapper is cheap in HP but expensive because it opens walls.

---

## 6. Templates and the generator

### 6.1 Templates

A template is a hand-authored warband: a weighted mix, a group size, a leader and a route preference.

| Template | Mix | Group size | Leader | Prefers route | From night |
|---|---|---|---|---|---|
| **Goblin rush** | Raiders 80%, Bowmen 20% | 5–10 | — | short | 1 |
| **Bow line** | Bowmen 50%, Raiders 50% | 4–8 | — | long | 2 |
| **Orc column** | Shieldmen 60%, Raiders 40% | 3–6 | Shieldman | any | 3 |
| **Sapper raid** | 1–3 Sappers with a Raider screen | 4–8 | — | narrow, short | 4 |
| **Forage party** | Raiders (Wolf Riders from night 8) on the economy path | 3–6 | — | nearest outer node | 4 |
| **Brute push** | 1–2 Brutes, Shieldmen | 3–5 | Brute | short | 6 |
| **Listener escort** | 1 Listener, 2–4 Shieldmen, Raiders | 5–9 | Shieldman | long | 7 |
| **Wolf pack** | 2–4 Wolf Riders, Raiders | 4–8 | — | any (riders split off) | 8 |

A forage party goes for buildings on outer nodes and outposts first, then the keep (`06-enemies.md` §6.1). It appears only on maps where the player has built outside the barrier.

### 6.2 Filling a card

At dawn, each card for night *n* is filled from its own seeded stream. All maths is in integers, so a seed always gives the same night.

1. **Budget** = night budget × the card's budget multiplier, plus any extra threat added by Pale Gift costs.
2. **Debut first.** The night's debut type is placed in one group of a template that contains it, worth at least 20% of the budget. Boss nights place the boss and its escort.
3. **Groups.** Until less than 4 points remain: pick one of the card's 2–3 templates by weight, roll a group size that fits the remaining budget, fill it from the template's mix, and assign it to a route. Each active route gets at least one group. A route opening tonight gets the first group after the debut.
4. **Crowned and "?".** Mark the night's Crowned elites (never a Sapper). On "?" nights, one group of at most 20% of the budget is marked hidden.
5. **Spawn plan.** Space the groups evenly over the spawn window, with up to ±15% jitter from the waves stream. A group's leader spawns first. The plan is a list of (time, route, type, count, group, crowned, hidden).

Leftover points under 4 are discarded. The finished plan is stored with the card. If the card is chosen, that plan runs unchanged.

---

## 7. The threat draft

### 7.1 When

- Night 1 is the fixed teaching threat.
- At every dawn from dawn 1 to dawn 9, after the draft, the player sees **two threat cards** for the next night and must pick one. The night cannot start until a card is chosen.
- After night 10, there is no threat draft: the run is won (or continues in Endless, §11).

### 7.2 What a card shows

| Field | Shown |
|---|---|
| Night title and subtitle | "They Are Listening" / "Listeners" |
| Routes | Which routes are active, with path lines on the map when the card is hovered; "opens tonight" for a dormant route |
| Composition | Per route: enemy icons × counts, the boss, Crowned markers, "?" groups as a silhouette-less banner |
| Modifier | Name, one-line effect, its lighting previewed on the map |
| Budget | As a threat level: Light (×0.5), Standard (×0.9–1.1), Heavy (×1.15–1.3) |
| Reward | Gold, a reroll or a Rare-guaranteed draft (§7.4) |
| Kind | Fight or Event |

**Knowledge tiers** add precision, never the baseline. With an *Observed* type, its icon carries counter tags (*Trap*, *Hero*, *Gate*). With an *Understood* type, its silhouette shows inside "?" groups. With an empty archive, the card still shows everything in the table above (`06-enemies.md` §9).

### 7.3 How the two cards differ

- **Card A** is the Standard road: ×0.9–1.1, a modifier at the night's normal chance (§8.2).
- **Card B** is the Heavy road: ×1.15–1.3, a modifier at twice the normal chance, and a bigger reward. On an **event slot**, card B is an event card instead (§9).
- From night 3, card A is a **Calm** card (×0.5) with a 20% chance, at most twice per run, never on boss nights.
- The two cards differ in at least two of: active routes (where the map allows a choice), templates, modifier.
- Both cards contain the night's debut. On boss nights both contain the boss; they differ in route, escort and modifier.

### 7.4 Rewards

| Card | Reward at the next dawn |
|---|---|
| Calm (×0.5) | None, and enemy bounties are halved |
| Standard (×0.9–1.1) | Gold equal to 15% of the night's base budget, rounded to 5 (15 G on night 4, 45 G on night 9) |
| Heavy, ×1.15–1.2 | 25% of base budget in gold, or 1 draft reroll |
| Heavy, ×1.25–1.3 | 25% of base budget in gold, and the next draft is Rare-guaranteed |
| Any card with a modifier | +5% of base budget in gold on top (not Calm) |

Rewards are paid only if the night is cleared. Gold reward sizes follow the value model in `03-resources-economy.md`. Rerolls are a run resource used in the draft (`08-boons-events.md`).

**Example (dawn 3, for night 4):**
- *"Something That Hums, east ford."* Standard ×1.0. Sapper raid and goblin rush on the east ford, a bow line on the long road. No modifier. +15 G.
- *"Something That Hums, under a clear sky."* Heavy ×1.25. Two sapper raids split across both gaps, an orc column on the east ford, Clear Sky. +30 G and a Rare-guaranteed boon draft at dawn 4.

The comeback valve is visible: a hurt fort can take the lighter road and live, at the price of a smaller reward.

---

## 8. Modifiers

Every battle is at night. A modifier is the kind of night it is. At most one modifier per card (Endless stacks them). Modifiers are effect-pipeline sources, so their numbers show in tooltips with their name.

### 8.1 The four modifiers

| Modifier | Horn line | Effect | Budget | Lighting | From night | Scope |
|---|---|---|---|---|---|---|
| **Clear Sky** | "The star is up." | Tower and archer range −15%. Hero damage +10% | ×1.0 | The star is the key light; hard shadows fall south | 2 | MVP |
| **Hollow Fog** | "You cannot see the laager fires." | Tower range −20%. Enemies more than 6 tiles from any structure, soldier or hero are hidden in the fog and off the minimap. Path lines and the card stay true | ×1.0 | Dim moonlight, ground fog drifting against the wind | 4 | 1.0 |
| **Siege** | "The laager has come up the road." | One Brute push group is forced in; the wall-seeker path line is always shown. Rams join after 1.0 | ×1.15 | Moonlight, laager fires close to the edge | 6 | 1.0 |
| **Calm** | "A quiet night." | No other modifier; bounties halved; no card reward | ×0.5 | Moonlight, crickets | 3 | 1.0 |
| *(none)* | "The horn. The north ford." | — | ×1.0 | Overcast: dim moonlight | — | MVP |

"Overcast" is only the name of the no-modifier night in copy and lighting. Rain is not a modifier.

### 8.2 How often

| Nights | Chance of a modifier on card A | On card B |
|---|---|---|
| 1 | never (fixed teaching night) | — |
| 2–3 | 25% | 50% |
| 4–6 | 40% | 80% |
| 7–9 | 60% | 100% |
| 5 and 10 (boss) | Clear Sky or none only | Clear Sky or none only |

A Pale Gift's cost can force the next night's modifier (for example, *The Quiet Hour* forces Clear Sky). A forced modifier replaces whatever the cards rolled. Watch level VI removes Calm cards (`08-boons-events.md` §9).

---

## 9. Event nights

There is no random event roll. Events are threat cards, so they are seen, chosen and honest about their odds.

### 9.1 When

- **Event slots** are nights 3, 6 and 8 in 1.0 (offered at dawns 2, 5 and 7). On an event slot, card B is an event card; card A is a normal fight.
- **The first event slot of a run always offers the Merchant.** Later slots draw from the event pool, with the Merchant at double weight. So a run sees the Merchant offered at least once, usually twice.
- Event cards are not in the MVP. They arrive in slice S4.

### 9.2 How an event night works

- **Merchant** cards replace the fight entirely (§10).
- **Other event cards** are a **half-budget raid** (×0.5, Standard templates, no modifier) with a **choice** printed on the card. The choice is made when the card is picked, so the player knows the whole cost before the horn.
- If the night's debut was due on an event night with no fight, it moves to the next night, which then shows both debuts.
- Event cards pay no threat-card reward. Their choice is the reward.
- Text format: at most two sentences of story; every option states its cost and reward plainly.

### 9.3 The event pool (1.0)

| Event | Story | Choice |
|---|---|---|
| **The Merchant** | "A trader's cart came up the south road. He wants to be gone before the horn." | Shop (§10). No fight tonight |
| **Envoys under a Green Branch** | "Riders from the wagons of Frithareiks ask leave to cross at the ford. They say they only want land." | **Let them pass:** no fight and no bounty tonight; next night's budget +15%. **Turn them back:** half-budget raid; +40 G at dawn |
| **A Survivor from the Road** | "A soldier from the last fort to fall reaches the gate before dark." (The fort is named from the frontier record.) | **Take him in:** +1 soldier if under the cap, else +20 G. **Ask what he saw:** next night's "?" group is revealed and its cards show counter tags. Half-budget raid either way |
| **The Lost Wagon** | "A horde wagon lost a wheel on the long road. It is still loaded." | Half-budget raid. A chest (40 wood, 40 stone, 20 G) sits on the long route outside the walls; the hero must reach it before dawn |
| **The Office's Bounty** | "The Office of the Dux pays for crowned heads." | **Accept:** the raid gains 1 Crowned and every chest tonight pays double. **Decline:** a plain half-budget raid; +10 G |

More events join the pool through renown unlocks (`08-boons-events.md`). Events never give boons for free and never exceed population caps.

---

## 10. The Merchant

A Merchant night has no fight. The phase is MERCHANT, then DAWN as usual (income, free repair, keep heal, draft, threat draft). The night counts as held. There is no bounty and no card reward, and **the road does not wait: the next night's budget is +10%.**

The Merchant shows **three items** drawn from the stock below. The player may buy **up to two**. Prices are in gold and follow the value model in `03-resources-economy.md`: resources sell at about 1.5× their value. The Merchant buys nothing.

| Item | Effect | Price |
|---|---|---|
| Timber | +40 wood | 30 G |
| Cut stone | +40 stone | 45 G |
| Sellsword | +1 core melee soldier, if under the soldier cap | 30 G |
| A common boon | A named common boon, shown before buying | 40 G |
| A blueprint | A named blueprint from the unlocked pool, shown before buying | 60 G |
| Masons | Every rubble structure is rebuilt free at dawn | 35 G |
| Lamp oil | Keep +100 HP (not above its maximum) | 50 G |
| A spare die | +1 draft reroll | 20 G |
| Rune ore (Dwarves only) | +15 rune ore | 25 G |

The Merchant never sells resources the faction does not use and never sells Pale Gifts.

---

## 11. Endless, Daily and the Watch

**Endless** ("The Star Brightens", 1.0). After a won night 10, the player may continue.
- Night budget = 300 × 1.15^(night − 10), rounded.
- Every second Endless night adds one more modifier, stacking (Calm never stacks).
- A boss every fifth Endless night, alternating Haimareiks and Gaisawulfs, with boss HP +25% each time.
- The threat draft and alternating drafts continue. The concurrency cap is 150.
- The score is nights survived. The run ends on defeat and is recorded in the Ledger as held to night 10.

**Daily** (1.0). A fixed seed for map, threats, drafts and loot, a fixed faction and hero, one fixed modifier on every card. Local best and a copyable result string. Daily runs leave no row on the frontier record.

**The Watch** (after 1.0). Ascension levels feed the generator: earlier and extra Crowned, "?" groups from night 4, an extra active route from night 5, no Calm cards, a 90 s day timer, and so on. The ladder is defined in `08-boons-events.md` §9; this doc only promises that each level is generator data, not new code.

---

## 12. Balance rules and targets

1. **Night 1 is winnable** by any hero, any faction and any fort with no drafts.
2. **No hero-only wins.** The generator's nights must overwhelm a fort-less hero by night 3 (`05-hero-control.md` §11).
3. **Losses cluster on nights 4–7.** In a 1,000-seed sweep with three player policies (wall-first, tower-first, economy-first), at least 60% of losses fall on nights 4–7 and fewer than 10% on nights 1–2.
4. **Win rate** for a competent policy that always takes the Standard card: 40–55%. Always taking the Heavy card should lower it by 10–20 points and give about two more Rare drafts per run. Taking Calm when hurt should measurably save runs.
5. **The threat draft must matter.** Blind playtesters must report the two cards as clearly different nights at least 80% of the time.
6. **Peak enemies.** About 60 alive at once on night 9–10 of a normal run; never more than 80.
7. **Merchant reliability.** At least one Merchant is offered in every 1.0 run.
8. **Seconds of fire.** The field HP of a night divided by a typical fort's DPS rises from about 14 s on night 1 to about 35 s on night 9, against a spawn window of 20 s to 60 s (`06-enemies.md` §8.3).

---

## 13. Open questions

1. **Event slots.** Are nights 3, 6 and 8 the right slots, or should events also be offered on night 9 for a last shop before the boss?
2. **The Merchant's +10%.** Is a 10% heavier next night enough of a price for skipping a fight, or should a Merchant night also skip that dawn's draft?
3. **Calm frequency.** A 20% Calm chance from night 3, capped at two, may be too generous for skilled players. Watch level VI already removes Calm; the question is the base game.
