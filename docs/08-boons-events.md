# 08 Boons, Blueprints and Meta Progression

This doc covers everything the player drafts during a run and everything that carries between runs. Within a run: boons, blueprints, Pale Gifts, Tier II upgrades, synergies and the drafting rules. Between runs: milestones, renown, charters, how dispatch lessons add counter items to the pool, and the rules of the Watch.

Night cards, events and the merchant are part of the threat draft in `07-waves.md`. Dispatch, lesson and knowledge-tier content (letters, the Codex, the lore track) is in `10-narrative-and-theme.md` §8. The effect pipeline, draft generator and save data are in `09-technical-plan.md` §6.4, §6.5 and §10.

---

## 1. Design principles

1. **Every card changes a decision or a moment.** A boon is good if it changes where you build, what you draft next, or what the hero does at night. "+10% tower damage" changes nothing you can see, so the pool has no flat stat bumps.
2. **Rarity is how much a card changes the rules, not how big its number is.** A common bends one rule a little. An epic gives the fort a new shape.
3. **No resource gifts.** A one-off pile of wood is a trap option and makes no build. Cards may change how gold is earned (interest, bounties, refunds), never hand it over.
4. **Builds cohere without being forced.** Tags and soft weights steer the draft toward what you already hold, while every offer still allows a pivot.
5. **Unique cards, upgraded once.** No duplicate boons. Magnitude comes from a single Tier II upgrade.
6. **Readable in five seconds.** One or two lines of rules text, generated from the effect, with an italic flavour line kept separate.
7. **No card wins a night alone.** A card turns a fight; the fort and the hero still do the work.
8. **Meta adds 0% stats.** Between runs the player gains content, variety, information and sidegrades, never power.
9. **The Pale touches numbers only through player choice.** Pale Gifts within a run and the Watch across runs are the two places (see `10-narrative-and-theme.md` §3.4).

---

## 2. Card types

| Type | What it does | Where it comes from |
|---|---|---|
| **Boon** | Changes a rule for the rest of the run | Boon drafts (odd dawns) |
| **Tier II** | Upgrades a boon you hold, once | Appears in boon drafts |
| **Synergy boon** | A stronger boon that needs two tags | Appears in boon drafts once eligible |
| **Pale Gift** | A strong boon with an explicit, lasting cost | An optional fourth card in boon drafts |
| **Blueprint** | Adds a building to this run's build menu | Blueprint drafts (even dawns) |

**Tags.** Every boon has one or two tags, and every blueprint one to three: **Wall**, **Tower**, **Trap**, **Hero**, **Soldier**, **Fire**, **Gold**, **Pale**. Tags drive draft weights and synergy eligibility. Pale Gifts always carry Pale; nothing else does.

**Rarity.** Common (grey), rare (blue), epic (purple). Pale Gifts are their own class, shown in Pale white, the only UI allowed that colour (see `11-art-direction.md`). Synergy boons are shown with both tag icons joined.

---

## 3. Drafting rules

### 3.1 When drafts happen

One draft per dawn, as part of DAWN resolution (see `01-core-loop.md`): income, free repairs, keep heal, then the draft, then the threat draft for the next night. Both panels block until resolved.

| Dawn after night | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1.0 draft | Boon | Blueprint | Boon | Blueprint | **Rare+ boon** (boss) | Blueprint | Boon | Blueprint | Boon | — (run ends) |
| MVP draft (7 nights) | Boon | Blueprint | Boon | Blueprint | Boon | Blueprint | — (run ends) | | | |

That is **9 picks in a 1.0 run** (5 boons, 4 blueprints) and 6 in the MVP. After a boss night the boon draft is Rare+ (no commons). There is no draft after the final night; the victory screen offers the dispatch lesson instead (see §10).

In Endless (after a night-10 win), drafts continue on the same odd/even pattern.

### 3.2 Offers

- A draft shows **3 cards** from the `drafts` seeded stream. You must take one. Re-entering DAWN after a suspend shows the same cards.
- **Weight** of each eligible card = rarity weight × tag bonus × hero affinity × unseen bonus:

| Factor | Value |
|---|---|
| Rarity weight | Common 60, rare 30, epic 10 |
| Tag bonus | ×2 if the card shares a tag with any item you hold |
| Hero affinity | ×1.5 if the card has one of the hero's affinity tags (Captain: Wall, Soldier; Ranger: Tower, Hero; Engineer: Trap, Wall) |
| Unseen bonus | ×1.5 if you have never taken this card in any run |

- **Eligibility.** A card is offered only if it is in your unlocked pool (§7), not already held, allowed for your faction and hero, and useful (a card whose only target you cannot build is skipped).
- **Rerolls** are a run resource, earned mainly from threat-card rewards (see `07-waves.md`). A reroll redraws every card in the current offer, the Pale card included.
- **Rare-guaranteed draft**, a threat-card reward: the next draft's cards are all rare or better.

### 3.3 Tier II upgrades

- Every common and rare boon has a Tier II (listed in §4). Epics, synergy boons and Pale Gifts do not.
- From dawn 3 on, one slot of a boon offer may be a Tier II card for a boon you hold. At most one Tier II card per offer.
- Its weight is the base boon's rarity weight × 1.5, with the same tag bonus.
- Each boon upgrades once. A Tier II card replaces the boon's text in tooltips and the inspector.

### 3.4 Synergy boons

- A synergy boon becomes eligible once you hold **two or more items of each of its two tags** (boons and blueprints both count).
- At most one synergy card per offer. Once eligible, its weight is ×3 an epic's.
- Synergy boons cannot be upgraded.

### 3.5 Pale Gifts

- From dawn 3 on, each boon draft has a chance to show a **fourth card, a Pale Gift**: 20% for Humans and Dwarves, 40% for Elves.
- The fourth card is an alternative, not an extra pick. You still take exactly one card.
- Taking it is always optional. It is never the only way forward.
- A Pale Gift shows its cost in a separate block. Its cost is a normal effect source tagged `pale`, shown in tooltips and recorded in the run log, so the Ledger can remember it (see `10-narrative-and-theme.md` §9).
- Pale Gifts never appear in blueprint drafts.

### 3.6 Blueprint drafts

- Three blueprints from your unlocked blueprint pool that you do not own.
- If fewer than three are available, the empty slots are filled with boon cards under the normal boon rules. In the MVP (3 blueprints in all), dawn 2 offers all three, dawn 4 offers the two left plus a boon, and dawn 6 the last one plus two boons.
- A blueprint adds its building to the build menu for the rest of the run. Building it still costs resources (see `04-buildings.md`).

### 3.7 Caps and stacking

- Any percentage bonus to one stat, from all sources together (boons, faction tiers, runes, charters, modifiers), caps at **+50%** (see `09-technical-plan.md` §6.4).
- No card is offered twice in a run, so nothing stacks with itself.
- Penalties from modifiers (for example Clear Sky's −15% tower range) apply first; boons that ignore a penalty remove it rather than add to it.

### 3.8 Card text

Rules text is generated from the card's effects; the flavour line is a data field, in italics below it. Pale costs sit in their own block. Names follow `10-narrative-and-theme.md` §4.3: boons are things you are given, Pale Gifts are unsettling nouns, blueprints use the plain building name. No boon reuses an ability's name.

```
BANNER OF THE ROAD                     (common, grey)   [Soldier]
Soldiers on Hold near a wall take 30% less damage
and never leave their post.
Somebody painted it. Nobody asked who.

THE QUIET HOUR                         (Pale Gift)      [Tower] [Pale]
Towers reload 30% faster.
Cost: next night is a Clear Sky night.
It goes very quiet just before.
```

---

## 4. Boons for 1.0

36 boons: 24 general (12 starting, 12 lesson), 9 faction and 3 Pale Gifts, plus 6 synergy boons (§5). Numbers are first drafts for tuning. "Pool" says how a card enters the draft pool (§7): **Start** (in every new player's pool), **Renown** (bought with renown), or **Lesson** (added when a dispatch lesson takes an enemy or condition to *Understood*, §10).

### 4.1 General boons: the starting pool (MVP)

These twelve are the MVP's whole boon pool (slice S2) and every new player's starting pool.

| Boon | Tags | Rarity | Effect | Tier II |
|---|---|---|---|---|
| **Burning Pitch** | Wall, Fire | Common | Enemies attacking a wall or gate take 4 fire damage per second, 8 while it is below 50% HP | Also covers the keep; 6 and 12 per second |
| **Ricochet** | Tower | Common | A tower bolt that kills its target bounces to the nearest enemy within 3 tiles for 50% damage | Bounces up to twice |
| **Salvage** | Trap, Gold | Common | Traps triggered during the night refund 50% of their cost at dawn. Traps can be placed up to 3 tiles beyond the build radius | Refund 100% |
| **Bounty Board** | Hero, Gold | Common | Crowned and boss chests hold double gold, and the first chest the hero takes each night also gives a reroll | Every chest gives a reroll |
| **Banner of the Road** | Soldier | Common | Soldiers on Hold within 2 tiles of a wall or gate take 30% less damage and never leave their post to chase | They also deal +25% damage while holding |
| **Tar Barrels** | Trap, Fire | Common | A spike trap sets its 3×3 area burning for 4 s when it triggers (5 fire damage per second) | 8 s, and the burning ground slows by 30% |
| **Thousand Cuts** | Hero, Tower | Rare | Hero hits apply Bleed (one stack per hit, up to 5, 4 s). Towers deal +8% damage per Bleed stack on their target | Up to 8 stacks |
| **Veteran's Oath** | Soldier, Hero | Rare | Soldiers within 4 tiles of the hero heal 2 HP per second. When the hero falls, soldiers within 6 tiles gain +50% damage for 10 s | 4 HP per second; 20 s |
| **Quartermaster** | Gold | Rare | When you sound the horn, gain 10% of your unspent gold, up to 20 | Up to 40 |
| **Bonded Courses** | Wall | Rare | Damage to a stone or living wall is shared evenly with up to 2 adjacent walls of the same kind | Up to 4 adjacent walls, and gates join the bond |
| **Open Gates** | Wall, Gold | Epic | Gates never close: enemies path through them as open ground. Towers within 2 tiles of a gate deal +100% damage. Enemies killed inside the walls drop +2 gold | — |
| **Echoing Horn** | Hero | Epic | When you sound the horn, choose a gap: your Ability 1 is cast there at once, without starting its cooldown | — |

### 4.2 General boons: lesson (counter) items

Each of these enters the pool when its source reaches *Understood* in the archive (§10). They are the answers the frontier learned.

| Boon | Source | Tags | Rarity | Effect | Tier II |
|---|---|---|---|---|---|
| **Spiked Coping** | Goblin Raider | Wall | Common | Raiders can climb a palisade only below 25% HP (not 50%), and each climber takes 15 damage | Palisades cannot be climbed |
| **Mantlets** | Goblin Bowman | Wall, Soldier | Common | Soldiers and workers within 2 tiles inside a wall line take no damage from Goblin Bowmen on the far side of it | Covers 4 tiles |
| **Sappers' Bane** | Goblin Sapper | Trap | Rare | A Goblin Sapper killed by a trap detonates on its own side: 120 explosive damage in 2 tiles, to enemies only | Radius 3 tiles |
| **Tripwire** | Wolf Rider | Trap | Common | A Wolf Rider that sets off a trap is dismounted: it becomes a Goblin Raider and the wolf runs | Wolf Riders do not use up the trap |
| **Kill Box** | Orc Shieldman | Tower, Wall | Common | Towers deal +50% damage to enemies attacking a wall or gate, and −25% to all others | +75% against attackers |
| **Iron-Shod Gates** | Brute | Wall | Rare | Brutes deal double, not triple, damage to gates. A Brute that breaks a gate is stunned for 3 s in the gateway | Brutes deal normal damage to gates |
| **Iron Bell** | Listener | Tower, Hero | Rare | Listeners inside any tower's range heal 50% less. The hero deals +50% damage to Listeners | Inside the range of two towers, Listeners heal nothing |
| **Crown-Breaker** | Crowned | Hero, Tower | Rare | The hero and hero-operated structures deal +50% damage to Crowned enemies. A Crowned killed by the hero drops its chest at the hero's feet | +100% |
| **Hooded Lamps** | Clear Sky | Tower | Common | On Clear Sky nights, towers ignore the range penalty | Towers also fire 10% faster on Clear Sky nights |
| **Stakes and Ditch** | Siege | Trap, Wall | Common | Each gate gets a free stake ditch in front of it: Brutes crossing it are slowed by 50% and take 30 damage. Never used up | Also in front of every stone wall tile next to a gate |
| **Watch Fires** | Hollow Fog | Fire, Tower | Common | Each tower lights the ground within 3 tiles. On Hollow Fog nights, towers ignore the fog's range penalty against lit enemies, and lit enemies show on the minimap | Lights 5 tiles |
| **Road Map** | Wagon-laager | Gold | Rare | Each threat draft shows 3 night cards instead of 2 | Rerolls can also redraw the threat cards |

Bosses have no counter item: their *Understood* tier changes names and telegraphs only (see `10-narrative-and-theme.md` §8.3).

### 4.3 Faction boons

Three per faction, offered only to that faction (from S5). In 1.0 each faction has one hero, so a faction boon may name that hero's passive; such a boon is marked with the hero and is offered only with that hero.

| Boon | Faction | Tags | Rarity | Effect | Tier II |
|---|---|---|---|---|---|
| **Night Roll-Call** | Humans | Soldier | Common | Soldiers who die while Morale is 50 or more return at dawn, free | At any Morale |
| **South-Facing Shrine** | Humans | Wall | Rare | A structure that becomes rubble within 6 tiles of the Shrine drains no Morale | The Shrine also raises starting Morale by a further 15 |
| **The Garrison Lamp** (Captain) | Humans | Hero, Soldier | Epic | While the fort is Unbroken, Hold the Line reaches every soldier in the fort | — |
| **Heartwood Stakes** | Elves | Wall | Common | Living walls that regrow from rubble at dawn come back thorned: attackers take 3 damage per hit for the next night | Thorns last the rest of the run |
| **Grove Song** | Elves | Wall | Rare | Regrowth can raise a rubble living wall during the night, at 50% HP, for 40 mana | 25 mana |
| **Grove-Strung Bow** (Ranger) | Elves | Hero, Tower | Epic | Far Sight pierces every enemy in a line, not just one. On Clear Sky nights mana regenerates three times as fast | — |
| **Deep Seams** | Dwarves | Gold | Common | Each structure that becomes rubble yields 5 rune ore at dawn | 10 ore |
| **Twin Marks** | Dwarves | Wall, Tower | Rare | One structure of your choice can carry two runes | Three structures |
| **The Burr Satchel** (Engineer) | Dwarves | Trap | Epic | Measure Twice allows three night traps instead of one, at half price | — |

Faction mechanics (Morale, regrowth, runes) are in `02-factions.md`. Hero passives (Hold the Line, Far Sight, Measure Twice) are in `05-hero-control.md`.

### 4.4 Pale Gifts

Pale Gifts arrive in S3 and are offered only as the optional fourth card (§3.5). Each has a strong upside and a cost that lasts the rest of the run. No text ever names a giver.

| Pale Gift | Tags | Pool | Effect | Cost |
|---|---|---|---|---|
| **The Quiet Hour** | Tower, Pale | Start | Towers reload 30% faster | Next night is a Clear Sky night. This repeats every dawn |
| **A Cold Coin** | Gold, Pale | Start | Every enemy killed drops +1 gold (collected at dawn) | Every remaining night's threat budget is 15% higher |
| **Unasked Mercy** | Hero, Pale | Renown | Once per night, when the hero falls, the hero rises at once where they fell, at full HP | Every remaining night adds one Listener to its largest group |

**After 1.0** (with the Watch): **Pale Bargain** (take an epic boon of your choice now; cost: one more Crowned every night and no dawn keep heal) and further gifts with the costs `10-narrative-and-theme.md` §11.1 lists (a worker leaves the fort, a higher elite chance).

### 4.5 MVP and slice scope

**After 1.0** (renown unlocks, not in the 1.0 count): *Signal Arrows* (Tower, Hero: enemies hit by a tower are marked; the hero and soldiers deal +25% to marked enemies), *Outriders* (Soldier, Gold: a free soldier guards each staffed outer building at night), *Fall Outward* (Wall, Trap, epic: a wall that falls deals 150 damage outward and its rubble blocks until dawn).

| Slice | Boon content |
|---|---|
| **S2 (MVP)** | The 12 starting boons (§4.1), no Tier II, no synergies, no Pale Gifts. Drafts alternate with the 3 MVP blueprints |
| **S3** | About 24 boons, Tier II upgrades, the first synergies, The Quiet Hour, A Cold Coin and Unasked Mercy |
| **S4** | All 24 general boons (lesson items unlock through dispatches), 6 synergies, all 10 blueprints; renown unlocks |
| **S5** | Faction boons |

---

## 5. Synergy boons

Six for 1.0. Each needs two or more held items of each of its two tags (§3.4).

| Synergy | Needs | Pool | Effect |
|---|---|---|---|
| **Tar Pits** | Fire + Trap | Start | Spike traps leave a burning tar tile for 10 s: enemies on it are slowed by 50% and take 6 fire damage per second |
| **Murder Holes** | Wall + Tower | Start | Each intact (undamaged) wall or gate tile deals 3 pierce damage per second to one enemy attacking it |
| **Sworn Shields** | Hero + Soldier | Renown | Soldiers within 4 tiles of a standing hero cannot drop below 1 HP. At 1 HP they fall back to the keep and are whole again at dawn |
| **Head Money** | Gold + Hero | Renown | Every 10th kill by the hero in a night drops a small chest (10 gold) that the hero must take before dawn |
| **Pitch Gutters** | Wall + Fire | Renown | The first time each wall or gate drops below 50% in a night, it pours pitch: 40 fire damage in a 2-tile arc outside it and burning ground for 6 s |
| **Star-Blind** | Pale + Tower | Renown | Clear Sky no longer shortens tower range. On Clear Sky nights towers gain +15% range instead |

Star-Blind needs two Pale Gifts. It is rare by design: the reward for leaning in.

---

## 6. Blueprints

Ten for 1.0. A run starts with the core kit (see `02-factions.md` §3); blueprints add to it. This table gives each blueprint's job and pool; costs, HP and exact numbers are in `04-buildings.md` §6.

| Blueprint | Tags | Pool | Effect |
|---|---|---|---|
| **Ballista** | Hero, Tower | Start (MVP) | **Hero-operated.** 60 piercing damage along a line, 0.5 shots per second, range 10. Idle without the hero |
| **Fire Tower** | Tower, Fire | Start (MVP) | Auto-fire tower whose hits set the target and enemies within 1 tile burning |
| **Outpost** | Wall, Gold | Start (MVP) | Built outside the build radius near a resource node. Fires like a small tower, shelters nearby workers at the horn, and extends the build radius around itself |
| **Oil Cauldron** | Hero, Fire, Wall | Start (1.0) | **Hero-operated**, on a gate. Pours burning oil on the 3×2 tiles in front of it: 80 fire damage |
| **Healer's Tent** | Hero, Soldier | Start (1.0) | The hero and soldiers within 4 tiles regain HP over time; the hero revives faster |
| **Portcullis** | Hero, Wall | Renown | **Hero-operated** lever on a gate: the gate takes no damage for a few seconds |
| **Caltrops Field** | Trap | Renown | A 3×3 field outside the walls that slows and wounds enemies. Never used up |
| **Signal Tower** | Soldier, Tower | Renown | At the horn, nearby soldiers fight faster and never flee for the night. By day it reveals the next night's "?" group |
| **Onager** | Tower | Renown | Long-range catapult: area damage on groups, cannot hit close in |
| **Mercenary Camp** | Soldier, Gold | Renown | Hire up to 2 mercenaries each day for gold; they fight that night outside the soldier cap and leave at dawn |

The Ballista, Oil Cauldron and Portcullis are **hero-operated structures**: the hero takes them with Interact and leaves by moving (see `05-hero-control.md`). They are idle otherwise.

A new player's blueprint pool holds five, so the four blueprint drafts of a 1.0 run never run dry. In the MVP all three blueprints are in the pool from the start.

---

## 7. Meta progression

Meta progression has four channels. None adds stats.

| Channel | Earned by | Buys or unlocks | Never |
|---|---|---|---|
| **Milestones** | Reaching goals in play | Factions, heroes, modes | Bought with anything |
| **Renown** | Every run, win or lose | Pool variety (boons, blueprints, Pale Gifts, synergies, night cards, map features) and charters | Factions, heroes, stats, counter items |
| **Dispatch lessons** | Victories only | Information in play (knowledge tiers) and counter items | Stats, anything renown can buy |
| **The Watch** (after 1.0) | Winning | Harder runs, by choice | Easier runs |

### 7.1 Milestones

| Milestone | Unlocks |
|---|---|
| First run | Played as Humans and the Captain on the teaching seed (see `01-core-loop.md`) |
| Complete any run | Daily runs |
| Reach night 5 in any run | **Elves** and Saelith |
| Win any run | **Dwarves** and Fennick Burr; Endless; the Watch (after 1.0) |
| Win with a faction (after 1.0) | That faction's second hero; a second win with it unlocks the third |

### 7.2 Renown

Renown is the fort's name carried down the road by the Post. Every run earns it, win or lose.

| Source | Renown |
|---|---|
| Each night survived | 5 + the night number (night 1: 6; night 10: 15) |
| Winning the run | +50 |
| Each Endless night after 10 | +15 |
| Assist mode | No renown |

A won run earns about 155 renown. A run lost on night 6 earns about 45. Renown never comes from kills.

**Spending.** Between runs the player buys unlocks from the Archive's quartermaster list. Each costs 40 to 120 renown. The 1.0 renown list holds about 25 unlocks:

| Unlock | Count | Cost each |
|---|---|---|
| Blueprints: Portcullis, Caltrops Field, Signal Tower, Onager, Mercenary Camp | 5 | 60–100 |
| Pale Gift: Unasked Mercy | 1 | 80 |
| Synergy boons | 4 | 60–80 |
| Night cards: events (see `07-waves.md`) | about 4 | 40–60 |
| Map features (see `04-buildings.md`) | about 4 | 40–60 |
| Charters (§7.3) | 5 | 80–120 |

The full list costs about 2,000 renown: roughly 25 to 35 runs, earned mostly as a side effect of play. New players start with a smaller pool on purpose: early drafts are more coherent, and the pool grows as they learn.

Unlocks add cards to the pool. They never remove the option to skip them: a card that is unlocked can be banned from the pool in the Archive (up to 5 bans), so variety never forces a card the player dislikes.

### 7.3 Charters

A charter is chosen with the faction and hero at the start of a run. It changes the starting loadout as a sidegrade: every charter gives something and costs something. Charters are run-start effect sources in the same pipeline as boons.

| Charter | Gives | Costs |
|---|---|---|
| **Garrison Charter** (default) | The standard loadout | — |
| **Frontier Charter** | A house already built (+2 workers) | Start with no gold |
| **Mercenary Charter** | +60 gold | No starting soldiers |
| **Stonewright Charter** | The first 8 palisade tiles upgrade to stone free (not offered to Elves) | Half starting wood |
| **Surveyor's Charter** | Start with one blueprint from your pool, chosen from 3 | No boon draft at dawn 1 |
| **Veteran's Charter** | Start with one common boon, chosen from 3 | No Last Stand this run |

**Balance rule:** in the headless sweep, no charter changes a faction's win rate by more than 3 points either way. A charter that does is a power unlock and must be reworked.

### 7.4 Daily runs and Assist

- **Daily runs** use a fixed seed for map, threats and drafts, a fixed faction, hero and charter, and the **full 1.0 pool** whatever the player has unlocked, so every player sees the same cards. They earn renown and write a Ledger page, but leave no mark on the frontier map and send no dispatch.
- **Assist** (keep HP ×2, see `01-core-loop.md`) earns no renown. Its runs still write a Ledger page, and a victory still sends a dispatch.

---

## 8. Scope of meta progression

| Slice | Meta content |
|---|---|
| **S2 (MVP)** | Frontier record and victory dispatch; knowledge tiers stored and shown in the Codex only. No renown spending, no charters, no lesson unlocks |
| **S4** | Milestones, renown and the renown list, charters, lesson choice with counter items |
| **S5** | Faction milestones live (Elves, Dwarves) |
| **S6** | Daily runs, Endless |
| **S7 (after 1.0)** | The Watch |

---

## 9. The Watch (after 1.0)

The Watch is the opt-in ascension ladder. It unlocks with the first win. Each level adds **one rule** and keeps all the rules below it. Winning at level *n* unlocks level *n*+1. In the fiction the star draws nearer; each level also adds one visible tell and moves the star marker on the frontier map (see `10-narrative-and-theme.md` §11.2).

| Watch | Rule |
|---|---|
| I | Crowned appear from night 3, and one more Crowned joins every night from night 6 |
| II | Dawn heals the keep by 25, not 50 |
| III | A "?" group appears from night 4, not night 7 |
| IV | Epic cards in boon drafts are always Pale Gifts |
| V | One more route is active from night 5 |
| VI | Calm night cards are never offered |
| VII | Start with 25% fewer resources |
| VIII | Bosses gain a third ability (not yet designed; to be added to `06-enemies.md`) |
| IX | The day has a 90 s timer; the horn sounds itself when it runs out |
| X | No Last Stand |

- Watch levels are run-start effect sources in the same pipeline as boons and charters. No level needs engine code.
- Each level shows a clear win-rate step in the headless sweep.
- Renown is multiplied by 1 + 0.1 × the Watch level.
- A victory at a new Watch level adds one Watch-gated lore letter (10 in total; content in `10-narrative-and-theme.md`).

---

## 10. Dispatches, lessons and the pool

Dispatch content, knowledge tiers and the archive are in `10-narrative-and-theme.md` §8. This section covers how they hook into drafting.

1. **Victory only.** When a fort holds through the final night, the victory screen offers 1 of up to 3 **lessons** drawn from the enemy types, bosses and conditions met in that run. A lost run sends nothing (a partial dispatch is a playtest flag, default off).
2. **Tiers.** One lesson moves its subject up one tier: Rumour → Observed → Understood. Tiers are presentation: tooltip numbers, counter tags on threat cards, "?" silhouettes, true boss names. **No tier changes a number in the sim**, and the full threat preview never depends on tiers.
3. **Understood adds a counter item.** When an enemy type, the Crowned or a condition reaches *Understood*, its counter item enters the pool for every faction, permanently:

| Source | Counter item | Kind |
|---|---|---|
| Goblin Raider | Spiked Coping | Boon |
| Goblin Bowman | Mantlets | Boon |
| Goblin Sapper | Sappers' Bane | Boon |
| Wolf Rider | Tripwire | Boon |
| Orc Shieldman | Kill Box | Boon |
| Brute | Iron-Shod Gates | Boon |
| Listener | Iron Bell | Boon |
| Crowned | Crown-Breaker | Boon |
| Clear Sky | Hooded Lamps | Boon |
| Hollow Fog | Watch Fires | Boon |
| Siege | Stakes and Ditch | Boon |
| Wagon-laager | Road Map | Boon |

4. **Separate channels.** Counter items can only be unlocked by lessons. Renown can never buy them, and no item is on both lists.
5. **Sidegrades, not power.** A counter item is one more card in the pool, competing for a draft slot. It answers a threat; it does not make the run easier by default. A player with an empty archive can still read every threat and win.
6. **Slices.** The MVP stores tiers and shows them in the Codex. Lesson choice in play and counter-item unlocks arrive in S4.

---

## 11. Balance targets

1. **About 9 picks per 1.0 run** (5 boons, 4 blueprints), 6 in the MVP. A typical winning fort holds 4 to 6 boons, 3 to 4 blueprints and at most one Pale Gift.
2. **No hero-only or card-only wins.** No single card makes a headless "do nothing else" policy survive past night 5.
3. **A test per boon.** Each card has a unit test that its effect fires as written (see `09-technical-plan.md` §14).
4. **Pick spread.** In blind playtests, players pick different cards and report clearly different runs. In the sweep, no common is taken more than 3× as often as the median common when offered.
5. **Pale Gifts are tempting.** Pale Gifts are taken 20–40% of the times they are offered. Under 10% means the costs are too high; over 60% means too low.
6. **Synergies are a payoff, not a plan.** A synergy is offered in about one run in two.
7. **Meta adds 0% stats.** No unlock, lesson or charter raises a number in the sim on its own (charters are sidegrades within ±3 points of win rate).

---

## Open questions

1. **Pale Gift chance.** Is 20% (40% for Elves) per boon draft from dawn 3 the right frequency, or should a Pale Gift be guaranteed once per run?
2. **Pool bans.** Five bans may make drafts too predictable for experienced players. Test with and without.
3. **Renown sink after full unlock.** Once the list is bought, renown has no use until the Watch. Options: cosmetic banners, or nothing.
