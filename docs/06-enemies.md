# 06 Enemies

This doc defines every enemy the fort faces: the seven types of the 1.0 roster, the Crowned elite, and the two bosses, Haimareiks the Wagon King and Gaisawulfs the Unsleeping. For each it gives stats, behaviour, targeting, counters and bounty, plus per-night scaling and a time-to-kill check against the fort.

How enemies are combined into nights (budgets, templates, the threat draft, modifiers) is in `07-waves.md`. The hero is in `05-hero-control.md`. Tower, trap and wall numbers are owned by `04-buildings.md` and only assumed here. Names come from `10-narrative-and-theme.md` §5.

---

## 1. Who they are

The enemy is the **Farthiuda**, "the people on the road": a goblin and orc confederation crossing the river Vadra with wagons, herds and families, driven south by the Pale. The Empire calls them the Trans-Vadrans. They are not raiding. They are leaving, and the fort is in the way.

- **Goblins** (*Leitilans*, "the small ones"): small, quick, many. Raiders, Bowmen, Sappers, Wolf Riders.
- **Orcs** (*Mikilans*, "the great ones"): large, slow, armoured. Shieldmen and Brutes.
- **Listeners**: those who heard the star too long. They walk with the warbands and keep them going.
- **Chieftains**: the bosses, each a test of one part of the fort.

**Display names.** The large UI name is the **imperial** name, because the player is an imperial officer. Design keys never change. The horde's own name for a type appears in small text once that type is *Understood* in the Codex (§9). Bosses are shown by their Latin imperial form (*Haimaricus*, *Gaisulfus*) until they are *Understood*.

---

## 2. Design principles

1. **One job, one sentence.** If an enemy needs a paragraph to explain, it is too complex.
2. **A distinct answer for each.** Every type has a counter that is not "more towers": AoE for Raiders, a hero dive for Listeners, gate HP for Brutes, second-gap coverage for Wolf Riders.
3. **Readable at a glance.** Silhouette, size, gait and sound tell the player what an enemy does before any tooltip, at night, at 150 units.
4. **Nothing unfair.** Sappers have a visible, audible fuse. Bosses telegraph with ground decals. Every enemy is on the threat card before the night starts.
5. **One new type per night** on nights 1–8, each with a one-line callout card when it first appears in a run.
6. **No redundant pairs.** There is one sapper, one healer and one line infantry type, not a goblin and an orc version of each.

---

## 3. Shared fields and rules

Every enemy has: name and key, job, budget cost, HP, armour, move speed (tiles per second), attack (damage against units and against structures, rate, range), targeting (§6), counters, bounty, debut night and visual tells.

**Combat rules** (shared with the hero and the fort):

- Damage types: *slash*, *pierce*, *blunt* and *fire* are reduced by armour. *Explosive* ignores armour. Final damage is `max(1, damage − armour)` before multipliers.
- Enemies have no stamina, no morale and no retreat. They do not flee north. They go to the keep or die.
- **Bounty** is gold, added to the dawn tally automatically. Enemies drop nothing else. **Chests** (Crowned elites and bosses) must be walked over by the hero before dawn (see `05-hero-control.md` §6.5).
- Rubble is passable. A fallen wall is a hole.

**Assumed fort numbers** (owned by `04-buildings.md`; used here only for checks):

| Structure | HP | Attack |
|---|---|---|
| Palisade (1 tile) | 150 | — |
| Stone wall (1 tile) | 400 | — |
| Gate | 500 | — |
| Tower | 250 | 12 pierce, 1.0/s, range 6 |
| Spike trap | — | 60 explosive in a 3×3 area, one use |
| Ballista (hero-operated) | — | 60 pierce, line of 10 tiles, 0.5/s |
| Keep | 1000, persists across nights | 8 pierce, 1.0/s, range 5 |

---

## 4. The 1.0 roster

Base values are night-1 values. Per-night scaling is in §7.

### 4.1 Summary table

| Imperial name | Key | Cost | HP | Armour | Speed | vs units | vs structures | Rate | Range | Bounty | Debut | MVP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Goblin Raider** | `goblin` | 4 | 30 | 0 | 2.8 | 5 | 3 | 1.0/s | melee | 1 G | night 1 | yes |
| **Goblin Bowman** | `goblinArcher` | 5 | 25 | 0 | 2.6 | 5 | 1 | 0.7/s | 6 | 1 G | night 2 | yes |
| **Orc Shieldman** | `orc` | 10 | 90 | 3 | 1.8 | 10 | 8 | 0.8/s | melee | 2 G | night 3 | yes |
| **Goblin Sapper** | `sapper` | 8 | 25 | 0 | 2.4 | 25 blast | 120 blast | once | contact | 2 G | night 4 | yes |
| **Brute** | `brute` | 25 | 220 | 3 | 1.2 | 20 | 15 (45 vs gates) | 0.6/s | melee | 5 G | night 6 | — |
| **Listener** | `shaman` | 20 | 100 | 0 | 1.8 | 4 + slow | 0 | 0.5/s | 5 | 8 G | night 7 | — |
| **Wolf Rider** | `wolfRider` | 8 | 55 | 0 | 4.2 | 8 | 4 | 1.0/s | melee | 2 G | night 8 | — |
| **Crowned** (elite) | modifier | — | ×2 | +0 | same | +20% | +20% | same | same | bounty + 20 G chest | night 6 | night 5 |

Cost is the budget cost used by the wave generator (`07-waves.md`). Rune ore for Dwarves from orc and boss kills is in `02-factions.md`.

### 4.2 Goblin Raider (`goblin`)

*Soldier slang: "littles". Horde name: Gangans, "walkers".*

- **Job:** run at the fort in numbers and get over a damaged palisade.
- **Behaviour:** follows the climb-aware path to the keep. Attacks a soldier, hero or worker within 2 tiles. On reaching a structure it attacks it. A **palisade at 50% HP or less** can be climbed: the Raider spends 1.5 s climbing, then is inside. Stone walls and gates cannot be climbed.
- **Counters:** area damage (Volley, Bomb, spike traps); keeping palisades above half HP; stone upgrades on the gap they favour.
- **Visual:** small, hunched, a knife, a rag hood. Moves in loose packs with a quick, bobbing run. A high chatter.

### 4.3 Goblin Bowman (`goblinArcher`)

*Slang: "reed-shooters". Horde name: Arhwans, "arrow-folk".*

- **Job:** shoot soldiers and workers from 6 tiles while the Raiders hold the front.
- **Behaviour:** walks the keep path until a soldier or worker is in range and in line of sight, then stops and shoots. **Bowmen cannot shoot through structures.** If no target is visible, they advance to the wall line or a gap. They shoot the hero only when nothing else is in range, and shoot structures only when nothing living is in range.
- **Counters:** a hero dive (they are fragile); walls that block their line; towers, which outrange them by nothing but outlast them; the Captain's Shield Wall.
- **Visual:** small, a short bow taller than itself, a reed quiver. Stops still to shoot, which makes groups of them easy to pick out.

### 4.4 Orc Shieldman (`orc`)

*Slang: "shields". Horde name: Skildjans, "shield-men".*

- **Job:** walk at the fort in a column, soak damage and hold the front.
- **Behaviour:** follows the keep path. Attacks units within 2 tiles, otherwise the structure in its way. Usually the **leader** of its group (§6.3).
- **Counters:** sustained damage; explosive damage, which ignores its armour (traps, Bomb); a Vanguard and soldiers in the gap. Armour 3 cuts a tower's 12 to 9, so a column is slow to kill with towers alone.
- **Visual:** large, a round wagon-board shield painted with a spiral, a heavy club. Walks in step with other Shieldmen. A low grunt on every third step.

### 4.5 Goblin Sapper (`sapper`)

*Slang: "hummers". Horde name: Stainabairans, "stone-bearers".*

- **Job:** walk to the weakest structure on its path and blow it open.
- **Behaviour:** follows the **wall-seeker** path (§6.1) and ignores units. On contact with a structure it lights a **2.5 s fuse** (crouch, jitter, a rising hum). When the fuse ends it explodes: **120 explosive damage** to the structure it touched, 60 to other structures within 1.5 tiles, and **25 damage** to every unit within 1.5 tiles, friend or foe. A Sapper killed before the fuse ends **fizzles** and does nothing.
- **Spike traps hit Sappers.** A Fortified structure (`05-hero-control.md` §5.3) takes no blast damage; the Sapper still explodes and still hurts units.
- **Counters:** the hero (intercept in the open, or kill during the fuse); traps on the wall-seeker line, which the path preview shows; towers. At base damage, one Sapper reduces a palisade to 30 HP (climbable); two make rubble. A stone wall survives one at 70%.
- **Visual:** small, bent under a stone-and-pitch pack, one ember on top. The **hum** starts at 10 tiles and is panned toward the Sapper. The fuse crouch reads at full zoom-out.

### 4.6 Brute (`brute`)

*Slang: "hollowmen". Horde name: Daurbrikans, "gate-breakers".*

- **Job:** walk to a gate and break it.
- **Behaviour:** follows the **wall-seeker** path. Deals **triple damage to gates** (45 per hit). Ignores soldiers unless they block the way. **Aggroes the hero** if the hero comes within 3 tiles, and chases for up to 6 tiles before returning to its path. Brute hits are only 40% blocked by Shield Wall.
- **Counters:** gate HP and upgrades; spike traps in front of the gate; kiting with the hero to pull it off the gate; the ballista; explosive damage.
- **Visual:** very large, a hollow, a stooping walk, a long-hafted axe. Pale eyes under a hood. Heavy footfalls that shake the HP bars of nearby structures.

### 4.7 Listener (`shaman`)

*Slang: "listeners". Horde name: Hausjands, "the hearing ones".*

- **Job:** keep the warband going: heal it, harden it, slow the defenders.
- **Behaviour:** walks 3 tiles behind its group's leader and stops when the leader stops. **Aura (4 tiles):** allies regain **6 HP per second** and deal **+20% damage**. The aura does not heal the Listener itself or other Listeners, and several Listeners' auras do not stack (the strongest applies). Every 2 s it throws a bolt at a soldier or the hero within 5 tiles: 4 damage and 30% slow for 2 s. If its group dies, it walks on toward the keep alone.
- **Counters:** a **hero dive** (it is the priority target); towers placed to reach where escorts stop; Ballista bolts down the line. A Listener behind a Shieldman column can out-heal a single tower on that column; killing it first is the lesson of night 7.
- **Visual:** thin, robed, head tilted up and to the north. A faint pale glow at the throat. **The whisper** in the soundtrack rises and falls with the number of living Listeners.

### 4.8 Wolf Rider (`wolfRider`)

*Slang: "the quick". Horde name: Wulfarinnans, "wolf-runners".*

- **Job:** find the gap nobody is watching, and the workers outside it.
- **Behaviour:** heads for a **different gap** from the one its group uses, then for the keep. On the way it attacks workers first (aggro 3 tiles: workers, then soldiers, then the hero). It attacks a structure only when it has no other path; then it attacks the weakest structure in that gap.
- **Counters:** walls on every gap, even the quiet ones; a tower or trap on the second gap; the hero moving to plug; keeping outer-node workers guarded or accepting the loss.
- **Visual:** a goblin low on a grey wolf, a short spear. Fast, loping, always slightly off the main column. A howl when the group spawns.

### 4.9 Crowned (elite modifier)

*Slang: "crowns". Horde name: Fraujans, "lords".*

- **Job:** any type, made dangerous, carrying something worth taking.
- **Effect:** double HP, +20% damage. A pale circlet and a slightly larger scale. Same behaviour as its type.
- **Drop:** its normal bounty plus a **chest with 20 G** where it dies. The hero must walk over the chest before dawn, or it is lost.
- **Frequency:** one per night from night 6 (MVP: night 5). Never a Sapper (a Crowned Sapper would be a 50-HP bomb with no counterplay). The Watch adds more (see `08-boons-events.md`).

---

## 5. Bosses

### 5.1 Boss rules

1. A boss arrives with a horn, a name banner and a **boss bar** at the top of the screen.
2. Every boss ability has a **ground-decal telegraph**: a ring, a line or a cone that fills over the wind-up time. Animation alone is never the only warning.
3. Each boss **tests one part of the fort**, not "big HP".
4. No hero ability kills a boss. It takes the fort and the hero together.
5. Boss HP and damage are fixed values and do not use per-night scaling.
6. A boss drops a **chest** that the hero must grab before dawn. After a boss night, the dawn draft is a **Rare+ boon draft** in place of the normal draft (see `08-boons-events.md`), except after the final night.

### 5.2 Haimareiks, the Wagon King (`goblinKing`)

*Imperial name Haimaricus until Understood. Second name, small: the Pale Crown. The name means "home-ruler": king of a home on wheels.*

- **Night:** 5 in 1.0. **Final boss of the MVP on night 7.**
- **Test:** the **swarm and the second gap**. Can the fort handle pressure from a route it is not watching?
- **Stats:** HP 1,100, armour 2, speed 1.6. Rides a war-wagon pulled by two goblins (one entity). Attacks units within 1.5 tiles for 15, structures for 25, 1.0/s.
- **Arrives:** at the end of the spawn window, with a group of Goblin Raiders, on the route the threat card shows.
- **Call the Wagons.** Every 15 s, 4 Goblin Raiders spawn at the spawn point of **another** active route (the same route if only one is active). Telegraph: 3 s before, a horn sounds and that route's path line flashes.
- **Wagon Ram.** Every 18 s, a 5-tile line decal fills over 1.5 s, then the wagon rams along it: 120 damage to the first structure hit, 30 damage and a knockback to units on the line. If there is no structure within 5 tiles, he does not ram.
- **Behaviour:** follows the keep path. Does not chase the hero.
- **Counters:** a second gap that holds without the hero (tower, trap, soldiers on Hold); area damage for the summons; stepping out of the ram line; killing him fast, because the summons never stop.
- **Drop:** a chest with **30 G** at the wreck of the wagon.
- **Visual:** a crowned goblin on a high-sided wagon hung with lamps that are not lit. The wagon is a cheap prop on the Lantern Diorama set.

### 5.3 Gaisawulfs the Unsleeping (`warlord`)

*Imperial name Gaisulfus until Understood. Title: thiudans, war-king. Second name, small: Vessel of the Pale. The name means "spear-wolf". He has not slept since the star rose, and he drives the horde south faster than it can eat.*

- **Night:** 10, the final night of a 1.0 run. Killing him and clearing the night wins the run.
- **Test:** the **wall and the gate**. Can the gate hold a charge, and can the hero dodge?
- **Stats:** HP 2,600, armour 4, speed 1.4. Attacks units for 35, structures for 40, 0.8/s, melee 1.5 tiles.
- **Arrives:** 15 s into the spawn window, with two Brutes, on the threat card's route.
- **Ground Slam.** When a unit is within 3 tiles, at most every 10 s: a 3-tile ring decal fills over 2 s, then 45 damage and a 2 s stun to all units in the ring (hero included). Walk out of the ring.
- **War Cry.** Every 20 s: allies within 6 tiles gain +25% damage and +20% speed for 8 s. A red banner shudder on the affected units. Kill or separate his escort.
- **Gate Charge.** Every 20 s (offset from War Cry by 10 s): a line decal from him to the nearest gate or wall on his path, up to 8 tiles, fills over 2 s. He charges along it at 6 tiles per second: **300 damage** to the first structure hit, 40 damage and a knockback to units on the line. **If the structure survives, he is Staggered for 3 s and takes +50% damage.** A stone wall (400) or a gate (500) survives a fresh charge; a palisade does not.
- **He Does Not Sleep.** At 50% HP, once: a horn from the north, and a final group (60 budget, mixed templates) spawns from every active route. His Gate Charge cooldown drops to 12 s.
- **Counters:** a gate with HP to spare, Fortify, the ballista, traps on the charge line, the Last Stand, and a hero who leaves the slam ring.
- **Drop:** a chest with **100 G** (meaningful in Endless).
- **Visual:** the tallest figure on the field. A wolf-pelt cloak over scale armour, a spear as long as a wall tile, open pale eyes. He never blinks; the idle animation has no rest pose.

### 5.4 Later bosses

| Boss | Key | When | Test |
|---|---|---|---|
| **Runahausja, the First Listener** | `shamanChief` | v1.1, alternative night-5 boss | **Priority target.** Shields allies within 5 tiles (60-point shield every 15 s) and heals them. Must be dived through her escort. Imperial name in Latin form until Understood |

---

## 6. Targeting and AI

### 6.1 Paths

Enemies do not path individually. Shared flow fields cover the map, and each enemy follows the field for its type (implementation in `09-technical-plan.md` §5.2).

- **Keep field:** the cheapest way to the keep. Barrier terrain (cliff, water without a ford, dense forest) is impassable. Player structures are **passable at a cost** equal to the time it would take to break them, so an enemy takes an open gap if there is one, and otherwise the wall that costs the least effort. "Hit the weakest wall near my route" comes out of this, not out of a special rule.
- **Climb field:** like the keep field, but palisades at 50% HP or less are cheap. Used by Goblin Raiders.
- **Wall-seeker field:** structures are cheap. Used by Sappers and Brutes, who want a structure. The day-phase path preview shows this line faintly when the next night has Sappers or Brutes.
- **Gap fields:** one per gap. Wolf Riders follow a field to a gap other than their group's, then the keep field.
- **Economy field:** to buildings on outer nodes and outposts. Used by forage-party templates (`07-waves.md`).

Fields update when a structure is placed, falls, or crosses a 10% HP step, so a breach changes the flow of the whole night.

### 6.2 Local aggro

Every 0.2 s, each enemy checks its aggro radius for a preferred target. If it finds one, it steers to it; otherwise it follows its field. When its next step enters a structure, it attacks that structure.

| Type | Field | Aggro radius | Prefers | Structures |
|---|---|---|---|---|
| Goblin Raider | climb | 2 | soldier, hero, worker | attacks; climbs palisades ≤ 50% |
| Goblin Bowman | keep | 6 (line of sight) | soldier, worker, hero | only if nothing living in range |
| Orc Shieldman | keep | 2 | soldier, hero | attacks |
| Goblin Sapper | wall-seeker | — | none | lights fuse on contact |
| Brute | wall-seeker | 3 | hero only | attacks; ×3 vs gates |
| Listener | follows leader | 5 | soldier, hero | never |
| Wolf Rider | gap, then keep | 3 | worker, soldier, hero | only if no other path |
| Haimareiks | keep | 1.5 | nearest unit | attacks; Wagon Ram |
| Gaisawulfs | keep | 1.5 | nearest unit | attacks; Gate Charge |

### 6.3 Groups and leaders

Enemies spawn in **groups** from templates (`07-waves.md`). A group usually has a **leader**: an Orc Shieldman or a Brute. If the leader dies, the group is **confused for 3 s** (no aggro, slowed by 30%), then each member carries on alone. A Listener is never a leader; it follows one.

### 6.4 Outside the walls

Workers at outer-node buildings stay out at the horn (`03-resources-economy.md`). Bowmen, Wolf Riders and forage parties will kill them. A worker killed at night is lost for the run and logged.

---

## 7. Scaling

| Night | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| HP × | 1.00 | 1.08 | 1.16 | 1.24 | 1.32 | 1.40 | 1.48 | 1.56 | 1.64 | 1.72 |
| Damage × | 1.00 | 1.04 | 1.08 | 1.12 | 1.16 | 1.20 | 1.24 | 1.28 | 1.32 | 1.36 |

- **HP +8% per night, damage +4% per night**, additive, applied as effect-pipeline sources so the inspector shows them. Bosses are excluded.
- **Speed never scales.** The player learns how fast each type is and can plan around it.
- **Count** grows with the night budget (`07-waves.md`).
- Endless and the Watch continue the same lines past night 10.

**Scaled HP at a glance:**

| Type | Night 1 | Night 4 | Night 7 | Night 10 |
|---|---|---|---|---|
| Goblin Raider | 30 | 37 | 44 | 52 |
| Goblin Bowman | 25 | 31 | 37 | 43 |
| Orc Shieldman | 90 | 112 | 133 | 155 |
| Goblin Sapper | 25 | 31 | 37 | 43 |
| Brute | — | — | 326 | 378 |
| Listener | — | — | 148 | 172 |
| Wolf Rider | — | — | — | 95 |

---

## 8. Counters and time-to-kill

### 8.1 Counter map

| Type | Hero job | Fort answer | Weak answer |
|---|---|---|---|
| Goblin Raider | Volley, Bomb, cleave | Spike traps, stone on their gap | Single-target towers alone |
| Goblin Bowman | Dive | Walls that block line of sight | Soldiers in the open |
| Orc Shieldman | Hold the gap | Traps, Bomb, many towers | One tower |
| Goblin Sapper | Intercept, Fortify | Traps on the wall-seeker line | Soldiers (ignored) |
| Brute | Kite, ballista | Gate HP, traps at the gate | Palisade gates |
| Listener | Dive | Tower placed where escorts stop | Waiting it out |
| Wolf Rider | Plug the second gap | Walls everywhere, a second-gap tower | Leaving a gap open |
| Crowned | Take the chest | Focus fire | Ignoring it |

### 8.2 Time-to-kill check

Fort damage assumptions are from §3 (owned by `04-buildings.md`); hero numbers from `05-hero-control.md`.

| Target (scaled HP) | One tower (12, armour applies) | One spike trap (60) | Captain (18) |
|---|---|---|---|
| Raider, night 1 (30) | 3 shots, 2 s | dead | 2 hits, 0.8 s |
| Shieldman, night 3 (104, armour 3) | 12 shots, 11 s | 44 left | 7 hits, 5 s |
| Sapper, night 4 (31) | 3 shots, 2 s | dead | 2 hits, 0.8 s |
| Brute, night 6 (308, armour 3) | 35 shots, 34 s | 248 left | 21 hits, 16 s |
| Listener, night 7 (148, no self-heal) | 13 shots, 12 s | 88 left | 9 hits, 6.4 s |
| Wolf Rider, night 8 (86) | 8 shots, 7 s | 26 left | 5 hits, 3.2 s |

A Wolf Rider crosses a 6-tile tower radius in about 3 s, so one tower does not stop it: it needs a wall. A Brute at a 500-HP gate does 45 × 1.20 = 54 per hit at night 6, so a lone Brute breaks a gate in about 15 s. Two towers plus a trap kill it in about 14 s. The gate is the clock, and an unupgraded gate only just wins.

### 8.3 Night-level check

| Night | Budget (standard card) | Enemy HP spawned (approx.) | Typical fort DPS by then | Seconds of focused fire | Spawn window |
|---|---|---|---|---|---|
| 1 | 30 | 210 | 15 (keep + hero) | 14 | 20 s |
| 4 | 100 | 900 | 45 | 20 | 35 s |
| 7 | 200 | 2,100 | 85 | 25 | 50 s |
| 9 | 300 | 3,700 (4,800 on a ×1.3 card) | 110 | 34 (44) | 60 s |

Average HP per budget point is about 7.5 before scaling. A good fort on night 9 has about 4 towers, 4 archers, 4 militia, the keep and the hero: about 110–130 DPS before boons. The seconds of focused fire the fort needs climb toward the length of the spawn window, which is the intended strain on nights 7–9; walls absorb what the fort cannot kill in time. These numbers are checks, not targets; the headless balance runner sets the final values (`09-technical-plan.md` §12.1).

---

## 9. The Codex of the Road (knowledge tiers)

The bestiary is the Codex of the Road in the Archive at Tomistan. Each type, the Crowned, each boss and each condition has a knowledge tier, raised only by dispatch lessons after victories (`10-narrative-and-theme.md` §7).

| Tier | Codex | In play |
|---|---|---|
| **Rumour** (default) | Imperial name, silhouette, one rumour line that may be wrong, qualitative stats ("tough", "fast") | Icon and count on threat cards |
| **Observed** | Exact stats and timings from this doc | Numbers in tooltips, counter tags on threat cards |
| **Understood** | Horde self-name, behaviour notes, one line from the horde side | One counter item enters the draft pool; this type's silhouette shows in "?" groups; bosses show their true name and a countdown pip on wind-up decals |

**No tier changes a number in the sim.** A player with an empty archive sees full threat previews and fights the same enemies.

---

## 10. Readability

Art rules are in `11-art-direction.md`. The enemy-side rules:

- **Silhouette first.** Goblins are small and hunched, orcs tall and square, the Listener thin and tilted up, the Brute stooped and huge, the Wolf Rider low and long. Each reads as a flat shape from the tactical view.
- **Pale is reserved.** Pale white appears only on the star, enemy eyes, the Listener's throat glow, the Crowned circlet and epic content. Enemy bodies use the horde's earth, rust and wagon-wood palette.
- **Sound carries jobs.** The Sapper hum, the Wolf Rider howl, the Brute's footfalls, the Bowman's string and the whisper that tracks Listeners all tell the player something without a glance.
- **Damaged things show it.** HP bars appear only when damaged. Bosses use the top bar.
- **At 150 units** (Endless) swarms still read: instanced bodies, distinct gaits, desynchronised idles.

---

## 11. After 1.0

| Type | Key | Role | Notes |
|---|---|---|---|
| **Wode** | `berserker` | Hunts soldiers and the hero; +50% damage below half HP | Siege nights, the Watch |
| **Ram** | `ram` | Gate-only siege engine: high HP, armour 6, slow; ignores units | A clean gate check; Siege modifier |
| Armoured orcs, trolls | — | Later Watch additions | Not designed yet |

The orc sapper and orc shaman are cut for good: the Goblin Sapper and the Listener do those jobs.

---

## 12. Open questions

1. **Listener heal.** Is 6 HP/s per ally right? It must out-heal one tower on a group, but not two.
2. **Crowned Sappers.** They are excluded now. Would a Crowned Sapper with a longer fuse (4 s) be a fair hero test?
3. **Haimareiks's summons.** Four Raiders every 15 s, from the other route, might be too strong on the MVP's night 7 with no AoE blueprint drafted. Watch S2 sweeps.
