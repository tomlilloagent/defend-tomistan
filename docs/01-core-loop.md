Section 1 Core Idea and Run Loop

Purpose
This section expands the core idea and the loop from PLAN.md into a full design for one run. It is docs only. No code is built here. Later sections expand factions, resources, buildings, hero control, enemies, waves, tech and milestones in the same way.

The fantasy in one sentence
You are the leader of a small fort on the edge of wild land, and every night something hungry comes out of the trees to test the walls you built that day. On a clear night a pale star watches it come, a star that should not be there, and nobody in the fort will say why. See Section 10 for The Pale.

Design lenses
Use three lenses for every choice in this section. Rewarding means the player can see and feel progress inside a run and across runs. Challenging means the player must make real tradeoffs under pressure, with no safe choice that works every time. Replayable means no two runs play the same, and a failed run still teaches something useful for the next run.

A run at a glance
1. Choose a faction. Humans, Elves or Dwarves. This sets your starting buildings, your hero, your faction resource and your early strengths and weaknesses.
2. See a fresh map. A procedurally generated map with a keep site, resource nodes, forest, stone, open ground and two or three approach routes for enemies.
3. Build phase. You control the whole fort from a top down camera. You place buildings, assign workers, gather resources, repair walls and set traps.
4. Battle phase. A horn sounds, then a silence, then a whisper that stops when the player turns, the wave spawns at the map edge, and you drop into direct control of your hero on the ground.
5. Aftermath. You loot, repair, spend gold, choose a boon, and prepare for the next wave.
6. Repeat steps 3 to 5 with a shorter build timer and a harder wave, until wave 10, a boss wave, or the keep falls.
7. Run ends. Victory at wave 10 gives a run summary, rewards and unlocks. Defeat when the keep falls gives a run summary, rewards at a lower rate, and unlocks at a slower rate.

Run length target
A full run should take 45 to 60 minutes. A failed run should usually last 15 to 30 minutes, long enough to learn a build and see new enemies, short enough to start again without frustration. A single build phase should take 60 to 90 seconds at first, then 45 to 60 seconds later, so the pace rises as the player gets faster and the waves get harder.

Build phase in detail
Goal
Turn the resources you have into a fort that can survive the next wave, and set up income for the waves after that.

What the player can do
1. Place a building on a free grid tile, if the cost is paid and the tile is inside the fort area.
2. Assign a worker to a farm, lumber camp, quarry or mine, or move a worker to a new job.
3. Repair a damaged wall, gate or tower, if wood or stone is available.
4. Place a trap on a tile outside the wall, if the trap is unlocked and the cost is paid.
5. Queue a unit at the barracks or archery range, if the cost is paid and the cap is not reached.
6. Spend gold on a small upgrade, such as stronger arrows or faster repairs.
7. Move the camera, inspect a building or an approach route, and plan where the next wave is likely to come from.

What the player cannot do
1. Move the hero in direct control. The hero is at the keep during the build phase.
2. Fight enemies. No enemies are on the map during the build phase, except for a scout event if that event is drawn.
3. Change the map. The map is fixed for the run once it is generated.
4. Pause the timer in the normal mode. The timer is the main pressure in this phase. A relaxed mode can be added later as an option, with no meta rewards.

Why the timer matters
The timer makes the build phase challenging instead of a free planning pause. It forces a choice between income and defence, between repair and expansion, and between a safe wall and a risky trap. It also keeps the run moving, so the player is always one decision away from the next fight.

Rewarding build choices
1. Every building placed should change the fort in a visible way, with a clear effect on the next wave.
2. Income buildings should pay back within two or three waves, so the player feels the investment.
3. A completed wall ring should give a clear moment of safety, with a sound and a visual change, before the horn sounds.
4. Repairs should be cheap in the early waves, so a damaged fort is not a lost run, and more costly later, so neglect has a price.

Challenging build choices
1. Wood, stone and food are all scarce at the start. You cannot build everything you want in wave 1.
2. Walls are strong but slow to build and costly in stone. Traps are cheap but one use only. Towers are strong but need a worker and gold to man.
3. Farms need open ground inside the fort. Mines need stone nodes. Lumber needs forest at the edge. Placement is a tradeoff, not a free choice.
4. The approach routes are not all equal. One route is short and steep, one is long and open, one is narrow. You must guess where the next wave will come from, and you will sometimes guess wrong.

Battle phase in detail
Goal
Survive the wave, protect the keep, and keep as many workers and soldiers alive as you can.

How a wave starts
1. The horn sounds and the build timer ends.
2. The camera moves to the hero at the keep.
3. Enemy markers appear at the map edge on the approach routes for this wave.
4. Enemies spawn in groups over 10 to 20 seconds, not all at once, so the player can react to the first group and then to the next.

How a wave ends
1. All enemies in the wave are dead or have fled, and the keep still stands.
2. The hero returns to the keep, or stays where the player left the hero, and the aftermath phase begins.
3. If the keep falls at any point, the run ends at once, even if enemies remain.

Hero role in battle
The hero is the strongest single unit you control, but the hero is not the whole army. The hero can kill a small group alone, rescue a wall section, man a tower for a damage bonus, repair a wall in an emergency, and pick up loot drops. The hero cannot be everywhere at once, and if the hero falls, the player loses direct control until the hero revives at the keep. That tradeoff is the core of the battle phase: where you put the hero matters more than how strong the hero is.

Other units in battle
Soldiers and archers follow simple orders: hold position, defend the keep, or follow the hero. They fight on their own, they target the nearest enemy in range, and they fall back to the keep if their post is destroyed. The player does not control each soldier, only the hero and the orders. This keeps battle readable and keeps the hero as the focus.

Rewarding battle moments
1. A wall that holds against a swarm should feel like a win, with clear feedback, kills, loot and a short calm after the wave.
2. A hero ability used at the right moment should turn a fight, not just add damage.
3. Loot drops should be visible on the ground, with gold, food or a rare item, so the player has a reason to move the hero after the fight.
4. A wave cleared with no wall damage should give a small bonus, such as extra gold or a free repair, so careful defence is rewarded.

Challenging battle moments
1. Enemies target the weakest wall or gate, not the strongest tower, so a thin spot is punished.
2. Goblins swarm and climb damaged walls, orcs hit gates hard, and sappers explode on walls. Each type needs a different answer.
3. The hero has two or three abilities on cooldown, not unlimited power. Using an ability early leaves the player exposed later in the wave.
4. Night and fog modifiers reduce vision and range, so the player must listen for the horn and watch the markers, not just the screen.

Aftermath in detail
Goal
Recover, learn what worked, and make one clear choice that shapes the next wave.

What happens in aftermath
1. Loot is collected automatically, plus any drops the hero picked up.
2. The player sees a short summary: enemies killed, wall damage, workers lost, gold earned, and time survived.
3. The player can repair walls, gates and towers at a discount in this phase.
4. The player chooses one of three random boons. Examples: stronger arrows, cheaper walls, faster hero, extra worker, stronger traps, or a new unit type.
5. A random event may appear. Examples: a travelling merchant, a wounded scout who joins you, a goblin scout party, or a storm that slows gathering.
6. The next build phase begins, with a shorter timer and a preview of the next wave size and type.

Why three boons, not one
Three choices give the player agency without overwhelming the player. Each boon should be useful in a different way, so the choice is a build decision, not a clear winner. One boon should favour defence, one should favour economy, and one should favour the hero, when possible. Over a run, boons stack into a distinct build, such as an archer fort, a trap fort, or a hero focused fort.

Run arc and difficulty curve
Waves 1 to 3, learning
Small goblin groups, one approach route, generous build time, cheap repairs. The player learns placement, worker assignment and hero control. A new player should usually clear wave 3.
Waves 4 to 6, pressure
Larger groups, two approach routes, orc brutes appear, traps and towers matter more. Build time shortens. The player must choose a build direction and stick to it.
Waves 7 to 9, strain
Mixed goblin and orc waves, shamans and sappers appear, night or fog modifiers appear, resources are tight. The player must use hero abilities well and repair in aftermath, not during battle.
Wave 10, boss
A troll or war chief, plus a supporting wave, on the hardest approach. This is the run win condition. Victory should feel earned, not inevitable, and should take a good build plus good hero play.

Difficulty rules
1. Enemy count and health rise each wave, but enemy damage rises more slowly, so waves feel bigger without becoming instantly lethal.
2. New enemy types are introduced one at a time, with a short preview, so the player can learn each type before it is mixed with others.
3. A wave should be hard enough that a careless fort can fall, but not so hard that a careful fort falls for reasons the player cannot see.
4. If the player clears a wave with no damage, the next wave should be a little harder than the normal curve, to keep pressure on strong runs. If the player barely survives, the next wave should stay on the normal curve, not spike.

Death, victory and meta progression
Permadeath
If the keep falls, the run ends. The fort, workers, soldiers, buildings, boons and gold from that run are lost. The hero does not carry items into the next run. This is the roguelike core, and it is what makes each run matter.

What carries across runs
1. Unlocks. New buildings, new hero abilities, new boons and new factions, earned by reaching wave milestones or by spending meta currency.
2. Starting bonuses. A small amount of starting wood, stone or gold, or a starting worker, earned by total waves survived.
3. Knowledge. The player learns maps, enemy types, boon combinations and build orders. This is the most important carryover, and the design should support it with a run summary and a simple bestiary.

Meta currency
Call it renown for now. You earn renown for waves survived, enemies killed, bosses beaten and runs won. You spend renown between runs on permanent unlocks, not on power that makes the game trivial. A good rule is that a fully unlocked player should be about 20 percent stronger at the start of a run than a new player, not twice as strong. The challenge should stay in the run, not disappear with unlocks.

Why this is replayable
1. Fresh map each run. Different resource nodes, different approach routes, different fort site.
2. Random boons and events. Different builds each run, with different strengths and gaps.
3. Random wave modifiers. Night, fog, double goblins, armoured orcs, calm resource waves.
4. Three factions. Each faction changes the early game, the hero, the buildings and the best build.
5. Player choice. Wall fort, tower fort, trap fort, hero fort, economy fort. Each choice should be viable, with a different risk.
6. Short runs. A failed run is a lesson, not a loss of hours, so the player is willing to try a new build at once.

What is not in Section 1
Factions in detail, resources in detail, buildings in detail, hero abilities in detail, enemy types in detail, wave tables in detail, and tech in detail are in later sections. This section sets the run, the phases and the difficulty arc, so those later sections can refer back to it without repeating it.

Open questions for Thomas
1. Run length. Is 45 to 60 minutes right, or should a full run be shorter, such as 30 minutes?
2. Build timer. Should the build phase timer be fixed, or should the player be able to end it early and start the wave when ready?
3. Meta progression. Is renown as a currency right, or should unlocks be earned only by reaching wave milestones, with no currency?
4. Difficulty. Should there be an easy, normal and hard mode, or one mode with the curve above?
5. Win condition. Is wave 10 with a boss the right end, or should a run be endless with a score, after wave 10?

Next section
Section 2 Factions. Humans, Elves and Dwarves in detail, with starting bonuses, hero, buildings, units, strengths, weaknesses and best builds.
