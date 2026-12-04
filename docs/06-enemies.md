Section 6 Enemies

Purpose
This section expands enemies from PLAN.md, Section 1, Section 2, Section 4 and Section 5 into a full design. It is docs only. No code is built here. It sets every enemy type the player will face in waves 1 to 10, with health, damage, speed, behaviour, counters and loot, so Section 7 can build wave tables without repeating enemy numbers, and so the hero roles from Section 5 and the buildings from Section 4 have clear counters.

Design principles
1. Every enemy should have a job the player can say in one sentence. If an enemy needs a paragraph to explain, it is too complex for the MVP.
2. Every enemy should have a clear counter. A goblin swarm should be countered by area damage, a sapper by range, a brute by a hero or a trap, a shaman by a Striker hero, a boss by a whole fort.
3. Enemies should work together. A wave should not be one enemy type alone, it should be a mix that forces a choice, such as goblins in front, orcs behind, and a shaman healing them.
4. Enemies should be readable at a glance. Size, colour, weapon and sound should tell the player what an enemy does, without a health bar tooltip.
5. No enemy should be unfair. A sapper should be visible, a shaman should be killable, a brute should be slow, a boss should be telegraphed. A death should feel like a mistake the player can learn from, not a surprise.

Shared enemy framework
Every enemy has the same fields, so the player can learn them once and compare them.
1. Name and job, in one sentence.
2. First wave. The wave where the enemy first appears, so the player is not surprised by a new type.
3. Health, in hit points, with a tuning number.
4. Damage, in hit points per hit, with a target, such as soldiers, walls, or the keep.
5. Speed, slow, medium or fast, with a tuning number in tiles per second.
6. Range, short, medium or long, with a tuning number in tiles.
7. Behaviour. What the enemy does first, what it targets, and what it does when it reaches a wall, a gate, a tower or the keep.
8. Special ability, if any, such as climbing a damaged wall, exploding on a wall, healing other enemies, or breaking a shield.
9. Counter. The best hero, building, unit or trap to use against it.
10. Loot. Gold, wood, stone, food or faction resource dropped when it dies, with a chance, as in Section 3.
11. Visual. Size, colour and weapon, so the enemy is readable from the top down camera.

Enemy families
Goblins
Small, fast, weak alone, strong in a group. Goblins are the early game enemy, and they stay useful as a swarm in the late game. They are green, small, and carry a knife or a short bow. They make a high pitched chatter sound.
Orcs
Large, slow, tough, strong alone. Orcs are the mid and late game enemy, and they are the main threat to walls and gates. They are dark green or grey, large, and carry a club, an axe or a shield. They make a low grunt sound.
Bosses
Very large, very tough, with a special ability and a name. Bosses are the wave 10 threat, and they should feel like a final test, not just a bigger orc. They are much larger than a normal orc, with a distinct colour and a distinct weapon.

Goblin types, in detail
Goblin Grunt
Job: Run at the fort in a swarm, attack soldiers and walls.
First wave: Wave 1.
Health: 30 hit points.
Damage: 5 damage per hit to soldiers, 3 damage per hit to walls.
Speed: Fast, 3 tiles per second.
Range: Short, 1 tile.
Behaviour: Runs at the nearest wall, gate or soldier, attacks it, and keeps attacking until it dies or the wall falls. If a wall is damaged to 50 percent health or less, a goblin grunt can climb over it, as in Section 4.
Special ability: None, except climbing a damaged wall.
Counter: Towers, archers, area damage from a Striker hero, and traps on a narrow approach.
Loot: 1 gold, 30 percent chance to drop 1 wood, 10 percent chance to drop 1 food.
Visual: Small green goblin, knife, no armour.
Goblin Archer
Job: Shoot soldiers and workers from range, while grunts hold the front.
First wave: Wave 2.
Health: 25 hit points.
Damage: 4 damage per shot to soldiers, 2 damage per shot to workers, 1 damage per shot to walls.
Speed: Fast, 3 tiles per second.
Range: Long, 6 tiles.
Behaviour: Stays at range, shoots the nearest soldier or worker, and moves away if a hero gets close. Does not attack walls unless there is no soldier in range.
Special ability: None.
Counter: Towers, archers, a Striker hero who can dash to it, and a wall to block its shots.
Loot: 1 gold, 20 percent chance to drop 1 wood.
Visual: Small green goblin, short bow, no armour.
Goblin Sapper
Job: Explode on a wall or a gate, dealing high damage to a building, then die.
First wave: Wave 3.
Health: 20 hit points.
Damage: 80 damage in an area to walls, gates and towers, 20 damage to soldiers nearby.
Speed: Fast, 3 tiles per second.
Range: Short, 1 tile, then explodes.
Behaviour: Runs at the nearest wall or gate, ignores soldiers, and explodes on contact. It has a visible fuse, a flashing light and a loud ticking sound, so the player has 2 seconds to kill it before it explodes.
Special ability: Explodes on a wall, dealing high damage in an area. A Dwarf Shieldbearer Fortify ability can stop a sapper from exploding, as in Section 5.
Counter: Towers, archers, a Striker hero who can kill it at range, and a trap on a narrow approach. A Vanguard hero should not stand next to a sapper, because the explosion will hurt the hero.
Loot: 2 gold, 20 percent chance to drop 1 stone.
Visual: Small green goblin, backpack with a bomb, flashing fuse, no armour.
Goblin Shaman, small
Job: Heal goblins and orcs nearby, and slow soldiers. In flavour only, the fort calls shamans Listeners, because they listen to the pale star.
First wave: Wave 4, small shaman only. A larger orc shaman appears in wave 6, see below.
Health: 40 hit points.
Damage: 3 damage per shot to soldiers, with a slow effect for 3 seconds.
Speed: Medium, 2 tiles per second.
Range: Medium, 5 tiles.
Behaviour: Stays behind grunts, heals nearby enemies for 5 hit points per second, and shoots a slow bolt at soldiers. If the shaman is killed, the healing stops, and the wave becomes much easier.
Special ability: Heals nearby enemies, and slows soldiers.
Counter: A Striker hero, such as a Human Duelist, Elf Ranger or Dwarf Slayer, who can dash to it and kill it first. Towers and archers can also kill it if it comes into range.
Loot: 3 gold, 30 percent chance to drop 1 faction resource, morale, mana or rune ore, depending on the faction.
Visual: Small green goblin, staff with a glowing stone, robes, no armour.
Goblin Wolf Rider
Job: Run fast around the fort, attack workers outside the wall, and find a gap.
First wave: Wave 5.
Health: 50 hit points.
Damage: 8 damage per hit to soldiers and workers, 5 damage per hit to walls.
Speed: Very fast, 4 tiles per second.
Range: Short, 1 tile.
Behaviour: Runs around the fort, looking for a gap in the wall, attacks workers outside the wall first, then runs inside if a gap opens. Does not attack a full health wall for long, it moves to the next wall segment.
Special ability: Very fast, and ignores traps half the time, because it runs over them quickly.
Counter: Towers, archers, a Striker hero who can catch it, and a full wall ring with no gap.
Loot: 2 gold, 20 percent chance to drop 1 food.
Visual: Small green goblin on a grey wolf, spear, fast movement.

Orc types, in detail
Orc Grunt
Job: Walk at the fort in a group, attack walls and gates, and hold the front.
First wave: Wave 2.
Health: 80 hit points.
Damage: 10 damage per hit to soldiers, 8 damage per hit to walls.
Speed: Medium, 2 tiles per second.
Range: Short, 1 tile.
Behaviour: Walks at the nearest wall or gate, attacks it, and keeps attacking until it dies or the wall falls. If a gate is open, it walks through the gate to the keep.
Special ability: None.
Counter: Towers, archers, a Vanguard hero holding the gate, and traps on a narrow approach.
Loot: 2 gold, 30 percent chance to drop 1 wood, 20 percent chance to drop 1 stone.
Visual: Large grey orc, club, light armour.
Orc Brute
Job: Break a wall or a gate with high damage, and kill soldiers in melee.
First wave: Wave 4.
Health: 200 hit points.
Damage: 20 damage per hit to soldiers, 15 damage per hit to walls, 10 damage per hit to towers.
Speed: Slow, 1 tile per second.
Range: Short, 1 tile.
Behaviour: Walks at the nearest gate or wall, attacks it with high damage, and keeps attacking until it dies or the gate falls. If a hero is nearby, it will attack the hero, not the wall.
Special ability: Breaks shields, so a Vanguard hero shield ability does half its normal block against a brute. A Dwarf rune trap breaks a brute shield, as in Section 4.
Counter: A Striker hero who can kill it at range, a rune trap at a gate, towers, and a Vanguard hero with soldiers behind.
Loot: 5 gold, 40 percent chance to drop 1 stone, 20 percent chance to drop 1 faction resource.
Visual: Very large dark green orc, large axe, heavy armour, shield.
Orc Shaman
Job: Heal orcs and goblins nearby, buff their damage, and shoot a fireball at soldiers.
First wave: Wave 6.
Health: 100 hit points.
Damage: 10 damage per fireball to soldiers, with a small area effect.
Speed: Medium, 2 tiles per second.
Range: Long, 7 tiles.
Behaviour: Stays behind brutes, heals nearby enemies for 10 hit points per second, buffs nearby enemies to deal plus 20 percent damage, and shoots a fireball at soldiers or at the hero.
Special ability: Heals and buffs nearby enemies, and shoots a fireball.
Counter: A Striker hero, such as a Human Duelist, Elf Ranger or Dwarf Slayer, who can dash to it and kill it first. Towers and archers can also kill it if it comes into range. Killing the shaman first is the best play in a wave with a shaman.
Loot: 8 gold, 50 percent chance to drop 2 faction resource.
Visual: Large grey orc, staff with a glowing stone, robes, heavy armour.
Orc Sapper
Job: Explode on a wall or a gate, dealing very high damage, then die.
First wave: Wave 6.
Health: 60 hit points.
Damage: 150 damage in an area to walls, gates and towers, 40 damage to soldiers nearby.
Speed: Medium, 2 tiles per second.
Range: Short, 1 tile, then explodes.
Behaviour: Walks at the nearest wall or gate, ignores soldiers, and explodes on contact. It has a visible fuse, a flashing light and a loud ticking sound, so the player has 3 seconds to kill it before it explodes.
Special ability: Explodes on a wall, dealing very high damage in an area.
Counter: Towers, archers, a Striker hero who can kill it at range, and a trap on a narrow approach. A Vanguard hero should not stand next to an orc sapper, because the explosion will hurt the hero badly.
Loot: 5 gold, 30 percent chance to drop 1 stone.
Visual: Large grey orc, backpack with a large bomb, flashing fuse, heavy armour.
Orc Berserker
Job: Run fast at soldiers and the hero, deal high damage in melee, and ignore pain.
First wave: Wave 7.
Health: 120 hit points.
Damage: 15 damage per hit to soldiers and heroes, 5 damage per hit to walls.
Speed: Fast, 3 tiles per second.
Range: Short, 1 tile.
Behaviour: Runs at the nearest soldier or hero, attacks it with high damage, and keeps attacking until it dies. Does not attack walls unless there is no soldier or hero in range.
Special ability: Gains plus 50 percent damage when its health falls below half, and does not slow down when hit.
Counter: A Vanguard hero holding the line, towers, archers, and a Warden hero who can root it or slow it.
Loot: 4 gold, 30 percent chance to drop 1 wood, 20 percent chance to drop 1 food.
Visual: Large dark green orc, two axes, no armour, red eyes.

Bosses, in detail
Boss design rules
1. A boss should be introduced with a horn, a name banner and a clear visual, so the player knows it is a boss, not just a big orc.
2. A boss should have a health bar at the top of the screen, with its name and its health, so the player can track it.
3. A boss should have two abilities, one that is used often and one that is used rarely, with a clear telegraph, so the player can dodge it.
4. A boss should not be killed by one hero ability alone. It should take a whole fort, towers, traps and the hero together, to kill.
5. A boss should drop a large amount of loot, and a boon choice, as in Section 1.

Wave 10 boss, Orc Warlord Grommash
Job: Break the fort, kill the hero, and end the run if the keep falls.
First wave: Wave 10 only, as the win condition, as in Section 1.
Health: 1000 hit points.
Damage: 30 damage per hit to soldiers and heroes, 25 damage per hit to walls and gates.
Speed: Slow, 1 tile per second.
Range: Short, 1 tile, with a long range axe throw every 10 seconds, dealing 20 damage at 5 tiles.
Behaviour: Walks at the nearest gate, attacks it with high damage, and keeps attacking until the gate falls or it dies. If a hero is nearby, it will attack the hero. Every 10 seconds, it throws an axe at a tower or at the hero, dealing 20 damage.
Special ability 1, War Cry. Every 20 seconds, nearby orcs and goblins gain plus 20 percent damage and plus 20 percent speed for 10 seconds. The player should kill nearby enemies first, or the boss will buff them.
Special ability 2, Ground Slam. Every 30 seconds, the boss slams the ground, dealing 30 damage in an area and stunning soldiers for 2 seconds. The player should move the hero away when the boss raises its axe, as a telegraph.
Counter: A whole fort, with towers, traps, a Vanguard hero holding the gate, a Striker hero killing shamans first, and a Warden hero healing and repairing.
Loot: 100 gold, 20 wood, 20 stone, 20 food, and a choice of 3 boons, as in Section 1. If the boss dies, the run is won.
Visual: Very large dark green orc, much larger than a brute, large axe, heavy armour, crown, red cape, pale eyes. In flavour only, his second name is Grommash, Vessel of the Pale. He is still Grommash, and he is not The Pale itself. See Section 10 for The Pale.
Wave 5 mini boss, Goblin King
Job: Test the player in the mid game, with a swarm and a shaman.
First wave: Wave 5 only, as a mini boss, not as the win condition.
Health: 300 hit points.
Damage: 15 damage per hit to soldiers and heroes, 10 damage per hit to walls.
Speed: Medium, 2 tiles per second.
Range: Short, 1 tile, with a long range knife throw every 8 seconds, dealing 10 damage at 4 tiles.
Behaviour: Walks at the nearest wall, attacks it, and calls a goblin swarm every 20 seconds, spawning 3 goblin grunts nearby.
Special ability 1, Call Swarm. Every 20 seconds, spawns 3 goblin grunts nearby.
Special ability 2, Knife Throw. Every 8 seconds, throws a knife at a soldier or at the hero, dealing 10 damage.
Counter: A Striker hero who can kill it at range, towers, archers, and a Vanguard hero holding the gate.
Loot: 30 gold, 10 wood, 10 stone, and a choice of 3 boons, as in Section 1.
Visual: Large green goblin, much larger than a grunt, crown, two knives, red cape. In flavour only, his second name is Goblin King, the Pale Crown.
Wave 7 mini boss, Orc Shaman Chief
Job: Test the player in the late game, with healing and buffs.
First wave: Wave 7 only, as a mini boss.
Health: 400 hit points.
Damage: 15 damage per fireball to soldiers and heroes, with a small area effect.
Speed: Medium, 2 tiles per second.
Range: Long, 7 tiles.
Behaviour: Stays behind brutes, heals nearby enemies for 15 hit points per second, buffs nearby enemies to deal plus 30 percent damage, and shoots a fireball at soldiers or at the hero.
Special ability 1, Mass Heal. Every 20 seconds, heals all nearby enemies for 50 hit points at once.
Special ability 2, Fireball. Every 10 seconds, shoots a large fireball that deals 20 damage in an area.
Counter: A Striker hero who can dash to it and kill it first, towers, archers, and a Vanguard hero who can hold the brutes while the Striker kills the chief.
Loot: 40 gold, 10 wood, 10 stone, and a choice of 3 boons, as in Section 1.
Visual: Large grey orc, staff with a large glowing stone, robes, crown, heavy armour. In flavour only, his second name is Orc Shaman Chief, the First Listener.

Enemy AI, in detail
Target selection
1. Goblins target the nearest wall, gate or soldier, whichever is closer.
2. Orcs target the nearest gate or wall, unless a hero is nearby, then they target the hero.
3. Shamans target the nearest soldier or hero, from range, and heal nearby enemies.
4. Sappers target the nearest wall or gate, and ignore soldiers.
5. Brutes target the nearest gate or wall, unless a hero is nearby, then they target the hero.
6. Bosses target the nearest gate, unless a hero is nearby, then they target the hero.
Pathfinding
Enemies follow approach routes from the map edge to the fort, as in Section 1. They will walk around a wall if there is a gap, and they will attack a wall if there is no gap. Goblins will climb a damaged wall at 50 percent health or less. Wolf riders will run around the fort to find a gap. Enemies will not walk through a trap on purpose, but they will walk over a trap if it is on their route.
Group behaviour
Enemies spawn in groups, with a mix of types, as in Section 7. A group has a leader, usually an orc grunt or a brute, and followers, usually goblin grunts and archers. If the leader dies, the group keeps attacking, but without a clear target, so it becomes easier to kill. A shaman is not a leader, it is a support, and it stays behind the group.

Enemy counters, by hero role
Vanguard heroes
Strong against: Orc grunts, orc brutes, goblin grunts, berserkers, because a Vanguard hero can hold the line and block damage.
Weak against: Shamans, archers, sappers, because a Vanguard hero is slow and cannot reach a shaman or kill a sapper at range.
Best play: Stand at the gate, hold the line, let towers and archers kill shamans and sappers.
Striker heroes
Strong against: Shamans, archers, sappers, brutes, bosses, because a Striker hero can dash to a dangerous enemy and kill it first.
Weak against: Goblin swarms, berserkers, wolf riders, because a Striker hero is fragile and dies quickly if surrounded.
Best play: Roam, kill shamans and sappers first, then kill brutes and bosses, then return to a tower.
Warden heroes
Strong against: Goblin swarms, orc grunts, berserkers, because a Warden hero can root, slow and heal soldiers while they kill a swarm.
Weak against: Brutes, bosses, sappers, because a Warden hero does low damage and cannot kill a brute or a boss alone.
Best play: Stay near the keep or near a tower, heal and repair, root a swarm, let soldiers and towers do the killing.

Enemy counters, by building
Walls
Strong against: Orc grunts, orc brutes, goblin grunts, because walls block them and slow them down.
Weak against: Sappers, goblin grunts who climb a damaged wall, wolf riders who find a gap.
Towers
Strong against: Goblin archers, goblin grunts, shamans, sappers, because towers shoot from range and kill them before they reach the wall.
Weak against: Orc brutes, bosses, because brutes and bosses have high health and deal high damage to towers.
Traps
Strong against: Goblin swarms, orc grunts, wolf riders, because traps damage a group at once on a narrow approach.
Weak against: Sappers, shamans, bosses, because sappers ignore traps, shamans stay behind, and bosses have too much health for one trap.
Barracks and archery ranges
Strong against: All enemies, if the player trains the right units, militia and guards against brutes, archers against shamans and sappers.

Enemy counters, by faction
Humans
Strong against: Orc grunts and brutes, because Human walls are strong, Human repair is fast, and Human militia are balanced.
Weak against: Goblin swarms and shamans, because Human archers are not as strong as Elf archers, and Human walls are not as cheap as Elf living walls.
Elves
Strong against: Goblin swarms and shamans, because Elf archers are strong, Elf towers have long range, and Elf living walls regrow.
Weak against: Orc brutes and sappers, because Elf living walls are weak to sappers and to brutes, and Elf soldiers have low health.
Dwarves
Strong against: Orc brutes and bosses, because Dwarf walls are tough, Dwarf guards have high health, and Dwarf rune traps break shields.
Weak against: Goblin swarms and wolf riders, because Dwarf units are slow and cannot catch a fast swarm or a wolf rider.

Loot tables
Goblin grunt: 1 gold, 30 percent wood, 10 percent food.
Goblin archer: 1 gold, 20 percent wood.
Goblin sapper: 2 gold, 20 percent stone.
Goblin shaman, small: 3 gold, 30 percent faction resource.
Goblin wolf rider: 2 gold, 20 percent food.
Orc grunt: 2 gold, 30 percent wood, 20 percent stone.
Orc brute: 5 gold, 40 percent stone, 20 percent faction resource.
Orc shaman: 8 gold, 50 percent 2 faction resource.
Orc sapper: 5 gold, 30 percent stone.
Orc berserker: 4 gold, 30 percent wood, 20 percent food.
Goblin King, wave 5 mini boss: 30 gold, 10 wood, 10 stone, plus a boon choice.
Orc Shaman Chief, wave 7 mini boss: 40 gold, 10 wood, 10 stone, plus a boon choice.
Orc Warlord Grommash, wave 10 boss: 100 gold, 20 wood, 20 stone, 20 food, plus a boon choice, and the run is won.
Loot is collected automatically at the end of a wave, as in Section 1, so the player does not need to walk over loot in battle.

Scaling by wave
Health scaling
Enemy health grows by 10 percent per wave, so a goblin grunt with 30 health in wave 1 has about 60 health in wave 10. This is a tuning number, and it should be tested in playtesting.
Damage scaling
Enemy damage grows by 5 percent per wave, so an orc grunt with 10 damage in wave 2 has about 15 damage in wave 10.
Speed scaling
Enemy speed does not grow by wave, so the player can learn how fast each enemy is and plan for it.
Count scaling
Enemy count grows by wave, as in Section 7, with more goblins early, more orcs mid, and more brutes and shamans late.
Elite enemies
In waves 7 to 9, a small chance, about 10 percent, of an enemy spawning as an elite, with double health, plus 20 percent damage, and a gold crown visual. Elite enemies drop double loot, and they are a good test for a Striker hero.

Rewarding, challenging and replayable, by enemy
Rewarding
1. Killing a shaman first should make a wave much easier, with clear feedback, so the player learns to target shamans.
2. Killing a sapper before it explodes should save a wall, with clear feedback, so the player learns to watch for fuses.
3. Killing a boss should give a large amount of loot and a boon choice, as in Section 1.
4. Killing an elite enemy should give double loot, with a gold crown visual.
Challenging
1. A mix of enemy types in a wave forces a choice, such as killing a shaman first or holding a gate against a brute.
2. A sapper forces the player to watch for a fuse, not just hold a wall.
3. A shaman forces the player to use a Striker hero, not just a Vanguard hero.
4. A boss forces the player to use a whole fort, towers, traps and the hero together.
Replayable
1. Different waves have different enemy mixes, as in Section 7, so the same fort build does not work every run.
2. Different maps have different approach routes, so the same enemy type comes from a different direction each run.
3. Random wave modifiers, such as night, fog or rain, change how enemies behave, as in Section 1.
4. Elite enemies spawn randomly in waves 7 to 9, so a late wave is never the same twice.

Visual identity
Goblins: Small, green, knife or bow, high pitched chatter, no armour.
Orcs: Large, dark green or grey, club or axe, low grunt, light or heavy armour.
Shamans: Robes, staff with a glowing stone, slow movement, healing glow.
Sappers: Backpack with a bomb, flashing fuse, ticking sound, fast movement.
Brutes: Very large, heavy armour, shield, large axe.
Bosses: Much larger than a normal orc, crown, red cape, distinct weapon, health bar at the top of the screen.
These are design notes for later art work, not code. The Three.js models should use simple low poly shapes and clear colours, so each enemy is readable at a glance from the top down camera, as in Section 1.

What is not in Section 6
Wave tables, with exact enemy counts per wave, are in Section 7. Boons in detail, with enemy specific boons, are in a later boons section. Tech and rendering of enemies are in a later tech section. This section sets enemies, so those later sections can refer back to health, damage, speed, behaviour and loot without repeating them.

Open questions for Thomas
1. Elite enemies. Is a 10 percent chance of an elite in waves 7 to 9 right, with double health and double loot, or should elites be rarer, such as 5 percent?
2. Mini bosses. Is a mini boss in wave 5 and in wave 7 right, or should there be only one mini boss, in wave 5, or three mini bosses, in waves 3, 5 and 7?
3. Sappers. Is a 2 second fuse for a goblin sapper and a 3 second fuse for an orc sapper right, or should the fuse be longer, such as 4 seconds, to make sappers less punishing?
4. Wolf riders. Should wolf riders ignore traps half the time, as above, or should they trigger traps like other enemies?
5. Boss abilities. Should the wave 10 boss have two abilities, War Cry and Ground Slam, as above, or three abilities, with a third ability that spawns a goblin swarm?

Next section
Section 7 Waves. Wave tables in detail, with enemy counts per wave, wave modifiers, difficulty scaling, and which hero and which fort build is best against each wave.
