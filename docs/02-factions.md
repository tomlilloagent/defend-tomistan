# 02 Factions

This doc covers the three peoples of the Empire who hold forts on the Tomistan frontier: the Limitanei (Humans), the Treaty Kin (Elves) and the Fabricae (Dwarves). It sets what each faction plays like, its faction resource and the mechanic it drives, its units, its faction structure, its starting loadout, its strengths, gaps and worst nights, and the balance rules between them.

Heroes are in `05-hero-control.md`. Building costs and HP, including the faction structures, are in `04-buildings.md`. Resources and income are in `03-resources-economy.md`. Enemies are in `06-enemies.md`. Faction unlocks and faction boons are in `08-boons-events.md`. Names, voice and each faction's stance toward the Pale come from `10-narrative-and-theme.md` §7.

---

## 1. Design principles

1. **Clear identity.** A player can tell a faction from its fort at a glance: its buildings, its units, its hero, its colours and its sound.
2. **Different play patterns, not stat tables.** Each faction resource drives a different mechanic, so each faction asks a different question in the day and at night. Humans ask "can I keep the line clean?", Elves ask "where do I spend my regrowth?", Dwarves ask "which structure do I invest in?"
3. **No best faction.** Each faction can win a run, and each has a night that is hard for it. Balance comes from distinct strengths and distinct gaps, not from making all three the same.
4. **Easy to learn, then one new system each.** Humans are the teaching faction. Elves and Dwarves each add one new system on top of the same skeleton, so a player who knows Humans can learn the others without relearning the game.
5. **Replayable by choice.** Picking another faction is a new run: new starting decisions, new draft priorities, new fort shapes on the same map.
6. **Theme never changes the numbers.** Each faction has its own stance toward the star (see `10-narrative-and-theme.md` §7.1). It shows in text, sound and small visual details. The mechanics below are set for play, not for theme.

---

## 2. The three peoples at a glance

All three are peoples of the same tired Empire, and all three fear the same sky in different ways.

| | **Humans, the Limitanei** | **Elves, the Treaty Kin** | **Dwarves, the Fabricae** |
|---|---|---|---|
| Place in the Empire | Citizens and regular frontier troops. Most forts are theirs | An older forest people bound by an ancient treaty: they hold forts, and their groves are left alone | Imperial engineers and arms-makers under contract. They built the forts, and they hold the ones nobody else will |
| Commander title | Tribune | Warden (of the Treaty) | Magister |
| 1.0 hero | **Tribune Calla Marro**, Captain (Vanguard) | **Saelith** of the Treaty Kin, Ranger (Striker) | **Magister Fennick Burr**, Engineer (Steward) |
| Faction resource | **Morale** | **Mana** | **Rune ore** |
| Mechanic | Momentum: a meter that fills while the line holds and collapses on a breach | Living wood: cheap, fragile walls that regrow, plus in-battle regrowth | Inscription: permanent runes carved onto chosen structures |
| Faction structure | Shrine | Grove | Forge |
| Play pattern | Tidy walls, hero at the main gap | Elastic defence, the hero manages regrowth | Few, very strong, customised structures |
| Stance toward the Pale | Denial and duty | Intimacy and temptation | Guilt |
| One line | Balanced, forgiving, rewards a clean line | Fast and far-reaching, fragile up close | Slow, tough and rich in stone, poor in soldiers |

---

## 3. Shared skeleton

Every faction has the same parts, so the player can compare them and the game can balance them.

1. **A keep.** The same 1,000 HP for all three, persistent across the run (see `01-core-loop.md`). The look differs: a Human principia, a tall Elf hall, a squat Dwarf anvil-keep. There is no per-faction keep bonus.
2. **One hero for 1.0**, with a role, two cooldown abilities and a rule passive (see `05-hero-control.md`). More heroes per faction come after 1.0 (§11).
3. **The core kit.** Every run starts with the same core kit of buildings: palisade/stone wall, gate, tower, spike trap, lumber camp, quarry, market, house and barracks. Each faction changes one or two entries (§3.1). Blueprints add to the kit during a run (see `08-boons-events.md`).
4. **Units.** Two core units (melee and ranged) trained at the barracks, and one special unit unlocked by the barracks Level 2 upgrade. Units cost gold only. The faction resource is never a unit cost. Soldier cap is 6, plus 2 per barracks level; one barracks per fort (see `03-resources-economy.md` §4).
5. **A faction resource** that drives the faction mechanic. It never pays for hero abilities; heroes use cooldowns only.
6. **One faction structure** that feeds or enables the faction mechanic.
7. **A starting loadout:** workers, soldiers and resources. Every run starts with only the keep built.
8. **Two or more viable builds**, each with different draft priorities, and a known worst night.

Workers are the same for all three factions: visible people who walk, flee and die, auto-assigned to buildings (see `03-resources-economy.md`). There is no food and no upkeep for any faction.

### 3.1 Core kit by faction

| Faction | Change to the core kit |
|---|---|
| Humans | None. Adds the **Shrine**. The Human gate upgrade is the **Reinforced Gate** (see `04-buildings.md`) |
| Elves | **Living walls replace palisade and stone walls.** Elves cannot build stone walls. Adds the **Grove** |
| Dwarves | Adds the **Forge**, which enables rune inscription |

### 3.2 Starting loadouts

| Faction | Workers | Soldiers | Wood | Stone | Gold | Faction resource | Scope |
|---|---|---|---|---|---|---|---|
| Humans | 4 | 2 Militia | 160 | 60 | 40 | Morale meter (per night, §5.2) | MVP |
| Elves | 4 | 2 Longbows | 190 | 20 | 40 | 20 mana | 1.0, provisional |
| Dwarves | 4 | 2 Guards | 120 | 120 | 30 | 20 rune ore | 1.0, provisional |

Every run starts with the keep and nothing else built (see `03-resources-economy.md` §2). These are starting values for tuning; the Elf and Dwarf rows are owned here and provisional until S5 sweeps. A charter (see `08-boons-events.md`) can change a loadout as a sidegrade, never as a strict improvement.

---

## 4. Scope and unlock order

| Scope | Factions |
|---|---|
| **MVP (S2)** | Humans only, with Tribune Calla Marro. The core kit, Militia only (no Archer, no special unit), **no Morale meter and no Shrine**. The MVP proves hero, fort and drafting before faction mechanics |
| **1.0 (S5)** | All three factions, one hero each, with their full mechanics, units and faction structures |
| **After 1.0** | Two more heroes per faction (§11). No new factions are planned |

**Unlocks are milestones, never purchases.** Renown never buys a faction or a hero (see `08-boons-events.md`).

1. **Humans** are available from the first run. The first run is locked to Humans and the Captain on the teaching seed (see `01-core-loop.md`).
2. **Elves** unlock when the player reaches night 5 in any run.
3. **Dwarves** unlock when the player wins any run (holds a fort through night 10). Dwarves have the most involved mechanic, so they come last.

A player who wins a run has therefore unlocked all three factions.

---

## 5. Humans, the Limitanei

### 5.1 Fantasy and identity

A frontier fort held by ordinary soldiers who do their duty and do not look up. Strong gates, steady towers, a Tribune who holds the main gap with her militia around her. The shrines face south.

**One line:** balanced, flexible and forgiving. Good at everything, best at nothing, and the easiest faction to recover with. Clean defence is rewarded within the night.

### 5.2 Faction resource: Morale

Morale is a fort-wide meter from 0 to 100. It is **momentum within one night**: it fills while the line holds and collapses when something falls. It does not carry between nights.

| Rule | Value |
|---|---|
| Start of each night | 25 (40 with an intact Shrine) |
| Fill | +2 per enemy killed while it is attacking a wall or gate; +1 per enemy killed within 5 tiles of the hero (not both for one kill); +5 per Crowned killed |
| Drain | −20 when any structure becomes rubble; −10 when the hero falls; −5 the first time each wall or gate drops below 25% in a night |
| Cap | 100 |
| At dawn | Resets. The night's peak Morale is logged for the Ledger |

**Tiers** (fort-wide, through the normal effect pipeline):

| Tier | Reached at | Effect | Lost when |
|---|---|---|---|
| **Steady** | 50 | Towers fire 15% faster | Morale drops below 50 |
| **Unbroken** | 100 | Soldiers deal +25% damage; gates and the keep take 25% less damage | Morale drops below 75 (then Steady applies) |

The tier is shown on the HUD as a banner beside the keep HP, with a sound cue on gain and loss. A drain from rubble is always shown with its cause ("East gate fell: −20").

**Why it plays differently:** a Human player wants no structure to fall, ever, because one rubble tile costs a whole tier. Walls kept intact and enemies killed at the walls snowball the night. A breach cascades. Free dawn repair means the next night starts fresh, so a bad night hurts but never compounds.

### 5.3 Faction structure: Shrine

A small columned aedicula inside the walls, facing south. One per fort.

- Raises the night's starting Morale from 25 to 40.
- All Morale gains are 50% larger while it stands.
- If the Shrine is rubble, neither effect applies for the rest of that night.

Cost and HP are in `04-buildings.md`.

### 5.4 Units

| Unit | Role | Notes |
|---|---|---|
| **Militia** | Core melee | Cheap, quick to train, good in numbers. Holds a gap or chases Raiders inside the walls. The only unit in the MVP |
| **Archer** | Core ranged | Shoots over walls from behind them. Fragile: dies fast if Raiders get inside |
| **Knight** (barracks L2) | Special | Mounted heavy melee. High HP and armour; the first hit after moving 3 or more tiles deals double damage. Stops Brutes at a gate. Weak to sapper blasts and to Listeners healing what it fights |

Numbers for all units are in §9.

### 5.5 Hero

**Tribune Calla Marro, Captain (Vanguard).** She holds the main gap; soldiers near her never flee and fight in her armour. Abilities, passive and numbers are in `05-hero-control.md` §5.1. Her draft affinity tags are **Wall** and **Soldier** (see `08-boons-events.md`).

### 5.6 Strengths and weaknesses

**Strengths**
1. **Balanced economy.** Normal wood, stone and gold. No resource is a hard bottleneck early.
2. **Best gates.** The Reinforced Gate and the Unbroken tier make a Human gate the hardest in the game to break.
3. **Flexible builds.** Wall, tower and soldier forts are all viable.
4. **Forgiving.** Morale resets each night, and the most wood and stone at the start of any faction gives night 1 a safety margin.

**Weaknesses**
1. **No extreme strength.** No best unit, no best tower, no best economy.
2. **Breaches cost twice.** A structure lost costs its rebuild and a Morale tier, so a Human fort that leaks plays well below its paper strength.
3. **Fragile archers.** Raiders inside the walls kill Archers quickly.
4. **One gap at a time.** The Captain is a Vanguard: she is strong at one gap and slow to reach a second.

### 5.7 Builds

1. **Gate fort.** Funnel the main route into one Reinforced Gate, towers just behind it, Militia on Hold at the gate, the Captain beside them. Keep every other gap walled in stone. Draft Wall and Soldier boons (Banner of the Road, Bonded Courses, Burning Pitch). Strong against Orc Shieldmen and Brutes. Weak when a second gap opens late.
2. **Tower line.** Stone walls with towers behind each gap, few soldiers, the Captain as the mobile plug. Draft Tower boons (Ricochet, Kill Box). Strong against Raiders and Bowmen. Weak against Listeners, who heal faster than spread-out towers kill.

### 5.8 Worst nights

**Orc Shieldmen with Listeners, nights 7 to 9.** Armoured lines with healers behind them grind down Militia and Archers, and every wall that falls drains Morale. The answer is concentrated tower fire on the gate the Shieldmen push, traps in front of it, and the Captain holding the gate while towers kill the Listener. More Militia is not the answer.

---

## 6. Elves, the Treaty Kin

### 6.1 Fantasy and identity

An older forest people who hold forts for the Empire by treaty. They fight from range, they move fast, and their walls are woven living trunks that grow back. They hear the star best of anyone and want to hear more. Their walls lean north as they regrow.

**One line:** fast, far-reaching and elastic. The best ranged damage in the game, walls that regrow, fragile up close and short of stone.

### 6.2 Faction resource: Mana and living wood

**Living walls.** Elves build living walls instead of palisades and stone walls.

| Rule | Value |
|---|---|
| Cost and HP | 8 wood, 220 HP (see `04-buildings.md`): cheaper than a stone wall, between a palisade and stone in HP |
| Climbing | Not climbable |
| Weakness | Takes **+50% fire and explosive damage** (sapper blasts, fire) |
| Regrowth at dawn | **A rubble living wall regrows at dawn at half HP, for free.** Other factions pay 50% to rebuild rubble; Elf walls never do |

Gates and towers are normal structures for Elves and still cost stone.

**Mana** pays for regrowth during the night.

| Rule | Value |
|---|---|
| Start of run | 20 |
| Regeneration | +0.5 per second at night |
| Grove | +10 at dawn per intact Grove |
| Cap | 100. Mana carries between nights |
| **Regrowth** | 20 mana: a living structure within 6 tiles of the hero regains 50% of its max HP over 2 s. An Elf-only hero action, not an ability: no cooldown, only mana (key in `05-hero-control.md`) |

Regrowth cannot raise rubble during the night unless a boon allows it (Grove Song, see `08-boons-events.md`).

**Why it plays differently:** Elves spend little on walls and lose them often. The day question is where to put cheap walls; the night question is where to spend 20 mana before a wall breaks. A Ranger who runs between gaps healing walls and shooting sappers is the Elf fort working as intended.

### 6.3 Faction structure: Grove

A ring of trained trees inside the walls. More than one may be built.

- +10 mana at dawn while intact.
- Must stand within 4 tiles of a living wall.
- Living walls within 4 tiles regrow 1% of max HP per second at night.

Cost and HP are in `04-buildings.md`.

### 6.4 Units

| Unit | Role | Notes |
|---|---|---|
| **Spearman** | Core melee | Fast, with reach (1.5 tiles). Holds a gap while Longbows shoot. Good against Raiders, poor against Shieldmen |
| **Longbow** | Core ranged | The best line archer in the game: long range, high damage, low HP, costs more than a Human Archer |
| **Wayfinder** (barracks L2) | Special | A sniper. Very long range, high pierce damage, very low HP. Prefers Listeners and Crowned when they are in range. Needs a wall or Spearmen in front |

The special unit is the **Wayfinder**, so it never collides with the Ranger hero's class name.

### 6.5 Hero

**Saelith of the Treaty Kin, Ranger (Striker).** Fast and fragile; her arrows pierce. She is the best sapper interceptor in the game, and she carries the fort's regrowth. Abilities, passive and numbers are in `05-hero-control.md` §5.2. Her draft affinity tags are **Tower** and **Hero**.

The Elf draft also leans toward Pale Gifts (see `08-boons-events.md`).

### 6.6 Strengths and weaknesses

**Strengths**
1. **Best ranged damage.** Longbows and Wayfinders kill Raiders and Listeners from range.
2. **Speed.** The hero and units move fast, so a second gap is reachable.
3. **Free wall recovery.** Rubble walls regrow at dawn, so a bad night costs Elves less than anyone.
4. **Cheap walls.** Every gap can be walled on night 1.

**Weaknesses**
1. **Fragile walls.** Living walls have middling HP and take +50% from fire and sapper blasts.
2. **Short of stone.** Elves start with 20 stone, and gates and towers still cost stone.
3. **Fragile units.** Longbows and Wayfinders die fast in melee, so a breach is dangerous.
4. **Mana timing.** Without mana, a breaking wall just breaks.

### 6.7 Builds

1. **Killing field.** Wall the short routes so the enemy walks the long one, then line towers and Longbows behind the walls on that route. Saelith fires down the queue. Draft Tower and Hero boons (Ricochet, Thousand Cuts, Signal Arrows). Strong against Raiders and Bowmen.
2. **Living maze.** Many cheap living walls and two Groves, letting walls fall and regrow, with a stone gate on the main gap. Mana goes into regrowth every night. Draft Wall and Trap boons (Grove Song, Tar Barrels). Strong over a long run. Weak against Sapper nights.

### 6.8 Worst nights

**Goblin Sappers (from night 4) with Brutes (from night 6).** Sapper blasts deal +50% to living walls, and Brutes walk through the hole. The answer is Saelith intercepting sappers before the fuse ends, Spearmen at the gap, traps on the sapper route, and a stone gate where the Brutes come. Regrowth cannot outpace a sapper that reaches the wall.

---

## 7. Dwarves, the Fabricae

### 7.1 Fantasy and identity

Imperial engineers under contract. They built the forts, and now they hold the ones nobody else will. Slow, tough, rich in stone, and paid badly in gold. They dug too deep and found ore that hums, and they suspect they called something. The Forge makes the hum quiet.

**One line:** slow, tough and rich. Rich in stone, poor in gold and soldiers, and a few structures carved into something much stronger than a wall.

### 7.2 Faction resource: Rune ore and inscription

**Rune ore** is earned, not regenerated.

| Source | Ore |
|---|---|
| Orc Shieldman or Brute killed | +1 each |
| Boss killed | +5 |
| Each staffed quarry | +3 per night, at dawn |
| Cap | 100. Ore carries between nights |

**Inscription.** At dawn, the player spends ore to carve runes onto structures. A rune is **permanent for the run**. Each structure holds one rune. A rune on a structure that becomes rubble goes dormant and wakes when the structure is rebuilt. A rune can be scraped off to make room for another, with no refund. Inscribing needs an intact Forge. Runes are carved only at dawn, never during the day or night.

| Rune | On | Ore | Effect |
|---|---|---|---|
| **Rune of Return** | Wall or gate | 25 | Reflects 30% of melee damage taken back to the attacker |
| **Rune of Chains** | Tower | 30 | Each bolt jumps to 2 more enemies within 2 tiles, for 40% damage each |
| **Rune of Thunder** | Gate | 30 | Every 5 s while it is attacked, shocks every attacker within 1.5 tiles: 20 damage and a 0.5 s stun |
| **Rune of Holding** | Spike trap | 15 | The trap re-arms once per night (a "rune trap") |
| **Rune of Stillness** | Any structure | 25 | Takes 50% less explosive damage |

Rune traps glow forge-amber, never Pale (see `11-art-direction.md`).

**Why it plays differently:** a Dwarf fort is a small number of named, invested structures. The dawn question is which wall becomes the Rune of Return wall and which tower gets Chains. Every rune makes that structure worth defending, and a run of good inscriptions makes the late nights the Dwarves' best.

### 7.3 Faction structure: Forge

A slate hall with a chimney stack and the strongest amber glow in the game. Its hum is the same note as the sapper hum, quieter.

- Required for inscription: no Forge, no runes. A rubble Forge blocks inscription until it is rebuilt.
- Existing runes keep working whether or not the Forge stands.

Cost and HP are in `04-buildings.md`.

### 7.4 Units

| Unit | Role | Notes |
|---|---|---|
| **Guard** | Core melee | Heavy infantry with a large rectangular shield. High HP and armour, slow. Holds a gate against Brutes |
| **Crossbowman** | Core ranged | Medium range, high damage per bolt, slow rate, tough for a ranged unit. Survives where an Archer would die |
| **Runesmith** (barracks L2) | Special | Support. Repairs an adjacent structure at 6 HP/s at night when not in melee; soldiers within 3 tiles gain +1 armour. Weak in direct combat |

### 7.5 Hero

**Magister Fennick Burr, Engineer (Steward).** Slow and tough; the fastest channelled repair in the game; places one trap by hand each night; Fortify stops sapper damage to a structure. Abilities, passive and numbers are in `05-hero-control.md` §5.3. His draft affinity tags are **Trap** and **Wall**.

### 7.6 Strengths and weaknesses

**Strengths**
1. **Rich in stone.** 120 starting stone, and every staffed quarry also yields rune ore. Stone on every gap by night 3 is normal.
2. **Tough units.** Guards and Crossbowmen outlast every other core unit.
3. **Customised structures.** Runes make a few structures far stronger than anything other factions can build.
4. **Strong late game.** Runes accumulate, and nothing a Dwarf carves is lost.

**Weaknesses**
1. **Slow.** The hero and all units are slow, so a second gap or a wolf rider is hard to answer.
2. **Short of gold and wood.** The lowest starting gold and little wood; a Dwarf fort fields fewer soldiers and fewer towers early.
3. **Weak early game.** Little ore, little gold and slow soldiers make nights 1 to 3 harder than for Humans.
4. **Ore comes from fighting orcs.** Nights of only goblins give little ore beyond the quarries.

### 7.7 Builds

1. **Stone and runes.** Stone walls on every gap by night 3, Rune of Return on the main wall, Rune of Thunder on the gate, Chains on the tower behind it. Guards on Hold at the gate. Draft Wall boons (Bonded Courses, Burning Pitch). Strong against Shieldmen and Brutes.
2. **Trap field.** Spike traps where the path lines bend on narrow routes, Rune of Holding on the best ones, the Engineer's night trap for whatever the plan missed. Draft Trap and Fire boons (Tar Barrels, Salvage, Sappers' Bane). Strong against groups and sappers. Weak against Wolf Riders, who pick another gap.

### 7.8 Worst nights

**Goblin Raiders on two routes, nights 1 to 3, and Wolf Riders, night 8.** Dwarves are slow to reach the second gap, and Raiders climb a palisade before Guards arrive. The answer is stone on the second gap early (Dwarves have it), traps there, and Crossbowmen behind it. More Guards is not the answer.

---

## 8. Comparison at a glance

| | Humans | Elves | Dwarves |
|---|---|---|---|
| Early game | Easiest | Medium | Hardest |
| Late game | Steady | Medium | Strongest |
| Economy | Balanced | Wood-rich, stone-poor | Stone-rich, gold- and wood-poor |
| Best defence | Gate | Regrowing walls | Inscribed structures |
| Cost of a bad night | High (rebuilds and Morale) | Lowest (walls regrow free at dawn) | Medium |
| Hero role | Vanguard: holds one gap | Striker: roams, intercepts, regrows | Steward: repairs, traps, Fortify |
| Best against | Shieldmen and Brutes at a gate | Raiders, Bowmen, Listeners | Shieldmen, Brutes, bosses |
| Worst against | Shieldmen with Listeners | Sappers with Brutes | Early swarms on two routes; Wolf Riders |
| Speed | Medium | Fast | Slow |
| Night question | "Can I keep the line clean?" | "Where do I spend regrowth?" | "Is my rune wall holding?" |

---

## 9. Unit numbers

First-draft numbers for tuning. Damage is per hit; rate is hits per second; range and speed are in tiles and tiles per second. Gold is the only unit cost, the same for every faction: core melee 15, core ranged 20, special 40 (see `03-resources-economy.md` §4). Armour subtracts from each hit (minimum 1 damage). Training is instant during the day, within the soldier cap.

| Unit | Faction | Gold | HP | Armour | Damage | Rate | Range | Speed | Notes |
|---|---|---|---|---|---|---|---|---|---|
| Militia | Humans | 15 | 80 | 1 | 6 | 1.0 | 1 | 2.5 | MVP unit |
| Archer | Humans | 20 | 50 | 0 | 6 | 0.8 | 5 | 2.5 | Shoots over walls |
| Knight | Humans | 40 | 240 | 4 | 14 | 0.8 | 1.2 | 3.2 | Charge: double damage on the first hit after moving 3+ tiles |
| Spearman | Elves | 15 | 70 | 1 | 7 | 1.1 | 1.5 | 3.0 | Reach |
| Longbow | Elves | 20 | 40 | 0 | 8 | 0.8 | 6.5 | 3.0 | |
| Wayfinder | Elves | 40 | 45 | 0 | 30 pierce | 0.5 | 9 | 3.2 | Targets Listeners and Crowned first |
| Guard | Dwarves | 15 | 110 | 2 | 6 | 0.9 | 1 | 2.0 | |
| Crossbowman | Dwarves | 20 | 70 | 1 | 10 | 0.6 | 5 | 2.0 | |
| Runesmith | Dwarves | 40 | 90 | 2 | 4 | 1.0 | 1 | 2.0 | Repairs 6 HP/s; +1 armour aura |

Units are tagged for the effect pipeline: all are `soldier`; Militia, Knight, Spearman and Guard are `melee`; Archer, Longbow, Wayfinder and Crossbowman are `ranged`. A boon that names "ranged soldiers" applies to every faction's ranged units, so a Dwarf player is never offered a dead card.

Soldier orders (Hold, Follow, Fall back) are in `05-hero-control.md` §8.5.

---

## 10. Balance rules

1. **Win-rate band.** In the headless balance runner and in playtests at the same skill, the three factions' win rates sit within 10 points of each other. If one is ahead, nerf its best build, not the whole faction. If one is behind, buff its early game before its late game.
2. **Two viable builds each.** Each faction wins with at least two different headless policies, and has at least one viable answer to every enemy type.
3. **Every night uses the mechanic.** Morale, mana and rune ore each matter from night 1, not only late.
4. **The mechanic turns a night, it does not win it.** No Morale tier, regrowth budget or rune makes a night safe by itself.
5. **Caps.** Every percentage bonus to one stat, from all sources together, caps at +50% (see `09-technical-plan.md` §6.4). Faction tiers and runes count toward the cap.
6. **No faction gets a stat meta.** Meta progression adds 0% stats to every faction (see `08-boons-events.md`).

---

## 11. After 1.0: more heroes

Each faction gets two more heroes after 1.0, completing three roles per faction. Each unlocks by a milestone with its faction (winning a run with that faction unlocks its next hero; see `08-boons-events.md`). Full designs are in `05-hero-control.md` §7.

| Faction | Vanguard | Striker | Steward |
|---|---|---|---|
| Humans | Captain (Calla Marro, 1.0) | Duelist (Corvin Vey) | Marshal (Old Tamsa) |
| Elves | Thornkeeper (Ilys) | Ranger (Saelith, 1.0) | Druid (Aunveth) |
| Dwarves | Shieldbearer (Brannoc Holt) | Slayer (Grisa Ninefold) | Engineer (Fennick Burr, 1.0) |

A later hero changes the faction's draft affinity tags to the hero's own, and adds that hero's boons to the pool. The faction mechanic stays the same.

---

## 12. Look, sound and voice

Full visual rules are in `11-art-direction.md`. Voice rules are in `10-narrative-and-theme.md` §7.1. These are the faction-level notes.

| | Humans | Elves | Dwarves |
|---|---|---|---|
| Accent colour | Imperial red | Verdigris | Forge amber |
| Buildings | Red tile roofs, plaster over stone, right angles | Tall, round or hexagonal, curved copper roofs | Squat slate plinths, barrel vaults, an anvil-shaped keep |
| Units | Undyed tunics, mail, red oval shields; Knights on horses | Long bows, narrow leaf-shaped shields, hooded cloaks | Broad and short, large rectangular shields, hammers and crossbows |
| Sound | A steady horn; the bell rung when Morale tiers up | Soft bowstrings, leaves; a creak as walls regrow | A deep drum; the forge hum, the same note as the sapper hum |
| Voice | Procedural military log: "Wall raised. Two lost. Holding." | Present tense, plural, quiet: "We count the trees. There are more facing north tonight." | Blunt, counting: "Forty stone. Thirty-nine. Wall's up. Hum's down." |
| Small tell | Shrine candles lean south | Living walls lean north as they regrow | Rune glow steadies when the forge is lit |

Each faction must be readable at a glance from the day camera and in a greyscale screenshot.

---

## Open questions

1. **Elf stone.** Is 20 starting stone plus no stone walls too harsh, given that Elf gates and towers still cost stone? Check in S5 sweeps.
2. **Morale carry-over.** Morale resets every night by design. If Humans feel flat on nights 1 to 3, try carrying 25% of the night's final Morale into the next night.
