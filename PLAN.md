Defend Tomistan: Game Plan

Core idea
A horde is crossing the frontier, driven south by a star that should not be there. Hold your fort for ten nights, and if it stands, write home what you learned.

The Empire is old and its northern province, Tomistan, is held by a thin chain of forts along the river Vadra. A whole people, the Farthiuda, a goblin and orc confederation with wagons, herds and families, has crossed the river. They are not raiding. They are leaving something behind. Over the country they left hangs the Pale, a fixed white star that is never explained.

Each run you command a new fort in the invasion's path that has not yet fallen. You build by day and hold the walls by night, as a hero on the ground. If the fort stands through the last night, a dispatch rider carries what you learned about the invaders back to the capital. If it falls, its lamp goes out, and the next fort down the road sees it go dark. Knowledge about the invaders accumulates across runs only through victories.

Tone: the Gothic invasions of the late Roman Empire. A weary, dutiful, overstretched frontier faces a migrating people with Gothic-style names. High fantasy first, cosmic horror second.

The run
Dawn, Day, Night, repeated for 10 nights (7 in the MVP). A winning run takes 25 to 30 minutes; a typical loss takes 10 to 18.
1. Dawn. Loot tally, free repairs, the keep heals 50. Pick one draft (a boon on odd dawns, a blueprint on even dawns). Pick one of two threat cards for the coming night: they show its routes, enemies, modifier and reward.
2. Day. Untimed. Construction is instant, and live path lines show where the enemy will walk. Sound the Horn when ready.
3. Night. Every battle is at night. Control your hero directly while towers, traps and soldiers fight on their own. Use the tactical view at half speed, the minimap and breach alerts.
Keep HP carries across the whole run. Structures are intact, damaged or rubble. A one-time Last Stand can save a run. The final night brings the warlord Gaisawulfs the Unsleeping.

Factions (peoples of the Empire)
Humans, the Limitanei: balanced and forgiving; a Morale meter rewards holding the line. Hero: Tribune Calla Marro, Captain.
Elves, the Treaty Kin: fast and ranged; living walls regrow with mana. Hero: Saelith, Ranger.
Dwarves, the Fabricae: slow and tough; runes inscribed at dawn. Hero: Magister Fennick Burr, Engineer.
Six more heroes come after 1.0.

Economy
Wood, stone and gold, plus one faction resource. There is no food upkeep and no worker micromanagement: workers auto-assign. Placement of lumber camps and quarries matters, and the richest nodes sit outside the walls.

Maps and buildings
Seeded procedural maps where cliffs, water and forest leave 3 to 4 gaps to wall off, with 2 to 4 enemy routes. Core kit: keep, palisade and stone wall, gate, tower, spike trap, lumber camp, quarry, house, barracks, and the market in 1.0. Blueprints add buildings for the run, such as the hero-operated ballista, the fire tower and the outpost.

Enemies
Goblin Raiders, Bowmen and Sappers; Orc Shieldmen and Brutes; Listeners; Wolf Riders; Crowned elites. Bosses: Haimareiks the Wagon King and Gaisawulfs the Unsleeping. Enemies share flow fields weighted by wall HP, so they find the weakest point.

Roguelite layer
About 36 rule-changing boons with tags, Tier II upgrades and synergies; 10 blueprints; Pale Gifts, which are strong cards with a lasting cost; and a threat draft that lets you choose the next night. Meta progression buys variety, never raw stats: milestones, renown and charters. Dispatches move enemies through knowledge tiers (Rumour, Observed, Understood) that unlock information and counter boons. The Fort Ledger chronicles every run. The Watch, an ascension ladder, comes after 1.0.

Tech and art
HTML, JavaScript and Three.js, built with Vite. A deterministic fixed-step simulation is separated from rendering. It uses seeded randomness, flow-field pathing, instancing for everything that repeats, and a headless balance runner. The art direction is Lantern Diorama: a flat-shaded low-poly toy fort on a tabletop with warm lantern light against the cold star. It uses vertex colours, no textures, about 20 draw calls in the reference scene, and a target of 60 fps with 300 enemies on an integrated GPU.

Sections
1. docs/01-core-loop.md: run structure, phases, win and lose, onboarding, difficulty arc
2. docs/02-factions.md: factions, units, faction resources, heroes per faction
3. docs/03-resources-economy.md: resources, workers, income, costs, loot
4. docs/04-buildings.md: buildings, blueprints and the map
5. docs/05-hero-control.md: heroes, abilities, hero jobs, camera and controls
6. docs/06-enemies.md: enemies, AI, bosses, knowledge tiers
7. docs/07-waves.md: nights, budgets, threat draft, modifiers, events, merchant
8. docs/08-boons-events.md: boons, blueprints, Pale Gifts, synergies, meta progression, the Watch
9. docs/09-technical-plan.md: technical plan, architecture, performance budgets, roadmap
10. docs/10-narrative-and-theme.md: premise, the Pale, dispatches, the Ledger, naming, voice
11. docs/11-art-direction.md: art direction; reference prototype in art/prototype/

MVP and milestones
The MVP is roadmap slice S2 in Section 9. It has Humans, the Captain, 7 nights, 4 enemy types plus Crowned elites and Haimareiks, the core buildings, 12 boons and 3 blueprints, the threat draft, and a simple Ledger. Before any content work comes slice S1, the "find the fun" greybox, with a go/no-go playtest around week 2. About 18 weeks to 1.0 for one engineer.

Status
Plan written November 30 2026. Revised December 2026 into the current Sections 1 to 11. No code yet.
