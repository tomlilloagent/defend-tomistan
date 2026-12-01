Section 3 Resources and Economy

Purpose
This section expands resources and economy from PLAN.md and Section 2 into a full design. It is docs only. No code is built here. It builds on Section 1, which set the build phase timer, the battle phase, the aftermath and the run arc, and on Section 2, which set the three factions and their faction resources. The economy is what makes the build phase a set of real choices, not a shopping list.

Design principles
1. Scarcity with a choice. The player should never have enough of everything at the start of a run. Every build phase should force a choice between defence now and income later.
2. Visible income. The player should see wood, stone, food and gold arrive, and should see what each worker is doing. Income should not be hidden in a menu.
3. No idle hoarding. Resources should be spent, not saved for a perfect moment that never comes. Caps, upkeep and the build timer should push the player to spend.
4. Faction asymmetry. Each faction should feel a different bottleneck. Humans feel stone, Elves feel stone even more, Dwarves feel food. That difference is a big part of replayability.
5. Recovery is possible. A bad wave should hurt, but it should not end the economy. Repairs are cheap early, loot helps after a fight, and a calm wave can rebuild income.

Core resources at a glance
There are four core resources, plus one faction resource per faction, plus renown as a meta currency between runs. Renown is covered in Section 1 and is not spent inside a run.
1. Wood. Used for walls in part, for farms, for lumber camps, for towers in part, for traps in part and for repairs.
2. Stone. Used for walls in the main, for gates, for towers, for the forge and for repairs.
3. Food. Used to train units, to feed workers and soldiers each wave, and to buy from the merchant.
4. Gold. Used to train units, to buy upgrades, to man towers, to buy from the merchant and to pay for boon choices that cost gold.
5. Faction resource. Morale for Humans, mana for Elves, rune ore for Dwarves. Used for hero abilities, for the unique building and for the special unit. See Section 2 for each faction resource in detail. In flavour, morale is holding against dread, mana is listening without losing yourself, and rune ore is carved from stone that remembers the pale star. Numbers stay as in Section 2. See Section 10 for The Pale.

Starting resources
Humans
Wood 120, stone 100, food 80, gold 50, morale 20. Workers 4, militia 2, farm already built.
Elves
Wood 140, stone 60, food 70, gold 50, mana 20. Workers 3, archers 2, grove already built.
Dwarves
Wood 80, stone 140, food 60, gold 60, rune ore 20. Workers 3, guards 2, mine already built.
These starting numbers are tuning starting points. A starting loadout should let the player build one income building and one defence in wave 1, but not both a full wall and a full income set.

Workers
What workers do
Workers gather from nodes, work in income buildings, repair walls, build new buildings and man towers when ordered. A worker can do one job at a time. Moving a worker to a new job takes a few seconds, so reassigning workers in the middle of a build phase has a cost.
Worker count and cap
The player starts with 3 or 4 workers, depending on faction. Houses raise the worker cap by 2 each, up to a cap of 12 workers in a run. New workers can be trained at a house for 40 food and 20 gold, taking 15 seconds. A worker trained in a build phase is ready for the next wave, not at once.
Worker loss
Workers can be killed if enemies get inside the fort and reach a farm or a lumber camp. A lost worker is a real loss, because income falls and repairs slow. Workers should flee to the keep when enemies enter, so the player has a chance to save them with the hero. A run should not be lost because one worker died, but losing three workers in one wave should be a serious setback.
Worker assignment in the build phase
The build phase timer from Section 1 is 60 to 90 seconds at first, then 45 to 60 seconds later. In that time the player can reassign at most a few workers, place one or two buildings and repair a few walls. That limit is intentional. It makes worker assignment a choice, not a chore.

Wood
Source
Forest nodes at the map edge, and lumber camps built near forest. A worker at a lumber camp earns 8 wood per wave, plus 2 wood per wave for each upgrade level. A worker gathering directly from a forest node earns 5 wood per wave, and the node does not run out in a normal run.
Uses
Farm 40 wood, lumber camp 30 wood, wall segment 10 wood and 10 stone, tower 40 wood and 40 stone, trap 10 wood, repair of a wall segment 5 wood, repair of a tower 10 wood.
Scarcity
Wood is plentiful for Elves, steady for Humans and scarce for Dwarves. Dwarves should feel wood pressure in waves 1 to 4, and should trade gold for wood at the merchant if they need it.
Tuning rule
A player who builds a lumber camp in wave 1 should earn back its cost in wood by wave 3, counting the wood spent to build it. If payback takes longer, the camp feels bad. If payback is at once, the camp is too strong.

Stone
Source
Stone nodes on the map, and quarries built near stone. A worker at a quarry earns 6 stone per wave, plus 2 stone per wave for each upgrade level. A worker gathering directly from a stone node earns 4 stone per wave.
Uses
Wall segment 10 wood and 10 stone, gate 20 wood and 60 stone, tower 40 wood and 40 stone, forge 60 wood and 100 stone, quarry 40 wood and 20 stone, repair of a wall segment 5 stone, repair of a gate 20 stone.
Scarcity
Stone is the main bottleneck for Humans and Elves, and the main strength for Dwarves. Elves should rarely build a full stone wall, and should use living walls instead. Dwarves should build stone walls early and feel rich in stone by wave 5.
Tuning rule
A full wall ring of 12 segments costs 120 wood and 120 stone. That should be affordable by wave 3 for Humans and Dwarves, and by wave 5 for Elves, if the player invests in stone. If a full wall is affordable in wave 1, stone is too plentiful. If it is never affordable, stone is too scarce.

Food
Source
Farms built on open ground inside the fort, and loot from enemies. A farm with one worker earns 10 food per wave, plus 3 food per wave for each upgrade level. A farm without a worker earns 2 food per wave, so a farm is only useful if a worker is assigned.
Uses
Militia 20 food, archer 30 food, spearman 30 food, guard 50 food, knight 60 food, ranger 70 food, new worker 40 food, upkeep 5 food per worker and per soldier per wave.
Upkeep and starvation
At the end of each wave, the player pays 5 food for each worker and each soldier. If food runs out, units do not die, but they fight at half damage and move slowly in the next wave, until food is restored. This is a soft penalty, not a hard loss, and it should be clear in the aftermath summary when it happens. The player should never be surprised by starvation.
Scarcity
Food is the main bottleneck for Dwarves, because guards are expensive to feed, and the main strength for Humans, because farms are cheap. Elves are in the middle, with cheap archers but expensive rangers.
Tuning rule
A player with 4 workers, 2 archers and 1 farm should just about break even on food in waves 1 to 3, if the farm is worked. That forces a choice in wave 4: build a second farm, or train fewer units and rely on towers.

Gold
Source
Loot from killed enemies, a calm wave bonus, the trade post and the merchant event. A goblin gives 3 gold, an orc gives 6 gold, a brute gives 10 gold, a shaman gives 12 gold and a boss gives 50 gold. These numbers are starting points, and they should scale a little with wave number, so later waves give more gold for harder fights.
Uses
Militia 10 gold, archer 20 gold, spearman 20 gold, guard 40 gold, knight 50 gold, ranger 60 gold, new worker 20 gold, tower manning 10 gold per wave, upgrades 30 to 80 gold, merchant items 40 to 120 gold.
Trade post
Cost 60 wood and 40 stone. The trade post earns 15 gold per wave, plus 5 gold per wave for each upgrade level. It takes one grid tile inside the fort, and it is the only building that earns gold directly. A trade post is a late game investment, not an early game one, because it pays back in gold only after three or four waves.
Scarcity
Gold is scarce early and plentiful late, if the player kills many enemies. A player who clears a wave with no wall damage should earn a small gold bonus, 10 gold, so careful defence is rewarded in gold as well as in morale or mana.
Tuning rule
Gold should feel tight in waves 1 to 4, when the player wants units, upgrades and a trade post, and comfortable in waves 7 to 10, when the player wants to spend gold on a boss wave. If gold is tight all run, loot is too low. If gold is plentiful all run, units are too cheap.

Faction resources in detail
Morale, Humans
Earn 5 morale per wave cleared with no wall damage, 5 morale per wave from a shrine, and 2 morale per hero kill with Rally active. Spend morale on Rally 20, Shield Wall 10, and on a temporary repair speed bonus 15. Cap 100. Morale does not carry across runs. See Section 2 for the Human hero and shrine.
Mana, Elves
Earn 5 mana per wave from a grove, 2 mana per kill with a magic ability, and 1 mana per second during battle at a slow rate. Spend mana on Volley 25, Entangle 20, Swift Step 10, and on regrowing a living wall 10. Cap 100. Mana does not carry across runs. See Section 2 for the Elf hero and grove.
Rune ore, Dwarves
Earn 5 rune ore per wave from a forge, 3 rune ore per orc killed, and 5 rune ore per boss wave cleared. Spend rune ore on Bomb 25, Rune Trap 15, Fortify 20, and on training a runesmith 20. Cap 100. Rune ore does not carry across runs. See Section 2 for the Dwarf hero and forge.
Design rule for faction resources
A faction resource should be earned by playing well, not just by waiting. Humans earn morale by defending well, Elves earn mana by killing with magic, Dwarves earn rune ore by killing orcs. That links the resource to the faction fantasy, and it makes the resource feel earned.

Income buildings
Farm
Cost 40 wood. Needs open ground inside the fort, one worker, earns 10 food per wave, plus 3 per upgrade level. Upgrade cost 30 wood and 20 gold, max level 3. A farm is the Human best income building, and the Dwarf most needed building.
Lumber camp
Cost 30 wood. Needs to be near forest, one worker, earns 8 wood per wave, plus 2 per upgrade level. Upgrade cost 20 wood and 20 gold, max level 3. A lumber camp is the Elf best income building, and the Dwarf most needed building for wood.
Quarry
Cost 40 wood and 20 stone. Needs to be near stone, one worker, earns 6 stone per wave, plus 2 per upgrade level. Upgrade cost 30 wood and 20 gold, max level 3. A quarry is the Dwarf best income building, and the Human most needed building for stone.
Mine
Cost 50 wood and 30 stone. Dwarf only, needs to be near stone, one worker, earns 5 rune ore per wave, plus 6 stone per wave. Upgrade cost 40 wood and 30 gold, max level 2. A mine is already built for Dwarves at the start, and a second mine is a strong late game choice.
Trade post
Cost 60 wood and 40 stone. Needs to be inside the fort, no worker needed, earns 15 gold per wave, plus 5 per upgrade level. Upgrade cost 40 wood and 30 gold, max level 3. A trade post is for all factions, and it is best built in waves 5 to 7, when gold is needed for units and upgrades.
House
Cost 50 wood. Raises the worker and soldier cap by 2, and lets the player train a new worker. Upgrade cost 30 wood, max level 2, each level raises the cap by 1 more. A house is not an income building, but it is an economy building, because more workers mean more income.

Map nodes and placement
Forest nodes
At the map edge, usually on two sides of the map. A lumber camp must be within 3 tiles of a forest node to earn full income, and within 5 tiles to earn half income. This forces the player to build near the edge, which is riskier, because enemies come from the edge.
Stone nodes
On the map, usually on one or two sides, near a hill or a rock. A quarry or a mine must be within 3 tiles of a stone node to earn full income, and within 5 tiles to earn half income. This forces the player to choose which stone node to use, and which approach route to defend.
Open ground
Inside the fort area, for farms and houses. Open ground is plentiful at the start, but it becomes scarce as the fort grows, so the player must choose between a farm and a house, or between a farm and a barracks.
Depletion
Nodes do not run out in a normal run, up to wave 10. A node can be damaged by a storm event, reducing its income by half for one wave, but it recovers after that. Depletion is a possible hard mode rule, not a normal rule, because it would make long runs feel punishing without adding a clear choice.

Costs at a glance, MVP numbers
Wall segment: 10 wood, 10 stone.
Gate: 20 wood, 60 stone.
Tower: 40 wood, 40 stone.
Trap, normal: 10 wood, 10 gold.
Trap, rune: 30 stone, 20 rune ore.
Farm: 40 wood.
Lumber camp: 30 wood.
Quarry: 40 wood, 20 stone.
Mine, Dwarf: 50 wood, 30 stone.
Trade post: 60 wood, 40 stone.
House: 50 wood.
Barracks: 60 wood, 20 stone.
Archery range: 50 wood, 20 stone.
Shrine, Human: 80 wood, 40 stone.
Grove, Elf: 100 wood, 20 stone.
Forge, Dwarf: 60 wood, 100 stone.
Repair, wall segment: 5 wood, 5 stone.
Repair, gate: 10 wood, 20 stone.
Repair, tower: 10 wood, 10 stone.
These numbers are for the MVP with Humans first. Elves and Dwarves use the same core costs, with their faction building and trap costs as above. Tune the numbers after playtesting, not before, and change one number at a time.

Merchant and trade
Travelling merchant event
A random event in aftermath, appearing in about 1 in 4 runs at a wave, not every wave. The merchant sells 3 items, at random, from a list: 20 wood for 30 gold, 20 stone for 30 gold, 20 food for 20 gold, a trap for 40 gold, a unit for 50 gold, or a boon for 80 gold. The player can buy 0, 1 or 2 items, not all 3, so the choice matters. The merchant is a reward for a player who has gold saved, and a help for a player who is short on one resource.
Selling loot
Loot from enemies is gold at once, not an item to sell. This keeps the economy simple. A future version could add rare loot items, such as a magic arrow bundle or a rune stone, that the player can sell or use, but that is not in the MVP.
Trade between resources
There is no direct trade between wood and stone in the MVP, except through the merchant. This keeps the economy readable. A trade post upgrade in a later version could allow a 2 to 1 trade, such as 20 wood for 10 stone, once per wave.

Scarcity curve by wave
Waves 1 to 3
Wood and food are the main pressures. Stone is scarce, gold is very scarce. The player should build one income building and one defence, not both a wall ring and a full income set.
Waves 4 to 6
Stone becomes the main pressure for Humans and Elves, food becomes the main pressure for Dwarves. Gold becomes comfortable if the player kills many enemies. The player should have 2 income buildings and a partial wall by now.
Waves 7 to 9
Food and gold become the main pressures, as upkeep rises and units cost more. Stone is comfortable for Dwarves, scarce for Elves. The player should have 3 income buildings, a wall ring and at least 1 tower by now.
Wave 10
All resources are spent on the boss wave. The player should spend gold on upgrades and traps, not save it, because gold does not carry across runs. A player who saves gold for after the boss has misunderstood the run.

Rewarding economy moments
1. A lumber camp, farm or quarry that pays back its cost in two or three waves, with a clear income tick in the build phase.
2. A trade post that starts earning gold every wave, with a visible gold tick.
3. A wave cleared with no wall damage, giving a gold bonus and morale or mana.
4. A merchant who sells exactly the resource the player needs, at a fair price.
5. A boon that boosts income, such as plus 2 wood per wave, or plus 2 food per wave, stacking with buildings.

Challenging economy moments
1. Choosing between a wall segment and a farm, when both are needed for the next wave.
2. Choosing between training a unit now, or saving food for upkeep next wave.
3. Losing a worker to a goblin inside the fort, and losing income for the rest of the run.
4. A storm event that halves node income for one wave, forcing the player to spend gold at the merchant or to skip a building.
5. A faction bottleneck that cannot be solved by building more of the same building, such as Dwarf food, Elf stone or Human stone.

Replayable economy moments
1. Different maps have different node placements, so the best income building changes each run.
2. Different factions have different bottlenecks, so the best build changes each run.
3. Different boons boost different resources, so an economy boon run plays differently from a defence boon run.
4. Different events, such as a merchant or a storm, change the economy for one wave, and the player must adapt.
5. Different wave modifiers, such as a calm resource wave, give the player a chance to rebuild income after a hard wave.

Balance rules
1. No resource should be useless in any wave. Wood, stone, food and gold should all be spent in waves 1 to 10.
2. No income building should pay back in one wave, and none should take more than four waves to pay back. Two to three waves is the target.
3. Upkeep should be felt, but not punishing. A player with a normal army should spend about 20 to 30 food per wave on upkeep, and should earn about 30 to 40 food per wave with 2 farms.
4. Gold from loot should be the main gold source, not the trade post. A trade post should be a supplement, not a replacement for fighting well.
5. Faction resources should cap at 100, and should be earned by playing well, not by waiting. A player who saves faction resource all run should feel that saving was a choice, not a mistake.

What is not in Section 3
Buildings in detail, with health, damage and upgrade paths, are in Section 4. Hero abilities in detail beyond costs are in Section 5, with hero control. Enemy loot tables in detail are in Section 6, with enemies. Wave tables in detail are in Section 7, with waves. This section sets the economy, so those later sections can refer back to costs and income rates without repeating them.

Open questions for Thomas
1. Upkeep. Is 5 food per worker and per soldier per wave right, or should upkeep be lower, such as 3 food, to make food less punishing?
2. Merchant frequency. Is 1 in 4 waves right for the merchant, or should the merchant appear more often, such as every 3 waves?
3. Node depletion. Should nodes run out after a certain number of waves in a hard mode, or stay unlimited as above?
4. Selling. Should the player be able to sell a building for half its cost, to recover from a bad placement, or should placement be permanent?
5. Gold bonus. Is 10 gold for a wave cleared with no wall damage right, or should the bonus be larger, such as 20 gold, to reward careful defence more?

Next section
Section 4 Buildings. Keep, houses, farms, lumber camps, quarries, mines, trade posts, barracks, archery ranges, walls, gates, towers, traps and faction buildings in detail, with health, costs, upgrade paths and best placement.
