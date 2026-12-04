# Design Digest: Fort Roguelike ("defend-tomistan")

Shared base context for reviewers. Faithful summary of README.md, PLAN.md and docs/01–10 as of commit e56ff75. No design opinions; problems are flagged only in §12. All numbers are labelled "tuning starting points" in the sources unless noted. Owner/decision-maker named in docs: "Thomas". Plan dated Nov 30 2026; theme overlay Dec 1 2026.

## 0. PLAN.md / README.md (baseline)
- Browser roguelike fort defence in HTML/JS/Three.js. Working title "Fort Roguelike"; no other game title exists.
- Loop: **Build** (top-down, place/assign/repair/trap) → **Battle** (horn, wave spawns at map edge, player directly controls one hero) → **Aftermath** (loot, repair, spend gold, pick 1 of 3 boons) → next build with shorter timer + harder wave. Keep falls = run over. Small meta progression between runs.
- Factions: Humans (balanced), Elves (fast/ranged, fragile walls, slow stone), Dwarves (slow/tough, stone, rune traps, expensive food). Faction resources: morale / mana / rune ore.
- PLAN-level enemies: goblins, orcs; variants goblin sappers, orc shamans; orcs bring "battering rams, shields and brutes"; "a boss every five waves, like a troll or war chief". AI paths "to the weakest wall or gate", then the keep.
- PLAN modifiers: night, fog, double goblins, armoured orcs, calm wave (+resources). PLAN events: travelling merchant, wounded scout who joins, goblin scout party, storm slowing gathering.
- Tech: see §11 (PLAN fixes ~48×48 map, A*, pooled meshes, sun-only shadows, one canvas + HTML HUD).
- **MVP:** Humans only, 1 map type, 5 building types, 3 enemy types, 10 waves, 1 hero, simple win/lose. Then Elves/Dwarves, more waves/bosses, events, boons, meta, sound, fort editor (rotation, upgrade paths, wall dragging).
- Milestones: (1) grid/camera/placement/resources; (2) hero movement, combat, 1 enemy; (3) waves, build timer, win/lose; (4) factions, boons, events, meta; (5) polish: particles, sound, UI, save, balance.

## 1. Core Loop (docs/01-core-loop.md)
- Run: pick faction → procedural map (keep site, nodes, forest, stone, open ground, **2–3 approach routes**: one short/steep, one long/open, one narrow) → Build → Battle → Aftermath → repeat to **wave 10 (boss = win)** or keep falls.
- **Run length:** full run 45–60 min; failed run 15–30 min. **Build timer:** 60–90 s early, 45–60 s later; cannot pause in normal mode (relaxed mode later, no meta rewards).
- Build actions: place building (inside fort area), assign/move workers, repair (wood/stone), place traps outside wall, queue units (cost + cap), buy small gold upgrades, inspect. Cannot: move hero (hero sits at keep), fight (except scout event), change map.
- Battle: horn → camera to hero → markers at edge → enemies spawn in groups **over 10–20 s**. Ends when all enemies dead/fled. Keep falling ends run instantly.
- Hero: strongest unit; can kill small groups, man tower (damage bonus), emergency repair, pick up loot. On death → loses control until revive at keep. Soldiers: orders hold / defend keep / follow hero; auto-target nearest; fall back to keep if post destroyed.
- Loot visible on ground ("a reason to move the hero"); flawless (no wall damage) wave → small bonus; completed ring → safety sound/visual.
- Aftermath: auto-collect loot + hero pickups; summary (kills, wall dmg, workers lost, gold, time); **discounted repairs**; choose 1 of 3 boons (ideally 1 defence / 1 economy / 1 hero); random event possible; preview of next wave.
- Arc: W1–3 learning (small goblin groups, **1 route**); W4–6 pressure (**2 routes**, orc brutes); W7–9 strain (mixed, **shamans and sappers appear**, night/fog); W10 boss ("troll or war chief") on hardest approach.
- Difficulty rules: count + HP rise per wave, damage rises slower; new enemy types **introduced one at a time** with preview; flawless clear → next wave slightly harder than curve.
- Permadeath: lose fort, units, boons, gold, hero items. Carryover: unlocks (buildings, abilities, boons, factions), small starting bonuses, knowledge (run summary + bestiary).
- Meta currency **renown** (proposal): earned from waves survived, **enemies killed**, bosses, wins. Fully unlocked player ≈ **+20%** stronger at run start, not 2×.
- Open Qs: 30-min run?, end build early?, renown vs milestones, difficulty modes, endless after W10.

## 2. Factions (docs/02-factions.md)
- Shared skeleton: keep (same HP), hero w/ 3 abilities, 2 core units (melee+ranged), 1 special unit (unlocked **wave 4 or by boon**), faction resource (cap **100**), unique building, unique defence, starting loadout, best + risky builds.
- Unlocks: Humans from run 1; **Elves: reach W5 or 300 renown; Dwarves: reach W7 or 500 renown.**
- Faction resource spent on hero abilities, faction building, and (per this doc) training: morale→knights, mana→rangers, rune ore→guards.

| | Humans | Elves | Dwarves |
|---|---|---|---|
| Start | 4 workers, 2 militia, farm | 3 workers, 2 archers, grove | 3 workers, 2 guards, mine |
| Wood/Stone/Food/Gold/FR | 120/100/80/50/20 morale | 140/60/70/50/20 mana | 80/140/60/60/20 rune ore |
| Melee core | Militia 20F/10G | Spearman 30F/20G | Guard 50F/40G |
| Ranged core | Archer 30F/20G | Archer (better) 40F/30G | Crossbowman 40F/30G |
| Special | Knight 60F/50G | Ranger 70F/60G | Runesmith 60F/50G (repairs, buffs guards, small trap) |
| Unique bldg | Shrine 80W/40S: +5 morale/wave, heals soldiers near keep | Grove 100W/20S: +5 mana/wave, heals nearby living walls | Forge 60W/100S: +5 rune ore/wave, dmg bonus near keep |
| Unique def | Reinforced Gate **60S/20W**, more HP, archer bonus | Living Wall 50W/10S, regrows, weak to fire/sappers | Rune Trap 30S/20RO, AoE, breaks shields |
| Bottleneck | stone | stone (worst) | food; also wood early |
| Worst matchup | armoured orcs + shamans W7–9 | sappers + brutes W6–9 | fast goblin swarms W2–5, 2 routes |

- Humans: workers repair **+25%** faster. FR earn: morale from flawless waves, hero ability, shrine. Mana regenerates slowly in battle; rune ore does not regenerate.
- Original single heroes (later revised in §5): **Captain** (Rally 20 morale/25 s cd/8 s; Shield Wall 10/20 s/5 s; **Quick Repair** 0 morale + 20W+20S/30 s); **Ranger** (Volley 25 mana/25 s/3 s; **Entangle** 20/30 s/4 s root; Swift Step 10/15 s/5 s); **Engineer** (Bomb 25 RO/30 s; Rune Trap 15/20 s; **Fortify** 20/35 s/10 s, blocks sapper damage).
- Balance rules: no faction >55% win or >45% loss at same skill; ≥2 viable builds each; ability turns fight but never wins wave alone.
- Look/sound: Humans warm wood/stone, blue banners; Elves green/gold; Dwarves grey stone, orange forge, rune glow.

## 3. Resources & Economy (docs/03-resources-economy.md)
- Resources: wood, stone, food, gold + faction resource; renown is meta only. Income ticks **per wave**.
- **Workers:** start 3–4; houses +2 cap each, **max 12 workers**; new worker 40F/20G, 15 s, ready next wave; reassign takes "a few seconds"; workers flee to keep when enemies enter.
- Income per worked building per wave (upgrade max level):

| Building | Cost | Income/wave | +per upgrade | Upgrade cost | Max |
|---|---|---|---|---|---|
| Farm | 40W | 10 food (2 unworked) | +3 | 30W/20G | 3 |
| Lumber camp | 30W | 8 wood | +2 | 20W/20G | 3 |
| Quarry | 40W/20S | 6 stone | +2 | 30W/20G | 3 |
| Mine (Dwarf) | 50W/30S | 5 rune ore + 6 stone | — | 40W/30G | 2 |
| Trade post (no worker) | 60W/40S | 15 gold | +5 | 40W/30G | 3 |
| House | 50W | +2 cap | +1 cap | 30W | 2 |
| Direct node gathering | — | forest 5 wood / stone 4 | | | |

- Nodes: full income ≤3 tiles, half ≤5 tiles; no depletion to W10 (storm event halves a node for 1 wave).
- **Other costs:** wall 10W/10S; gate 20W/60S; tower 40W/40S; trap 10W/10G; rune trap 30S/20RO; barracks 60W/20S; range 50W/20S; shrine 80W/40S; grove 100W/20S; forge 60W/100S. Repair: wall 5W/5S, gate 10W/20S, tower 10W/10S.
- **Food upkeep 5/worker and /soldier per wave**; starvation = half damage + slow (no deaths).
- **Enemy gold (this doc):** goblin 3, orc 6, brute 10, shaman 12, boss 50; scale slightly with wave. Flawless wave +10 gold. Tower manning **10 gold/wave**. Upgrades 30–80G; merchant items 40–120G.
- Faction resource detail: Morale +5 flawless wave, +5/wave shrine, +2 per hero kill while Rally active; spend Rally 20, Shield Wall 10, repair-speed buff 15. Mana +5/wave grove, +2 per magic kill, **+1 per second in battle**; spend Volley 25, Entangle 20, Swift Step 10, regrow living wall 10. Rune ore +5/wave forge, +3/orc killed, +5/boss wave; spend Bomb 25, Rune Trap 15, Fortify 20, **runesmith 20**. All cap 100, reset each run.
- Merchant (this doc): 3 random items, buy max 2 (prices conflict with 08, see §12 #22). No other resource trading; loot is not sellable items.
- Tuning rules (see §12 #1, #3, #4): 12-segment ring affordable W3 (H/D), W5 (Elves); income payback 2–3 waves (never 1, never >4); upkeep 20–30 food/wave; loot > trade post for gold. Scarcity: W1–3 wood/food; W4–6 stone (H/E) or food (D); W7–9 food/gold; W10 spend everything.

## 4. Buildings (docs/04-buildings.md)
- Shared fields: job, cost, HP, footprint (1 tile or 2×2), build time (**small 5 s, large 10 s, wall 3 s**), placement, worker need, 2–3 upgrade levels, destruction effect.
- **Fort area 12×12 tiles centred in 48×48 map.** Inside-only: houses, farms, barracks, faction buildings. Walls/gates/towers on the edge. Traps outside, ≤6 tiles from fort area. Node buildings may sit outside (at risk).

| Building | HP | Footprint | Build s | Notes / upgrade |
|---|---|---|---|---|
| Keep | 1000 | 2×2 centre | — | No upgrades in MVP; fall = run end |
| House | 150 | 1 | 5 | L2 +1 cap, workers train 25% faster |
| Farm | 120 | 1 | 5 | L2 30W/20G, L3 40W/30G, +3 food each |
| Lumber camp | 100 | 1 | 5 | L2 20W/20G, L3 30W/30G |
| Quarry | 120 | 1 | 5 | L2 30W/20G, L3 40W/30G |
| Mine (Dwarf) | 150 | 1 | 8 | L2 +2 RO +2 stone |
| Trade post | 150 | 1 | 8 | L2 40W/30G, L3 50W/40G |
| Barracks | 200 | 2×2 | 10 | militia 10 s, guard 15 s; L2 50W/30G: 25% faster + **unlocks special unit** |
| Archery range | 180 | 2×2 | 10 | archer 10 s, ranger 20 s; L2 same as barracks |
| Wall segment | H 300 / Elf 200 / D 400 | 1 | 3 | L2 10W/10S +100 HP; goblins climb at ≤50% HP |
| Gate | 500 (reinforced 700) | 1 | 8 | L2 20W/40S +200 HP |
| Tower | 250 | 1 | 8 | full dmg if manned by worker/archer, half unmanned; L2 40W/40G; falls & blocks tile 1 wave |
| Trap | one-use | 1 | 3 | hits tile + adjacent; persists until triggered |
| Rune trap (Dwarf) | one-use | 1 | 5 | AoE, breaks shields |
| Living wall (Elf) | 200, regrow 20/wave (+20 near grove) | 1 | 3 | L2 40W/10S +100 HP |
| Shrine / Grove / Forge | 200 / 180 / 250 | 1 | 8 / 8 / 10 | L2 +5 FR/wave (costs 60W/40G, 80W/40G, 50W/80S) |
| Workshop (later) | TBD | 2×2 | — | not MVP |

- Repairs: full repair at listed cost unless destroyed (rebuild at full cost); others half original cost. Time: wall 5 s, gate 8 s, tower 10 s. **Aftermath repairs 25% cheaper**; battle repairs full cost, slower.
- Layouts: Wall ring (12 segments, 1 gate, 2 towers), Tower cluster (3 towers), Trap field, Hero fort, Economy fort (2 farms, camp, trade post). Rule: upgrades ≈ half cost for ≈ +50%.

## 5. Heroes (docs/05-hero-control.md)
- **Revises §2**: 3 heroes per faction (9 total) in shared roles **Vanguard** (wall fort), **Striker** (tower/archer fort), **Warden** (economy/support). Ability 1 = signature active, Ability 2 = utility active, **Ability 3 = always-on passive**. Each hero also has a fort bonus, unit bonus, building bonus.
- **Levels** at waves 3, 5, 7, 9 (choose 1 of 2: e.g. +50 HP, +10% dmg, −5 s A1 cd, +10% fort bonus, −5 s revival, "+1 worker speed"); resets per run. XP from kills/waves mentioned but levels are wave-fixed.
- **Revival:** 20 s + 5 s/wave, cap 45 s; revive at keep with half HP; free camera meanwhile.
- Controls: WASD/click-move, mouse aim, keys 1–3; follow cam with brief zoom-out; unit orders by key/button.

| Faction | Role | Hero | HP | A1 (cost/cd) | A2 (cost/cd) | Passive / key bonuses |
|---|---|---|---|---|---|---|
| Human | Vanguard | Captain | 400 | Rally 20/25 | Shield Wall 10/20 | Hold the Line: walls/gates +20% HP, repair +25%; militia/knights +15% HP; walls −10% stone |
| Human | Striker | Duelist | 250 | Riposte 15/20 | Blade Flurry 20/25 | Bounty: +2 gold/kill, +10% dmg per wave cleared (max +30%); towers +15%, archers +10%/+15% |
| Human | Warden | Marshal | 300 | Supply 15/30 (+20F +20G) | Heal 20/30 | Logistics: farms +2 food, trade +5 gold, training +20%; −10% farm/house/trade cost |
| Elf | Vanguard | **Warden** | 320 | Entangle 20/30 | Thorn Wall 25/35 (8 s) | Living Guard: living walls +25% HP, +10 regrow; spearmen +15% HP |
| Elf | Striker | Ranger | 220 | Volley 25/25 | Swift Step 10/15 | Far Shot: archers/rangers +15% range +10% dmg, +5 mana/wave |
| Elf | Warden | Druid | 260 | Regrowth 20/25 | Root Snare 15/20 | Grove Heart: grove +5 mana, regrow +10, farms +2 food |
| Dwarf | Vanguard | Shieldbearer | 500 | Shield Bash 15/20 (3 s stun) | Fortify 20/35 | Stone Guard: stone walls/gates +25%, guards +20% HP |
| Dwarf | Striker | Slayer | 300 | Whirlwind 20/25 | Charge 15/20 | Slayer Rage: +10% dmg per kill (max +40%), +2 gold/kill |
| Dwarf | Warden | Engineer | 350 | Bomb 25/30 | Rune Trap 15/20 | Forge Master: forge +5 RO, mines +2 stone, repair +20% |

- Other stats (speed, damage, range, attack speed) are qualitative only (slow/medium/fast).
- **Unlocks:** first = Captain / Ranger / **Shieldbearer**; second = Duelist / Warden / Slayer (**W5 or 300 renown**); third = Marshal / Druid / Engineer (**W7 or 500 renown**).
- Balance: hero win ≤55%/loss ≤45%; fort bonus 15–25%; level-up ≈10%.

## 6. Enemies (docs/06-enemies.md)
- Fields: job, first wave, HP, damage (per target), speed (tiles/s), range (tiles), behaviour, special, counter, loot, visual.

| Enemy | 1st wave | HP | Damage | Speed | Range | Special | Gold |
|---|---|---|---|---|---|---|---|
| Goblin Grunt | 1 | 30 | 5 soldier / 3 wall | 3 | 1 | climbs walls ≤50% | 1 |
| Goblin Archer | 2 | 25 | 4 / 2 worker / 1 wall | 3 | 6 | kites hero | 1 |
| Goblin Sapper | 3 | 20 | 80 AoE bldg / 20 soldiers | 3 | 1 | 2 s visible fuse, ignores soldiers | 2 |
| Goblin Shaman (small) "Listener" | 4 | 40 | 3 + 3 s slow | 2 | 5 | heals 5 HP/s | 3 |
| Goblin Wolf Rider | 5 | 50 | 8 / 5 wall | 4 | 1 | circles for gaps, ignores traps 50% | 2 |
| Orc Grunt | **2** | 80 | 10 / 8 wall | 2 | 1 | — | 2 |
| Orc Brute | 4 | 200 | 20 / 15 wall / 10 tower | 1 | 1 | breaks shields (Vanguard block halved); aggros hero | 5 |
| Orc Shaman | 6 | 100 | 10 fireball AoE | 2 | 7 | heals 10 HP/s, +20% dmg aura | 8 |
| Orc Sapper | 6 | 60 | 150 AoE bldg / 40 | 2 | 1 | 3 s fuse | 5 |
| Orc Berserker | 7 | 120 | 15 / 5 wall | 3 | 1 | +50% dmg below half HP | 4 |

- Bosses (HP bar at top, horn + name banner, 2 telegraphed abilities, drop boon choice):
  - **Goblin King** (W5 mini): 300 HP, 15/10 dmg, speed 2; Call Swarm 3 grunts every 20 s; Knife Throw 10 dmg @4 tiles every 8 s. Loot 30G/10W/10S + boon choice. Alt name "the Pale Crown".
  - **Orc Shaman Chief** (W7 mini): 400 HP, range 7, heals 15 HP/s, +30% dmg aura; Mass Heal 50 HP every 20 s; Fireball 20 AoE every 10 s. Loot 40G/10W/10S + boon.
  - **Orc Warlord Grommash** (W10 boss, win condition): 1000 HP, 30/25 dmg, speed 1; axe throw 20 dmg @5 tiles every 10 s; War Cry every 20 s (+20% dmg/speed 10 s); Ground Slam every 30 s (30 AoE, 2 s stun). Loot 100G/20W/20S/20F + boon. "Vessel of the Pale".
- Drops besides gold: wood/stone/food/faction-resource chances (e.g. brute 40% stone, 20% FR; shaman 50% 2 FR). **Loot collected automatically at wave end.**
- AI targeting: goblins nearest wall/gate/soldier; orcs & brutes nearest gate/wall unless hero nearby; sappers nearest wall/gate; bosses nearest gate unless hero nearby. Groups have a leader (orc grunt/brute); leaderless groups lose clear target.
- **Scaling:** HP +10%/wave, damage +5%/wave, speed fixed; **elites** W7–9 ~10%: 2× HP, +20% dmg, 2× loot, gold crown.

## 7. Waves (docs/07-waves.md)
- Spawn warning: red arrow 3 s before group. Routes: "**4 approach routes, N/E/S/W, as in Section 1**"; W1–3 use 1–2, W4–6 2–3, W7–10 3.

| W | Name | Arc | Enemies (total) | Groups × gap | Routes | Modifier | ~Gold |
|---|---|---|---|---|---|---|---|
| 1 | First Blood | learn | 6 grunt (6) | 2 × 10 s | N | none | 6 |
| 2 | Archers in the Dark | learn | 8 grunt, 3 g.archer (11) | 3 × 8 | N,E | none | 11 |
| 3 | Sappers | learn | 10 gr, 3 ga, 2 g.sapper (15) | 4 × 8 | N,E | none | 15 |
| 4 | Brutes | pressure | 8 gr, 4 ga, 4 orc gr, 1 brute, 1 g.shaman (18) | 5 × 8 | N,E (+S) | 25% rain | 25 |
| 5 | Goblin King | pressure+mini | 10 gr, 4 ga, 2 gs, 4 og, 1 wolf + King (21+1) | 6 × 8 | N,S (+E) | 25% fog | 40 |
| 6 | Shamans | pressure | 10 gr, 4 ga, 6 og, 2 brute, 1 o.shaman, 1 o.sapper, 2 gs (26) | 6 × 8 | N,E (+S) | 50% night | 50 |
| 7 | Shaman Chief | strain+mini | 12 gr, 5 ga, 6 og, 3 br, 1 osh, 1 osap, 2 wolf + Chief (30+1) | 7 × 8 | N,E,S (+W) | 50% rain or fog | 70 |
| 8 | Berserkers | strain | 12 gr, 6 ga, 8 og, 3 br, 2 bers, 1 osh, 2 osap (34) | 8 × 7 | N,E,S | 50% night or rain | 80 |
| 9 | Last Stand | strain | 15 gr, 6 ga, 3 gs, 8 og, 4 br, 2 bers, 1 osh, 2 osap, 3 wolf (44) | 9 × 7 | N,E,S (+W) | 75% night/fog/rain | 100 |
| 10 | Warlord Grommash | boss | 10 gr, 5 ga, 6 og, 3 br, 2 bers, 1 osh, 2 osap + Grommash (29+1) | 8 × 7 | N,E,S | none | 100 boss loot |

- Modifiers: **Night ("Pale Night")** tower range −15%, archer range −10%, low visibility, hero dmg +10% (50% in W6–9). **Fog ("Hollow Fog")** tower range −20%, archer −10%, enemies slower first 10 s (25% W5–9). **Rain** enemy speed −10%, hero speed −5%, fire dmg −20% (25% W4–9). None: always W1–3 and W10.
- Events: **25% after W4–9**, none after W1–3/W10. List here: merchant, wandering hero (20G for boon or +10 renown), damaged wall, extra workers (20F each, +2 cap), no event.
- Boons: 1 of 3 after each wave, permanent, stacking; rarity common 60/rare 30/epic 10 (~10/20/30% power).
- Balance: W1 winnable by anything with no boons; W5 with wall ring/tower cluster + 1–2 boons; **W10 with full fort, 3–4 boons, hero level 4**; no wave winnable by hero alone; failed runs end W4–7. Player outgrows enemies W1–3, parity W4–6, falls behind W7–9.

## 8. Boons & Events (docs/08-boons-events.md)
- Draft after every cleared wave, 1 of 3; draws weighted by rarity and by hero role/faction (soft weight). Duplicates allowed and stack additively. Display: name, one sentence, colour (grey/blue/purple), icon; epic has pale glow. Readable in 5 s.
- Generic categories (common / rare / epic tiers, ~10/20/30%): Tower (dmg, range, reload; rare Free Archer; epic Free Tower), Wall (HP, repair speed, gate HP; rare Free Wall; epic Free Gate, **Unbreakable** = no climbing), Archer (dmg, range, reload; rare Free Archer; epic **Double Shot**), Melee (dmg, HP, speed; rare Free Soldier; epic Free Guard/ranger), Hero (+50/+100/+150 HP, dmg, speed; rare −5 s A1 cd, −5 s revival; epic all cds −5 s, −10 s revival + full HP revive), Income (+2/+4/+6 food/wood/stone, +5/+10/+15 gold), Trap (dmg, −10% gold cost, +1 tile; rare Free Trap, **Double Traps**; epic Free Rune Trap, **Endless Traps** = re-arm each wave), Resource gifts (20/40/60 of one resource), Faction (rare +20 FR & +5/wave; epic +10/wave + 20% aura).
- Hero-role boons (3 each): Vanguard (Hold the Line, Shield Wall, Gate Keeper), Striker (Swift Killer, Bounty Hunter, Assassin +50% vs boss), Warden (Healer 10 HP/s, Supplier 10F+10G/wave, Master Builder −10% W/S).
- Faction boons (3 each): Human (Rally, Fast Repair, Morale cap 120), Elf (Living Walls, Far Sight, Mana cap 120), Dwarf (Stone Walls, Rune Traps, Rune ore cap 120).
- **Events** (after W4–9, 25%, shown after loot and before boon draft; 2–3 options each): Merchant (~1 in 4 waves), Wandering hero (20G common / 40G rare boon / +10 renown; 10%), Damaged wall (10%), Extra workers (40F for 2; or +10G; 10%), Lost scout (10G full preview / +5 renown; 10%), Abandoned cart (+20W +20S, 10% trap hurts worker 20 HP; or +5G; 10%), Wounded soldier (10F → free melee unit / +5 renown; 10%), Goblin spy (preview / +10G / +5 renown; 10%), No event (25%).
- **Merchant inventory (this doc):** 20W/15G, 20S/15G, 20F/10G, 30G for 20W, 20 FR/20G, common boon 30G, rare boon 60G, worker 40F+20G, soldier 30F+20G, repair-all 30G.
- **Renown:** +10/wave cleared (100 for full run), +50 win ("150 total"), +20 mini boss, +50 W10 boss, 5–10 events. Spend: 2nd hero 300, 3rd hero 500, +20W/+20S start 200, +1 worker 300, +10% wall HP 400.

## 9. Three.js Tech Plan (docs/09-threejs-tech-plan.md)
Details in §11. MVP: buildings **Farm, Lumber Camp, Wall Segment (Gate = flag), Tower, Barracks** + prebuilt Keep; worker & soldier caps **6 each** (no House); stone = start stock + Orc Grunt loot (no Quarry); enemies **Goblin Grunt, Goblin Archer, Orc Grunt**; Captain only; reduced wave table, W10 = big final wave, no boss; **no boons/events/modifiers/renown**; aftermath = loot + repairs. Rest = Milestone 4. Desktop only; sound = optional horn + click.

## 10. Cosmic Horror Overlay (docs/10-cosmic-horror-theme.md)
- Rule: "High fantasy first, cosmic horror second." Flavour/names/visuals/sound/lore only; **no numbers or mechanics change**.
- **The Pale:** a pale white star that appeared ~30 years ago in the northern sky, never moves, "looks back", never explained (no lore page, boss speech, victory text). Never fought directly; it "changes" goblins/orcs (more, at night, led by shamans).
- Changes: "Pale Night"/"Hollow Fog" names; horn → silence → whisper that "stops when the player turns"; victory line "the pale star was still there in the morning"; keep carving; wall shadows toward the star; enemy pale eyes/teeth/glow, death whisper; shamans = "Listeners"; boss second names (Pale Crown, **First Listener**, Vessel of the Pale); second wave names; epic boon glow; event and per-hero lore lines.
- Palette: pale white only on star, changed-enemy eyes, epic boon glow, "nowhere else". Tech: star = one small mesh; colder ambient on Pale Night; sound in Milestone 5 only.
- Prohibited: cosmic enemy faction, tentacles/gore/jump scares, sanity/dread meter in MVP, renamed mechanics, horror faction, theme-driven number changes.
- Options: A overlay only (recommended), B subtle edits per section, C full retheme + dread system (not recommended). Git history shows **Option B already applied** (commit e56ff75).

## 11. Tech baseline already decided (doc 09 + PLAN)
- **Stack:** pinned Three.js as ES module, no other 3D lib, plain JS, no framework, one HTML + one CSS + per-system modules. Desktop browser first.
- **Load:** shell/HUD → data tables → scene/map/start screen; a missing table halts with a named error.
- **Map/grid:** ~48×48 tiles, 12×12 fort area centred; seeded generation (same seed = same map), keep centred, nodes at fixed distances, forest at edge, 2–3 routes; generated once per run. Grid is single source of truth for placement + pathfinding; tile stores terrain, building/empty, blocked/open, route flag. Render never caches placement.
- **Rendering:** one scene, one canvas; low-poly box models, flat colours, shared materials per colour; one directional sun (only shadow caster) + soft ambient; scene fog for mood/night/fog; no per-unit/per-building lights; particle bursts from a pooled set; explosion = brief light flash. Budget: **<~300 visible meshes**, enemies pooled to **~50 meshes**; hide/reuse, never allocate during a wave. Pale star = one small fixed mesh at night.
- **Camera:** angled perspective build cam (edge-scroll/arrow pan, wheel zoom, fixed tilt, click to inspect) → smooth ~1 s move to closer follow cam on horn; free cam while hero dead.
- **Controls:** WASD/arrows + click-to-move (same grid pathing; WASD overrides), mouse aim, ability keys, interact key for repair/man tower/pickup; unit orders per group in HUD.
- **State:** plain objects (run, phase, wave, timer, resources, workers, units, buildings, hero, enemies, boons, renown, grid); input mutates only via named actions; render reads state each frame. Phases: build, battle, aftermath, victory, defeat. Data tables numbers-only; one place per rule.
- **AI/perf:** A* on 48×48, walls blocked, gates as chokes; repath only on wall/gate change or every few seconds; spawn groups share cached routes. Target 60 fps with ~40 enemies; below 30 fps → cut particles and shadow quality before enemy counts.
- **Save:** localStorage, versioned; renown, unlocks, starting bonuses, best wave, wins, settings; no mid-run save.
- **Debug:** key-toggled overlay (grid, routes, paths, fps, mesh/draw counts, wave jump, give resources, clear wave). No test framework in MVP.
- **Modules:** index.html, styles.css, main.js, data/{factions,heroes,buildings,enemies,waves,boons,events,renown}.js, state.js, map.js, render.js, input.js, ai.js, waves.js, boons.js, events.js, meta.js, ui.js, debug.js. Import rules: data imports nothing; state→data; render→state; input→state; ai→state+map; no cycles.
- **Milestones:** M1 grid/camera/placement/resources (5 buildings); M2 hero + Ability 1 + goblin grunts with A* and pooling; M3 waves 1–10 with 3 MVP enemies, timer, win/lose; M4 full content; M5 polish (particles, sound, UI, save versioning, balance). Each milestone playable standalone.

## 12. Cross-doc inconsistencies & open questions

**Arithmetic / numbers**
1. **Wall ring size.** 03/04: "A full wall ring of 12 segments costs 120 wood and 120 stone"; but walls sit on the edge of a "12 by 12" fort area, whose perimeter is 44 tiles. Ring affordability tuning (W3 Humans/Dwarves, W5 Elves) rests on 12.
2. **Gold loot values conflict.** 03: "goblin 3, orc 6, brute 10, shaman 12, boss 50"; 06: grunt 1, orc grunt 2, brute 5, orc shaman 8, Grommash 100 (and mini bosses 30/40). 07 per-wave gold (W1 "about 6") follows 06.
3. **Food break-even.** 03: "4 workers, 2 archers and 1 farm should just about break even": upkeep 6×5=30/wave vs 10 food/farm. "30 to 40 food per wave with 2 farms" vs 2×10 base. (Humans start with militia, not archers.)
4. **Lumber camp payback.** 03: pays back "by wave 3"; 30W cost at 8 wood/wave (or +3 over direct gathering) needs ≥4 waves.
5. **Mana regen.** 03: "1 mana per second during battle" vs 02 "regenerates slowly"; a 60 s battle yields ~60 mana vs grove 5/wave, cap 100.
6. **Renown totals.** 08: won run = "150 renown in total", ignoring its own mini boss (+20×2) and boss (+50) bonuses (≈240). 01 earns renown for "enemies killed"; 08 doesn't. Total sink ≈ 800 (factions) + 2,400 (heroes, if per faction) + 900 (start bonuses) ≈ 4,100.
7. **Revival cap** (05) 20 s + 5 s/wave hits 45 s cap at wave 5, so waves 5–10 are flat.
8. **Upgrade-cost rule** (04 "about half the original building cost") is broken by Wall L2 (10W/10S = 100%), Gate L2 (60 of 80), Tower L2 (80 of 80 including gold). Reinforced Gate (02) costs the same as a normal gate (60S/20W vs 20W/60S) but has +200 HP.
9. **Bonus caps exceeded.** 05 rule: fort bonus 15–25%, level-up ~10%. Duelist up to +30%, Slayer +40%. Repair-speed stacks: Human +25% (02) + Captain +25% + Human "Fast Repair" boon +20%.
10. **Boon count vs balance.** 07/08: a boon after every wave (+ extra boon choices from mini bosses at W5/W7) gives ~9–11 boons by W10, but 07/09 balance target is "3 or 4 boons".
11. **Spawn duration.** 01: groups spawn "over 10 to 20 seconds"; 07 W9 is 9 groups × 7 s ≈ 56 s.
12. **Run length.** 10 build phases ≈ 10–12 min; 45–60 min implies ~3.5–5 min per battle+aftermath, not derivable from 07's spawn timings.

**Contradictory rules**
13. **Approach routes.** 01/09: "two or three approach routes" (short/steep, long/open, narrow), procedural. 07: "4 approach routes, north, east, south and west, as in Section 1"; W7/W9 spawn from 4 directions despite "waves 7 to 10 use 3 routes"; W4 spawns N/E/S but says "2 routes". 01: W1–3 use 1 route; 07 W2–3 use 2.
14. **Hero roster churn.** 02: Engineer is the Dwarf hero (with Fortify). 05 says the §2 hero becomes the default, then makes **Shieldbearer** the Dwarf default and Engineer the third unlock (W7/500), moving Fortify to Shieldbearer. Captain loses Quick Repair; Ranger loses Entangle (to Elf "Warden"). 06 cites "Shieldbearer Fortify".
15. **Fortify effect.** 02/05: "stopping it from taking damage from sappers"; 06: Fortify "can stop a sapper from exploding".
16. **Enemy targeting.** PLAN/01/09: enemies path to "the weakest wall or gate"; 06 AI: "nearest wall, gate or soldier" / "nearest gate or wall".
17. **Loot pickup.** PLAN/01/09: hero picks up drops, "a reason to move the hero after the fight"; 06: loot "collected automatically… player does not need to walk over loot".
18. **Intro pacing.** 01: types introduced "one at a time"; shamans/sappers appear W7–9. 06/07: goblin sapper W3, goblin shaman W4; W4 debuts orc grunt + brute + shaman together; W6 debuts orc shaman + orc sapper. 06 says Orc Grunt first wave 2; 07 first uses it in W4.
19. **Traps vs sappers.** 06 lists "a trap on a narrow approach" as a sapper counter, then says traps are weak against sappers "because sappers ignore traps".
20. **Modifiers.** PLAN/01: night, fog, double goblins, armoured orcs, calm resource wave; 07 defines only night, fog, rain. 03 relies on the "calm wave" for recovery; 02's Human worst matchup is "armoured orcs". 07's per-wave table doesn't match its own chances (fog "W5–9" absent W6/W8; rain "W4–9" absent W5/W6). W6 night omits archer −10%.
21. **Events.** PLAN/01: merchant, wounded scout, goblin scout party, storm. 07/08: merchant, wandering hero, damaged wall, extra workers, lost scout, cart, wounded soldier, goblin spy. 01's build-phase scout-enemy event is not defined in 07/08. 03 storm halves node income; 08 storm damages a wall.
22. **Merchant.** Frequency: 03 "about 1 in 4 runs at a wave" vs 07/08 "1 in 4 waves"; 07 lists merchant chance only after W6/W8. 08 odds: merchant ~25% + 7×10% + no event 25% = 120%, inside a 25% event roll. Prices: 03 (20W/30G, trap 40G, unit 50G, boon 80G) vs 08 (20W/15G, soldier 30F+20G, boons 30G/60G); 10 says 08's prices stand.
23. **Special units.** Unlock: 02 "wave 4, or by a boon" vs 04 barracks/range L2. 02: faction resource spent "on training knights / rangers / guards", but those costs are food/gold only. 03 adds "runesmith 20" rune ore. The guard is a core unit, not special.
24. **Flavour vs numbers.** 02: Dwarf "farms are expensive", "mines are cheap"; 03 uses one farm cost for all, and the mine (50W/30S) costs more than the quarry. 04: living walls are "cheap… Elves can build a full ring early", but 12 × 50W = 600W (Elves start with 140W).
25. **Abilities.** PLAN/01/09: "two or three abilities on cooldown"; 05: 2 actives + 1 passive. 05's Marshal Supply is "best used in the build phase", but 01 bars hero control in build.
26. **Tower manning.** 03: "tower manning 10 gold per wave"; 04: manned by a worker or archer, with no gold cost. 01: "towers… need a worker and gold".
27. **Caps.** 03: max 12 workers; the Extra Workers event raises the cap by 2 "for the rest of the run" (beyond 12?). Base soldier cap is undefined outside the MVP (6). Whether houses raise a shared or separate worker/soldier cap is unclear.
28. **Boss/boon flow.** 06: bosses drop "a choice of 3 boons" on top of the normal draft (two drafts W5/W7?); the W10 boss drops a boon as the run ends. 09: the level-up panel shows "before the boon draft, as in Section 8", but 08 doesn't say so.
29. **Unlock collisions.** Elves and second heroes: "W5 or 300"; Dwarves and third heroes: "W7 or 500". Whether hero purchases are per faction is unstated.
30. **Repair cost growth.** 01: repairs "cheap in the early waves… more costly later"; 03/04 repair costs are flat.
31. **Flawless-wave rule.** 01: a flawless clear makes the next wave harder than the curve; 07 has no dynamic adjustment.

**Undefined / missing**
32. No numbers for player-side combat: unit HP/damage/range/speed, tower damage/range/fire rate, trap damage, hero damage/speed/range (qualitative only), keep defence. Enemy HP is fully specified, so time-to-kill can't be checked.
33. Generic "archer" boons vs Dwarf crossbowmen. Epic "Free Guard… for Humans and Dwarves", but Humans have no guard. 03's loot list uses a bare "orc" type. 05 "+1 worker speed" has no unit.
34. Name collisions: "Warden" (role and Elf hero); "Ranger" (hero and unit); "Archer" (Human vs Elf stats). Boons reuse ability names: Rally, Shield Wall, Hold the Line, Far Shot, Stone Walls ×2, Free Archer ×2, Fast Repair ×2.
35. Hero level baseline ("hero at level 4" after 4 level-ups; start level 0 or 1?). XP is described but unused.
36. 09: panels "pause the build timer while open in aftermath", but no build timer runs in aftermath. A tile "stores one value", yet four fields are listed. render.js "imports state only" but builds meshes from data tables.

**MVP gaps (09 vs other docs)**
37. MVP stone: no quarry. Income is Orc Grunt loot only (20% × 1 stone) on top of 100 starting stone, while walls, towers and repairs all cost stone.
38. MVP towers need a worker or archer to man them, and the MVP has no archery range, so only workers can man them (+10G/wave per 03).
39. MVP Captain abilities cost morale, and the MVP has no shrine (morale comes only from +5 per flawless wave and Rally kills). Level-ups in the MVP are unstated, yet the MVP balance check expects "hero at level 4". The "reduced" MVP wave table is unspecified.
40. PLAN's "boss every five waves, like a troll or war chief", battering rams and armoured orcs are absent from 06. The fort editor (rotation, wall dragging) appears only as an open question in 04.

**Theme doc (10) vs others**
41. 10 still lists Options A/B/C as open, but commit e56ff75 already applied B. 10 cites a "Section 9 MVP fix" (commit b06947f). 09's "Next section" predicted a different Section 10.
42. Theme vs tech: "wall shadows fall toward the pale star, not away from the sun" vs 09's sun-only shadows. "Fog that moves against the wind" vs plain scene fog. "Whisper that stops when the player turns" vs a fixed-tilt top-down camera. Pale colour is allowed "nowhere else" than star, eyes and epic glow, yet the keep has a pale-star carving.
43. 10's lore has raids "at night" ("every night something hungry…"), but night is a 50% modifier in W6–9 only. "First Listener" is in 10 but not 06. The star is "not bright" yet "the brightest thing… after the moon".

## 13. Scope inventory

| Content | MVP (09) | Full game (02–08) |
|---|---|---|
| Factions | 1 (Humans) | 3 |
| Heroes | 1 (Captain) | 9 (3 roles × 3) |
| Hero abilities | 2 active + 1 passive | 18 active + 9 passives; ~6 level-up options × 4 levels |
| Units (trainable) | 1 (militia) + workers | 9 (2 core + 1 special per faction) + workers |
| Buildings | 5 + keep (gate as flag) | Shared 12 (keep, house, farm, lumber, quarry, trade post, barracks, range, wall, gate, tower, trap) + faction 7 (shrine, reinforced gate, grove, living wall, mine, forge, rune trap) + workshop (later) → ~14–15 per faction |
| Upgrade levels | per 04 (unclear if in MVP) | ~16 buildings with 1–2 extra levels |
| Enemy types | 3 | 10 + elite variant |
| Bosses | 0 | 3 (2 mini, 1 final), 6 boss abilities |
| Waves | 10 (reduced, no boss) | 10 hand-authored + endless (open) |
| Modifiers | 0 | 3 (night, fog, rain); PLAN lists 5 |
| Boons | 0 | 103 (26 common, 30 rare, 29 epic generic; 9 hero-role; 9 faction) |
| Events | 0 | 8 + "no event"; merchant pool 10 items |
| Meta unlocks | 0 | 2 factions, 6 heroes, 3 starting bonuses (+ "new buildings/abilities/boons" mentioned in 01, unspecified) |
| Theme assets | star mesh (09) | + enemy eye/glow variants, second names, whispers/horn audio, epic glow, 9 hero lore lines, 10 wave subtitles |
