# 03 Resources and Economy

Purpose: this document defines what the player spends in a run and where it comes from: the three core resources, the faction resources, workers and soldiers as population, income per night, loot and gold values, the rules for upgrades, rebuilding and refunds, and a reference curve that shows the numbers close. Per-building costs, HP and upgrades are in `04-buildings.md`. Renown and other meta currencies are in `08-boons-events.md`.

---

## 1. Design principles

1. **Few currencies, each a decision.** Wood, stone and gold each create a choice the others do not. Anything that is only a delayed tax or a chore is not in the game.
2. **Scarcity with a choice.** The player never has enough of everything. Every day forces a choice between defence now and income later, and between the safe inner economy and the rich outer node.
3. **Visible income.** Income arrives at dawn, building by building, on screen. Workers are visible people walking to visible buildings.
4. **No death spirals.** A bad night hurts, but it does not compound. Damaged structures are repaired free, rubble is rebuilt at half price, and the economy keeps paying. Lasting damage goes to the keep's HP, not to the player's income.
5. **Spend, don't hoard.** Nothing earned in a run carries out of it. Income is paid once per night, so saving is a choice with a visible cost.
6. **Faction asymmetry (1.0).** Each faction feels a different bottleneck and has its own resource with its own mechanic.

---

## 2. Resources at a glance

| Resource | Role | Main sources | Main uses |
|---|---|---|---|
| **Wood** | Cheap and fast: the building material | Lumber camps | Palisades, towers, income buildings, houses, traps |
| **Stone** | Durable: the defence material | Quarries | Stone walls, towers, gates, the market |
| **Gold** | The combat economy | Loot, the market, idle workers, threat rewards | Upgrades, traps, soldiers, hiring workers, blueprints, the merchant |
| **Faction resource** (1.0) | Drives the faction mechanic | See §6 | See §6 and `02-factions.md` |

Not currencies, but tracked alongside them:

- **Workers:** a visible population that staffs income buildings (§3).
- **Soldiers:** a capped population trained with gold (§4).
- **Keep HP:** the run's health bar, persistent across nights (`01-core-loop.md` §8.4).
- **Rerolls:** a run resource granted by threat-card rewards, spent in the draft (`08-boons-events.md`).

There is **no food and no upkeep**. Workers and soldiers cost nothing per night. Population is limited by houses (workers) and the barracks (soldiers).

### 2.1 Starting resources

| Faction | Wood | Stone | Gold | Workers | Soldiers | Scope |
|---|---|---|---|---|---|---|
| **Humans** (the Limitanei) | 160 | 60 | 40 | 4 | 2 Militia | MVP |
| **Elves** (the Treaty Kin) | 190 | 20 | 40 | 4 | 2 core soldiers | 1.0, provisional |
| **Dwarves** (the Fabricae) | 120 | 120 | 30 | 4 | 2 core soldiers | 1.0, provisional |

Every run starts with the keep and nothing else built. A starting loadout must let the player close the first gap with palisades, place one tower and start one or two income buildings on day 1, and not much more. Charters (`08-boons-events.md`) change these numbers as sidegrades.

---

## 3. Workers

### 3.1 What workers do

Workers staff income buildings that need them (lumber camps and quarries). One worker per building. There is no direct gathering from nodes, no repair duty, no tower manning and no reassignment timer.

- **Auto-assign.** At each placement, at the horn and at dawn, workers fill buildings whose **work toggle** is on, in a fixed priority order (data). The player never drags a worker.
- **The toggle** is the one worker decision: switch off an exposed building for a night to keep its worker safe, and lose that night's income from it.
- **Idle workers** do odd jobs around the fort and earn **2 gold each per night**. No worker is ever worthless.

### 3.2 Population

| Rule | Value |
|---|---|
| Workers at start | 4 |
| Worker cap from the keep | 4 |
| Each house | +2 workers, who move in at once |
| Maximum | 12 workers (the keep plus 4 houses) |
| Hiring a replacement worker at the keep | 15 gold, day only, up to the cap |

### 3.3 Exposure and loss

At the horn, workers at inner buildings walk to the keep. **Workers at outer buildings stay at their posts all night.** Raider groups use an economy-seeking path toward outer buildings, so an outer quarry is income with a risk attached. An outpost blueprint can shelter nearby workers (`04-buildings.md`).

A dead worker is a real loss: that building produces nothing until a replacement is hired. Losing one worker is a setback. Losing three in one night is serious, but recoverable for 45 gold.

---

## 4. Soldiers

Soldiers are trained at the barracks with gold, instantly, during the day. They cost nothing after that.

| Rule | Value |
|---|---|
| Soldier cap | 6, +2 per barracks level (8 at Level 1, 10 at Level 2) |
| Barracks per fort | 1 |
| Militia (Human core melee) | 15 gold |
| Core ranged soldier (1.0) | 20 gold |
| Faction special unit (1.0, needs barracks Level 2) | 40 gold |

The faction resource is never a unit cost. Unit stats and faction rosters are in `02-factions.md`. MVP: Militia only.

---

## 5. Wood, stone and gold

### 5.1 Wood

- **Source:** lumber camps beside forest (`04-buildings.md` §5). A staffed lumber camp yields **20 wood per night** (30 at Level 2).
- **Uses:** almost everything starts with wood. Palisades, towers, lumber camps, quarries, houses, the market, the barracks and most blueprints.
- **Scarcity:** wood is the early bottleneck. Day 1 and day 2 are a wood budget. By the middle of the run, two or three camps make wood comfortable, and stone becomes the question.
- **Tuning rule:** a lumber camp built on day 1 has paid for itself by dawn 2 and is pure profit afterwards. If payback takes longer than two nights, camps feel bad. If it happens in one, there is no decision.

### 5.2 Stone

- **Source:** quarries on stone nodes. A staffed quarry on an inner node yields **12 stone per night** (18 at Level 2). A quarry on a **rich outer node** yields **24 stone per night** (36 at Level 2).
- **Uses:** stone walls (the palisade upgrade), towers, gates, the market and the barracks.
- **Scarcity:** stone decides when the walls become safe. The inner node alone is slow. The rich outer node doubles or triples stone income, but it sits beyond a gap, its worker stays outside at night, and holding it costs more wall tiles or an outpost.
- **Tuning rule:** stone walls on every gap tile (9–16 tiles, 90–160 stone) should be reachable around night 6 with both quarries, and only partly reachable by night 9 with the inner quarry alone. If full stone is reachable without the outer node, the outer node is not a decision.

### 5.3 Gold

- **Sources:**
  1. **Loot** from enemies, collected automatically at dawn (§7).
  2. **Chests** from Crowned elites and bosses, which the hero must walk over before dawn (§7).
  3. **The market (1.0; not in the MVP):** 12 gold per night (18 at Level 2), no worker needed.
  4. **Idle workers:** 2 gold each per night.
  5. **A clean night:** +10 gold when no structure became rubble and the keep took no damage.
  6. **Threat-card rewards** and event choices (`07-waves.md`).
- **Uses:** Level 2 upgrades (§8.1), spike traps, soldiers, replacement workers, blueprint structures, the merchant.
- **Scarcity:** gold is tight early, when the player wants traps and the first upgrade, and comfortable late if the fort kills well. Gold rewards fighting well; the market is a supplement, never a replacement.
- **Tuning rule:** loot is the main gold source. Over a 10-night run, loot and chests should be at least half of all gold earned, even for a player who builds the market on day 3.

---

## 6. Faction resources (1.0)

Each faction's resource drives a different mechanic. It never pays for hero abilities (those use cooldowns) and never pays for units. The mechanics are defined in `02-factions.md`. The economy-side numbers are:

| Faction | Resource | How it is earned | What it does |
|---|---|---|---|
| **Humans** | **Morale** (a meter, 0–100) | Fills when walls hold and when the hero kills near the walls; drains when a structure becomes rubble | Grants fort-wide tiers at 50 and 100. It is not spent and cannot buy anything |
| **Elves** | **Mana** (cap 100) | +0.5 per second during the night; +10 per Grove at dawn | Spent in battle to regrow living walls |
| **Dwarves** | **Rune ore** (cap 100) | +1 per Orc Shieldman or Brute killed; +5 per boss; +3 per staffed quarry per night | Spent at dawn to inscribe runes on specific structures, permanent for the run |

Faction resources reset at the start of every run. The MVP has none of them.

---

## 7. Loot and gold values

All loot is gold. There are no item drops to sell and no resource drops. The one exception is the chest from the Lost Wagon event card (`07-waves.md`), which holds wood and stone as well as gold.

### 7.1 Gold per enemy

| Enemy (imperial name) | Gold | Budget cost (`07-waves.md`) |
|---|---|---|
| Goblin Raider | 1 | 4 |
| Goblin Bowman | 1 | 5 |
| Goblin Sapper | 2 | 8 |
| Wolf Rider | 2 | 8 |
| Orc Shieldman | 2 | 10 |
| Brute | 5 | 25 |
| Listener | 8 | 20 |

A night pays roughly **0.2 gold per point of budget**. Listeners pay more because the hero must go and get them.

### 7.2 Chests (hero pickup)

| Source | Chest | Notes |
|---|---|---|
| **Crowned elite** (any type) | 20 gold, plus its normal loot | 1 per night from night 6 (MVP: from night 5) |
| **Haimareiks, the Wagon King** | 30 gold | The dawn after him also brings a Rare+ boon draft |
| **Gaisawulfs the Unsleeping** | 100 gold | Matters only if the player continues into Endless |

A chest drops where its carrier died and lasts until dawn. If the hero has not walked over it by then, it is lost. Every other kind of loot collects itself at dawn, so the hero is never sent on chores after a fight.

### 7.3 Expected loot by night

These follow from the night budgets in `07-waves.md` and are used to check the reference curve (§9). Card multipliers move them up or down.

| Night | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Base budget | 30 | 50 | 75 | 100 | 110 + boss | 160 | 200 | 250 | 300 | 260 + boss |
| Loot (approx. gold) | 7 | 11 | 16 | 22 | 24 + 30 chest | 35 + 20 chest | 44 + 20 | 55 + 20 | 66 + 20 | 57 + 100 |

---

## 8. The cost model

### 8.1 Upgrades

- Most structures have **one upgrade, to Level 2**.
- **Level 2 costs gold** equal to half the structure's base wood plus stone, rounded down to the nearest 5. (A tower at 35 wood and 20 stone has a Level 2 cost of 25 gold.)
- **Level 2 gives +50% to the structure's main number:** damage for a tower, yield for an income building, HP for a gate.
- **The palisade to stone wall upgrade is the exception:** it costs 10 stone, and it changes the wall's kind (more HP, not climbable), not its level.
- Exact Level 2 costs and effects per structure are in `04-buildings.md`.

### 8.2 Repair and rubble

- **Damaged structures are repaired free at dawn.** There is no repair cost and no repair queue.
- **Rubble** (a structure at 0 HP) stays on its tile, passable to enemies, until rebuilt. **Rebuilding costs 50% of the structure's base cost**, in the same resources, rounded up. A rebuilt structure comes back at Level 1; a rebuilt stone wall comes back as a stone wall.
- **During the night**, only the hero's channelled repair restores HP, and it costs nothing (`05-hero-control.md`). Faction exceptions (Elf Regrowth and Groves, the Dwarf Runesmith) are in `02-factions.md`.

### 8.3 Undo and demolish

- **Undo:** any structure placed or upgraded this day can be removed before the horn for a **full refund**. The untimed day is for planning, so a misclick costs nothing.
- **Demolish:** any older structure can be removed during the day for a **50% refund** of what was paid for it. Bad placements are fixable, at a price.
- Rubble can be cleared for free.

### 8.4 Value model (for pricing, not shown to the player)

For pricing merchant goods, threat rewards and blueprint costs, the designers count:

| | Value |
|---|---|
| 1 wood | 1 |
| 1 stone | 1.5 |
| 1 gold | 2 |

The merchant sells at about 1.5× value, and buys nothing. There is no other way to turn one resource into another. Merchant stock and prices are in `07-waves.md`.

### 8.5 Threat-card gold rewards

A threat card that rewards gold pays about **15% of that night's base budget**, rounded to the nearest 5 (15 gold on night 4, 45 gold on night 9), scaled up for harder cards. Card rules are in `07-waves.md`.

---

## 9. Reference curve (1.0, Humans)

This is the arithmetic check. It follows one reasonable Human run on a map with **3 gaps and 12 wall tiles**, a reference player who claims the rich outer node on day 3 and keeps its worker on, and average loot. Costs come from `04-buildings.md`.

| Day | Builds that day | Income at the following dawn (wood / stone / gold, incl. loot) |
|---|---|---|
| 1 | 3 palisades (first gap), 1 tower, 1 lumber camp, 1 spike trap | 20 / 0 / 13 |
| 2 | 2nd lumber camp, 3 palisades (second gap) | 40 / 0 / 15 |
| 3 | Inner quarry, outer quarry | 40 / 36 / 16 |
| 4 | 6 palisades (third gap; every gap closed), 1 trap | 40 / 36 / 22 |
| 5 | House, 3rd lumber camp, 1 trap | 60 / 36 / 56 |
| 6 | 4 stone upgrades, 2nd tower, two camps to Level 2 | 80 / 36 / 57 |
| 7 | 4 stone upgrades, ballista (blueprint), 1 tower to Level 2 | 80 / 36 / 66 |
| 8 | 4 stone upgrades (all 12 tiles stone), gate, fire tower (blueprint), 2 traps | 80 / 36 / 77 |
| 9 | 3rd tower, 2 towers to Level 2, 3 traps, 1 rubble rebuild | 80 / 36 / 88 |
| 10 | 4th tower, 1 tower to Level 2, 2 traps | — |

**Totals over the run:** the starting 160 / 60 / 40, plus about 520 wood, 250 stone and 410 gold of income (elite chests from night 6 included). The fort above uses nearly all of the stone and most of the wood. About 150 gold is left for soldiers, the merchant and re-arming traps. A player who also wants a barracks, a market or a third blueprint structure has to give up a tower, the stone walls on one gap, or the outer quarry. That is the intended pressure: stone is the hard limit, gold is the flexible one.

**Firepower check:** by night 9 the reference fort fields about 100 damage per second (four towers, most at Level 2, plus the hero, the keep and traps), which is what the largest ordinary night needs.

**MVP check (7 nights, 9–12 wall tiles):** the same opening reaches every gap closed by day 4 and every gap stone by about day 7 with both quarries.

---

## 10. Scarcity by phase of the run

| Nights | Main pressure | Where a typical fort stands |
|---|---|---|
| **1–3** | Wood. Gold is very tight | First gaps palisaded, 1 tower, 2 camps, quarries going in |
| **4–6** | Stone (when do the walls go stone?) and the outer node's safety | Every gap closed, the first stone walls, a second tower, the first blueprint built |
| **7–9** | Gold for upgrades, traps and blueprints; rubble rebuilds | Stone on most gaps, 3–4 towers, Level 2 upgrades, 2 blueprint structures |
| **10** | Everything | Spend it all. Nothing carries out of the run |

---

## 11. Economy moments

**Rewarding:**

1. A lumber camp that has paid for itself by dawn 2, with its wood arriving on screen.
2. The rich outer quarry's 24 stone arriving at dawn after a night it was raided and held.
3. A clean night's +10 gold, on top of loot.
4. A Crowned elite's chest grabbed under fire.

**Challenging:**

1. A wall segment or a lumber camp, when both are needed on day 1.
2. Keep the outer quarry staffed for one more night, or switch it off before a raid-heavy card?
3. Spend gold on traps for the next night, or save it for a tower upgrade?
4. Take the harder threat card for its gold reward, with keep HP at 600?

**Replayable:**

1. Node placement changes with the map, so the best economy changes with it.
2. Factions have different bottlenecks: Elves are short of stone, Dwarves of gold and wood.
3. Blueprints and boons change what gold is for: a ballista run, a trap run, a gold-interest run.
4. Threat cards and event nights swing the economy one night at a time.

---

## 12. Balance rules

1. **Every resource is spent in every phase of the run.** If gold piles up unspent by night 6, loot is too high or gold sinks are too few.
2. **Income buildings pay back in 2–3 nights.** Never in one, never in more than four.
3. **Loot is the main gold source.** The market and idle workers are supplements.
4. **The outer node is always a decision.** Its yield must beat the inner node by enough to justify the risk, and never by so much that ignoring it is a mistake every time.
5. **One bad night costs keep HP and some rebuilds, not the economy.** If a single breach regularly costs more than one night's income, rubble costs are too high.
6. **Change one number at a time** and check it with the headless balance runner (`09-technical-plan.md` §12.1).

---

## Open questions

1. **Idle-worker gold.** Is 2 gold per idle worker enough to make a fourth house worth building, or too much (making houses a gold engine)?
2. **Outer node yield.** Is 2× the inner node the right gap, or should rich nodes yield 2.5× to make outposts more attractive?
