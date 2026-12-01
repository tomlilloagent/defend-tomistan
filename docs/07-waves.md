Section 7 Waves

Purpose
This section expands waves from PLAN.md, Section 1, Section 4, Section 5 and Section 6 into a full design. It is docs only. No code is built here. It sets the exact wave table for waves 1 to 10, with enemy counts, spawn timing, approach routes, wave modifiers, difficulty scaling and the best hero and fort build against each wave, so a run can be played and balanced without guessing what a wave contains.

Design principles
1. Waves 1 to 3 should teach, waves 4 to 6 should pressure, waves 7 to 9 should strain, and wave 10 should test, as in Section 1.
2. Every wave should introduce something new, or combine something old in a new way. No wave should be the same as the last wave with just more enemies.
3. Every wave should have a clear counter. A wave with a shaman should be countered by a Striker hero, a wave with a sapper by towers, a wave with a brute by a Vanguard hero, a wave with a boss by a whole fort.
4. A wave should be readable before it starts. The player should see a wave preview in the build phase, with enemy types, counts and approach routes, so the player can build for that wave, not just for a random wave.
5. A wave should be fair. Enemies should spawn in groups with a delay, not all at once on top of the hero, and a boss should be telegraphed with a horn and a name banner.

Wave structure, shared
Every wave has the same structure, so the player can learn it once.
1. Wave number and name, such as Wave 1, First Blood.
2. Difficulty arc, learning, pressure, strain or boss, as in Section 1.
3. Enemy table, with type and count, from Section 6.
4. Spawn timing, in seconds, with groups spawning in order, not all at once.
5. Approach routes, 1 or 2 routes, from the map edge to the fort, as in Section 1.
6. Wave modifier, if any, such as night, fog, rain, or a random modifier from the list below.
7. Best hero role, Vanguard, Striker or Warden, and why.
8. Best fort build, wall ring, tower cluster, trap field, hero fort or economy fort, from Section 4.
9. Loot, gold, wood, stone, food and faction resource, from Section 6.
10. Aftermath, loot, repairs, boon choice and event chance, as in Section 1.

Difficulty scaling, in detail
Health scaling
Enemy health grows by 10 percent per wave, as in Section 6. A goblin grunt with 30 health in wave 1 has about 33 health in wave 2, about 40 health in wave 5, and about 60 health in wave 10.
Damage scaling
Enemy damage grows by 5 percent per wave, as in Section 6. An orc grunt with 10 damage in wave 2 has about 11 damage in wave 3, about 13 damage in wave 6, and about 15 damage in wave 10.
Speed scaling
Enemy speed does not grow by wave, so the player can learn how fast each enemy is and plan for it.
Count scaling
Enemy count grows by wave, as in the wave table below, from 6 enemies in wave 1 to about 40 enemies in wave 9, plus a boss in wave 10.
Elite scaling
In waves 7 to 9, about 10 percent of enemies spawn as elites, with double health, plus 20 percent damage, and a gold crown visual, as in Section 6. Elite enemies drop double loot.
Hero and fort scaling
The player should grow faster than enemies in waves 1 to 3, at about the same rate in waves 4 to 6, and slower than enemies in waves 7 to 9, so the late game feels like a strain, not a walk. Boons, hero level ups and upgrades should close the gap, not make it disappear.

Wave 1 First Blood, learning
Enemy table: 6 goblin grunts.
Spawn timing: 2 groups of 3, 10 seconds apart, from the north route only.
Approach routes: 1 route, north.
Wave modifier: None.
Best hero role: Any hero, because wave 1 is a tutorial wave. A Vanguard hero can hold the gate, a Striker hero can kill grunts fast, a Warden hero can support soldiers.
Best fort build: Any fort, because wave 1 is easy. A player who builds a farm, a house and a wall segment in wave 1 will win.
Loot: About 6 gold, plus a small chance of wood and food.
Aftermath: Loot, repairs, and a choice of 3 boons, as in Section 1. No event in wave 1, so the player can learn the aftermath loop.
Teaching point: Goblins run at the fort, walls block them, towers kill them, and the hero can kill them in melee. The player should learn to move the hero, to use Ability 1, and to repair a wall in aftermath.
Wave 2 Archers in the Dark, learning
Enemy table: 8 goblin grunts, 3 goblin archers.
Spawn timing: 3 groups, 8 seconds apart, from the north and east routes.
Approach routes: 2 routes, north and east.
Wave modifier: None.
Best hero role: Striker, because a Striker hero can dash to goblin archers and kill them before they shoot many soldiers.
Best fort build: Tower fort, with 1 tower near the gate, to kill archers at range.
Loot: About 11 gold, plus a small chance of wood.
Aftermath: Loot, repairs, and a choice of 3 boons. No event.
Teaching point: Archers shoot from range, and they stay behind grunts. The player should learn to target archers first, or to build a tower to kill them.
Wave 3 Sappers, learning
Enemy table: 10 goblin grunts, 3 goblin archers, 2 goblin sappers.
Spawn timing: 4 groups, 8 seconds apart, from the north and east routes.
Approach routes: 2 routes, north and east.
Wave modifier: None.
Best hero role: Striker, because a Striker hero can kill a sapper at range before it explodes.
Best fort build: Tower fort, with 1 tower near the gate and 1 trap on a narrow approach, to kill sappers before they reach the wall.
Loot: About 15 gold, plus a small chance of wood and stone.
Aftermath: Loot, repairs, and a choice of 3 boons. Hero level up at wave 3, with a choice of 2 upgrades, as in Section 5. No event.
Teaching point: Sappers explode on walls, with a visible fuse and a ticking sound. The player should learn to watch for a fuse, to kill a sapper at range, and to repair a wall in aftermath.
Wave 4 Brutes, pressure
Enemy table: 8 goblin grunts, 4 goblin archers, 4 orc grunts, 1 orc brute, 1 goblin shaman, small.
Spawn timing: 5 groups, 8 seconds apart, from the north, east and south routes.
Approach routes: 2 routes, north and east, with a small group from the south in the last group.
Wave modifier: None, or a 25 percent chance of rain, which slows enemies by 10 percent and slows the hero by 5 percent.
Best hero role: Vanguard, because a Vanguard hero can hold the gate against a brute, while towers and archers kill the shaman.
Best fort build: Wall ring fort, with a reinforced gate, 1 tower near the gate, and a trap on a narrow approach.
Loot: About 25 gold, plus a chance of wood, stone and faction resource.
Aftermath: Loot, repairs, and a choice of 3 boons. Event chance 25 percent, see below.
Teaching point: Orc brutes break walls, and shamans heal enemies. The player should learn to kill a shaman first, and to hold a gate with a Vanguard hero and soldiers behind.
Wave 5 Goblin King, pressure, mini boss
Enemy table: 10 goblin grunts, 4 goblin archers, 2 goblin sappers, 4 orc grunts, 1 goblin wolf rider, plus Goblin King, mini boss, from Section 6.
Spawn timing: 6 groups, 8 seconds apart, from the north, east and south routes. The Goblin King spawns in the last group, with 3 goblin grunts.
Approach routes: 2 routes, north and south, with a small group from the east.
Wave modifier: None, or a 25 percent chance of fog, which reduces tower range by 20 percent and reduces archer range by 10 percent.
Best hero role: Striker, because a Striker hero can kill the Goblin King at range, and can kill goblin archers and sappers first.
Best fort build: Tower cluster fort, with 2 towers near the gate, archers manning them, and a trap on a narrow approach.
Loot: About 40 gold, plus 10 wood, 10 stone, and a boon choice from the Goblin King, as in Section 6.
Aftermath: Loot, repairs, and a choice of 3 boons. Hero level up at wave 5, with a choice of 2 upgrades. Event chance 25 percent. Hero unlock for the second hero per faction, if the player reaches wave 5, as in Section 5.
Teaching point: A mini boss calls a swarm, and a wolf rider finds a gap. The player should learn to defend a second route, and to kill a boss with a whole fort, not just a hero.
Wave 6 Shamans, pressure
Enemy table: 10 goblin grunts, 4 goblin archers, 6 orc grunts, 2 orc brutes, 1 orc shaman, 1 orc sapper, 2 goblin sappers.
Spawn timing: 6 groups, 8 seconds apart, from the north, east and south routes.
Approach routes: 2 routes, north and east, with a small group from the south.
Wave modifier: 50 percent chance of night, which reduces tower range by 15 percent and makes enemies harder to see, but gives the hero plus 10 percent damage.
Best hero role: Striker, because a Striker hero can dash to an orc shaman and kill it first, before it heals and buffs brutes.
Best fort build: Tower and archer fort, with 2 towers, archers manning them, and a trap on a narrow approach.
Loot: About 50 gold, plus a chance of wood, stone and faction resource.
Aftermath: Loot, repairs, and a choice of 3 boons. Event chance 25 percent, and merchant chance 25 percent, as in Section 3.
Teaching point: Orc shamans heal and buff brutes, and orc sappers explode on walls. The player should learn to kill a shaman first, even if it means leaving a gate for a few seconds.
Wave 7 Shaman Chief, strain, mini boss
Enemy table: 12 goblin grunts, 5 goblin archers, 6 orc grunts, 3 orc brutes, 1 orc shaman, 1 orc sapper, 2 goblin wolf riders, plus Orc Shaman Chief, mini boss, from Section 6.
Spawn timing: 7 groups, 8 seconds apart, from the north, east, south and west routes.
Approach routes: 3 routes, north, east and south, with a small group from the west in the last group.
Wave modifier: 50 percent chance of rain, which slows enemies by 10 percent, or fog, which reduces tower range by 20 percent.
Best hero role: Striker, because a Striker hero can kill the Orc Shaman Chief first, before it heals and buffs the whole wave.
Best fort build: Wall ring fort, with 2 towers, a reinforced gate, and rune traps on approaches for Dwarves, or normal traps for Humans and Elves.
Loot: About 70 gold, plus 10 wood, 10 stone, and a boon choice from the Orc Shaman Chief, as in Section 6.
Aftermath: Loot, repairs, and a choice of 3 boons. Hero level up at wave 7, with a choice of 2 upgrades. Event chance 25 percent. Hero unlock for the third hero per faction, if the player reaches wave 7, as in Section 5.
Teaching point: A mini boss who heals and buffs a whole wave is the hardest enemy so far. The player should learn to use a whole fort, towers, traps, a Vanguard hero holding the gate, and a Striker hero killing the chief.
Wave 8 Berserkers, strain
Enemy table: 12 goblin grunts, 6 goblin archers, 8 orc grunts, 3 orc brutes, 2 orc berserkers, 1 orc shaman, 2 orc sappers.
Spawn timing: 8 groups, 7 seconds apart, from the north, east, south and west routes.
Approach routes: 3 routes, north, east and south.
Wave modifier: 50 percent chance of night, which reduces tower range by 15 percent, or rain, which slows enemies by 10 percent.
Best hero role: Vanguard, because a Vanguard hero can hold the line against berserkers, while towers and archers kill shamans and sappers.
Best fort build: Wall ring fort, with 2 towers, a reinforced gate, and traps on narrow approaches.
Loot: About 80 gold, plus a chance of wood, stone and faction resource.
Aftermath: Loot, repairs, and a choice of 3 boons. Event chance 25 percent, and merchant chance 25 percent.
Teaching point: Berserkers gain damage when their health falls below half, and they run at soldiers and the hero. The player should learn to root or slow a berserker, not just to fight it in melee.
Wave 9 Last Stand, strain
Enemy table: 15 goblin grunts, 6 goblin archers, 3 goblin sappers, 8 orc grunts, 4 orc brutes, 2 orc berserkers, 1 orc shaman, 2 orc sappers, 3 goblin wolf riders.
Spawn timing: 9 groups, 7 seconds apart, from the north, east, south and west routes.
Approach routes: 3 routes, north, east and south, with a small group from the west.
Wave modifier: 75 percent chance of a random modifier, night, fog or rain, see below.
Best hero role: Any hero, because wave 9 is a test of the whole fort, not just one hero. A Vanguard hero can hold the gate, a Striker hero can kill shamans and sappers, a Warden hero can heal and repair.
Best fort build: Any fort that has been built well, with a full wall ring, 2 or 3 towers, traps, and a balanced army. A player who has built only one type of building will struggle in wave 9.
Loot: About 100 gold, plus a chance of wood, stone and faction resource.
Aftermath: Loot, repairs, and a choice of 3 boons. Hero level up at wave 9, with a choice of 2 upgrades. Event chance 25 percent.
Teaching point: Wave 9 is the last wave before the boss, and it should feel like a last stand. The player should use all boons, all hero level ups, and all repairs, because wave 10 is next.
Wave 10 Warlord Grommash, boss, win condition
Enemy table: 10 goblin grunts, 5 goblin archers, 6 orc grunts, 3 orc brutes, 2 orc berserkers, 1 orc shaman, 2 orc sappers, plus Orc Warlord Grommash, boss, from Section 6.
Spawn timing: 8 groups, 7 seconds apart, from the north, east and south routes. The Warlord spawns in the last group, with 2 orc brutes.
Approach routes: 3 routes, north, east and south.
Wave modifier: None, so the boss fight is fair and readable, with no fog or night to hide the boss.
Best hero role: Any hero, because the boss fight needs a whole fort. A Vanguard hero can hold the gate, a Striker hero can kill the shaman first, a Warden hero can heal and repair.
Best fort build: Any fort that has been built well, with a full wall ring, 2 or 3 towers, traps, and a balanced army. A player who has built only one type of building will struggle against the boss.
Loot: 100 gold, 20 wood, 20 stone, 20 food, plus a boon choice, as in Section 6. If the boss dies, the run is won.
Aftermath: The run is won, the player sees a victory screen, with a score, a time, a wave count, and a choice to play again with a new hero or a new faction.
Teaching point: A boss with War Cry and Ground Slam should be telegraphed, with a horn, a name banner and a health bar. The player should learn to move the hero away when the boss raises its axe, and to kill nearby enemies first so the boss cannot buff them.

Wave modifiers, in detail
Night, called Pale Night in flavour only, with the same effects
Effect: Tower range minus 15 percent, archer range minus 10 percent, enemies harder to see, hero damage plus 10 percent.
Chance: 50 percent in waves 6 to 9, as above.
Counter: Build more towers, use a Striker hero who can kill enemies at close range, and use traps, which do not need range.
Fog, called Hollow Fog in flavour only, with the same effects
Effect: Tower range minus 20 percent, archer range minus 10 percent, enemy vision reduced, so enemies walk slower for the first 10 seconds.
Chance: 25 percent in waves 5 to 9, as above.
Counter: Build more towers, use a Vanguard hero who can hold the gate, and use traps on narrow approaches.
Rain
Effect: Enemy speed minus 10 percent, hero speed minus 5 percent, fire damage minus 20 percent, so orc shaman fireballs do less damage.
Chance: 25 percent in waves 4 to 9, as above.
Counter: Build walls, because enemies are slower, and use a Warden hero who can heal and repair in the rain.
No modifier
Effect: No change.
Chance: Always in waves 1 to 3 and wave 10, and 25 to 50 percent in waves 4 to 9.
Counter: None needed.

Random events, in aftermath
Event chance: 25 percent after waves 4 to 9, as above, and 0 percent after waves 1 to 3 and wave 10.
Event types, from Section 1 and Section 3
1. Merchant. A merchant arrives and sells 3 random items, such as wood, stone, food, gold, or a boon, for gold. The player may buy 0 to 2 items, as in Section 3. Merchant chance is about 1 in 4 waves, as in Section 3.
2. Wandering hero. A wandering hero offers a choice: pay 20 gold for a random boon, or refuse and gain 10 renown.
3. Damaged wall. A wall segment is damaged by a storm, and the player must repair it in aftermath at a discount, or leave it damaged for the next wave.
4. Extra workers. Two workers arrive and offer to join the fort for 20 food each, raising the worker cap by 2 for the rest of the run.
5. No event. Nothing happens, and the player goes to the next build phase.
Events should be a choice, not a punishment. A merchant should offer something useful, a wandering hero should offer a fair trade, and a damaged wall should be repairable at a discount.

Boons, in detail, by wave
Boon choice: After each wave, the player chooses 1 of 3 random boons, as in Section 1. Boons are permanent for the rest of the run, and they stack.
Boon types
1. Tower boons. Plus 10 percent tower damage, plus 10 percent tower range, plus 1 tower manned by a free archer.
2. Wall boons. Plus 10 percent wall health, plus 10 percent repair speed, plus 1 wall segment built for free in the next build phase.
3. Archer boons. Plus 10 percent archer damage, plus 10 percent archer range, plus 1 archer trained for free.
4. Hero boons. Plus 50 health, plus 10 percent hero damage, minus 5 seconds cooldown on Ability 1.
5. Income boons. Plus 2 food per wave from farms, plus 2 wood per wave from lumber camps, plus 2 stone per wave from quarries, plus 5 gold per wave from trade posts.
6. Faction boons. Plus 5 morale per wave for Humans, plus 5 mana per wave for Elves, plus 5 rune ore per wave for Dwarves.
Boon rarity
Common boons, 60 percent chance, give a small bonus, such as plus 10 percent damage.
Rare boons, 30 percent chance, give a medium bonus, such as plus 20 percent damage, or a free unit.
Epic boons, 10 percent chance, give a large bonus, such as plus 30 percent damage, or a free tower.
A boon choice should be a build decision, like a hero level up, not a clear winner. A Vanguard hero should choose wall boons, a Striker hero should choose tower boons, a Warden hero should choose income boons.

Spawn timing and approach routes, in detail
Spawn timing
Enemies spawn in groups, with a delay between groups, as in the wave table above. A group spawns at a map edge, on an approach route, and walks to the fort. The player should see a warning, such as a red arrow on the map edge, 3 seconds before a group spawns, so the player can move the hero to that route.
Approach routes
There are 4 approach routes, north, east, south and west, as in Section 1. Waves 1 to 3 use 1 or 2 routes, waves 4 to 6 use 2 or 3 routes, waves 7 to 10 use 3 routes. The player should defend all routes, not just one, because a wave can come from a second route in the last group.
Spawn points
Enemies spawn at a map edge, on an approach route, with a clear visual, such as a red glow and a horn sound. A boss spawns with a name banner and a health bar, as in Section 6.

Balance rules
1. Wave 1 should be winnable by any hero, any faction and any fort, with no boons, so a new player can learn the game.
2. Wave 5 should be winnable by a player who has built a wall ring or a tower cluster, with 1 or 2 boons, so a mid game player can win.
3. Wave 10 should be winnable by a player who has built a full fort, with 3 or 4 boons, a hero at level 4, and a balanced army, so a late game player can win.
4. No wave should be winnable by a hero alone, with no walls, no towers and no soldiers. A hero ability should turn a fight, not win a wave alone, as in Section 5.
5. No wave should be unwinnable by a player who has built a good fort, with a good hero and good boons. A loss should feel like a mistake, not like a random wave that was too hard.
6. A failed run should usually end in waves 4 to 7, not in wave 1 or wave 10, so the player learns and tries again, as in Section 1.

Rewarding, challenging and replayable, by wave
Rewarding
1. Clearing a wave should give loot, a boon choice, and a hero level up at waves 3, 5, 7 and 9, with clear feedback.
2. Clearing a mini boss wave should give extra loot and a boon choice, as in Section 6.
3. Clearing wave 10 should give a victory screen, with a score, a time, and a choice to play again.
Challenging
1. A wave with a shaman forces the player to kill the shaman first.
2. A wave with a sapper forces the player to watch for a fuse.
3. A wave with a brute forces the player to hold a gate.
4. A wave with a boss forces the player to use a whole fort.
Replayable
1. Different waves have different enemy mixes, as in the wave table above, so the same fort build does not work every run.
2. Different maps have different approach routes, so the same wave comes from a different direction each run.
3. Random wave modifiers, such as night, fog or rain, change how a wave plays, as above.
4. Random boons and random events change what a run can do, as above.
5. Elite enemies spawn randomly in waves 7 to 9, so a late wave is never the same twice.

What is not in Section 7
Boons in full detail, with a complete boon list, are in a later boons section. Tech and rendering of waves are in a later tech section. This section sets waves, so those later sections can refer back to wave numbers, enemy counts, modifiers and loot without repeating them.

Open questions for Thomas
1. Wave preview. Should the player see a full wave preview in the build phase, with enemy types, counts and approach routes, as above, or only a partial preview, such as enemy types but not counts?
2. Wave modifiers. Is a 25 to 75 percent chance of a modifier in waves 4 to 9 right, or should modifiers be rarer, such as 25 percent, or more common, such as 100 percent in waves 7 to 9?
3. Mini bosses. Is a mini boss in wave 5 and in wave 7 right, as in Section 6, or should there be only one mini boss, in wave 5?
4. Run length. Is 45 to 60 minutes right for a full run, as in Section 1, or should a run be shorter, such as 30 to 40 minutes, with faster waves?
5. Endless mode. Should a run end at wave 10 with a boss, as in Section 1, or should there be an endless mode after wave 10, with a score, as asked in Section 1?

Next section
Section 8 Boons and Events. A complete boon list, with common, rare and epic boons, hero specific boons, faction specific boons, and a complete random event list, with merchant, wandering hero, damaged wall and extra workers.
