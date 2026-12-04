# Narrative Direction: Defend Tomistan

Status: **authoritative narrative document**, 2026-12-04. Written after the owner's decisions of the same date (rolling invasion, Fort Ledger, dispatches, late-antique frontier tone, Lantern Diorama art). It supersedes `docs/review/03-narrative-critique.md` where they differ, and `docs/10-cosmic-horror-theme.md` on names and premise. Mechanics live in `docs/tech/TECHNICAL-PLAN.md`. This file only sizes the narrative systems.

---

## 1. Pitch and premise

**One line:** *A horde is crossing the frontier, driven south by a star that should not be there. Hold your fort for ten nights, and if it stands, write home what you learned.*

The Empire is old. Its northern province, **Tomistan**, is held by a thin chain of forts, signal towers and roads along the river **Vadra**. This autumn the river was crossed. A whole people is moving south with wagons, herds and families: a goblin and orc confederation. The imperials call them the **Trans-Vadrans**. They call themselves the ***Farthiuda***, "the people on the road". They are not raiding. They are leaving. Over the country they left hangs **the Pale**.

**Each run is a new fort in the invasion's path that has not yet fallen.** You build by day and hold by night. If the fort stands through the last night, a dispatch rider leaves at dawn for the capital with what you learned. If it falls, its lamp goes out, and the next tower down the road sees it go dark. The capital's archive grows **only through victories**. The repetition is the story: the invasion rolls on, fort by fort, and the archive fills with letters from the forts that held.

---

## 2. Setting

**The Empire** has no grand name in play. Its people say "the Empire". Its soldiers say "the Service". It is tired, bureaucratic and short of everything. Reinforcements are promised and rarely come. The roads are still very good.

**Tomistan** is the frontier province, and also its walled capital on the southern plain. The **Dux of Tomistan**, the frontier commander, keeps his office and the **dispatch archive** there. The player never visits Tomistan. They only write to it.

**The Line** is the frontier: river forts (*burgi*), castella, road stations, and signal towers passing fires south. The **Post** runs dispatch riders along the roads. Every fort burns one lamp on its keep at night, as its signal to the next tower. It is the Lantern Diorama's warm light and the game's motif: **the lamp says "still here".**

**The horde.** The *Farthiuda* are goblin and orc kindreds under chieftains (*kindins*), united for now under one war-king (*thiudans*), **Gaisawulfs the Unsleeping**. They are a people on the move, not an army:

- **Wagon-laagers** sit on the horizon. At night their fires are a row of orange points on the map edge where the routes begin. Their lamps answer yours.
- **Warbands** come forward by night. Families, herds and wagons stay in the background. **No non-combatant is ever on the field**, and the game never jokes at the horde's expense.
- **They take no plunder and never go home**, because nobody goes north. 03's question "why do they come?" now has a partial answer, *they are leaving*. Behind it is a worse question: *from what, and did they bring it with them?*

Goblins and orcs stay the species. That keeps silhouettes readable and gives the familiarity something to subvert. The Gothic-style culture, the wagons and the naming language carry the identity, which fixes the Warcraft problem without a new species.

**The Pale** is a fixed pale-white star low in the northern sky. It appeared within living memory, and it stands higher on the horde's side of the river. **It is never explained, never acts and never speaks.** The historical echo is deliberate and kept quiet: the Goths crossed the Danube because something behind them was worse. Here nobody, not even the horde, can say what that something is. Listeners hear it. The war-king listened longest. Some warriors carry it in their bodies or in humming stones. The imperials do not look north if they can help it.

---

## 3. Tone rules

03 §6 still holds: plain words; short lines; understatement; practical people; the Pale is never the subject of a verb of intent; no exclamation marks except the horn; mechanics and flavour stay visually separate; at most one Pale mention per screen. The late-antique frame adds these rules:

1. **Weary, dutiful, practical.** The voice is an officer writing a report by lamplight: dates, counts, requests for nails. Duty is done, never celebrated.
2. **Latin and Gothic in names only.** Titles and places may be Latin-ish (*Castellum*, *Tribune*, *Dux*). Horde names are Gothic-ish. Sentences are always plain modern English, with no faux-archaic grammar.
3. **No real historical people** (Alaric, Fritigern, Athanaric, Theodoric, Ermanaric, Ulfilas, Radagaisus, Valens, Stilicho, and so on) and no real places. Real common words (*thiudans*, *limes*) are fine.
4. **Neither side is evil.** Both are people in a bad winter. The archive lets the player discover that the Empire stalled the horde's first envoys (§7.5). Never moralise. Let it sit in a letter.
5. **Bureaucratic wrongness is the house style of horror.** A record that does not reconcile beats a description of something eerie.
6. **The capital is far away and slow.** Replies are brief, formal and late, and sometimes about the wrong fort.
7. **The diorama is warm.** Copy over the board stays humane and small: bread, rope, the lamp, the well. The cold comes only from the north edge of the screen.

---

## 4. The rolling invasion (meta-structure)

### 4.1 How the front moves

| Model | Rule | Problem |
|---|---|---|
| A. Tug-of-war | Wins push the front back; losses let it advance | A visible failure spiral, and pressure to add catch-up power |
| B. Persistent chain | Fallen forts stay fallen, and later forts are deeper and harder | Punishing; breaks "meta adds 0% stats" |
| **C. The Tide (chosen)** | **The front advances one site per run, win or lose.** Held forts remain as islands behind it | None serious. It mirrors history: the horde bypassed walls it could not take |

The invasion is weather, not a score. The outcome only decides the mark a fort leaves: a **seal** (held, dispatch sent) or a **char mark** (fallen, ledger recovered). **Front position never changes enemy power.** It picks the biome band and the flavour.

### 4.2 A Crossing

- A **Crossing** is 12 fort sites in 3 bands of 4, from the river south:
  1. **The Riverbank**: water barriers, fords, reed beds. **MVP biome.**
  2. **The Hill Roads**: cliffs, switchbacks, ruins of older forts.
  3. **The Pinewood Marches**: forest barriers, farmsteads, the last road stations.
- Each run takes the next site. **Post-MVP:** the front offers **2 sites** to choose from, each showing its band, one map feature and the rumoured enemy types. This choice is informational, never a difficulty choice.
- After site 12 comes a **Winter Report** (§7.5). Then **Year II of the Crossing** starts at the river with new fort names. Years count up forever.
- **Later:** a fort that fell earlier in the Crossing can appear as ruin decoration in a later map of the same band.

### 4.3 The frontier map

One parchment map, drawn as flat 2D SVG/CSS (not in-engine):

- The Vadra along the top, with a small pale dot above it: the Pale.
- The 12 sites of the current Crossing: **wax seal** (held), **char mark** (fallen), **lamp** (current), blank (not reached).
- An ink front line behind the newest site, and Tomistan at the bottom.
- Earlier Crossings in a dropdown ("Year I: 7 held, 5 fallen").

### 4.4 Fort names

Fort names are presentation-only: a hash of the Crossing year and site, never the sim seed. The pattern is **Type + Root + Suffix**:

- **Type by band:** Riverbank uses *Burgus* or *Castellum*. Hill Roads uses *Castellum* or *Turris*. Pinewood uses *Statio* or *Castellum*. Site 12 is *Castra*.
- **Roots (~40 invented):** Tarn-, Ord-, Calv-, Mern-, Quin-, Saltr-, Vell-, Orm-, Brev-, Galt-, Fald-, Corn-, Aud-, Vasc-… Keep a deny-list of roots that make real places (Rhen-, Trev-, Tom-).
- **Suffixes:** -acum, -ana, -ium, -ensis, -ora, -etum.

Examples: *Castellum Tarnacum*, *Burgus Mernana*, *Turris Galtium*, *Statio Ordetum*, *Castra Quinensis*. Soldiers shorten every name in ledgers and dispatches ("Tarnack", "the Mern", "Galt"): drop the type word and clip the rest.

### 4.5 Biomes, the Watch and Daily runs

- **Biomes:** the front's band picks the mapgen profile. The MVP uses only the Riverbank profile.
- **The Watch** (ascension, after 1.0) stays opt-in. On the frontier map, the Pale dot sits lower and further south at each Watch level. A victory at a new Watch level adds one Watch-gated lore letter (10 in total), written from further south: *"The star is visible from Tomistan's walls tonight. The Office notes this without comment."*
- **Daily runs** happen "on another frontier". They leave no mark on the map and send no dispatch, but they still write a Ledger page.

---

## 5. Horde naming bible

### 5.1 Phonology and compounds

- **Sounds:** *th*, *hw*, *w*, *j* (said "y"), and the vowel pairs *ai*, *au*, *ei* ("ee"). No *c*, *q*, *x* or *z*.
- **Endings:** strong male names end in **-s** (*Gaisawulfs*). Weak names end in **-a** (*Ansila*, *Runahausja*). Female names end in -gild, -swintha or -a.
- **Compounds:** one first element plus one last element.
  - First elements: *thiud-* (people), *harj-* (army), *gais-* (spear), *haim-* (home), *frith-* (peace), *sigis-* (victory), *aiw-* (ever), *austr-* (east), *run-* (secret), *swinth-* (strong).
  - Last elements: *-reiks* (ruler), *-wulfs* (wolf), *-munds* (protection), *-gais* (spear), *-mers* (famous), *-gild* (worth), *-hard*, *-bald*, *-ila* (small one).
- **Latinisation (imperial records):** -reiks → -ricus, -wulfs → -ulfus, -munds → -mundus, -mers → -merus. **Imperial UI and documents use the Latin form until the archive reaches *Understood* for that chieftain (§7.3). Only then does the true form appear.** The player watches the Empire learn to say their names.
- **Deny-list** in `data/strings`: all real Gothic, Vandal and Frankish rulers, plus Wulfila, Gaiseric, Roderic, and the stems Amal-, Balth- and Theod-.

**Horde vocabulary** (small text and lore only):

| Word | Meaning |
|---|---|
| *Farthiuda* | "the people on the road", their name for themselves |
| *thiudans* | war-king |
| *kindins* | chieftain |
| *harjis* | warband |
| *wagnaburg* | wagon-laager |
| *Leitilans* / *Mikilans* | "the small ones" / "the great ones", i.e. goblins / orcs |
| *Bleika* | "the pale one", the star (at most once per run) |

### 5.2 Bosses

| Design key | Was | Now | Second name (small) | Notes |
|---|---|---|---|---|
| `warlord` | Warlord Grommash | **Gaisawulfs the Unsleeping** (imperial *Gaisulfus*) | *Vessel of the Pale*; title *thiudans* | Night-10 boss. The name means "spear-wolf". He drives the horde south faster than it can eat, because he has not slept since the star rose. Abilities unchanged (Ground Slam, War Cry, gate charge) |
| `goblinKing` | Goblin King | **Haimareiks, the Wagon King** (imperial *Haimaricus*) | *the Pale Crown* | Night-5 mini-boss (MVP: night 7). The name means "home-ruler", king of a home on wheels. He rides a war-wagon (a cheap prop). Summons raiders from the other route |
| `shamanChief` (v1.1) | Shaman Chief | **Runahausja, the First Listener** | — | Priority-target boss. The name means "hears the secret" |

**Warlord alternates:** *Aiwamunds Nine-Winters* ("ever-protector"), *Hardugais the Tall* ("hard spear"), *Austrawulfs Who Walks First* ("east-wolf"). **Gaisawulfs the Unsleeping is recommended.** It reads easily, it is not a historical name, and "Unsleeping" ties the war-king to the Pale without explaining anything.

**Lore-only chieftains:** **Frithareiks**, who sent envoys asking to settle (§7.5); **Swinthagild**, the widow who leads the orc wagons and argues with the war-king; **Ansila Half-Hand**, the first goblin across the ford.

### 5.3 Enemy renames (checked against the 02 §5.1 v1.0 roster)

Design keys do not change. The big UI name is **imperial**, because the player is an imperial officer and readability comes first. The horde self-name appears in small text once the type is *Understood*.

| Key | Was | Imperial name | Soldier slang | Horde self-name |
|---|---|---|---|---|
| `goblin` | Goblin | **Goblin Raider** | "littles" | *Gangans*, "walkers" |
| `goblinArcher` | Goblin Archer | **Goblin Bowman** | "reed-shooters" | *Arhwans*, "arrow-folk" |
| `sapper` | Sapper | **Goblin Sapper** | "hummers" | *Stainabairans*, "stone-bearers" |
| `wolfRider` | Wolf Rider | **Wolf Rider** | "the quick" | *Wulfarinnans*, "wolf-runners" |
| `orc` | Orc | **Orc Shieldman** | "shields" | *Skildjans*, "shield-men" |
| `brute` | Brute | **Brute** | "hollowmen" | *Daurbrikans*, "gate-breakers" |
| `shaman` | Shaman / Listener | **Listener** | "listeners" | *Hausjands*, "the hearing ones" |
| elite | Elite | prefix **Crowned** | "crowns" | *Fraujans*, "lords" |
| `berserker` (later) | Berserker | **Wode** | "wodes" | *Wodans*, "the possessed" |
| `ram` (later) | Battering ram | **Ram** | "the knocker" | *Daurhamars*, "gate-hammer" |

The orc sapper and orc shaman stay cut, as 02 recommends.

---

## 6. Imperial naming

| Faction | Place in the Empire | Commander title | Stance toward the Pale (03 §5) |
|---|---|---|---|
| **Humans, the Limitanei** | Citizens and regular frontier troops; most forts are theirs | **Tribune** | Denial and duty. Shrines face south |
| **Elves, the Treaty Kin** | An older forest people, bound by an ancient treaty: they hold forts, and their groves are left alone | **Warden** (of the Treaty) | Intimacy and temptation. They hear it best |
| **Dwarves, the Fabricae** | Imperial engineers and arms-makers under contract. They build the forts, and they hold the ones nobody else will | **Magister** | Guilt. Their ore hums |

**Offices:**

- **The Dux of Tomistan** is an office, never a face. Replies come "from the Office of the Dux".
- **P.** is an archive clerk who adds initialled margin notes. P. is the capital's only character, and the one who notices discrepancies.
- **The fort's people:** the **optio** (second in command), the **clerk** (keeps the Ledger), the **lamp-keeper**, and the **rider**, who appears only in the victory moment.
- **The Post's motto**, used as a header line: *The road is held.*

**Heroes for 1.0** (02 §7.2):

| Hero | Name | Line |
|---|---|---|
| Human Captain | **Tribune Calla Marro** | "Walls first. Questions in the morning." |
| Elf Ranger | **Saelith** of the Treaty Kin | "I see further than I would like." |
| Dwarf Engineer | **Magister Fennick Burr** | "Everything hums if you build it right." |

The other six heroes keep their 03 names. Human names shift Latin-ish (Corin Vey → **Corvin Vey**, Old Tamsin → **Old Tamsa**).

**Recurrence (from 03, reframed):** one hero commands many forts. If a hero has fallen at one fort and later commands a fort that holds, P. writes: *"Tribune Marro is recorded fallen at Burgus Mernana. The Office asks which report is in error."* This is never resolved.

---

## 7. Dispatches (core new feature)

### 7.1 What a dispatch is

A dispatch is a sealed letter from a victorious commander to the Office of the Dux, written at the dawn after the final night. **Only victories send one.** An overrun fort sends nothing. Its Ledger page is "recovered by a road patrol" and tells how the fort died, never what was learned. That keeps both promises: every run gets a story, and only wins add knowledge.

| Part | Source |
|---|---|
| **Header** | Generated: fort, date ("the morning after the tenth night, Year I of the Crossing"), commander |
| **Report** | Generated from `runLog`: 1–2 Ledger-style sentences |
| **Lesson** | **Player choice:** pick 1 of up to 3 lessons drawn from the enemies, bosses and conditions actually met in this run |
| **Lore** | Automatic: the next fragment on the lore track, as a postscript |

**Option, default OFF:** a **partial dispatch** ("a rider got out") for a lost run that had already killed the night-5 boss. It would carry a report and lore but no lesson. It is a playtest flag in case new players are starved of archive progress. The owner's rule (victory only) stands unless playtests argue otherwise.

### 7.2 Lessons: information and sidegrades, never stats

**Hard rule:** with an empty archive, a player can still read every threat and win. The full preview from 02 §5.2 (routes, icons and counts, modifiers) is the baseline and is never hidden. Lessons add precision, counters and pool variety. **Meta still adds 0% stats.**

### 7.3 Knowledge tiers

Each enemy type and boss has three tiers. One lesson moves it up one tier.

| Tier | Codex of the Road (bestiary) | In play |
|---|---|---|
| **Rumour** (default) | Imperial name, silhouette, and one rumour line that **may be wrong** ("They say the hummers are drunk on something"). Qualitative stats ("tough", "fast") | Baseline: icon and count on threat cards |
| **Observed** (1st lesson) | Exact stats and timings. The rumour is struck through and corrected in the sender's hand | Numbers in tooltips; **counter tags** (*Trap*, *Hero*…) on threat cards; target preference in the night preview |
| **Understood** (2nd lesson) | Horde self-name, behaviour notes, one line from the horde side | **One counter item enters the draft pool** (e.g. Goblin Sapper → *Sappers' Bane*; Orc Shieldman → *Kill Box*). In "?" groups, this type's silhouette is shown |

**Bosses** follow the same tiers. At *Understood* the true Gothic name replaces the Latin one, and wind-up decals gain a countdown pip. Boss lessons are offered only after the boss has been killed.

**Conditions** (Clear Sky, Hollow Fog, Siege, the wagon-laager, i.e. how threat budgets are composed) take lessons too. *Observed* shows exact modifier numbers. *Understood* adds one related pool item.

**v1.0 total:** 7 types × 2, Crowned × 2, 2 bosses × 2 and 4 conditions × 2, which makes **28 lessons**.

**Renown** (earned in every run) still buys general pool variety and charters (TECHNICAL-PLAN §6.2). Lessons are a separate, victory-only channel scoped to counter items. No item can be unlocked through both.

### 7.4 The lore track

The lore track has **24 fragments** in three movements of 8. Each fragment is 1–3 sentences. **Each one answers nothing and asks one new question** (03 §3c).

1. **The Crossing** (1–8): who the horde are, the wagons, the envoys, the missing plunder.
2. **The Listeners** (9–16): the horde's own fear, the humming stones, the Dwarves' ore.
3. **The Unsleeping** (17–24): the war-king, why nobody goes north, the star seen from further south.

On top of these come 10 Watch-gated fragments and one Winter Report per Crossing. Once the track is exhausted, dispatches carry a report, a lesson while any remain, and occasionally a reply.

### 7.5 Sample dispatches and replies

Only the first header is given in full. The *[Lesson]* tag is the unlock stamp. Italics mark the lore postscript.

> **1.** *To the Office of the Dux, Tomistan. From Burgus Mernana, the morning after the seventh night, Year I of the Crossing.*
> The fort stands. Their small ones came over the ford in hundreds and climbed where the wall was soft. Keep the walls whole and they do not climb.
> *[Lesson: Goblin Raider, Observed]* *They brought no carts for plunder. I do not know what they eat.* Tribune Calla Marro.

> **2.** *From Castellum Tarnacum.* The fort stands. The hummers carry a warm stone and run at the wall. Kill them before the fuse ends. Traps take them well.
> *[Goblin Sapper, Observed]* *The stone does not cool. We put it in the river. The river is fine. The fish are fine.* Magister Fennick Burr.

> **3.** *From Turris Galtium.* We hold. Their bowmen shoot from the reeds at the workers, not the soldiers. A wall between them and the quarry was worth more than a tower.
> *[Goblin Bowman, Observed]* *A prisoner said the reeds on their side are dead. I asked what killed them. He said "the looking".* Warden Ilys.

> **4.** *From Castellum Vellora.* The fort stands. We killed the one they call the Wagon King. There were children on the wagon behind him. His people took them back under a white cloth, and we let them go.
> *[Haimaricus, Observed]* *His crown was iron with something pale worked into it. The smith will not melt it down.* Tribune Calla Marro.

> **5.** *From Statio Ordetum.* We hold, barely. The shieldmen walk into arrows as if paid to. Put towers where they must stop at a wall, and they die stopped.
> *[Orc Shieldman, Understood: Kill Box enters the pool]* *They call themselves Farthiuda, "the people on the road". I asked where the road ends. He did not understand the question.* Magister Fennick Burr.

> **6.** *From Burgus Quinora.* The fort stands. On clear nights our towers fall short. The men say the air is thick. It is not thick. I measured.
> *[Clear Sky, Observed]* *They will not fight under the star if they can wait for cloud. Tonight they could not wait.* Corvin Vey, for the Tribune.

> **7.** *From Castellum Saltrium.* We hold. A Listener heals everything near it. Kill it first or do not bother with the rest. Saelith put an arrow in one at two hundred paces. It finished its sentence.
> *[Listener, Observed]* *What it said, as near as the interpreter could write it: "It is not behind us. It is above us. Walk."* Saelith of the Treaty Kin.

> **8.** *From Turris Ormana.* The fort stands. The hollowmen went for the gate and nothing else. They kept walking with arrows in them that should have stopped an ox.
> *[Brute, Understood: they are Daurbrikans]* *We opened one. It had not eaten in a long time. Nothing was inside that should not be. That is what I cannot get past.* Magister Fennick Burr.

> **9.** *From Castellum Brevana, Year II.* We hold. The wolf riders never take the gap the others take. Always leave someone at the second gap.
> *[Wolf Rider, Observed]* *The wolves will not face north. They lie with their backs to it. So do ours now.* Tribune Calla Marro.

> **10.** *From Statio Faldetum.* The fort stands. Gaisulfus is dead. He came at the gate himself, three times, in a straight line. The third time it held.
> *[Gaisulfus, Observed]* *His people say he had not slept since the star came up. The Listener we kept says he still has not.* Warden Ilys.

> **11.** *From Castellum Cornacum.* We hold. There are four envoy banners in the laager, all white, all old. Someone among them once asked to cross in peace.
> *[Wagon-laager, Observed]* *The Archive will have the reply to those envoys. I would like to read it.* Tribune Calla Marro.

> **12.** *From Turris Vascium.* The fort stands. Fog came off the river against the wind. Their Listeners walked through it as if it were day.
> *[Hollow Fog, Observed]* *Forty stone. Thirty-nine. Wall's up. Hum's down. The ore in our forge and the stone in the hummers' hands sing the same note. I tested it twice.* Magister Fennick Burr.

**Replies** come after dispatches 1, 3, 6, 10, 15, 20 and 24, and with every Winter Report. They carry a red seal, and sometimes P.'s note.

- **After 1:** *The Office acknowledges your dispatch. Reinforcements are approved and will follow when the roads permit. Hold.*
- **After 3:** *The Office asks that no further stones be sent to Tomistan.* (P.: *One arrived anyway. It is in the cellar.*)
- **After 6:** *The council asks whether the enemy can be reasoned with. The council has asked this before.*
- **After 10:** *The Office confirms that a reply to the envoys of one Frithareiks was approved in the first month of the Crossing. It was not sent. No rider is recorded.* (P.: *I found it in the wrong drawer.*)
- **After 15:** *The Office notes two reports of the same officer's death at different forts. Please correct your records.* (P.: *Ours are correct.*)
- **After 24:** *Tonight, for the first time, the star could be seen from the archive window. The Office notes this without comment.*
- **Winter Report:** *Year I of the Crossing ends. Of twelve forts, seven held and five fell. The wagons are in the hills. Next year's lines will be drawn at the river again. The road is held.*

### 7.6 The archive UI (cheap)

The archive is one modal, **"The Archive at Tomistan"**, built in HTML/CSS on a parchment texture, with three tabs:

1. **The Line:** the frontier map (§4.3).
2. **Dispatches:** letters in date order. Replies sit between them under a red seal, and unread letters carry a wax dot.
3. **Codex of the Road:** the bestiary with a Rumour, Observed or Understood stamp on each entry, and the lore track as a numbered list with gaps for unread fragments.

Assets: one parchment texture, four seals (3 factions plus the Dux) as SVG, one map SVG and one serif font.

**The dispatch moment** on the victory screen takes about 10 s: the dawn preset, then the 1-of-3 lesson cards, then the letter writing itself line by line, then the seal stamp. In the diorama, the rider leaves by the south gate and the lamp-keeper puts out the keep lamp. The archive then opens on the new letter.

---

## 8. The Fort Ledger (reframed)

The Ledger is the fort's daybook, kept by its clerk. It is built as in 03 §3a and TECHNICAL-PLAN §6.7: generated from `runLog`, 4–6 sentences, in the faction voice. What changes:

- **The header** replaces the garrison number: *"Ledger of Castellum Tarnacum, Year I of the Crossing, site 4 of 12. Commander: Tribune Calla Marro."*
- **A held fort's** page is sealed and attached to its dispatch. **A fallen fort's** page has a burnt edge and the footer *"Recovered by a road patrol after the wagons passed."* It is filed under the char mark on the map.
- **The frontier record** replaces the Roll. It keeps one row per fort: year, site, name, faction, commander, nights, outcome and cause.

**Ledger lines:**

1. *The east ford was walled on the first day. The littles found the second ford on the third night.*
2. *Two workers did not come back from the outer quarry. The quarry was kept.*
3. *The hummers reached the gate once. It was rebuilt by noon, at half the cost of the first.*
4. *On the sixth night the Listeners came. The Tribune killed two herself and would not say how.*
5. *The lamp was relit four times. The lamp-keeper asked to be moved to the south tower.*
6. *The laager fires went out one by one before dawn. Nobody on the wall counted them aloud.*

---

## 9. Copy

**Start screen:** *"The wagons are three days north of Castellum Tarnacum. It has not fallen. Take command."*

**Night titles** use 03's format: the big title is mood and the small subtitle is mechanical. Boss names appear in their imperial form until the boss is *Understood*.

| Night | Title | Subtitle |
|---|---|---|
| 1 | The First Night | Goblin Raiders, north ford |
| 2 | Arrows from the Reeds | Goblin Bowmen |
| 3 | Shields on the Road | Orc Shieldmen |
| 4 | Something That Hums | Goblin Sappers |
| 5 | The Wagon King | Haimaricus, with raiders |
| 6 | Hollow Feet | Brutes, gate-seekers |
| 7 | They Are Listening | Listeners |
| 8 | Wolves at the Second Gap | Wolf Riders |
| 9 | The Long Night | All routes, one unknown warband |
| 10 | The Unsleeping | Gaisulfus, *thiudans* of the Farthiuda |

**Horn banners:**

- "The horn. The north ford."
- "The horn. The star is up."
- "The horn. You cannot see the laager fires."

**Defeat lines** (one per run, chosen by cause):

1. *The lamp at Castellum Tarnacum went out on the sixth night. The next tower down the road saw it go.*
2. *They came over the east wall where it had been mended twice. Nobody was left to mend it a third time.*
3. *The Tribune was the last at the gate. The star was clear.*
4. *By morning the fort was empty. They had not taken anything. They never do.*
5. *The wagons rolled past Burgus Mernana by noon. The next fort on the road is already lighting its lamp.*

**Victory lines:**

1. *(standard)* The Unsleeping fell before dawn. The fort held. At first light the rider left by the south gate with the dispatch case. *The pale star was still there in the morning.*
2. *(no workers lost)* Every worker came home. The dispatch was sealed by noon. *Someone had carved a second star above the gate. Nobody would say who.*
3. *(Elves)* At dawn the trees were quiet, all of them facing north. The Warden wrote the dispatch herself. *We held. We listened. Not too long.*

---

## 10. Mechanical hooks summary

| Feature | Tech / design support | When |
|---|---|---|
| Premise copy, renames, night titles | Data only (`data/strings`, display names in `data/enemies`) | **MVP (S2)** |
| Fort name generator | ~40-line presentation function + root deny-list; hash of (year, site) | **MVP** |
| Frontier record and the Tide | `meta.front`; the MVP shows a plain list, the map UI comes later | **MVP** record; map in S4 |
| Ledger with sealed/recovered variants | Existing `runLog` + templates; 2 header/footer variants | **MVP** |
| Dispatch on victory (header, report, lore) | `meta/dispatch` composer; `dt.archive` key | **MVP** (8 fragments, 1 reply) |
| Lesson choice and knowledge tiers | `meta.knowledge`; 1-of-3 lesson cards; UI reads tiers (tooltips, counter tags, "?" silhouettes) | S4 (MVP stores tiers and shows them in the Codex only) |
| Understood → counter item in the pool | Reuses `poolUnlocks`; each lesson's data names its item | S4 |
| Replies, P.'s notes, boss true names | Data keyed by dispatch count; tier-aware display names | S4 |
| Bands → biomes; choose 1 of 2 sites; Winter Report | Band is a run-creation input to mapgen; frontier map offers | S5 |
| Laager fires on the map edge | Emissive points at spawn edges (presentation) | S3 |
| Partial dispatch (off) | Data flag | Playtest only |
| Watch-gated lore; the star drifting south on the map | Watch level → marker + 10 fragments | S7 |
| Ruins of fallen forts | Decoration fed by the frontier record | Later |

**v1.0 writing budget:** 28 lessons, 24 lore fragments, 7 replies, 3 Winter Reports, ~40 ledger templates, 10 night titles, ~15 victory and defeat variants, ~40 name roots. That is about 6,000 words of in-game text, all in data tables.
