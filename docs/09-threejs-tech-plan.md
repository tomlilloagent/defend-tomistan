Section 9 Three.js Tech Plan

Purpose
This section expands the tech plan from PLAN.md into a full design. It is docs only. No code is built here. It sets how the game from Sections 1 to 8 will be built in HTML, JavaScript and Three.js, with rendering, camera, controls, data, performance, file structure, save and the MVP scope, so a build can start without guessing what a system does or where it lives. It builds on the pushed sections only: Section 1 core loop, Section 2 factions, Section 3 resources, Section 4 buildings, Section 5 hero control and hero selection, Section 6 enemies, Section 7 waves, and Section 8 boons and events in docs/08-boons-events.md.

Design principles
1. One scene, one canvas, one game state. The whole run lives in a single Three.js scene on a single HTML canvas, with HTML and CSS panels for the HUD, build menu and wave timer. There is no second scene for battle, only a camera move.
2. Data first, rendering second. Game state lives in plain JavaScript objects, as in PLAN.md, with a clear split between data, rendering and input. A system should be testable from its data alone, without rendering a frame.
3. Readable before pretty. Low poly models built from boxes and simple shapes, with clear colours, so each faction, building and enemy is readable at a glance from the top down camera, as in Sections 2, 4 and 6. Pretty lighting comes after readability.
4. Performance is a design rule, not a later fix. Enemies are pooled meshes, not new objects each wave, as in PLAN.md. Pathfinding stays on a fixed grid. Shadows come only from the sun. If a feature would break the frame budget, it waits for a later milestone.
5. The MVP is small on purpose. One faction to start, Humans, one map type, five building types, three enemy types, ten waves, one hero, and a simple win and lose screen, as in PLAN.md. Elves, Dwarves, more waves, bosses, random events, boons, meta unlocks, sound and a nicer fort editor come after the loop plays.
6. Every earlier section should map to code in one place. If a rule lives in two places, it will drift. Boon numbers live in the boon data, wave tables live in the wave data, hero stats live in the hero data, and rendering reads those tables, it does not copy them.

Stack and setup
Use Three.js from a pinned version, loaded as a module, with no other 3D library. Use plain JavaScript, no framework, for the MVP, so the split between data, rendering and input stays visible. Use one HTML file for the shell, one CSS file for panels, and JavaScript modules for each system below. The game runs in a modern desktop browser first, with keyboard and mouse. Touch controls are a later milestone, not part of the MVP.
The page loads in three steps. First, the shell and the HUD panels load, with a loading note. Second, the data tables load, factions, heroes, buildings, enemies, waves, boons and events from Sections 2 to 8. Third, the scene builds from those tables, the map generates, and the start screen appears. If a data table fails to load, the game stops with a plain message naming the table, it does not start with missing numbers.

Map and grid
Keep the map at about 48 by 48 tiles for the MVP, as in PLAN.md. The fort area is a 12 by 12 tile area in the centre, as in Section 4. Buildings that must be inside the fort, such as houses, farms, barracks and faction buildings, can only be placed inside that area. Walls, gates and towers can be placed on the edge of that area. Traps can be placed outside the wall, up to 6 tiles from the fort area, on approach routes. Income buildings that need a node, such as lumber camps and quarries, can be placed outside the fort area, near the node, but they are then at risk if enemies reach them.
Each tile stores one value: terrain type, building or empty, blocked or open, and route or not. The grid is the single source of truth for placement and for pathfinding. Rendering reads the grid, it does not keep its own copy of where a building sits.
Map generation, per run, places the keep site in the centre, resource nodes at fixed distances, forest at the edge, stone nodes, open ground, and two or three approach routes from the map edge to the fort, as in Section 1. The same seed should give the same map, so a run can be replayed for testing. Generation runs once, before the first build phase, and the map is fixed for the run, as in Section 1.

Rendering
Use a single Three.js scene, as in PLAN.md. Use low poly models built from boxes and simple shapes, with flat colours and a small palette per faction, so Humans, Elves and Dwarves read differently at a glance. Use one material per colour where possible, shared across meshes, to keep draw calls low.
Lighting is simple. One directional sun light, with shadows only from the sun, as in PLAN.md. Add a soft ambient light so shaded tiles stay readable. Use fog for mood, as in PLAN.md, and for night and fog wave modifiers from Section 7, which reduce tower range by 15 percent at night and by 20 percent in fog. Do not add extra lights per building or per unit in the MVP.
Particles are bursts, not systems. Use simple particle bursts for hits, deaths and explosions, as in PLAN.md, with a small pooled particle set that reuses the same meshes. A hit shows a short burst at the target. A death shows a burst and the mesh returns to the pool. An explosion, such as a sapper from Section 6, shows a larger burst and a brief light flash, with no new light kept after the flash.
Models, per type, in the MVP: keep, house, farm, lumber camp, quarry, wall segment, gate, tower, trap, barracks, archery range, hero, goblin grunt, goblin archer, orc grunt, and the three boss and mini boss shapes from Section 6, Goblin King, Orc Shaman Chief and Warlord Grommash, built from the same low poly parts with a larger scale and a crown or banner so they read as bosses. Elves, Dwarves, living walls, rune traps, groves, forges and shrines are later models, added with their factions, not in the MVP.
Draw call and mesh budget, as tuning starting points: keep the scene under about 300 visible meshes in a normal wave, with enemies pooled to about 50 meshes at most, since wave 9 has about 40 enemies plus elites, as in Section 7. If the count rises above that, reuse meshes and hide the rest, do not create new ones during a wave.

Camera and controls
Use an angled perspective camera for the build phase, then a closer follow camera for the hero in battle, as in PLAN.md. The camera change is a smooth move over about one second when the horn sounds, not a cut, so the player keeps their place on the map.
Build phase camera: angled top down, centred on the fort, with pan by edge scroll or by arrow keys, zoom by mouse wheel, and a fixed tilt so walls and towers stay readable. The player can inspect a building or an approach route, as in Section 1, by clicking it, which shows its data in a side panel.
Battle phase camera: closer follow camera, centred on the hero, with the same pan and zoom limits, so the player can still see the gate and the nearest tower. When the hero falls, the camera switches to a free camera until the hero revives at the keep, as in Section 5, so the player never loses the whole fort view. Revival time is 20 seconds at first, plus 5 seconds per wave, up to a cap of 45 seconds, as in Section 5, and the hero revives with half health.
Hero control, as in Section 5: WASD or arrow keys to move, click to move as an alternative, mouse to aim, and two or three abilities on keys, with cooldowns shown in the HUD. Click to move uses the same grid pathfinding as other units. WASD should override click to move at once, so the player is never locked into a bad path. The hero can repair a wall, man a tower, or pick up drops, as in Section 1 and Section 5, by standing near the target and pressing the interact key.
Other units follow simple orders, hold position, defend the keep, or follow the hero, as in Section 1. The player sets the order per group in the HUD, not per soldier. Soldiers target the nearest enemy in range on their own.

Game state and data
Keep game state in plain JavaScript objects, as in PLAN.md, with a clear split between data, rendering and input. The state stores the run, the phase, the wave number, the timer, resources, workers, units, buildings, hero, enemies, boons, renown earned in the run, and the map grid. Rendering reads the state each frame and updates meshes. Input writes to the state through named actions, such as place building, assign worker, repair wall, use ability, choose boon, and never edits a mesh directly.
Data tables, one per system, loaded at start: factions from Section 2, heroes from Section 5, resources and costs from Section 3, buildings from Section 4, enemies from Section 6, waves from Section 7, boons and events from Section 8, and renown from Section 8. A table entry contains numbers only, with no rendering code. For example, a tower entry lists cost, health, damage, range and reload, and the renderer builds the tower mesh from those numbers.
Phases, as in Section 1: build, battle, aftermath, victory, defeat. The phase is one value in the state. The build timer is 60 to 90 seconds at first, then 45 to 60 seconds later, as in Section 1. The timer cannot be paused in normal mode, as in Section 1. A relaxed mode can be added later as an option, with no meta rewards. When the timer ends, the horn sounds, the camera moves, and the wave spawns.
Save data, between runs: renown total, hero unlocks, starting bonus unlocks, best wave reached, runs won, and settings. Save to local storage, with a version number on the save. If the save version does not match the game version, the game keeps renown and unlocks where it can, and resets the rest with a plain note, it does not crash. No run state is saved mid run in the MVP. A run that is closed mid wave is lost, as in the permadeath rule in Section 1.

Systems, how each earlier section maps to code
Resources and economy, Section 3: a resource module tracks wood, stone, food, gold and the faction resource, morale for Humans, mana for Elves, rune ore for Dwarves. Income ticks at the end of each wave, from farms, lumber camps, quarries, trade posts and nodes, with the payback rule from Section 3, a farm, lumber camp or quarry should pay back in two to three waves. Worker assignment is a grid job list, with a worker cap of 12, as in Section 3, and a soldier cap from Section 4. The merchant trade from Section 3 and Section 8 reads the same price table.
Buildings, Section 4: a building module stores placement rules, costs, health, footprint, build time, upgrade paths and repair costs. Placement checks the grid, the fort area, the cost and the cap, in that order, and rejects with a plain reason shown in the HUD, such as not enough stone, or outside the fort area. Repair is a worker job, with the repair speed from Section 4 and the Vanguard bonus from Section 5.
Hero, Section 5: a hero module stores the nine heroes, three per faction, in Vanguard, Striker and Warden roles, with base stats, weapon, three abilities, fort bonus, unit bonus and building bonus. Ability 1 is a signature active ability, Ability 2 is a utility active ability, Ability 3 is a passive fort bonus that is always on. Hero level ups happen at waves 3, 5, 7 and 9, with a choice of 1 of 2 upgrades, as in Section 5 and Section 7. Hero level resets at the end of a run, like boons and gold.
Enemies and AI, Section 6: an enemy module stores goblin and orc types, with health, damage, speed, abilities and loot, and the three bosses. Enemy health grows by 10 percent per wave and damage by 5 percent per wave, as in Sections 6 and 7. AI uses A star on the grid, as in PLAN.md, with walls as blocked tiles and gates as choke points. Enemies target the weakest wall or gate, then switch to the keep when inside, as in Section 6. Sappers explode on walls, shamans heal, brutes hit gates, wolf riders slip past a gate, and berserkers gain damage when their health falls below half, all as in Section 6.
Waves, Section 7: a wave module stores the wave table for waves 1 to 10, with enemy counts, spawn timing, approach routes, modifiers, loot and aftermath. Enemies spawn in groups, with a delay between groups, as in Section 7, from 6 enemies in wave 1 to about 40 enemies in wave 9, plus a boss in wave 10. A group spawns at a map edge, with a warning, such as a red arrow on the map edge, 3 seconds before it spawns, as in Section 7. Wave modifiers are night, fog and rain, with the effects from Section 7.
Boons and events, Section 8 in docs/08-boons-events.md: a boon module stores the boon pool, with rarity weights common 60 percent, rare 30 percent, epic 10 percent, as in Section 7 and Section 8, and the draft rule, 1 of 3 random boons after each wave from 1 to 9, with boss boons after waves 5 and 7. An event module lists the merchant, wandering hero, damaged wall, extra workers, lost scout, abandoned cart, wounded soldier and goblin spy from Section 8, with a 25 percent chance after waves 4 to 9, as in Section 7. Every event offers at least two options, including refusing, as in Section 8.
Renown and meta progression, Sections 1, 5 and 8: a meta module stores renown earning, 10 renown per wave cleared, 50 for a win, 20 for a mini boss, 50 for the wave 10 boss, and 5 to 10 from events, as in Section 8, and renown spending, second hero 300 renown or reach wave 5, third hero 500 renown or reach wave 7, starting wood and stone 200 renown, plus 1 worker 300 renown, plus 10 percent wall health 400 renown, as in Sections 5 and 8. A fully unlocked player should start about 20 percent stronger, not twice as strong, as in Section 1.
Victory and defeat, Sections 1 and 7: a run end module shows a victory screen when Warlord Grommash dies in wave 10, with score, time, wave count, renown earned, and a choice to play again with a new hero or a new faction, and a defeat screen when the keep falls, with the same summary at a lower renown rate, as in Section 1. Endless mode after wave 10 is an open question from Section 7, not in the MVP. If it is added later, waves continue with the same scaling, health up 10 percent per wave and damage up 5 percent per wave, and epic hero boons from Section 8 apply to the endless waves.

HUD and panels
Use one HTML canvas for the 3D view, plus HTML and CSS panels for the HUD, build menu and wave timer, as in PLAN.md. The HUD shows resources, worker count, soldier count, wave number, build timer or battle status, hero health, hero abilities with cooldowns, and faction resource. The build menu shows buildings that can be placed, with cost and a plain reason when a building cannot be placed. The wave preview shows enemy types, counts and approach routes, as in Section 7, with a full preview or a partial preview as decided in the open questions below.
Aftermath panels show loot, repairs, the boon draft with 1 of 3 boons, each with name, one sentence effect and rarity colour, common grey, rare blue, epic purple, as in Section 8, and the event panel when an event triggers, with name, one sentence story and a choice of 2 or 3 options, each with a clear cost and a clear reward, as in Section 8. The hero level up panel, at waves 3, 5, 7 and 9, shows a choice of 1 of 2 upgrades, before the boon draft, as in Section 8. All panels are readable in seconds, with large click targets, and they pause the build timer while open in aftermath only, never during battle.
Sound is a later milestone, not in the MVP, except for a simple horn at wave start and a short click on placement, if they can be added with plain audio files and no new library. Full sound, music and voice are out of scope for Section 9.

Performance and testing
Frame budget, as a tuning starting point: 60 frames per second on a normal desktop browser, with the scene above, in a wave with about 40 enemies. If the frame rate falls below 30 for more than a few seconds, the game lowers particle counts and shadow quality first, before it lowers enemy counts, so a wave stays fair.
Pathfinding budget: A star runs on the 48 by 48 grid only, with walls as blocked tiles and gates as choke points, as in PLAN.md. Enemies repath only when a wall or gate changes, or every few seconds, not every frame. A new enemy that spawns uses the same cached route as the group it spawns with, where possible.
Testing, without a test framework in the MVP: a debug mode, turned on by a key, that shows the grid, the approach routes, the enemy paths, the frame rate, the mesh count and the draw call count, and that lets the tester jump to a wave, give resources, or clear a wave, so balance can be checked without playing a full 45 to 60 minute run each time. The debug mode is off by default and is not shown on the start screen.
Balance checks, from earlier sections: wave 1 should be winnable by any hero, any faction and any fort, with no boons, as in Section 7. Wave 5 should be winnable with a wall ring or a tower cluster, with 1 or 2 boons. Wave 10 should be winnable with a full fort, 3 or 4 boons, a hero at level 4 and a balanced army. No wave should be winnable by a hero alone, with no walls, no towers and no soldiers, as in Section 7. A failed run should usually end in waves 4 to 7, not in wave 1 or wave 10, as in Section 7.

File structure
Proposed structure, for the MVP, with one file per system so a later section can point to a file by name:
index.html, the shell, the canvas, and the HUD panels.
styles.css, all panel, menu and HUD styles.
main.js, start, phase changes, and the game loop.
data/factions.js, data/heroes.js, data/buildings.js, data/enemies.js, data/waves.js, data/boons.js, data/events.js, data/renown.js, the tables from Sections 2 to 8.
state.js, the run state, resources, workers, units, buildings, hero, enemies, boons and grid.
map.js, map generation, grid, placement checks and approach routes.
render.js, the Three.js scene, models, lighting, fog, particles and camera moves.
input.js, keyboard, mouse, click to move, camera pan and zoom, and HUD actions.
ai.js, A star pathfinding, enemy targeting, spawn groups and boss behaviour.
waves.js, wave spawn timing, modifiers, loot and aftermath.
boons.js, boon draft, stacking, caps and boss boons.
events.js, event chance, event choices and merchant stock.
meta.js, renown earning and spending, hero unlocks and save to local storage.
ui.js, HUD, build menu, wave preview, aftermath, boon draft, event panel, level up panel, victory and defeat screens.
debug.js, the debug mode above, off by default.
A file should not import a file that imports it back. Data files import nothing. State imports data only. Render imports state only. Input imports state only. AI imports state and map only. That rule keeps the split from PLAN.md honest.

Milestones, in order, from PLAN.md
1. Grid, camera, placement and resources working, no enemies yet. The player can generate a map, place the five MVP buildings, assign workers, gather resources, and see the HUD update.
2. Hero movement, combat and one enemy type. The hero moves, aims, uses Ability 1, and fights goblin grunts, with A star pathfinding and pooled meshes.
3. Waves, build phase timer and win and lose flow. Waves 1 to 10 spawn in groups, the build timer runs, the keep falling ends the run, and Warlord Grommash dying wins it.
4. Factions, boons, events and meta progression. Elves and Dwarves, the full boon list, the full event list, renown, hero unlocks and starting bonuses, as in Sections 2, 5 and 8.
5. Polish: particles, sound, UI, save and balance. Particle bursts, horn and click sounds, panel polish, save versioning, and tuning one number at a time from playtesting, as in Section 3.
Each milestone should be playable on its own, with a simple win and lose screen, before the next milestone starts. Do not add a new faction or a new enemy type until the loop from the last milestone plays cleanly.

What is not in Section 9
Art in full, with final models, textures and animations, is a later art section, not in Section 9. Sound in full, with music, is a later milestone, not in Section 9. Touch controls, multiplayer, and a level editor are out of scope for the MVP and for Section 9. Meta progression in full, with renown costs, hero unlocks and the victory and defeat screens, was set in Sections 1, 5 and 8 and is summarised here for code, it is not redesigned here. If a later section changes a number, such as a boon effect or a wave count, the data table changes, and this section does not need to change.

Rewarding, challenging and replayable, by tech
Rewarding
1. A building placed should appear at once, with a clear shape and colour, so the player sees the fort grow.
2. A wave cleared should give loot, a boon choice and a hero level up where due, with clear feedback in the HUD, as in Section 7.
3. A run won should give a victory screen with score, time, wave count and renown, as in Section 7, and a new unlock where due.
Challenging
1. The build timer should be visible at all times, with a sound or a colour change in the last 10 seconds, so the pressure from Section 1 is felt.
2. The wave preview should be readable before the wave starts, so the player can build for that wave, as in Section 7.
3. A hero fall should be felt at once, with the camera moving to free view and the HUD showing the revival timer, as in Section 5.
Replayable
1. A fresh map each run, with a seed, so the same wave comes from a different direction each run, as in Section 7.
2. Random boons and random events, drawn from the data tables, so no two runs play the same, as in Section 8.
3. Three factions and nine heroes, once Milestone 4 is done, so a new hero changes the best fort build, as in Section 5.

Open questions for Thomas
1. Wave preview. Should the player see a full wave preview in the build phase, with enemy types, counts and approach routes, as in Section 7, or only a partial preview, such as enemy types but not counts?
2. Touch controls. Should the MVP stay desktop keyboard and mouse only, or should touch be added in Milestone 2, with tap to move and on screen ability buttons?
3. Debug mode. Is a debug mode with wave jump and resource gifts right for testing, or should testing use only normal play, with no shortcuts?
4. Save scope. Should the save hold renown, unlocks, best wave and settings only, as above, or should it also hold a mid run save, so a run can be paused and resumed later?
5. Endless mode. Should a run end at wave 10 with a boss, as in Section 1, or should there be an endless mode after wave 10, with a score, as asked in Section 7? If endless, should it be in Milestone 3 or in a later milestone?
6. Sound. Should the MVP include only a horn and a click, as above, or no sound at all until Milestone 5?

Next section
Section 10 Meta Progression and Run End, if Thomas wants it as its own section, or Section 10 Art and Sound, if the tech plan is the last design section. Renown earning and spending, hero unlocks, starting bonuses, the victory screen, the defeat screen, and endless mode after wave 10 were set in Sections 1, 5 and 8 and are summarised here, so a separate Section 10 should only be written if Thomas wants them expanded beyond those sections. If no further section is needed, the design set is complete at Section 9, and the next step is Milestone 1, grid, camera, placement and resources.
