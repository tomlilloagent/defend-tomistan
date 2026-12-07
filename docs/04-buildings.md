# 04 Buildings and the Map

Purpose: this document defines the board the player builds on and everything they can build: the terrain-gapped map, routes, resource nodes and terrain features, the placement rules, live path lines, structure states, and every structure's cost, HP, footprint and upgrade. Resource yields and the cost model (upgrade, rubble and refund rules) are in `03-resources-economy.md`. How enemies choose what to attack is in `06-enemies.md`. Which blueprints can be drafted, and when, is in `08-boons-events.md`.

---

## 1. Design principles

1. **Every map is a different puzzle.** The terrain closes most of the perimeter. The player decides how to hold the gaps that remain.
2. **Placement must matter, and must be visible.** Path lines show the effect of every wall before it is placed. A tower by a gap, a trap on the long route and an outpost by the outer quarry should all be clearly better than the same structure in a random spot.
3. **Every structure has a one-sentence job.** If it needs a paragraph, it is too complex.
4. **Defence is layered.** Walls slow, towers kill, traps punish groups, the hero answers what the fort cannot, and the keep is the last line. No single structure wins a night alone.
5. **Upgrades change a number you can feel**, +50% to the structure's main number. Rule changes come from boons and blueprints, not from upgrade trees.
6. **Destruction is readable.** Intact, damaged and rubble are distinct at a glance from the top-down camera, by day and by night.

---

## 2. The map

### 2.1 Shape

- **Size:** 48 × 48 tiles. The keep stands on a plateau in the centre.
- **Build radius:** about 10 tiles from the keep (data). Walls, towers, gates and most buildings may go on any buildable tile inside it. Barrier tiles are never buildable.
- **Barrier ring:** a band of natural barrier 2–3 tiles thick, at radius 7–10, closing most of the perimeter. Each arc is one material: **cliff**, **water**, **dense forest** or **ruins**. Barriers block all movement, friendly and enemy.
- **Gaps:** the openings in the barrier ring, each 2–5 tiles wide.

| | MVP | 1.0 |
|---|---|---|
| Gaps per map | 2–3 | 3–4 |
| Total wall tiles to close every gap | 9–12 | 9–16 |
| Routes | 2, plus 1 dormant | 2–4, at most 1 dormant |
| Terrain features | 2 | 2–3, from a pool of ~8 |
| Rich outer nodes | 1 (a quarry) | 1–2 |
| Biomes | Riverbank | Riverbank, Hill Roads, Pinewood Marches (by front position) |

Closing every gap with palisades costs 54–96 wood. Upgrading every gap tile to stone costs 90–160 stone. These two numbers anchor the economy (`03-resources-economy.md` §9).

### 2.2 Routes

- **One route per gap.** Each route runs from a spawn point on the map edge, beside a wagon-laager, to its gap. Routes are procedural slots tied to gaps, never fixed compass directions. The UI names the actual side ("the north ford", "the east gap").
- **Each route has a character:**
  - **Short:** fast arrival, little time under tower fire.
  - **Long:** an open killing field, good for traps and towers.
  - **Narrow:** cheap to wall, but sappers and wolf riders favour it.
- **Dormant route:** one route may be closed at the start. It is drawn faded from night 1, labelled with the night it opens ("The north pass opens on night 5"). Planned escalation, never a surprise.
- **Which routes are active** on a given night is set by the threat card chosen for it (`07-waves.md`).

### 2.3 Resource nodes

| Node | Where | Supports |
|---|---|---|
| **Forest** | Forest terrain inside the barrier ring, and dense-forest barrier arcs | Lumber camps: a camp needs at least 3 forest tiles within 2 tiles of it, and no other lumber camp within 3 tiles |
| **Inner stone node** | Always inside the barrier ring, 4–8 tiles from the keep | 1 quarry, 12 stone per night |
| **Rich outer node** | Outside the barrier ring, 4–8 tiles beyond a gap, on that gap's side | 1 quarry, 24 stone per night |

- Nodes never run out.
- **A quarry on the rich outer node may be built outside the build radius.** It is the only income building that can be.
- The outer node creates the map's key spatial-economy decision. The player can:
  - extend the wall line outward to enclose it (more tiles);
  - build an **outpost** beside it (a blueprint, §6);
  - or staff it and accept that raiders will come for its worker.

### 2.4 Terrain features

Each feature is one rule on a few tiles. The MVP places 2 per map; 1.0 places 2–3 from a pool of about 8.

| Feature | Rule | Scope |
|---|---|---|
| **Ford** | Where a route crosses water. Enemies crossing it move 30% slower | MVP |
| **High ground** | Beside a gap. A tower on it gains +2 range | MVP |
| **Ruins** | In or near a gap. Pre-built ruined walls with 200 HP (half a stone wall). Upgrade to a full stone wall for 5 stone | 1.0 |
| **Bridge** | A choke where a route crosses water. During the day the player can burn it for 10 wood: its tiles become impassable and the route takes its longer detour, shown by the path lines. It cannot be rebuilt | 1.0 |
| Further features | About 4 more, each one rule (`09-technical-plan.md` §7) | 1.0 |

### 2.5 The teaching map

The first run uses a fixed seed: one route on nights 1–2, its gap 3 tiles wide and pre-marked with palisade ghosts, a second gap that opens on night 3, and the outer quarry in plain view.

---

## 3. Placement rules

1. **Inside the build radius:** walls, gates, towers, houses, the barracks, the market, lumber camps, the inner quarry and most blueprint structures.
2. **On a node:** quarries must stand on a stone node. Lumber camps must meet the forest rule (§2.3).
3. **Outside the build radius:** only the outer-node quarry, traps (§5.6) and the outpost.
4. **Walls, gates and towers may stand in a line together.** A tower or a gate in a wall line closes its tile like a wall does.
5. **Free tiles must remain:** a placement is refused if it would leave the keep unreachable from any active route at any cost. (Every structure is breakable, so in practice this only stops placements on barrier or route-spawn tiles.)
6. **Friendly units pass only through gates and open tiles.** Workers, soldiers and the hero cannot cross a wall. A worker at the outer quarry needs a gate in its gap, or an open gap, to get there. If no friendly path exists, the building cannot be staffed and its toggle shows why.
7. **Drag to place walls.** A drag lays a line of palisades along the dragged tiles, showing the total cost before release. There is no rotation; every structure is square.

Construction is instant during the day and impossible during the night. Undo, demolish and rebuild rules are in `03-resources-economy.md` §8.

---

## 4. Path lines and enemy pathing

### 4.1 How enemies choose a path

Enemies follow a shared flow field toward the keep. **Walls are not blocked tiles: enemies can path through any structure at a cost based on its HP.** The result:

- If a gap is open, enemies take it.
- If every gap is walled, they hit the weakest structure near their route, or detour to a weaker one when walking is cheaper than breaking.
- A stronger wall moves the attack somewhere else. A weaker one draws it in.
- Rubble is a hole.

Brutes and sappers use a variant that cares less about wall strength (they seek walls), goblins climb damaged palisades, and wolf riders look for a different gap than their group. The full targeting rules are in `06-enemies.md`.

### 4.2 Live path lines (MVP)

During the day the game draws the predicted path from each active route to the keep, and keeps it live:

- **The predicted breach point**, the first structure on each line, is marked.
- **A fainter wall-seeker line** is added when the next night has sappers or Brutes.
- **Dormant routes** are drawn faded, with their opening night.
- **Hovering a placement** shows the lines as they would be with the new structure, before the click.
- Threat cards draw their own routes with the same lines.

The path lines are how the spatial game becomes readable. A player should be able to look at them and say "they'll hit the east gap, at that palisade", and be right.

---

## 5. Core kit

Every run starts with the core kit in the build menu. Blueprints add to it (§6). Faction structures replace or add to it (§7).

**MVP core kit:** keep, palisade → stone wall, gate, tower, spike trap, lumber camp, quarry, house, barracks (Militia). **1.0 adds the market.**

### 5.1 Summary table

Costs are W = wood, S = stone, G = gold. Level 2 costs gold, half the base wood plus stone, rounded down to the nearest 5, for +50% to the main number (`03-resources-economy.md` §8.1).

| Structure | Cost | HP | Footprint | Main number | Level 2 | Scope |
|---|---|---|---|---|---|---|
| **Keep** | Pre-built | 1000, persistent | 2 × 2 | Fires 8 damage, 1.0/s, range 5 | — | MVP |
| **Palisade** | 6 W | 150 | 1 | Climbable by Goblin Raiders at ≤ 50% HP | Becomes a stone wall (+10 S) | MVP |
| **Stone wall** | Palisade + 10 S (or 6 W + 10 S new) | 400 | 1 | Not climbable | — | MVP |
| **Gate** | 15 W + 20 S | 500 | 1 | Friendly units pass; enemies treat it as a wall | 15 G: 750 HP | MVP |
| **Tower** | 35 W + 20 S | 250 | 1 | 12 damage, 1.0/s, range 6 | 25 G: 18 damage | MVP |
| **Spike trap** | 5 W + 10 G | — | 1 | 60 damage in 3 × 3, one use | — | MVP |
| **Lumber camp** | 30 W | 120 | 1 | 20 wood per night, 1 worker | 15 G: 30 wood | MVP |
| **Quarry** | 30 W | 150 | 1 | 12 stone (inner) or 24 stone (outer) per night, 1 worker | 15 G: 18 or 36 stone | MVP |
| **House** | 40 W | 100 | 1 | +2 workers | — | MVP |
| **Barracks** | 50 W + 20 S | 250 | 2 × 2 | Trains soldiers; soldier cap +2 | 35 G: soldier cap +2 more; faction special unit (1.0) | MVP |
| **Market** | 40 W + 20 S | 200 | 2 × 2 | 12 gold per night, no worker | 30 G: 18 gold | 1.0 |

### 5.2 Keep

- **Job:** the heart of the fort. If it falls and the Last Stand is spent, the run ends.
- **HP:** 1000, persistent across the whole run, +50 at each dawn (`01-core-loop.md` §8.4). Assist mode doubles it.
- **Defence:** a light bolt thrower, 8 damage per second at range 5. It cleans up leakers; it cannot hold a breach alone.
- **Cannot** be built, sold, moved, upgraded or repaired by the dawn rule.
- **Placement:** fixed by the map, at the plateau's centre.
- **Identity:** the principia, with the **keep lamp** burning in its forecourt: the fort's signal to the next tower that it is still here. When the keep falls, the lamp goes out. A small pale star is carved above its door by the first builders, for luck. Nobody remembers who carved it.

### 5.3 Palisade and stone wall

- **Job:** close a gap. Slow enemies down and make them pay to get through.
- **Palisade:** cheap timber, 150 HP. **At 50% HP or less, Goblin Raiders climb over it** instead of breaking it. A damaged palisade is not just weak, it is open to swarms.
- **Stone wall:** the palisade upgraded with 10 stone. 400 HP and not climbable. A stone wall can also be placed directly for 6 W + 10 S.
- **Destruction:** a wall at 0 HP becomes rubble, and rubble is a hole.
- **Placement notes:** wall the gaps, not a ring. A gap fully walled in stone sends the attack to the next weakest place. Walling an inner ring is possible (more tiles, but towers overlap), and leaving a gap open on purpose as a killing funnel is a real strategy (§8).

### 5.4 Gate

- **Job:** let your own people through a wall line, and give enemies one hard place to hit.
- **Rules:** friendly units pass freely. Enemies treat it as a wall with 500 HP. **Brutes deal triple damage to gates** (`06-enemies.md`), so a gate is the strongest tile in the line against everything except the enemies built to break it.
- **Why build one:** the outer quarry's worker, soldiers ordered forward and the hero all need a way out. A gap with no gate is a sealed gap.
- **Level 2 (15 G):** 750 HP.

### 5.5 Tower

- **Job:** kill enemies from range, automatically.
- **Rules:** towers fire on their own and need no crew. Default targeting is the enemy closest to the keep along its path (other policies come from boons). Range goes through the modifier pipeline: **Clear Sky −15%**, Hollow Fog −20%, high ground +2.
- **Placement notes:** a tower in or just behind a wall line near a gap is strong. A tower where two routes converge covers both. A tower in the middle of the plateau wastes its range. A tower in the wall line closes its tile like a wall, and will be attacked like one.
- **Level 2 (25 G):** 18 damage.
- **Destruction:** rubble; rebuild at 50%.

### 5.6 Spike trap

- **Job:** punish a group once.
- **Rules:** triggers when an enemy steps on it, dealing 60 damage to every enemy in a 3 × 3 area, then is spent. **Traps hit sappers.** A spent trap leaves a marker. Re-arming it costs the full price during the day. An untriggered trap stays for the next night.
- **Placement:** any walkable tile inside the build radius or up to 6 tiles beyond it, but not on barrier tiles or in a wall line. Traps can be placed on routes outside the gaps.
- **Placement notes:** on the long route where groups bunch, in front of a gate where Brutes stand, at the mouth of a narrow gap. Open ground lets enemies spread out.
- There is no limit on trap count. Gold is the limit.

### 5.7 Lumber camp

- **Job:** turn a worker and some forest into 20 wood per night.
- **Rules:** needs 3 forest tiles within 2 tiles, and no other camp within 3 tiles. One worker. Produces nothing on a night it became rubble.
- **Level 2 (15 G):** 30 wood per night.
- **Placement notes:** the best forest is often near a barrier arc of dense forest, at the edge of the plateau and far from the keep. Camps inside the barrier are safe; their workers walk to the keep at the horn.

### 5.8 Quarry

- **Job:** turn a worker and a stone node into stone.
- **Rules:** must stand on a stone node, one quarry per node. 12 stone per night on the inner node, 24 on the rich outer node. The outer quarry's worker stays at it during the night.
- **Level 2 (15 G):** 18 or 36 stone.
- **Placement notes:** the inner node is safe and slow. The outer node is the map's prize. See §2.3.

### 5.9 House

- **Job:** grow the workforce.
- **Rules:** +2 workers, who move in at once. Up to 4 houses (12 workers in total). If a house becomes rubble, its workers stay, but no replacements can be hired above the lower cap until it is rebuilt.
- **Placement notes:** near the keep, where they are safe and out of the way of wall lines.

### 5.10 Barracks

- **Job:** train soldiers.
- **Rules:** one per fort. Soldiers are trained instantly during the day with gold (`03-resources-economy.md` §4). Raises the soldier cap from 6 to 8.
- **Level 2 (35 G):** soldier cap 10. In 1.0, also unlocks the faction's special unit.
- **Destruction:** existing soldiers keep fighting; no training until it is rebuilt.
- **Placement notes:** near a gate if soldiers will hold forward positions; near the keep for safety. MVP trains Militia only.

### 5.11 Market (1.0)

- **Job:** turn a 2 × 2 plot into 12 gold per night, with no worker.
- **Level 2 (30 G):** 18 gold per night.
- **Placement notes:** a slow investment that pays back in about three nights. Best on days 2–4, worst after night 7.

---

## 6. Blueprint structures

Blueprints are drafted at dawn and add one structure to this run's build menu (`08-boons-events.md`). Their stats live here. Hero-operated structures fire only while the hero operates them (`05-hero-control.md`).

### 6.1 MVP blueprints

| Blueprint | Cost | HP | Footprint | Job and rules | Tags |
|---|---|---|---|---|---|
| **Ballista** | 30 W + 10 S + 30 G | 300 | 1 | **Hero-operated.** 60 piercing damage along a line, 0.5/s, range 10. Idle without the hero | Hero, Tower |
| **Fire Tower** | 35 W + 20 S + 20 G | 250 | 1 | Auto-fire, 8 damage, 0.8/s, range 5. Each hit sets the target and enemies within 1 tile burning (4 damage per second for 3 s). Level 2 (25 G): burn 6 per second | Tower, Fire |
| **Outpost** | 30 W + 20 S + 10 G | 400 | 1 | May be placed outside the build radius, within 4 tiles of a resource node. Fires like a small tower (8 damage, 1.0/s, range 5). Workers of buildings within 3 tiles shelter inside it at the horn and are safe while it stands. Extends the build radius by 3 tiles around itself | Wall, Gold |

### 6.2 1.0 blueprints (added to the pool)

| Blueprint | Cost | HP | Job and rules | Tags |
|---|---|---|---|---|
| **Oil Cauldron** | 20 W + 20 S + 25 G | Part of its gate | **Hero-operated**, mounted on a gate. Pours burning oil on a 3 × 2 area in front of the gate: 80 fire damage, 12 s cooldown | Hero, Fire, Wall |
| **Portcullis** | 10 W + 20 G | Part of its gate | **Hero-operated** lever on a gate: the gate takes no damage for 5 s, 20 s cooldown | Hero, Wall |
| **Caltrops Field** | 10 W + 15 G | — | A 3 × 3 field outside the walls: enemies move 40% slower and take 2 damage per second. Not consumed | Trap |
| **Signal Tower** | 40 W + 20 S + 20 G | 250 | At the horn, soldiers within 6 tiles gain +15% attack speed for the night and never flee. During the day, reveals the composition of the next night's hidden "?" group | Soldier, Tower |
| **Healer's Tent** | 40 W + 20 G | 150 | The hero and soldiers within 4 tiles regain 5 HP per second. The hero revives 5 s faster | Hero, Soldier |
| **Onager** | 50 W + 30 S + 30 G | 250 | Auto-fire catapult: 40 damage in a 1.5-tile radius, 0.25/s, range 12, cannot hit within 4 tiles | Tower |
| **Mercenary Camp** | 40 W + 20 S | 200 | Each day, hire up to 2 mercenaries for 20 G each. They fight that night, outside the soldier cap, and leave at dawn | Soldier, Gold |

That makes 10 blueprints for 1.0. Further blueprints are pool unlocks bought with renown.

---

## 7. Faction structures (1.0)

Each faction changes the core kit. The mechanics (morale tiers, mana regrowth, rune effects) are defined in `02-factions.md`. Costs and HP are here.

| Faction | Structure | Cost | HP | Footprint | Rule summary |
|---|---|---|---|---|---|
| **Humans** | **Shrine** | 40 W + 30 S | 200 | 1 | Raises starting Morale and Morale gains; faces south |
| **Elves** | **Living Wall** | 8 W | 220 | 1 | Replaces the palisade and stone wall: Elves cannot build stone walls. Not climbable. If it becomes rubble, it regrows at dawn at half HP instead of needing a rebuild. Mana regrows it in battle |
| **Elves** | **Grove** | 60 W + 10 S | 180 | 1 | +10 mana at each dawn. Must stand within 4 tiles of a living wall |
| **Dwarves** | **Forge** | 40 W + 60 S | 300 | 2 × 2 | Required to inscribe runes on structures at dawn, paid in rune ore |

---

## 8. Structure states, repair and destruction

### 8.1 States

| State | Meaning | Look |
|---|---|---|
| **Intact** | Full HP | Clean |
| **Damaged** | Below full HP, above 0 | Cracks and scorch marks at 50%, fire and broken crenels at 25% |
| **Rubble** | 0 HP | A low heap on the same tile. Passable to enemies. Keeps its identity, so it can be rebuilt and so the Ledger knows what fell where |

### 8.2 Repair

1. **At dawn, every damaged structure returns to full HP for free.** There is no repair cost, no repair queue and no repair time.
2. **Rubble is rebuilt during the day at 50% of its base cost.** It comes back at Level 1.
3. **During the night**, only the hero's channelled repair restores HP: stand next to a damaged structure and hold the repair key (`05-hero-control.md`). It cannot raise rubble. Faction exceptions (Elf Regrowth and Groves, the Dwarf Runesmith) are in `02-factions.md`.
4. A building that became rubble during the night produces nothing at that dawn.

### 8.3 Alerts

A structure that crosses 50% or 25% HP, or becomes rubble, raises a breach alert: a toast naming the gap ("East gap: wall 30%"), an edge-of-screen arrow, and a ping on the minimap. Alerts never rely on colour alone (`05-hero-control.md`).

---

## 9. Defence layouts

These are the fort shapes the systems are built to support. Each should be viable, and each has a weakness.

| Layout | How | Strong against | Weak against |
|---|---|---|---|
| **Gap walls** | Stone on every gap tile, towers just behind the most-hit gap, a gate on the gap facing the outer node | Shieldmen, Raiders, steady pressure | Sappers and Brutes concentrating on one tile |
| **Killing funnel** | Wall every gap but one; leave it open and pack towers and traps around it. Enemies take the open path | Swarms, Bowmen; very cheap in stone | Wolf riders looking for a different gap; a leak goes straight for the keep |
| **Inner ring** | Ignore the outer gaps; wall a tighter ring around the keep | Multi-route nights (towers overlap every side) | Costs many more tiles; outer buildings are abandoned |
| **Outpost line** | Claim the outer quarry with an outpost and extend the line to it | Stone-hungry builds | Raider-heavy nights; more to defend |
| **Trap field** | Spike traps and caltrops along the long route, a wall behind | Large groups | Runs short of gold; sappers on short routes |
| **Hero fort** | Few towers, a ballista or oil cauldron at the main gap, the hero always at the breach | Bosses and elites | Two breaches at once |

---

## 10. Balance rules

1. **No structure is useless on any night.** A palisade, a tower and a trap all matter on night 9.
2. **No structure wins a night alone.** A tower kills a group, not a night. A wall slows a warband, it never stops one forever.
3. **Cost buys strength, but not linearly.** A tower costs about ten wall tiles' worth of resources and should not be worth ten wall tiles in every situation.
4. **Level 2 is always worth considering and never mandatory.** +50% for about half the base value, paid in gold.
5. **A lost structure hurts, a lost keep ends the run.** Rubble costs half. The keep's HP never comes back in full.
6. **The cheapest way through must be visible.** If players are surprised by where enemies broke in, the path lines or alerts have failed, and that is a bug.

---

## 11. Visual identity

Structures follow the Lantern Diorama direction (`11-art-direction.md`): late-imperial castella in pale ashlar with red brick lacing, red tile roofs, a timber palisade around the vulnerable outer works, the principia as the keep with its lamp in the forecourt, vexillum standards on gates. Elf structures use tall hexagonal towers with verdigris roofs and a hedge-palisade living wall. Dwarf structures use dark slate, battered plinths and the amber glow of the forge. Every structure must read its state (intact, damaged, rubble) from the default camera at night.

---

## 12. Scope summary

| Content | MVP | 1.0 |
|---|---|---|
| Core kit | Keep, palisade → stone wall, gate, tower, spike trap, lumber camp, quarry, house, barracks (Militia) | + market |
| Blueprints | Ballista, Fire Tower, Outpost | + Oil Cauldron, Portcullis, Caltrops Field, Signal Tower, Healer's Tent, Onager, Mercenary Camp |
| Faction structures | — | Shrine; Living Wall and Grove; Forge |
| Map | 2–3 gaps, 9–12 wall tiles, 2 routes + 1 dormant, 1 outer quarry, 2 features | 3–4 gaps, 9–16 wall tiles, 2–4 routes, 1–2 outer nodes, ~8 features, 3 biomes |
| Path lines, drag-to-place walls, undo | Yes | Yes |

---

## Open questions

1. **Light radius.** Should towers and the hero project a lit radius inside which defenders gain accuracy (an art-driven mechanic to test in the first playable)? If yes, it belongs in the tower and hero rules here and in `05-hero-control.md`.
2. **Second barracks.** Is one barracks per fort right, or should a second barracks be allowed at a higher cost for soldier-heavy builds?
