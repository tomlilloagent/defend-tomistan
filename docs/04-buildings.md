Section 4 Buildings

Purpose
This section expands buildings from PLAN.md, Section 2 and Section 3 into a full design. It is docs only. No code is built here. It builds on Section 1, which set the build phase timer and the run arc, on Section 2, which set the factions and their unique buildings, and on Section 3, which set costs, income rates and resource scarcity. Buildings are the main thing the player makes in the build phase, so each building should have a clear job, a clear cost and a clear weakness.

Design principles
1. Every building should have a job the player can say in one sentence. If a building needs a paragraph to explain, it is too complex for the MVP.
2. Placement should matter. A farm near open ground, a lumber camp near forest, a tower near a gate and a trap on a narrow approach should all be better than the same building in a random spot.
3. Defence should be layered. Walls slow enemies, towers kill enemies, traps punish groups and the keep is the last line. No single building should win a wave alone.
4. Upgrades should be a choice, not a chore. An upgrade should change how a building works, not just add a small number.
5. Destruction should be readable. A damaged wall, a burning tower and a broken gate should be clear at a glance, from the top down camera.

Shared building structure
Every building has the same fields, so the player can learn them once and compare them.
1. Name and job, in one sentence.
2. Cost, in wood, stone, food, gold or faction resource, from Section 3.
3. Health, in hit points, with a clear number for the MVP.
4. Footprint, in grid tiles, usually 1 tile for a small building and 2 by 2 tiles for a large building.
5. Build time, in seconds, during the build phase. A small building takes 5 seconds, a large building takes 10 seconds, a wall segment takes 3 seconds.
6. Placement rule, such as inside the fort, near forest, near stone, on a wall tile or outside the wall.
7. Worker need, such as no worker, 1 worker to operate, or 1 worker to man a tower.
8. Upgrade path, with 2 or 3 levels, each with a cost and a clear effect.
9. Destruction effect, such as a wall leaves a gap, a tower falls and blocks a tile for one wave, or a farm stops earning food.

Fort area and grid
The fort area is a 12 by 12 tile area in the centre of a 48 by 48 tile map, from Section 1. Buildings that must be inside the fort, such as houses, farms, barracks and faction buildings, can only be placed inside that area. Walls, gates and towers can be placed on the edge of that area. Traps can be placed outside the wall, up to 6 tiles from the fort area, on approach routes. Income buildings that need a node, such as lumber camps and quarries, can be placed outside the fort area, near the node, but they are then at risk if enemies reach them. That risk is intentional, and it is a tradeoff the player must weigh.

Keep
Job: The heart of the fort. If it falls, the run ends.
Cost: Already built at the start of a run. It cannot be built, sold or moved.
Health: 1000 hit points. It is the toughest building in the game.
Footprint: 2 by 2 tiles, in the centre of the fort area.
Build time: None, it is there at the start.
Worker need: None to operate, but workers flee to the keep when enemies enter.
Upgrade path: None in the MVP. A later version could add a keep upgrade that adds health or a small healing aura, for a high gold cost.
Destruction effect: Run ends at once. There is no repair for a fallen keep.
Placement notes: The keep site is fixed by the map generation, and it should be near open ground for farms, but not too close to an approach route. A keep that is too exposed makes the early game too hard, and a keep that is too sheltered makes the game too easy.
Rewarding: Protecting the keep feels like protecting a home, not just a hit point bar. The keep should have a clear visual, with banners, a flag and a light at night. A small pale star is carved above the gate, put there by the first builders, for luck. Nobody remembers who carved it. See Section 10 for The Pale.
Challenging: Enemies target the keep once they are inside the fort, so a broken wall is not just a gap, it is a direct threat to the run.

Houses
Job: Raise the worker and soldier cap, and let the player train new workers.
Cost: 50 wood. See Section 3 for full costs.
Health: 150 hit points.
Footprint: 1 tile, inside the fort.
Build time: 5 seconds.
Worker need: None to operate.
Upgrade path: Level 2, cost 30 wood, raises the cap by 1 more and lets the player train a worker 25 percent faster. Max level 2.
Destruction effect: The cap falls by 2, and any units over the cap cannot be trained until a new house is built. Existing units do not die when a house falls.
Placement notes: Houses should be built near the keep, where they are safest, because a lost house hurts the economy for the rest of the run.
Rewarding: A new house should feel like growth, with a new worker ready to assign.
Challenging: A house takes a tile that could have been a farm or a barracks, so the player must choose between growth and income or defence.

Farm
Job: Earn food, with a worker assigned.
Cost: 40 wood. See Section 3 for income rates.
Health: 120 hit points.
Footprint: 1 tile, inside the fort, on open ground.
Build time: 5 seconds.
Worker need: 1 worker to earn full income, 0 workers to earn 2 food per wave.
Upgrade path: Level 2, cost 30 wood and 20 gold, plus 3 food per wave. Level 3, cost 40 wood and 30 gold, plus 3 food per wave. Max level 3.
Destruction effect: Food income stops, and any worker assigned to the farm flees to the keep.
Placement notes: Farms need open ground, so they compete with houses and barracks for tiles inside the fort. A farm near the keep is safest, a farm near the wall is riskier but frees a central tile for another building.

Lumber camp
Job: Earn wood, with a worker assigned, near forest.
Cost: 30 wood. See Section 3 for income rates.
Health: 100 hit points.
Footprint: 1 tile, near forest, within 3 tiles for full income and within 5 tiles for half income.
Build time: 5 seconds.
Worker need: 1 worker to earn full income.
Upgrade path: Level 2, cost 20 wood and 20 gold, plus 2 wood per wave. Level 3, cost 30 wood and 30 gold, plus 2 wood per wave. Max level 3.
Destruction effect: Wood income stops, and any worker assigned to the camp flees to the keep.
Placement notes: A lumber camp near the forest edge is at risk from enemies, so the player should defend that approach route, or accept the risk for the wood income.

Quarry
Job: Earn stone, with a worker assigned, near stone.
Cost: 40 wood and 20 stone. See Section 3 for income rates.
Health: 120 hit points.
Footprint: 1 tile, near stone, within 3 tiles for full income and within 5 tiles for half income.
Build time: 5 seconds.
Worker need: 1 worker to earn full income.
Upgrade path: Level 2, cost 30 wood and 20 gold, plus 2 stone per wave. Level 3, cost 40 wood and 30 gold, plus 2 stone per wave. Max level 3.
Destruction effect: Stone income stops, and any worker assigned to the quarry flees to the keep.
Placement notes: A quarry near a stone node is often near a hill, which is also an approach route, so the player must defend it or lose stone income.

Mine, Dwarf only
Job: Earn rune ore and stone, with a worker assigned, near stone.
Cost: 50 wood and 30 stone. See Section 3 for income rates.
Health: 150 hit points.
Footprint: 1 tile, near stone, Dwarf only.
Build time: 8 seconds.
Worker need: 1 worker to earn full income.
Upgrade path: Level 2, cost 40 wood and 30 gold, plus 2 rune ore and 2 stone per wave. Max level 2.
Destruction effect: Rune ore and stone income stops, and any worker assigned to the mine flees to the keep.
Placement notes: Dwarves start with 1 mine already built. A second mine is a strong late game choice, but it takes a worker and a tile near stone, so it competes with a quarry.

Trade post
Job: Earn gold every wave, with no worker needed.
Cost: 60 wood and 40 stone. See Section 3 for income rates.
Health: 150 hit points.
Footprint: 1 tile, inside the fort.
Build time: 8 seconds.
Worker need: None.
Upgrade path: Level 2, cost 40 wood and 30 gold, plus 5 gold per wave. Level 3, cost 50 wood and 40 gold, plus 5 gold per wave. Max level 3.
Destruction effect: Gold income stops.
Placement notes: A trade post is best built in waves 5 to 7, when gold is needed for units and upgrades. Building it in wave 1 is a mistake, because it pays back too slowly.

Barracks
Job: Train melee units, such as militia, spearmen and guards.
Cost: 60 wood and 20 stone.
Health: 200 hit points.
Footprint: 2 by 2 tiles, inside the fort.
Build time: 10 seconds.
Worker need: None to operate, but units take time to train, 10 seconds for a militia, 15 seconds for a guard.
Upgrade path: Level 2, cost 50 wood and 30 gold, trains units 25 percent faster and unlocks the special unit for that faction. Max level 2.
Destruction effect: Units in training are lost, and no new melee units can be trained until a new barracks is built. Existing units keep fighting.
Placement notes: A barracks near the keep is safest, a barracks near a gate is faster for units to reach the wall, but riskier. The player should choose based on the wave type.

Archery range
Job: Train ranged units, such as archers, crossbowmen and rangers.
Cost: 50 wood and 20 stone.
Health: 180 hit points.
Footprint: 2 by 2 tiles, inside the fort.
Build time: 10 seconds.
Worker need: None to operate, but units take time to train, 10 seconds for an archer, 20 seconds for a ranger.
Upgrade path: Level 2, cost 50 wood and 30 gold, trains units 25 percent faster and unlocks the special unit for that faction. Max level 2.
Destruction effect: Units in training are lost, and no new ranged units can be trained until a new archery range is built. Existing units keep fighting.
Placement notes: An archery range near a tower is useful, because archers can move to the tower quickly. An archery range near the keep is safest.

Wall segment
Job: Block enemies, slow them down, and protect the fort inside.
Cost: 10 wood and 10 stone. See Section 3 for full costs.
Health: 300 hit points for a Human stone wall, 200 hit points for an Elf living wall, 400 hit points for a Dwarf stone wall. These numbers are tuning starting points.
Footprint: 1 tile, on the edge of the fort area, in a line with other wall segments.
Build time: 3 seconds per segment.
Worker need: None to operate, but a worker is needed to repair it.
Upgrade path: Level 2, cost 10 wood and 10 stone, plus 100 hit points and a small damage bonus to archers standing behind it. Max level 2.
Destruction effect: Leaves a gap in the wall, which enemies will use. Goblins can climb over a damaged wall at 50 percent health or less, so a damaged wall is not just weak, it is climbable.
Placement notes: A full wall ring of 12 segments is the goal for a wall fort, but a partial wall with a strong gate and towers can work if the player defends the gap with the hero. Walls should be built in a ring, not in a line, because enemies come from multiple routes.
Rewarding: A completed wall ring should give a clear moment of safety, with a sound and a visual change, before the horn sounds, as in Section 1.
Challenging: Walls are costly in stone, slow to build in a build phase timer, and weak to sappers who explode on them. A wall fort must be repaired in aftermath, not during battle.

Gate
Job: Let workers and soldiers pass through the wall, and block enemies at a choke point.
Cost: 20 wood and 60 stone. Human reinforced gate costs 60 stone and 20 wood, with more health, see Section 2.
Health: 500 hit points for a normal gate, 700 hit points for a Human reinforced gate.
Footprint: 1 tile, on the edge of the fort area, in a wall line, on an approach route.
Build time: 8 seconds.
Worker need: None to operate.
Upgrade path: Level 2, cost 20 wood and 40 stone, plus 200 hit points and a small damage bonus to archers near the gate. Max level 2.
Destruction effect: Leaves a wide gap in the wall, which orc brutes will use first. A broken gate is the most dangerous gap, because it is wide and on an approach route.
Placement notes: A gate should be placed on the main approach route, where the player wants enemies to come, because a gate is easier to defend than a random wall gap. A second gate on a second route is a risk, because it is another gap to defend.

Tower
Job: Shoot enemies from range, from a high position, with a long range.
Cost: 40 wood and 40 stone.
Health: 250 hit points.
Footprint: 1 tile, on the edge of the fort area, or just inside the wall.
Build time: 8 seconds.
Worker need: 1 worker or 1 archer to man the tower for full damage, or the tower shoots at half damage with no one manning it.
Upgrade path: Level 2, cost 40 wood and 40 gold, plus range and damage, and a small bonus to the unit manning it. Max level 2.
Destruction effect: The tower falls, blocks its tile for one wave, and any unit manning it falls to the ground with half health.
Placement notes: A tower near a gate is strong, because it can shoot enemies at the gate. A tower near a corner is strong, because it can shoot along two wall lines. A tower in the middle of the fort is weak, because its range is wasted.
Rewarding: A manned tower that kills a group should feel like a good investment, with clear kills and loot.
Challenging: A tower needs a worker or an archer to man it, so it competes with income and with wall defence. An unmanned tower is only half as strong.

Trap, normal
Job: Damage a group of enemies once, when they step on it.
Cost: 10 wood and 10 gold.
Health: Not applicable, a trap is one use only and disappears after it triggers.
Footprint: 1 tile, outside the wall, up to 6 tiles from the fort area, on an approach route.
Build time: 3 seconds.
Worker need: None.
Upgrade path: None in the MVP. A later version could add a trap upgrade that adds damage or a slow effect.
Destruction effect: The trap triggers, damages all enemies on its tile and on adjacent tiles, then disappears. A trap that is not triggered stays for the next wave.
Placement notes: A trap on a narrow approach is strong, because many enemies will step on it at once. A trap on open ground is weak, because enemies can walk around it. A trap at a gate is strong, because orc brutes will step on it.

Trap, rune, Dwarf only
Job: Damage a group of enemies in an area, break shields, and punish a group at a gate.
Cost: 30 stone and 20 rune ore. See Section 2 for the Dwarf hero and forge.
Health: Not applicable, one use only.
Footprint: 1 tile, outside the wall, up to 6 tiles from the fort area.
Build time: 5 seconds.
Worker need: None.
Upgrade path: None in the MVP.
Destruction effect: The trap explodes in an area, damages all enemies, breaks shields, then disappears.
Placement notes: A rune trap is expensive, so it should be placed where it will hit many enemies, such as a narrow approach or a gate. A rune trap placed in open ground is a waste of rune ore.

Living wall, Elf only
Job: Block enemies, with a wall that regrows health after battle.
Cost: 50 wood and 10 stone. See Section 2 for the Elf grove.
Health: 200 hit points, regrows 20 hit points per wave, plus 20 more near a grove.
Footprint: 1 tile, on the edge of the fort area, in a line with other wall segments.
Build time: 3 seconds.
Worker need: None to operate.
Upgrade path: Level 2, cost 40 wood and 10 stone, plus 100 hit points and faster regrowth. Max level 2.
Destruction effect: Leaves a gap in the wall, like a normal wall, but a living wall that is not destroyed will regrow after battle, so the player spends less stone on repairs.
Placement notes: Living walls are cheap in stone, so Elves can build a full ring early, but they are weak to sappers and to fire, so the player must defend them with archers and Entangle.

Faction buildings
Shrine, Human only
Job: Earn morale, heal soldiers near the keep, and support the Human hero.
Cost: 80 wood and 40 stone. See Section 2 for morale.
Health: 200 hit points.
Footprint: 1 tile, inside the fort.
Build time: 8 seconds.
Worker need: None.
Upgrade path: Level 2, cost 60 wood and 40 gold, plus 5 morale per wave and a stronger healing bonus. Max level 2.
Destruction effect: Morale income stops, and the healing bonus stops.
Placement notes: A shrine near the keep is safest, and it should be built early if the player wants morale for the mid waves.
Grove, Elf only
Job: Earn mana, heal living walls nearby, and support the Elf hero.
Cost: 100 wood and 20 stone. See Section 2 for mana.
Health: 180 hit points.
Footprint: 1 tile, inside the fort, near a living wall to heal it.
Build time: 8 seconds.
Worker need: None.
Upgrade path: Level 2, cost 80 wood and 40 gold, plus 5 mana per wave and faster wall healing. Max level 2.
Destruction effect: Mana income stops, and living wall healing stops.
Placement notes: A grove must be near a living wall to heal it, so the player should build the grove near the wall ring, not in the centre of the fort.
Forge, Dwarf only
Job: Earn rune ore, boost guards and crossbowmen near the keep, and support the Dwarf hero.
Cost: 60 wood and 100 stone. See Section 2 for rune ore.
Health: 250 hit points.
Footprint: 1 tile, inside the fort.
Build time: 10 seconds.
Worker need: None.
Upgrade path: Level 2, cost 50 wood and 80 stone, plus 5 rune ore per wave and a stronger damage bonus. Max level 2.
Destruction effect: Rune ore income stops, and the damage bonus stops.
Placement notes: A forge is expensive in stone, so it should be built after a stone wall is started, not before. A forge built too early will starve the wall.

Workshop, all factions, later version
Job: A future building that lets the player upgrade walls, towers and traps in one place, instead of upgrading each building separately. It is not in the MVP, because it adds complexity without adding a clear choice. It is listed here so later sections can refer to it, and so the player knows it is planned, not forgotten.
Cost: To be decided in a later section, with a high wood and stone cost.
Health: To be decided.
Placement: Inside the fort, 2 by 2 tiles.

Repair and destruction in detail
Repair cost
Wall segment: 5 wood and 5 stone, for full repair from any damage, if the wall is not destroyed. A destroyed wall must be rebuilt at full cost.
Gate: 10 wood and 20 stone, for full repair.
Tower: 10 wood and 10 stone, for full repair.
Other buildings: Half the original cost in wood and stone, for full repair.
Repair speed
Human workers repair 25 percent faster than other factions, see Section 2. A repair takes 5 seconds for a wall segment, 8 seconds for a gate and 10 seconds for a tower, if a worker is assigned. The hero can repair a wall in an emergency with Quick Repair, see Section 2, but that uses wood and stone at once.
Repair in battle versus in aftermath
Repairs in aftermath are at a discount, 25 percent cheaper, because the player has time and no enemies are attacking. Repairs in battle are at full cost and take longer, because the worker is at risk. This rewards a player who repairs in aftermath, not during battle, as in Section 1.

Defence layouts
Wall ring fort
Build a full wall ring of 12 segments, with 1 gate on the main approach and 2 towers near the gate. Strong against orcs, weak against sappers. Best for Humans and Dwarves.
Tower cluster fort
Build 3 towers near a gate, with archers manning them, and a partial wall. Strong against goblins, weak against orc brutes who break the gate. Best for Elves and Humans.
Trap field fort
Build many traps on narrow approaches, with a wall behind them. Strong against groups, weak if the player runs out of gold or rune ore for traps. Best for Dwarves.
Hero fort
Build a shrine, grove or forge early, spend faction resource on hero abilities, keep the hero at the weakest wall. Strong in battle, weak in economy if the faction building is built too early. Best for all factions, with a different hero.
Economy fort
Build 2 farms, 1 lumber camp and 1 trade post early, with a partial wall and towers. Strong in the late game, weak in the early game if a wave comes before the economy is ready. Best for Humans.

Balance rules
1. No building should be useless in any wave. A farm, a wall, a tower and a trap should all be useful in waves 1 to 10.
2. No building should be so strong that it wins a wave alone. A tower should kill a group, not a whole wave. A wall should slow enemies, not stop them forever.
3. A building that costs more should be stronger, but not in a straight line. A tower that costs twice as much as a wall segment should not be twice as strong, or the player will always build towers.
4. Upgrades should cost about half the original building cost, and should give about a 50 percent improvement, so an upgrade feels worth it, but not mandatory.
5. A destroyed building should hurt, but not end a run. A lost tower is a setback, a lost keep is the end. That distinction should be clear.

Rewarding, challenging and replayable, by building
Rewarding
1. A completed wall ring, with a sound and a visual change, as in Section 1.
2. A tower that kills a group, with clear kills and loot.
3. A farm that pays back its cost in two or three waves, with a visible income tick.
4. A faction building that earns morale, mana or rune ore every wave, with a clear tick.
Challenging
1. Choosing between a wall segment and a farm, when both are needed.
2. Choosing between a tower and a trap, when gold is scarce.
3. Repairing a damaged wall in the build phase timer, when time is short.
4. Defending a lumber camp or a quarry outside the wall, when enemies come from that side.
Replayable
1. Different maps have different node placements, so the best building placement changes each run.
2. Different factions have different unique buildings and defences, so the best fort changes each run.
3. Different boons boost different buildings, such as stronger arrows for towers, or cheaper walls, so a tower fort run plays differently from a wall fort run.
4. Different wave modifiers, such as night or fog, make towers less useful and traps more useful, so the player must adapt.

Visual identity
Humans: warm wood and stone, blue banners, a keep with a flag, walls with a crenellated top, towers with a pointed roof.
Elves: green and gold, living wood walls with leaves, towers that look like trees, a grove with glowing leaves.
Dwarves: grey stone and orange forge light, rune glow on walls and traps, a forge with smoke, towers with a flat top.
These are design notes for later art work, not code. The Three.js models should use simple low poly shapes and clear colours, so each building is readable at a glance from the top down camera, as in Section 1.

What is not in Section 4
Hero control and abilities in detail are in Section 5. Enemy types and how they attack buildings are in Section 6. Wave tables and which buildings are best against which wave are in Section 7. Tech and rendering of buildings are in a later tech section. This section sets the buildings, so those later sections can refer back to health, costs and placement without repeating them.

Open questions for Thomas
1. Selling buildings. Should the player be able to sell a building for half its cost, to recover from a bad placement, as asked in Section 3, or should placement be permanent?
2. Wall dragging. Should the player be able to drag a wall line across multiple tiles at once, or place one segment at a time?
3. Tower manning. Should a tower need a worker or an archer to man it for full damage, as above, or should it shoot at full damage on its own?
4. Trap limit. Should there be a limit on how many traps the player can place, such as 5 traps per run, or should traps be limited only by gold and rune ore?
5. Workshop. Should the workshop building be in the MVP, or stay as a later version as above?

Next section
Section 5 Hero Control and Abilities. Hero movement, camera, orders for other units, hero abilities in detail, hero death and revival, and how the hero interacts with walls, towers and traps.
