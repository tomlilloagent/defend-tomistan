Section 5 Hero Control and Hero Selection

Purpose
This section expands hero control and hero selection from PLAN.md, Section 1, Section 2, Section 3 and Section 4 into a full design. It is docs only. No code is built here. It answers the design change Thomas asked for on November 30 2026: hero selection should be significant, tailored to each race, with some similarities across each faction, with bonuses based on the hero you select and their fighting style, so it makes a difference how you build your fort. Factions should also keep different advantages and disadvantages. All nine heroes are normal people, not prophets or chosen ones, and that is why their choice matters. See Section 10 for The Pale.

Revision to Section 2
Section 2 gave each faction one hero archetype: Human Captain, Elf Ranger and Dwarf Engineer. That single hero is now the first hero for each faction, and the default hero for a new player. This section adds two more heroes per faction, for nine heroes in total, and makes hero selection a run defining choice. Read Section 2 with this revision in mind: the hero, the faction resource and the unique building for each faction are still as described there, and the new heroes below use the same faction resource and the same unique building, with different bonuses and abilities.

Design principles
1. Hero selection should be significant. Picking a hero should change the best fort build, the best units, the best boons and the best place to stand in battle. A player should feel the choice in wave 1, not just in wave 10.
2. Tailored to each race. A Human hero, an Elf hero and a Dwarf hero should not be the same hero with a different colour. Each hero should use the faction resource, the faction units and the faction buildings from Section 2, Section 3 and Section 4.
3. Similarities across factions. Each faction should have the same three hero roles, so a player who learns one faction can learn another without relearning the whole system. The roles are Vanguard, Striker and Warden. The names, weapons, abilities and bonuses change by faction, the role does not.
4. Fighting style should drive the fort. A Vanguard hero should push the player to a wall fort. A Striker hero should push the player to a tower and archer fort. A Warden hero should push the player to an economy and support fort. The hero bonus, not just the hero damage, should make that build better.
5. No hero should win a wave alone. A hero ability should turn a fight, as in Section 1 and Section 2, not win a wave alone. Cooldowns, faction resource costs and hero fall and revival should force a choice.
6. Factions keep advantages and disadvantages. Hero choice can soften a faction weakness, but it should not erase it. An Elf hero cannot make Elf walls as tough as Dwarf walls. A Dwarf hero cannot make Dwarf units as fast as Elf units. A Human hero cannot make Humans best at everything.

Shared hero framework
Every hero, in every faction, has the same structure, so the player can compare heroes and the game can balance them.
1. Name archetype and role. Vanguard, Striker or Warden, with a faction name for that role.
2. Fighting style, in one sentence. Where the hero stands in battle, how the hero moves, and what the hero does best.
3. Base stats. Health, movement speed, damage, range and attack speed, with tuning numbers below.
4. Weapon. Sword and shield, longbow, hammer and crossbow, and so on, with a range and a damage type.
5. Three abilities. Ability 1 is a signature active ability, Ability 2 is a utility active ability, Ability 3 is a passive fort bonus that is always on. Each active ability has a faction resource cost, a cooldown and a clear best use.
6. Fort bonus. A passive bonus that applies to the whole fort, from the start of the run, and that pushes a build direction. Examples: plus wall health, plus tower damage, plus income, plus repair speed.
7. Unit bonus. A passive bonus that applies to one unit type, such as plus damage to archers, plus health to guards, or plus speed to militia.
8. Building bonus. A passive bonus that applies to one building type, such as cheaper walls, cheaper towers, or faster training at a barracks.
9. Hero level. The hero gains experience from kills and from clearing waves, and levels up at waves 3, 5, 7 and 9. Each level gives a choice of one of two small upgrades, such as plus health, plus damage, shorter cooldown or stronger fort bonus. Hero level resets at the end of a run, like boons and gold.
10. Fall and revival. When a hero falls, the player loses direct control until the hero revives at the keep after a delay. Revival time is 20 seconds at first, plus 5 seconds per wave, up to a cap of 45 seconds. The hero revives with half health, not full health, so a fall is a real setback.
11. Unlock. The first hero for each faction is available from the first run. The second and third heroes unlock by reaching a wave milestone or by spending renown, see below.

Hero roles, shared across factions
Vanguard
Fighting style: Stand at the gate or at the weakest wall, hold the line, protect soldiers behind you.
Strengths: High health, high defence, strong at a choke point, good at rescuing a wall section.
Weaknesses: Slow movement, low damage against groups, weak if enemies go around you to a second route.
Fort bonus direction: Wall fort. Plus wall and gate health, plus repair speed, plus melee unit health.
Best build: Wall ring fort, with a reinforced gate, guards or militia holding the gate, and the hero at the gate.
Striker
Fighting style: Move fast, kill from range or from behind, pick off dangerous enemies first.
Strengths: High damage, fast movement, long range or high burst, good at killing shamans, brutes and bosses.
Weaknesses: Low health, weak in melee, weak if enemies reach you, needs a wall or a screen to survive.
Fort bonus direction: Tower and archer fort. Plus tower damage, plus ranged unit damage, plus loot gold.
Best build: Tower cluster fort, with many archers, towers manned, and the hero roaming to kill dangerous targets.
Warden
Fighting style: Stay near the keep or near a tower, support soldiers, heal and repair, control the fight with a slow or a root.
Strengths: Strong support, healing, repair, resource generation, good at keeping a fort alive for a long run.
Weaknesses: Low direct damage, weak alone, needs soldiers and towers to do the killing, slow to clear a swarm.
Fort bonus direction: Economy and support fort. Plus income, plus worker speed, plus faction resource generation, plus training speed.
Best build: Economy fort, with farms, trade post and faction building early, and a steady defence that lasts.

Humans, three heroes
Human Vanguard: Captain
This is the Human hero from Section 2, now as the Vanguard choice.
Fighting style: Stand at the gate with sword and shield, hold the line, rally soldiers behind you.
Base stats: Health 400, movement medium, damage medium, range short, attack speed medium.
Weapon: Sword and shield, short range, steady damage, blocks a small amount of damage from the front.
Ability 1 Rally. Nearby soldiers and archers gain damage and speed for 8 seconds. Cost 20 morale. Cooldown 25 seconds. Best used when a wall section is about to break.
Ability 2 Shield Wall. The captain plants the shield and blocks damage in a small area for 5 seconds, while soldiers behind the shield gain a defence bonus. Cost 10 morale. Cooldown 20 seconds. Best used at a gate.
Ability 3 Passive, Hold the Line. Walls and gates gain plus 20 percent health, and workers repair 25 percent faster. This is always on, from the start of the run.
Fort bonus: Plus 20 percent wall and gate health, plus 25 percent repair speed.
Unit bonus: Militia and knights gain plus 15 percent health.
Building bonus: Walls cost 10 percent less stone.
Preferred build: Wall ring fort, with a reinforced gate, militia holding the gate, and the captain at the gate.
Weakness: Slow to react to a second route, and weak against armoured orcs without trap support.

Human Striker: Duelist
Fighting style: Move fast with a sword, duel dangerous enemies, kill brutes and shamans first.
Base stats: Health 250, movement fast, damage high, range short, attack speed fast.
Weapon: Two swords, short range, high damage, fast attacks, low defence.
Ability 1 Riposte. The duelist dashes to a target enemy and deals high damage, then gains speed for 5 seconds. Cost 15 morale. Cooldown 20 seconds. Best used to kill a shaman or a brute before it reaches the wall.
Ability 2 Blade Flurry. The duelist attacks all nearby enemies for 3 seconds, dealing damage in an area. Cost 20 morale. Cooldown 25 seconds. Best used on a goblin swarm inside the fort.
Ability 3 Passive, Bounty. Enemies killed by the duelist give plus 2 gold each, and the duelist gains plus 10 percent damage for each wave cleared, up to plus 30 percent in a run.
Fort bonus: Towers gain plus 15 percent damage, and archers gain plus 10 percent damage.
Unit bonus: Archers gain plus 15 percent damage, militia gain plus 10 percent speed.
Building bonus: Towers cost 10 percent less wood and stone.
Preferred build: Tower cluster fort, with many archers, towers manned, and the duelist roaming to kill dangerous targets.
Weakness: Low health, dies quickly if surrounded, and weak at holding a gate alone.

Human Warden: Marshal
Fighting style: Stay near the keep, direct soldiers, heal and supply the fort.
Base stats: Health 300, movement medium, damage low, range medium, attack speed slow.
Weapon: Banner and sword, medium range, low damage, but the banner buffs nearby soldiers.
Ability 1 Supply. The marshal gives 20 food and 20 gold at once, and workers gain speed for 10 seconds. Cost 15 morale. Cooldown 30 seconds. Best used in the build phase timer, to finish a building or to train a unit.
Ability 2 Heal. The marshal heals nearby soldiers and workers for a large amount over 5 seconds. Cost 20 morale. Cooldown 30 seconds. Best used after a wave, or during a long fight at the keep.
Ability 3 Passive, Logistics. Farms earn plus 2 food per wave, trade posts earn plus 5 gold per wave, and units train 20 percent faster.
Fort bonus: Farms and trade posts earn more, as above, and houses cost 10 percent less wood.
Unit bonus: All units gain plus 10 percent health, and workers gain plus 15 percent speed.
Building bonus: Farms, houses and trade posts cost 10 percent less.
Preferred build: Economy fort, with 2 farms, a trade post and a shrine early, and a steady defence that lasts.
Weakness: Low direct damage, weak alone in battle, and needs soldiers and towers to kill enemies.

Elves, three heroes
Elf Vanguard: Warden
Fighting style: Stand at a living wall with a spear, root enemies, protect archers behind you.
Base stats: Health 320, movement medium, damage medium, range medium, attack speed medium.
Weapon: Spear, medium range, steady damage, with a root on a hit every 5 seconds.
Ability 1 Entangle. Roots enemies in a small area for 4 seconds, stopping them from moving or attacking. Cost 20 mana. Cooldown 30 seconds. Best used to hold orc brutes away from a living wall.
Ability 2 Thorn Wall. The warden grows a temporary thorn wall on a tile for 8 seconds, blocking enemies and damaging them when they touch it. Cost 25 mana. Cooldown 35 seconds. Best used to close a gap in a broken wall.
Ability 3 Passive, Living Guard. Living walls gain plus 25 percent health and regrow 10 more hit points per wave, and spearmen gain plus 15 percent health.
Fort bonus: Plus 25 percent living wall health, plus faster regrowth.
Unit bonus: Spearmen gain plus 15 percent health, archers gain plus 10 percent damage when standing behind a living wall.
Building bonus: Living walls cost 10 percent less wood.
Preferred build: Living wall fort, with a grove early, living walls in a ring, and the warden at the weakest wall.
Weakness: Slow to react to a second route, and weak against sappers who explode on living walls.

Elf Striker: Ranger
This is the Elf hero from Section 2, now as the Striker choice.
Fighting style: Move fast with a longbow, kill from long range, pick off shamans and brutes first.
Base stats: Health 220, movement fast, damage high, range long, attack speed slow.
Weapon: Longbow, long range, high damage, slow fire rate.
Ability 1 Volley. A rain of arrows in a target area for 3 seconds, damaging all enemies in the area. Cost 25 mana. Cooldown 25 seconds. Best used on a swarm at a gate.
Ability 2 Swift Step. The ranger dashes a short distance and gains speed for 5 seconds. Cost 10 mana. Cooldown 15 seconds. Best used to escape a swarm or to reach a tower quickly.
Ability 3 Passive, Far Shot. Archers and rangers gain plus 15 percent range and plus 10 percent damage, and the ranger gains plus 5 mana per wave cleared.
Fort bonus: Towers gain plus 20 percent range, and archers gain plus 15 percent range.
Unit bonus: Archers and rangers gain plus 15 percent damage.
Building bonus: Archery ranges cost 10 percent less, and towers cost 10 percent less wood.
Preferred build: Tower and archer fort, with many archers, towers manned, and the ranger roaming to kill dangerous targets.
Weakness: Very low health, dies quickly in melee, and weak if enemies get inside the fort.

Elf Warden: Druid
Fighting style: Stay near the grove, heal living walls and soldiers, control the fight with roots and regrowth.
Base stats: Health 260, movement medium, damage low, range medium, attack speed slow.
Weapon: Staff, medium range, low damage, but heals nearby living walls and soldiers slowly.
Ability 1 Regrowth. The druid heals a nearby living wall, gate or tower for a large amount at once, and heals nearby soldiers for a small amount. Cost 20 mana. Cooldown 25 seconds. Best used in battle to save a wall, or in aftermath to save stone.
Ability 2 Root Snare. The druid roots all enemies in a medium area for 3 seconds. Cost 15 mana. Cooldown 20 seconds. Best used to hold a swarm while archers shoot.
Ability 3 Passive, Grove Heart. The grove earns plus 5 mana per wave, living walls regrow 10 more hit points per wave, and farms earn plus 2 food per wave.
Fort bonus: Plus 5 mana per wave from the grove, plus faster living wall regrowth, plus 2 food per wave from farms.
Unit bonus: Archers gain plus 10 percent health, spearmen gain plus 10 percent speed.
Building bonus: Groves and farms cost 10 percent less.
Preferred build: Economy and living wall fort, with a grove early, farms and living walls, and a steady defence that lasts.
Weakness: Low direct damage, weak alone, and needs archers to kill enemies.

Dwarves, three heroes
Dwarf Vanguard: Shieldbearer
Fighting style: Stand at the gate with a shield and hammer, hold the line against orc brutes, protect guards behind you.
Base stats: Health 500, movement slow, damage medium, range short, attack speed slow.
Weapon: Shield and hammer, short range, steady damage, blocks a large amount of damage from the front.
Ability 1 Shield Bash. The shieldbearer bashes a target enemy, dealing damage and stunning it for 3 seconds. Cost 15 rune ore. Cooldown 20 seconds. Best used to stop a brute at a gate.
Ability 2 Fortify. The shieldbearer fortifies a nearby wall, gate or tower for 10 seconds, giving it a large defence bonus and stopping it from taking damage from sappers. Cost 20 rune ore. Cooldown 35 seconds. Best used when a boss is attacking a wall.
Ability 3 Passive, Stone Guard. Stone walls and gates gain plus 25 percent health, and guards gain plus 20 percent health.
Fort bonus: Plus 25 percent stone wall and gate health, plus 20 percent guard health.
Unit bonus: Guards gain plus 20 percent health, crossbowmen gain plus 10 percent health.
Building bonus: Stone walls cost 10 percent less stone.
Preferred build: Stone wall fort, with a full stone wall ring, a reinforced gate, guards holding the gate, and the shieldbearer at the gate.
Weakness: Very slow movement, weak to react to a second route, and weak against goblin swarms who go around you.

Dwarf Striker: Slayer
Fighting style: Move with two axes, charge into groups, deal high damage in an area, ignore defence.
Base stats: Health 300, movement medium, damage very high, range short, attack speed fast.
Weapon: Two axes, short range, very high damage, fast attacks, low defence.
Ability 1 Whirlwind. The slayer spins and attacks all nearby enemies for 3 seconds, dealing high damage in an area. Cost 20 rune ore. Cooldown 25 seconds. Best used on a goblin swarm inside the fort.
Ability 2 Charge. The slayer charges to a target enemy, dealing damage and knocking it back. Cost 15 rune ore. Cooldown 20 seconds. Best used to reach a shaman or a brute before it reaches the wall.
Ability 3 Passive, Slayer Rage. The slayer gains plus 10 percent damage for each enemy killed in a wave, up to plus 40 percent, and enemies killed by the slayer give plus 2 gold each.
Fort bonus: Towers gain plus 15 percent damage, and guards gain plus 10 percent damage.
Unit bonus: Guards gain plus 15 percent damage, crossbowmen gain plus 10 percent damage.
Building bonus: Barracks cost 10 percent less, and rune traps cost 10 percent less rune ore.
Preferred build: Guard and trap fort, with guards holding the gate, rune traps on approaches, and the slayer roaming to kill groups.
Weakness: Low defence, dies quickly if surrounded by orcs, and weak at holding a gate alone for a long fight.

Dwarf Warden: Engineer
This is the Dwarf hero from Section 2, now as the Warden choice, with the Engineer name kept.
Fighting style: Stay near the forge, place traps, repair walls, control the fight with bombs and fortification.
Base stats: Health 350, movement slow, damage medium, range medium, attack speed slow.
Weapon: Hammer and crossbow, medium range, steady damage, slow fire rate.
Ability 1 Bomb. The engineer throws a bomb that explodes in an area, damaging all enemies and breaking shields. Cost 25 rune ore. Cooldown 30 seconds. Best used on a group at a gate.
Ability 2 Rune Trap. The engineer places a rune trap on a tile that explodes when an enemy steps on it. Cost 15 rune ore. Cooldown 20 seconds. Best used on a narrow approach.
Ability 3 Passive, Forge Master. The forge earns plus 5 rune ore per wave, mines earn plus 2 stone per wave, and workers repair 20 percent faster.
Fort bonus: Plus 5 rune ore per wave from the forge, plus 2 stone per wave from mines, plus 20 percent repair speed.
Unit bonus: Crossbowmen gain plus 15 percent damage, runesmiths gain plus 20 percent repair speed.
Building bonus: Forges and mines cost 10 percent less stone.
Preferred build: Economy and trap fort, with a forge and a mine early, rune traps on approaches, and a steady defence that lasts.
Weakness: Slow movement, low direct damage, weak alone, and needs guards and traps to kill enemies.

Similarities across factions, at a glance
1. Every faction has a Vanguard, a Striker and a Warden, with the same role, the same fighting style direction, and the same fort bonus direction.
2. Every hero has three abilities: one signature active, one utility active, and one passive fort bonus.
3. Every hero has a base health, movement, damage, range and attack speed, with Vanguard highest health and slowest movement, Striker highest damage and fastest movement, Warden lowest damage and strongest support.
4. Every hero gains experience, levels up at waves 3, 5, 7 and 9, and chooses one of two small upgrades at each level.
5. Every hero falls and revives at the keep, with a revival time that grows with wave number, up to 45 seconds, and revives with half health.
6. Every hero uses the faction resource from Section 2 and Section 3, morale for Humans, mana for Elves, rune ore for Dwarves, with the same cap of 100.
7. Every hero has a fort bonus, a unit bonus and a building bonus, so hero selection changes the fort build, not just the hero damage.

Differences across factions, at a glance
1. Humans are balanced. Their heroes are the most flexible, with no extreme strength and no extreme weakness. A Human Vanguard, Striker or Warden can all win a run, with a different build.
2. Elves are fast and fragile. Their heroes move fast, deal high ranged damage, and have low health. An Elf hero cannot make Elf walls tough, and an Elf hero dies quickly in melee.
3. Dwarves are slow and tough. Their heroes move slow, have high health, and deal high area damage. A Dwarf hero cannot make Dwarf units fast, and a Dwarf hero is slow to react to a second route.
4. Faction resources change how abilities feel. Morale is earned by good defence, mana is earned by kills with magic, rune ore is earned by killing orcs and by the forge. That changes when a hero can use abilities, not just what the abilities do.
5. Unique buildings change the hero. A Human shrine helps a Captain and a Marshal, an Elf grove helps a Warden and a Druid, a Dwarf forge helps a Shieldbearer and an Engineer. The hero and the faction building should be chosen together.

How hero selection changes the fort build
Vanguard heroes push a wall fort
1. Build a full wall ring early, with a reinforced gate.
2. Spend stone on walls, not on towers.
3. Train melee units, militia, spearmen or guards, to hold the gate with the hero.
4. Pick boons that boost wall health, repair speed or melee health.
5. Place the hero at the gate or at the weakest wall, and keep the hero there.
Striker heroes push a tower and archer fort
1. Build towers early, with archers manning them.
2. Spend wood and gold on towers and archers, not on a full wall ring.
3. Train ranged units, archers, crossbowmen or rangers, to kill from range.
4. Pick boons that boost tower damage, archer damage, range or loot gold.
5. Place the hero where the hero can roam, kill shamans and brutes first, and return to a tower when needed.
Warden heroes push an economy and support fort
1. Build a faction building early, shrine, grove or forge, plus farms and a trade post.
2. Spend wood and stone on income, not on a full wall ring at once.
3. Train a balanced army, with a mix of melee and ranged units, to hold while the hero supports.
4. Pick boons that boost income, worker speed, faction resource generation or training speed.
5. Place the hero near the keep or near a tower, where the hero can heal, repair and support, not at the front line alone.

Hero control in battle
Controls, from Section 1
The player controls one hero with WASD or click to move, mouse to aim, and abilities on keys 1, 2 and 3, or on screen buttons for touch. The hero moves in real time, not in turns, and the camera follows the hero in battle, with a free camera when the hero falls.
Camera and orders
In the build phase, the camera is top down and the player controls the whole fort, as in Section 1. In battle, the camera follows the hero, and the player can zoom out to see the whole fort for a few seconds, then zoom back to the hero. Other units follow simple orders: hold position, defend the keep, or follow the hero. The player sets an order with a key or a button, and the units follow it until the order changes. The hero is the only unit the player moves directly.
Hero movement and positioning
Vanguard heroes should stand still at a choke point, with soldiers behind them. Striker heroes should move constantly, to a target, then away, then to the next target. Warden heroes should stay near a tower or near the keep, where their support reaches the most soldiers. Positioning is a skill, and it should be taught in waves 1 to 3, with a short tutorial hint for each hero role.
Hero level ups in a run
At waves 3, 5, 7 and 9, after the wave is cleared, the hero levels up and the player chooses one of two upgrades. Examples: plus 50 health, plus 10 percent damage, minus 5 seconds cooldown on Ability 1, plus 10 percent fort bonus, plus 5 seconds revival time reduction, or plus 1 worker speed. The choice should be a build decision, like a boon, not a clear winner. A Vanguard hero should choose health or wall bonus, a Striker hero should choose damage or cooldown, a Warden hero should choose support or income.
Hero fall and revival
When a hero falls, the player loses direct control, the camera switches to a free camera, and the hero revives at the keep after 20 seconds at first, plus 5 seconds per wave, up to 45 seconds. The hero revives with half health. A hero fall in wave 2 is a setback, a hero fall in wave 9 is a serious risk, because the wave may end before the hero returns. The player should not be able to win a wave by letting the hero die and reviving at once, so revival time grows with wave number.

Hero unlocks between runs
First hero per faction
Captain for Humans, Ranger for Elves, Shieldbearer for Dwarves, available from the first run. These are the default heroes, and they are the easiest to learn for each faction.
Second hero per faction
Duelist for Humans, Warden for Elves, Slayer for Dwarves, unlock after reaching wave 5 in any run, or after spending 300 renown.
Third hero per faction
Marshal for Humans, Druid for Elves, Engineer for Dwarves, unlock after reaching wave 7 in any run, or after spending 500 renown.
These numbers are starting points for tuning. A player who wins a run should unlock at least one new hero, and a player who reaches wave 7 should unlock at least two new heroes across factions. Hero unlocks are permanent, and they are part of meta progression, as in Section 1.

Rewarding, challenging and replayable, by hero
Rewarding
1. Picking a hero should give a clear fort bonus at once, with a visible change, such as stronger walls, stronger towers or more income.
2. Using a hero ability at the right moment should turn a fight, with clear feedback, kills and loot.
3. Levelling up a hero should give a clear choice, with a visible improvement to the hero or to the fort.
4. Unlocking a new hero should feel like a new game, with a new fighting style and a new best build.
Challenging
1. A Vanguard hero is slow to react to a second route, so the player must defend both routes, not just one.
2. A Striker hero is fragile, so the player must keep the hero alive with walls and screens.
3. A Warden hero does low damage, so the player must build soldiers and towers to kill enemies.
4. A hero fall is a real setback, because the player loses direct control and the hero revives with half health.
Replayable
1. Nine heroes, three per faction, each with a different fighting style, fort bonus, unit bonus and building bonus.
2. The same faction plays differently with a different hero, such as Human Captain wall fort versus Human Duelist tower fort versus Human Marshal economy fort.
3. The same map plays differently with a different hero, because wall, tower and economy builds need different placements.
4. Hero level ups and boons stack into a distinct build each run, such as a Vanguard hero with wall boons, or a Striker hero with tower boons.
5. Unlocking heroes gives a reason to play another run, even after a win, to try a new hero.

Balance rules
1. No hero should win more than 55 percent of runs at the same skill level, and no hero should lose more than 45 percent, as in Section 2. If a hero wins more, nerf its fort bonus, not its whole hero.
2. No hero ability should win a wave alone. An ability should turn a fight, not end it. Cooldowns and faction resource costs should force a choice, as in Section 1.
3. Each hero should have at least two viable builds, and at least one viable build against each enemy type, as in Section 2.
4. A fort bonus should be about 15 to 25 percent, not 50 percent, so it pushes a build without making other builds useless.
5. A hero level up should give about a 10 percent improvement, not a 50 percent improvement, so level ups stack without breaking the game.

What is not in Section 5
Enemy types and how they counter each hero are in Section 6. Wave tables and which hero is best against which wave are in Section 7. Boons in detail, with hero specific boons, are in a later boons section. Tech and controls in detail, with WASD, mouse and touch, are in a later tech section. This section sets hero selection, hero control and hero abilities, so those later sections can refer back to a hero role or a specific hero without repeating them.

Open questions for Thomas
1. Hero names. Should the nine heroes have proper names and a short backstory, as asked in Section 2, or stay as archetypes, Captain, Duelist, Marshal, Warden, Ranger, Druid, Shieldbearer, Slayer and Engineer?
2. Hero unlocks. Is wave 5 for the second hero and wave 7 for the third hero right, or should all three heroes per faction be available from the first run?
3. Hero level ups. Is levelling up at waves 3, 5, 7 and 9 right, with a choice of two upgrades, or should level ups happen by experience from kills, with no fixed wave?
4. Hero fall. Is 20 seconds revival at first, plus 5 seconds per wave up to 45 seconds, right, or should revival be faster, such as 15 seconds, to make a fall less punishing?
5. Faction disadvantages. Should hero choice be able to soften a faction weakness a lot, such as an Elf Vanguard making Elf walls tougher, or only a little, so faction disadvantages stay clear?

Next section
Section 6 Enemies. Goblins, orcs, variants, shamans, sappers, brutes and bosses in detail, with health, damage, speed, AI, counters and how each enemy type counters each hero role.
