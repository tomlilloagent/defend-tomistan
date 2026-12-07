# 05 Hero Control

This doc covers the hero: the three heroes for 1.0 and the six that come later, their stats, abilities and passives, the jobs only the hero can do at night, and the battle camera and controls (follow camera, tactical view, minimap, alerts). The hero does not win nights alone. The fort holds the line, and the hero does the jobs that decide whether it holds.

Factions, units and faction resources are in `02-factions.md`. Building stats, including the ballista, are in `04-buildings.md`. Enemy numbers are in `06-enemies.md`. Hero unlocks and hero-tagged boons are in `08-boons-events.md`. Names and voice lines come from `10-narrative-and-theme.md`.

---

## 1. Design principles

1. **The hero is a verb in the fort.** At night the hero always has something useful to do that nothing else can do: catch a sapper, dive a Listener, plug a breach, grab a chest, man the ballista, mend a wall. If the best play is to park the hero at the gate, the design has failed.
2. **No hero wins a night alone.** A hero turns a fight. Walls, towers, traps and soldiers do most of the killing. A headless "hero only, no fort" policy must lose by night 3 (see §9).
3. **Choosing a hero changes the fort.** Each hero's passive is a rule, not a stat bonus, and that rule makes some builds better. The Captain wants soldiers by the walls, the Ranger wants long open killing fields, and the Engineer wants traps on narrow routes.
4. **Cooldowns only.** Abilities cost no resource. The faction resource drives the faction mechanic (see `02-factions.md`), not the hero's buttons. One cost dimension is enough in real time.
5. **No levels.** The hero does not gain experience or level up during a run. Hero growth comes from the draft: hero-tagged boons and the ballista blueprint (see `08-boons-events.md`). There is one progression channel.
6. **Factions keep their character.** Human heroes are steady, Elf heroes are fast and fragile, Dwarf heroes are slow and tough. A hero softens a faction weakness, but does not erase it.
7. **Normal people.** All nine heroes are ordinary officers and specialists. None is chosen, blessed or prophesied. That is why it matters who you send.

---

## 2. Roles

Every hero has one of three roles. A player who learns one faction's Vanguard already knows how to play another faction's Vanguard. Role names are mechanical labels; the hero's name and class are what the UI shows first.

| Role | Fighting style | Strengths | Weaknesses | Fort it pushes |
|---|---|---|---|---|
| **Vanguard** | Holds a gap with soldiers around them | High HP, armour, strong at a choke | Slow to reach a second gap; weak to ranged threats | Walls and soldiers at the main gap |
| **Striker** | Moves constantly, kills priority targets first | High single-target damage, fast | Low HP, dies if surrounded | Towers and open killing fields; the hero roams |
| **Steward** | Works on the fort itself: traps, repairs, control | Fastest channelled repair, area control | Low sustained damage | Traps, stone and structures that last |

**Role baselines** (apply to every hero of the role):

| Role | Channelled repair | Revival | Notes |
|---|---|---|---|
| Vanguard | 20 HP/s | standard | Armour 3 or more |
| Striker | 15 HP/s | standard | Move speed 4.0 or more |
| Steward | 35 HP/s | standard | Can repair while a structure is being attacked without being interrupted by hits under 10 damage |

---

## 3. Roster and scope

| Scope | Heroes |
|---|---|
| **MVP (S2)** | Tribune Calla Marro (Human Captain) only. Humans only |
| **1.0 (S5)** | Calla Marro (Captain, Vanguard), Saelith (Ranger, Striker), Magister Fennick Burr (Engineer, Steward): one per faction, one per role |
| **After 1.0** | Six more, about two per update (§7) |

The first run is locked to Humans and the Captain on the teaching seed (see `01-core-loop.md`). Each faction's first hero is available as soon as the faction is. Later heroes unlock by milestone, never by renown (see `08-boons-events.md`).

---

## 4. Shared hero framework

Every hero has the same fields, so heroes can be compared and balanced.

1. **Name, class and role.** For example: Tribune Calla Marro, Captain, Vanguard.
2. **One line of voice.** Shown on the select screen and in the Ledger.
3. **Stats:** HP, armour, move speed (tiles per second), weapon damage, attack rate, range, damage type.
4. **Two active abilities** on keys 1 and 2, each with a cooldown and a clear best use. Abilities are verbs or commands (Rally, Volley, Bomb).
5. **One passive.** A rule, always on from the start of the run, named as an oath or saying (Hold the Line, Far Sight). It changes a decision; it is not "+20%".
6. **Hero jobs** (§6) are the same for every hero. Roles change how well a hero does each job.

**Damage types.** *Slash* and *pierce* are reduced by enemy armour. *Explosive* (bombs, traps, sapper blasts) ignores armour. Final damage is `max(1, damage − armour)` before multipliers. Armour values per enemy are in `06-enemies.md`.

**Bonus caps.** Any percentage bonus to one hero stat, from all sources together, caps at +50%. Passives are rules, so they do not count toward a cap.

**Stat sources.** Hero stats go through the same effect pipeline as every other number: boons, Pale Gifts, charters and the Last Stand all appear in the hero's inspector with their source.

---

## 5. The three heroes for 1.0

### 5.1 Tribune Calla Marro, Captain (Human Vanguard)

> "Walls first. Questions in the morning."

A frontier officer who has held three forts and lost one. She fights from the gate with a sword and a big shield and keeps the soldiers around her standing.

| HP | Armour | Speed | Damage | Rate | Range | Type |
|---|---|---|---|---|---|---|
| 400 | 3 | 3.5 | 18, cleave (90° arc) | 1.25/s | 1.5 | slash |

**Passive, Hold the Line.** Soldiers within 4 tiles of the Captain never flee and gain her armour (3) in place of their own. *Pushes:* soldiers posted at the gap the Captain holds; walls with a gate she can fight behind.

**Ability 1, Rally.** Soldiers within 5 tiles gain +30% damage and +20% speed for 8 s. Cooldown 25 s. *Best use:* when a gap is about to break and soldiers are already engaged.

**Ability 2, Shield Wall.** For 5 s the Captain plants her shield facing the aim direction. She cannot move. Damage from the front (120° arc) to her and to soldiers within 2 tiles behind her is reduced by 80%. Brute hits and boss hits are reduced by 40% only. Cooldown 20 s. *Best use:* in a gate or a 2-tile gap against a Bowman line or an Orc Shieldman push.

**Play pattern.** Stand in the main gap with militia. Rally when the wall drops below half. Leave the gap only for a sapper or a chest, and come back. Her weakness is the second gap: wolf riders (night 8) and a dormant route opening will pull her off her wall.

### 5.2 Saelith of the Treaty Kin, Ranger (Elf Striker)

> "I see further than I would like."

An Elf scout of the Treaty Kin with a longbow. She sees the star more clearly than anyone and never says what she sees on it.

| HP | Armour | Speed | Damage | Rate | Range | Type |
|---|---|---|---|---|---|---|
| 220 | 0 | 4.4 | 30 | 0.9/s | 7 | pierce |

**Passive, Far Sight.** Her arrows pierce: each arrow passes through its first target and hits one more enemy behind it for full damage. *Pushes:* long, straight routes and gaps where enemies queue in lines; towers behind walls rather than in front of them, so she has room to shoot down the line.

**Ability 1, Volley.** A rain of arrows on a 2.5-tile-radius circle up to 9 tiles away. It pulses every 0.5 s for 3 s, dealing 15 pierce damage to each enemy inside per pulse (90 in total). Cooldown 22 s. *Best use:* a crowd of Goblin Raiders pressed against a wall, or a Listener and its escort.

**Ability 2, Swift Step.** Dash 4 tiles in the move direction (through units, not through walls), then +40% move speed for 4 s. Cooldown 12 s. *Best use:* reach a sapper before its fuse ends, or escape a Brute.

**Play pattern.** Roam. Kill sappers and Bowmen in the open, dive Listeners from night 7, and come back behind a wall to shoot down the queue at the gate. Her weakness is melee: a Brute or a wolf pack that reaches her kills her in seconds.

### 5.3 Magister Fennick Burr, Engineer (Dwarf Steward)

> "Everything hums if you build it right."

A Dwarf of the Fabricae, the engineers who built most of the frontier forts. He found the first humming ore and has not told anyone. He carries a hammer, a crossbow and a satchel of bombs.

| HP | Armour | Speed | Damage | Rate | Range | Type |
|---|---|---|---|---|---|---|
| 450 | 2 | 3.0 | 16 | 0.8/s | 5 | pierce |

**Passive, Measure Twice.** Once per night the Engineer may place one trap by hand, during the night, on any free buildable tile within 2 tiles of him. It must be a trap type the fort owns, and it costs its normal price. *Pushes:* trap fields on narrow routes; keeping some wood and gold unspent at the horn so the night trap can answer what the day plan missed.

**Ability 1, Bomb.** Throw a bomb up to 6 tiles. It lands after 0.6 s and deals 70 explosive damage in a 2-tile radius (ignores armour), with a short knockback. Cooldown 18 s. *Best use:* an Orc Shieldman column or a Brute at the gate.

**Ability 2, Fortify.** Target a structure within 2 tiles. For 8 s it takes no damage from sapper blasts and 30% less damage from everything else. A sapper that hits a Fortified structure still explodes and still hurts units nearby. Cooldown 30 s. *Best use:* a gate under a Brute, or a wall a sapper is about to reach.

**Play pattern.** Stay near the most threatened structure. Repair between waves of a night with the fastest channelled repair in the game, Fortify against sappers, Bomb armoured groups, and drop the night trap where the path line bent. His weakness is pace: at 3.0 tiles per second he cannot cover two distant gaps.

### 5.4 The three heroes compared

| | Captain | Ranger | Engineer |
|---|---|---|---|
| Sustained DPS (single target) | 22.5, cleave hits 2–4 | 27, pierce hits 2 | 12.8 |
| Burst | Rally (via soldiers) | Volley 90 per enemy | Bomb 70 per enemy |
| Sapper intercept | Good (blocks the gap) | Best (range 7, dash) | Fortify instead of killing |
| Listener dive | Slow, needs soldiers | Best | Bomb from 6 tiles |
| Second gap | Poor | Best | Poor |
| Channelled repair | 20 HP/s | 15 HP/s | 35 HP/s |
| Fort it wants | Gate, walls, soldiers | Towers, long routes | Traps, stone, narrow routes |

---

## 6. Hero jobs

Hero jobs are the reason to move the hero. Each is a sim feature, not a suggestion.

### 6.1 Sapper intercept

Goblin Sappers ignore soldiers and walk to the weakest structure on their path (see `06-enemies.md`). On contact they light a **2.5 s fuse**, crouch and jitter, and hum. A sapper killed before the fuse ends fizzles and does no damage. The hero can:

- kill it in the open, before it reaches the wall (best);
- kill it during the fuse;
- Fortify the structure (Engineer) so the blast does no structure damage.

Towers and traps also kill sappers, and traps do hit them. The hero's job is the sapper that gets through.

### 6.2 Breach plug

When a structure drops to 50%, 25% or rubble, or when the first enemy passes a gap's wall line, a breach alert fires (§8.4). Standing in the gap with soldiers stops the flood until the night ends or the hero can mend it. A Vanguard is best at this.

### 6.3 Priority targets

Listeners heal and buff everything near them, and Bowmen pick off soldiers from behind the wall. Neither should be left alive. Towers reach them only if they come into range; the hero can go out and get them. A Striker is best at this.

### 6.4 Channelled repair

Stand next to a damaged structure and hold **E**. The structure regains HP at the role's repair rate (§2) for as long as E is held. Repair is free and costs no resources. While channelling, the hero cannot attack or use abilities. Any hit of 10 damage or more breaks the channel (the Steward ignores smaller hits). Channelled repair cannot raise rubble; rubble is rebuilt at 50% cost during the day (see `03-resources-economy.md`). Apart from the Elf Regrowth action (§8.2), it is the only way the player restores HP at night.

### 6.5 Elite chests and boss drops

Crowned enemies and bosses drop a **chest** where they die. The hero must walk over it before dawn, or it is lost. Ordinary gold bounties auto-collect at dawn. A chest that drops outside the wall line is a real risk: the hero has to go out and come back. Chest contents are in `06-enemies.md`.

### 6.6 Operating the ballista

The ballista is a blueprint (see `04-buildings.md` for cost and HP; `08-boons-events.md` for the draft). Only the hero can fire it.

- Walk next to it and press **E** to take it. The hero snaps to the ballista; the mouse aims it; left click fires.
- It fires a 60-damage pierce bolt that passes through every enemy on a 10-tile line, once every 2 s.
- **WASD** leaves the ballista at once.
- While operating, the hero is a target like any unit on that tile.

The same "operate" mechanism serves the other hero-operated blueprints, the Oil Cauldron and the Portcullis (see `04-buildings.md`): walk up, press E, WASD to leave.

### 6.7 Guarding the outer node

At the horn, workers at buildings on contested outer nodes stay outside (see `03-resources-economy.md`). Wolf riders and forage parties go for them. The hero can stand guard there, which is the price of a rich node.

---

## 7. Heroes after 1.0

Six more heroes complete the grid of three roles per faction. They use the same framework: cooldown-only abilities, one rule passive, no levels. Their unlock is a milestone with their faction (for example, winning a run with that faction unlocks its second hero; see `08-boons-events.md`). Numbers are first drafts.

| Hero | Class, role | Line | Abilities | Passive (rule) |
|---|---|---|---|---|
| **Corvin Vey** | Duelist, Human Striker | "Point me at the loud one." | Riposte (dash to a target, 60 damage); Blade Flurry (3 s, hits everything within 1.5 tiles) | Riposte's cooldown resets when its target dies |
| **Old Tamsa** | Marshal, Human Steward | "Bread, then arrows, then prayers." | Mend (heal soldiers in 4 tiles for 80 over 5 s); Muster (2 militia join for 20 s) | Workers within 4 tiles of her cannot die |
| **Ilys** | Thornkeeper, Elf Vanguard | "The wall will hold. It wants to." | Entangle (root a 2-tile circle for 3 s); Thorn Wall (a 3-tile thorn barrier for 8 s) | Living walls within 4 tiles of her regrow 2% HP per second in battle |
| **Aunveth** | Druid, Elf Steward | "Listen with me. Not too long." | Regrowth (heal one structure 150 at once); Root Snare (root a 3-tile circle for 2 s) | Listeners within 6 tiles of her heal nothing |
| **Brannoc Holt** | Shieldbearer, Dwarf Vanguard | "Stand behind me. Further." | Shield Bash (stun 2 s); Hold Fast (Shieldbearer and adjacent structures take 50% less damage for 6 s) | Brutes and bosses within 4 tiles must attack him |
| **Grisa Ninefold** | Slayer, Dwarf Striker | "Count them for me after." | Whirlwind (3 s spin); Charge (rush a target, knockback) | Her hits ignore armour |

The class names avoid collisions: the Elf Vanguard is the **Thornkeeper** (the Elf commander title is Warden), and the Elf special unit is the **Wayfinder**, not a second "Ranger" (see `02-factions.md`).

---

## 8. Battle camera and controls

### 8.1 Phases and control

| Phase | Camera | Hero |
|---|---|---|
| **DAY** (untimed) | Day rig: pan, zoom, ~55° tilt over the whole fort | Not controlled. The hero waits at the keep. At the horn the camera drops to the hero there |
| **NIGHT** | Battle rig: follows the hero, looking ahead toward the aim | Direct control |
| **NIGHT, tactical** | Tactical rig: day height, game at half speed | Still controlled |
| **NIGHT, hero down** | Free rig | None until revival |
| **DAWN** | Day rig | Not controlled |

There is no building at night. The only night-time fort actions are channelled repair, operating a hero-operated structure (ballista, Oil Cauldron, Portcullis), the Engineer's night trap and the Elf Regrowth action.

### 8.2 Controls

| Action | Mouse and keyboard | Notes |
|---|---|---|
| Move | **WASD** | Direct, overrides click-to-move at once |
| Click to move | Right click on ground | Pathfinds around structures |
| Aim | Mouse | The hero faces the aim |
| Attack | Hold left click | Attacks the enemy under the cursor, else the nearest in the aim arc. Release to stop |
| Ability 1 / 2 | **1** / **2** | Ground-target abilities show a range ring and target circle; click to confirm, right click to cancel. Quick-cast is an option |
| Interact | **E** | Channel repair (hold), take a hero-operated structure |
| Faction action | **R** | Elves only: Regrowth on the living structure under the cursor, paid in mana (rules in `02-factions.md`) |
| Tactical view | Hold **Space** | Toggle mode in accessibility settings |
| Soldier orders | **Z** Hold, **X** Follow, **C** Fall back | §8.5 |
| Minimap pan | Click the minimap | In tactical view only; the battle rig always returns to the hero |
| Pause | **Esc** | Works in every phase |

All keys can be rebound. Gamepad and touch come after 1.0; the touch plan is tap-to-move plus on-screen ability buttons.

### 8.3 Tactical view

Holding Space blends the camera up to day height in about 0.3 s and runs the game at **half speed**. Hero input still works, so the player can read the whole fort, re-aim a Volley or walk toward a breach while the camera is up. Releasing Space blends back to the hero. The tactical view exists so that a breach on the far side is never a surprise. It is not a pause: time still runs.

### 8.4 Minimap and breach alerts

- **Minimap** (about 180 px, a corner of the HUD): terrain, barriers and gaps; structure states; units as dots; the camera's view; alert pings. Visible in every rig.
- **Breach alerts** fire when a structure crosses 50%, 25% or rubble, or when the first enemy gets through a gap's wall line. Each shows a short toast ("East gap: wall 30%") and an **edge-of-screen arrow** pointing at the place. At most three are shown; the newest wins. Alerts use icon and text, never colour alone. Each structure has a cooldown so alerts do not spam.
- **Fuse alert:** a lit sapper fuse off-screen shows an arrow with the fuse icon, and the sapper hum pans toward it.

### 8.5 Soldier orders

Soldiers are trained at the barracks (see `02-factions.md`). The hero is the only unit the player moves directly. Soldiers follow one fort-wide order at a time:

| Order | Behaviour |
|---|---|
| **Hold** (default) | Each soldier holds its post, chosen during the day by dragging the barracks' rally flag to a gap. Soldiers fight anything within 3 tiles of their post |
| **Follow** | Soldiers follow the hero at 2–3 tiles and fight what the hero fights |
| **Fall back** (defend the keep) | Soldiers walk to the keep and defend it |

The order stays until changed. If the hero falls while soldiers are on Follow, they switch to Hold at the nearest gap.

---

## 9. Falling, revival and the Last Stand

- **Fall.** At 0 HP the hero falls. The camera switches to the free rig, and the player keeps the minimap, alerts and soldier orders.
- **Revival.** The hero revives at the keep after **15 s + 2 s per night number**, capped at 35 s (night 1: 17 s; night 10: 35 s). The Healer's Tent blueprint cuts this by 5 s (`04-buildings.md`). The hero revives at 50% HP with abilities ready.
- **Last Stand.** When the keep reaches 0 HP for the first time in a run, the Last Stand fires (rules in `01-core-loop.md`). For its 20 s the hero deals +100% damage. A hero who is down when it fires revives at the keep at once, at 50% HP.
- Falling is logged. The Ledger and the "what killed you" screen read it.

A fall should cost something without ending the run. A Striker who dives too deep and falls on night 8 loses about 30 s of the night's most important jobs.

---

## 10. How hero choice changes the fort

The hero's passive and abilities make different forts better. The draft supports the choice: each hero has two draft affinity tags (Captain: Wall, Soldier; Ranger: Tower, Hero; Engineer: Trap, Wall; see `02-factions.md`), and the draft weights those tags (see `08-boons-events.md`).

**Captain (wall and soldier fort).**
1. Wall every gap with palisade early; upgrade the main gap to stone and add a gate first.
2. Build the barracks early; post militia at the gap she will hold.
3. Towers just behind the main gate, where Hold the Line keeps soldiers in front of them.
4. Answer the second gap with traps or a tower, because she will not be there.

**Ranger (tower and killing-field fort).**
1. Favour maps or threat cards with long, open routes; wall the short routes hard so the enemy walks the long one.
2. Towers in a line behind walls so arrows and pierce fire down the queue.
3. Fewer soldiers, more towers. Keep a clear lane for her to run between gaps.
4. The ballista blueprint is a strong pick: she is fast enough to reach it.

**Engineer (trap and stone fort).**
1. Narrow routes and fords: put spike traps where the path line bends.
2. Stone early; he repairs fast enough to keep two strong walls alive.
3. Keep some wood and gold unspent at the horn for the night trap.
4. Fortify covers sapper nights; the threat draft can lean into sapper cards for their rewards.

---

## 11. Balance rules

1. **No hero-only wins.** A headless policy that builds nothing and only fights must lose by night 3 on every seed in a 1,000-seed sweep. A full fort with an idle hero (the hero stands at the keep) must lose by night 7 in most seeds; the hero is needed but not sufficient.
2. **Hero share.** In a typical win, the hero lands 20–30% of kills. Above 40% means the hero is too strong or the fort too weak.
3. **Hero DPS is about two towers.** A tower is about 12 DPS (see `04-buildings.md`). Hero sustained single-target DPS sits between 13 and 27.
4. **Abilities turn fights.** One ability should never clear a full group alone at its night's scaled HP. Volley (90 over 3 s) kills Goblin Raiders on any night but leaves Orc Shieldmen standing (armour cuts it to 72); Bomb (70) kills Raiders and Sappers on any night but not Shieldmen.
5. **Each hero has at least two viable builds** and at least one good answer to each enemy type (see `06-enemies.md`).
6. **Win-rate band.** At the same skill, no hero's win rate differs from the others by more than 10 points. If one is ahead, tune its passive's reach (tiles, targets) before its raw numbers.

**Time-to-kill check** (hero alone, no boons, night-scaled enemy HP from `06-enemies.md`):

| Hero vs | Raider, night 1 (30) | Sapper, night 4 (31) | Listener, night 7 (148) | Brute, night 6 (308, armour 3) |
|---|---|---|---|---|
| Captain (18, 1.25/s) | 2 hits, 0.8 s | 2 hits, 0.8 s | 9 hits, 6.4 s | 21 hits, 16 s |
| Ranger (30, 0.9/s) | 1 hit | 2 hits, 1.1 s | 5 hits, 4.4 s | 12 hits, 12 s |
| Engineer (16, 0.8/s) | 2 hits, 1.3 s | 2 hits, 1.3 s | 10 hits, 11 s | 24 hits, 29 s (19 after a Bomb) |

A Brute is a fort problem (gate HP, traps, towers), not a hero duel. A Listener is a hero problem.

---

## 12. Open questions

1. **Start at the keep.** Every night starts with the hero at the keep, so the first seconds are a run to the threatened gap. If playtests show this is dead time on large maps, a day-placed start marker is the fallback.
2. **Revival at half HP.** Full HP on revival would make falls cheaper; half HP keeps them meaningful. Playtest both in S1.
3. **Steward channel rule.** Is "ignore hits under 10" enough to make the Engineer's repair feel distinct, or should the Steward also repair rubble back to 1 HP at night?
