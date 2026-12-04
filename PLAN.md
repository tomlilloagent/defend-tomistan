Fort Roguelike Strategy Game Plan

Core idea
You pick Humans, Elves or Dwarves, then you survive a run of waves. Each run is a fresh procedurally generated map, a fresh fort layout, and a fresh set of random boons and events. If your keep falls, the run ends. Between runs you keep a small amount of meta progression, like unlocked buildings, starting resources and faction perks, so the next run starts a little stronger.

The loop
1. Build phase. You control the whole fort from a top down camera. Place buildings, assign workers, gather resources, repair walls and set traps.
2. Battle phase. A horn sounds, the wave spawns at the map edge, and you drop into direct control of your hero on the ground.
3. Aftermath. Loot, repair, spend gold on upgrades, choose one of three random boons, then start the next build phase with a shorter timer and a harder wave.

Factions
Humans are balanced. Cheap walls and farms, solid archers and knights, and a fast repair bonus.
Elves are fast and ranged. Strong archers, magic, and living wood defences that regrow, but fragile walls and slow stone income.
Dwarves are slow and tough. Excellent stone, deep mines, heavy infantry and rune traps, with slow movement and expensive food.

Resources and economy
Wood, stone, food and gold are the core four. Add a faction resource: Humans use morale, Elves use mana, Dwarves use rune ore. Workers gather from nodes on the map. Farms and mines are buildings, not just nodes, so placement matters. Food feeds workers and soldiers. Gold comes from killing enemies, selling loot and trade posts.

Buildings
Keep, the heart of the fort. If it falls, the run ends.
Houses, raise your worker and soldier cap.
Farm, lumber camp and quarry, steady income.
Barracks and archery range, train units that fight on their own during battle.
Wall, gate, tower and trap, your main defence layer. Towers can be manned by your hero for a damage bonus.
Workshop and shrine, grove or forge, faction specific upgrades.

Hero control in battle
You control one hero with WASD or click to move, mouse to aim, and two or three abilities on cooldown. Examples: Human captain rally, Elf ranger volley, Dwarf engineer bomb. Your other units follow simple orders: hold position, defend the keep, or follow the hero. The hero can repair a wall, man a tower, or pick up drops. When the hero falls, you switch to a free camera until the hero revives at the keep after a delay, so you never lose the whole fort view.

Enemies
Goblins are fast, weak and numerous. They swarm walls, climb over damaged sections and target farms.
Orcs are slow, tough and hit hard. They bring battering rams, shields and brutes that target gates.
Add variants: goblin sappers who explode, orc shamans who heal, and a boss every five waves, like a troll or war chief. Enemy AI uses simple pathfinding to the weakest wall or gate, then switches to the keep when inside.

Waves and roguelike spice
Each wave gets a random modifier: night attack, fog, double goblins, armoured orcs, or a calm wave with extra resources. Between waves you pick a boon: stronger arrows, cheaper walls, faster hero, extra worker, and so on. Random events can help or hurt: a travelling merchant, a wounded scout who joins you, a goblin scout party, or a storm that slows gathering.

Three.js tech plan
Use Three.js with a single scene, low poly models built from boxes and simple shapes, and a fixed grid for building placement. Use an angled perspective camera for the build phase, then a closer follow camera for the hero in battle. Keep the map to about 48 by 48 tiles for the MVP so pathfinding stays fast.
Use A star on the grid for enemies and units, with walls as blocked tiles and gates as choke points. Keep enemies as pooled meshes, not new objects each wave, to keep performance smooth. Add simple lighting, shadows only from the sun, fog for mood, and particle bursts for hits, deaths and explosions. Use one HTML canvas for the 3D view, plus HTML and CSS panels for the HUD, build menu and wave timer. Keep game state in plain JavaScript objects, with a clear split between data, rendering and input, so all the systems stay easy to test and expand.

MVP scope
One faction to start, Humans, one map type, five building types, three enemy types, ten waves, one hero, and a simple win and lose screen. That gives a playable loop without building everything at once.
Then add Elves and Dwarves, more waves and bosses, random events, boons, meta unlocks, sound, and a nicer fort editor with rotation, upgrade paths and wall dragging.

Milestones
1. Grid, camera, placement and resources working, no enemies yet.
2. Hero movement, combat and one enemy type.
3. Waves, build phase timer and win and lose flow.
4. Factions, boons, events and meta progression.
5. Polish: particles, sound, UI, save and balance.

Status
Plan written November 30 2026. Repo and code to follow.
December 4 2026: pre-production review completed. See docs/review/README.md. The review changes several decisions in this plan (run structure, build timer, economy, boons, maps, MVP scope), and docs/tech/TECHNICAL-PLAN.md supersedes the Three.js tech plan above.
