# Review 03: Narrative and Theme Critique

> **Note (2026-12-04):** superseded in part by [`docs/10-narrative-and-theme.md`](../NARRATIVE-DIRECTION.md) per owner decision 2026-12-04.
> The rolling-invasion premise, dispatches, frontier record and Gothic-style names replace this review's garrison count, the Roll and its renames; the voice guide (§6) still applies.

Reviewer lens: narrative design for roguelites, where story has to work across repetition. Sources: `00-design-digest.md`, `10-cosmic-horror-theme.md` in full, `01`, `02`, and skims of `05`, `06`, `07`, `08`. Mechanics and tech are covered by other reviewers. This review touches them only where narrative depends on them. Effort tags: **S** is under a day of writing or data, **M** is a few days and needs a small system, **L** is a new system.

---

## 1. Verdict

**Short version:** the core image is excellent and the delivery plan is almost absent. The Pale is a strong, cheap, disciplined horror device. Right now it is decoration over a generic goblins-and-orcs defence game. Nothing in the design makes run 12 tell you more than run 2 did. A roguelite that wants its story to bring players back has to deliver that story through the repetition itself, and this design delivers it through wallpaper.

### Strengths worth protecting

1. **The rule "never explain The Pale" is a real asset.** Restraint is what keeps cosmic horror working. Bloodborne's moon, Dredge's fog and the Old Man in Inscryption all work because the player is left holding the question. One fixed object, the star, gives you a single motif that is easy to recognise, costs one mesh and is impossible to over-render. Keep it.
2. **"The pale star was still there in the morning"** is the best line in the docs. It turns a win into unease and gives a reason to replay in eleven words. It is the seed of the meta-arc proposed in §3.
3. **The horror stays out of the units.** No tentacles, no horror faction, and goblins that are *changed* rather than replaced. This protects readability, which a tower-defence game needs most of all, and it keeps the art budget low.
4. **Small, precise wrongness.** Trees growing toward the star, banners hanging still, a carving nobody remembers making, a merchant who leaves before dark. These are good environmental-storytelling beats, and almost all of them are cheap.
5. **The names "Listener" and "Hollow Fog"** are good. "Listener" also echoes the Elves' mana ("listening without losing yourself"), which is a thematic rhyme you should use on purpose (§5).

### Biggest problems

1. **No persistent narrative.** Each run starts with the same premise and ends with the same line. There is no reason in the fiction to start again, and nothing that rewards the player for having done so. Renown exists only as a number.
2. **The horror cannot escalate.** "Never explain" has turned into "never develop". A mystery needs to deepen even if it never resolves. Right now the Pale on run 30 is exactly the Pale on run 1, and by about run 5 the player will stop noticing it.
3. **The theme is kept out of the mechanics on purpose, so it lives only on the surface.** The "flavour only, no numbers" rule protected the scope, which was the right call for a fast overlay. As a permanent rule it means the Pale never asks the player to *do* anything, so the horror never becomes a decision. The best moments in Inscryption, Cultist Simulator and Darkest Dungeon are always choices.
4. **Fiction and mechanics contradict each other on night.** The lore says "every night something hungry comes", but night is a 50% modifier in waves 6 to 9 only (digest #43). Most battles therefore happen in daylight, so the central image of the game is off screen most of the time.
5. **Several hooks cannot be built on the planned tech.** Shadows that fall *toward* the star conflict with lighting that uses only the sun. A whisper "that stops when the player turns" does not work with a fixed-tilt top-down camera. Fog "against the wind" has no wind to move against. These need cheap reinterpretations (§7), not cuts.
6. **Option B was only partly applied.** Doc 10 lists hero lore lines, quiet wave subtitles and event lines, but `05`, `07` and `08` contain almost none of them. The best flavour text exists only in the overlay doc, so whoever builds the game will not find it. Wave names in `07` are still mechanical labels ("Sappers", "Brutes", "Shamans").
7. **The identity is borrowed.** "Warlord Grommash" is lifted from Warcraft (Grommash Hellscream). Together with orcs, goblins, wolf riders and a war cry, it makes the game read as Warcraft fan fiction. It must be renamed.
8. **Events are too rare to carry story.** A 25% chance after waves 4 to 9 works out to about 1.5 events per run. The merchant, the best recurring character in the docs, might appear once in two runs.

---

## 2. Identity

### Current state

- **Title:** "Fort Roguelike" is a placeholder. The repo name "defend-tomistan" implies a place, Tomistan, that no doc mentions. One of the two has to win. A named place is better: players remember places (Hallownest, the Hamlet, Greenhaven), not genres.
- **Tone statement:** "High fantasy first, cosmic horror second" is a good *constraint* and a weak *identity*. Taken alone, "fantasy fort defence with a creepy sky" will not stand out on a storefront or itch page. Its value is in the *contrast*: warm, ordinary, competent people doing practical work under something indifferent. Say that directly.
- **Goblins and orcs:** familiar, but not fatal. Darkest Dungeon used brigands and skeletons, and Kingdom used generic greed creatures. The problem is not the species. The problem is the *Warcraft styling* (green orcs, war chiefs, Grommash) and the absence of any reason they come. Give them a reason that is a question (§5) and the familiarity starts to work for you: the player knows what a goblin is, so a goblin that behaves *wrongly* is unsettling.

### Missing one-line pitch. Proposed:

> *Build a fort by day. Hold it by night. Above you, a star that should not be there is watching, and every fort before yours has fallen.*

### Three sharper premise and title options (all keep fort, 3 factions, waves, The Pale)

**A. "Tomistan" / "The Watch at Tomistan" (recommended).** Tomistan is the fort site on the old north road. **Each run is a new garrison.** The ledger says the fort has fallen *N* times, and you are garrison *N+1*. The ruins of earlier keeps are part of the fiction (and, later, part of the map). This explains permadeath in the fiction the way Hades explains death with the Styx: repetition *is* the story. It also uses the repo name, so the identity question is settled. Pitch: *"Tomistan has fallen eleven times. Sign the ledger."*

**B. "Under the Pale."** This puts the motif first and is more marketable as horror. The premise is the same, but the meta-arc leans harder on the star changing across runs (§3e). Risk: it promises more horror than "fantasy first" delivers, and players will expect a spookier game.

**C. "Lamplight" / "The Last Lamp."** Every fort on the north road is a "lamp", a light kept burning so travellers know the road is held. When a lamp goes out, the road behind it goes quiet. The keep's light at night, already in doc 04, becomes the heart of the game, a warm light set against a cold one. Pitch: *"Keep the lamp lit until morning."* This is the most distinctive emotionally and the gentlest in tone.

Recommendation: **A, with C's lamp as the keep's visual motif.** The garrison-number premise is what turns roguelike repetition into narrative, and it costs almost nothing.

---

## 3. Narrative delivery across runs

The principle from Hades, Slay the Spire and Inscryption is this: **each run should leave a mark, and each return should be acknowledged.** Every item below is text plus small amounts of state. There are no cutscenes and no voice acting.

### 3a. The Fort Ledger: a per-run chronicle (MVP, S–M)

At defeat or victory, show a short parchment-style page generated from the run's event log, then save it. Keep the last 20 runs plus every win.

> **Ledger of Tomistan, Garrison XII.** Commander: Captain Edda Marrow (Humans).
> Held seven nights. The north wall fell on the fourth night and was raised again by morning. Two workers did not come back from the quarry. On the sixth night the Listeners came, and the Captain killed three of them herself.
> The keep fell on the seventh night. The star was clear.
> *Entry ends.*

- **Build:** an append-only `runLog` of typed events (wave cleared, wall segment lost, worker died, boss killed, hero fell, event choice, epic boon taken, modifier) and about 40 sentence templates in `data/ledger.js`, chosen by priority (first, worst and last events win). Tech support: the state module must record events. It already tracks most of this for the aftermath summary.
- **Why it matters:** it turns a 20-minute loss into a story the player owns. It is Darkest Dungeon's obituary with zero art cost, and it is the cheapest way to give a failed run meaning.
- Keep the ledger factual and dry. The horror comes from the facts, not the adjectives.

### 3b. Garrison count and the Roll (MVP, S)

The start screen shows "Garrison XIII is called to Tomistan." The ledger lists every garrison in a scrollable roll with the faction, commander, nights held and how the run ended. Nine named heroes (see §5) recur, so the player sees "Captain Edda Marrow" fall on garrisons III, VII and XII. Do *not* explain why the same captain can come back. Call each one "a Marrow", or simply let it stand. Players will find it uncanny, and that is the point.

### 3c. Fragments: lore that unlocks from play, not from purchase (M4, S per fragment)

About 30 short fragments (1 to 3 sentences). Each one is written as an in-world document: a previous commander's margin note, the merchant's tally, a Listener chant badly transcribed by a scout, a Dwarven survey, an Elven tree-count. They unlock from **milestones**, not renown spending, so they cannot compete with power unlocks.

- First sapper killed before its fuse ends → *"The stone it carried was warm. It hummed in my hand for an hour. I put it in the well. I should not have put it in the well."*
- First win with each faction → a different "morning" fragment.
- Ten Listeners killed in one run → a fragment of the chant, rendered as words, each one slightly wrong.
- Losing to the same boss three times → a fragment from the *enemy's* side, in one line.

Rule: **each fragment answers nothing and asks one new question.** Cultist Simulator and Bloodborne item descriptions are the model. Store them in a Ledger tab next to the bestiary.

### 3d. Recurring characters (M4, S–M)

- **The Merchant (name him, e.g. "Hesk").** Give him a pool of about 25 lines, gated by the garrison count, and say one line per visit. Early lines are just commerce. Later he remembers previous garrisons: *"Your Dwarf bought rope. Good rope. You'll want rope."* Around garrison 20 he says something that implies he has been doing this a very long time. He is never a cultist and never explained, exactly as doc 10 says. **Mechanics ask:** the merchant must be seen more often for this to work. Either raise his frequency or guarantee one visit per run (e.g. after wave 5 or 6). Flag this to the mechanics reviewer.
- **The Wandering Hero becomes one person** ("the woman who will not look up"). She recurs across runs. If refused she sometimes appears in the next garrison's ledger as having passed by. One line each time.
- **Nemesis-lite (later, M):** if the Goblin King's mini-boss wave is survived with him escaping or at low HP, he returns next run with a scar and one line on his banner. A cheap Shadow of Mordor echo. It needs a "flee" behaviour, so it is not MVP.

### 3e. The Watch: Pale stages across runs (post-MVP, M; needs mechanics)

After the first win, the star "draws nearer". This is an ascension or Heat ladder (Slay the Spire, Hades), and each step adds one **visible** change and one modifier:

| Watch | Visual tell | Example modifier (for mechanics reviewer) |
|---|---|---|
| I | Star very slightly larger | Clear-sky nights more frequent |
| II | Trees lean visibly north | One extra Listener per wave from W4 |
| III | A second carving appears on the keep | Epic boons appear only as Pale Gifts (§4) |
| IV | Banners never move | Elites from W5 |
| V | The star is visible by day, faintly | Grommash replacement gains a third ability |

This is the main way the mystery *escalates* without being *explained*. The star never does anything. It just gets closer.

### 3f. Endings and victory variants (M4, S)

- Win text changes with what happened in the run: flawless, never lost a worker, hero never fell, a particular faction (examples in §6).
- **Meta ending** after a win with all three factions (or at Watch V): the morning text changes once. *"In the morning the star was gone. Nobody in the fort could say when it had set. Nobody could remember which way north was."* Afterwards the star is back. This is an ending that is a question, and it costs one string and a flag.
- An optional much later secret: a run where you never took a Pale Gift ends with a fragment from the first builders explaining the carving above the gate... in a language nobody can read.

### 3g. Bestiary as a story surface (M4, S)

Entries gain lines at kill thresholds (1, 25, 100), in the voice of the fort's quartermaster. Darkest Dungeon and Dredge do this. Example, Goblin Grunt at 100 kills: *"They carry no food. They take nothing back. We have stopped asking what they are for."*

---

## 4. Ludonarrative fit: making The Pale mechanically present

The current rule ("no numbers change for theme") was right for a one-day overlay. As a permanent rule it caps the theme. Options:

| Option | What it is | Pros | Cons |
|---|---|---|---|
| **1. Status quo** | Flavour only | Zero cost, zero risk | Horror is wallpaper; dead by run 5 |
| **2. Feedback-only coupling** | Pale audio and visuals *report* existing mechanics (whisper volume = Listeners alive; sapper hum = sapper approaching; pale eyes brighter on elites) | No balance change; *improves* readability; horror becomes information | Still asks for no choices |
| **3. Night as default fiction** | Every battle is at night (dusk or moonlit, readable). The current "night" modifier becomes **"Clear Sky: the Pale is up"**, with the same −15% tower range. The others become Overcast (none), Hollow Fog and Rain | Fixes the core contradiction; star on screen every battle; no new numbers | Lighting must stay readable; needs a lighting preset per condition (cheap) |
| **4. Pale Gifts** | Some boon cards (all epics, or a 4th optional card) are pale-marked: strong upside plus an explicit cost (e.g. "+1 Listener per wave", "next wave is Clear Sky", "a worker leaves the fort", "+10% elite chance") | Uses the existing boon system and data tables; the player chooses complicity; Hades Chaos boons and Inscryption's bargains prove it works | Needs balance numbers; breaks rule #7 of doc 10 |
| **5. Dread meter** | New fort-wide resource | Strong genre signal | New system; duplicates Human morale; readability tax; doc 10 rightly prohibits it |
| **6. The Watch** | Cross-run escalation (§3e) | Mystery escalates; long-term goal | Needs ascension design and testing |

**Recommendation:** relax the rule in a **bounded** way. Write it into doc 10:

> *The Pale may touch numbers in exactly two places, and both are player choices: Pale Gifts (within a run) and the Watch (across runs). Everywhere else, the Pale only reports what the mechanics are already doing.*

- **MVP:** Option 2 (free) plus Option 3 (lighting presets and a rename).
- **Milestone 4:** Option 4, Pale Gifts. It fits the existing hint that epic boons already glow pale. Today that glow says "the strongest power comes from the thing you fear" and then never cashes the cheque. Make the gift explicit, and the player's hand becomes the horror. Do **not** explain who gives them.
- **After launch:** Option 6, the Watch.
- **Never:** Option 5. Human morale already *is* "holding against dread". Lean on that instead.

One more coupling to consider: **renown currently rises from kills**, so the fiction says "stories about the fort". Keep renown, but let the Ledger *be* the visible form of renown. Renown spent unlocks *pages*, and that makes the meta currency feel diegetic.

---

## 5. Factions, heroes, enemies

### Factions: give each a different relationship with the same sky

All three are stock Tolkien today. Do not change their mechanics. Change their **stance toward the Pale**, and let it show in UI text, building names in small text and ledger voice.

| Faction | Stance | Voice (ledger and UI) | How it shows in play |
|---|---|---|---|
| **Humans, the Road Watch** | **Denial and duty.** They do not look up. Shrines face *south*. | Procedural, military log: "Wall raised. Two lost. Holding." | Morale gain lines: "The bell was rung. No one looked north." Shrine candles all lean south (a visual). |
| **Elves, the Listening Kin** | **Intimacy and temptation.** They hear it best and want to hear more. Mana is "listening without losing yourself", and Listeners are what happens when you lose yourself. | Present tense, plural, quiet: "We count the trees. There are more facing north tonight." | Living walls lean north as they regrow. Make this an explicit rhyme: the Elf Druid and the enemy Listener are the same act, one with restraint. Elves should be the most likely to *take* Pale Gifts (via soft draft weighting, a mechanics ask). |
| **Dwarves, the Deep Hold** | **Guilt.** They dug, found ore that hums, and suspect they called it. | Blunt, counting, gallows humour: "Forty stone. Thirty-nine. Wall's up. Hum's down." | The forge "makes the hum quiet". The sapper hum and the rune ore hum are the *same sound*, which the player will notice. |

### Heroes: names, one line of voice, a relationship with the Pale

`02` and `05` both ask whether heroes should get names. **Yes.** Recurring named heroes are what make the Roll (§3b) work. Archetype titles stay as the class label.

| Hero | Name | Line | Pale relationship |
|---|---|---|---|
| Captain (H Vanguard) | Edda Marrow | "Walls first. Questions in the morning." | Has seen it every night for ten years and stopped looking. |
| Duelist (H Striker) | Corin Vey | "Point me at the loud one." | Sells Listener teeth. Doesn't keep any. |
| Marshal (H Warden) | Old Tamsin | "Bread, then arrows, then prayers." | Counts the stores twice when the sky is clear. |
| Thornkeeper (Elf Vanguard) | Ilys | "The wall will hold. It wants to." | Her walls grow toward it. She cuts them back each dawn. |
| Ranger (Elf Striker; *rename the unit*) | Saelith | "I see further than I would like." | Can see something *on* the star. Won't say what. |
| Druid (Elf Warden) | Aunveth | "Listen with me. Not too long." | The closest of anyone to becoming a Listener. |
| Shieldbearer (D Vanguard) | Brannoc Holt | "Stand behind me. Further." | Never looks up. Says it's the helmet. |
| Slayer (D Striker) | Grisa Ninefold | "Count them for me after." | Swore an oath to kill until the hum stops. |
| Engineer (D Warden) | Fennick Burr | "Everything hums if you build it right." | Found the first humming ore. Hasn't told anyone. |

All nine are normal people, as doc 10 requires. Nobody is chosen.

### Name collisions (digest #34): fix them with grammar rules, not one-off renames

- **Role "Warden" vs Elf hero "Warden":** rename the **role** to **Steward** (Vanguard / Striker / Steward). Rename the Elf hero **Thornkeeper**.
- **Ranger hero vs Ranger unit:** keep the hero class as Ranger. Rename the Elf special unit **Wayfinder**.
- **Human Archer vs Elf Archer (different stats):** Elf core ranged becomes **Longbow**, Dwarf stays Crossbowman, Human stays Archer.
- **Boons reusing ability names** (Rally, Shield Wall, Hold the Line, Far Shot, Fast Repair...): adopt a **naming grammar**:
  - *Abilities* are **verbs or commands**: Rally, Volley, Entangle, Bash.
  - *Passives* are **oaths or sayings**: Hold the Line, Grove Heart.
  - *Boons* are **things you are given**, as nouns with "of": *Banner of the Road*, *Whetstone*, *Tar Barrels*, *Second Quiver*. Pale Gifts are **unsettling nouns**: *A Cold Coin*, *The Quiet Hour*, *Unasked Mercy*.
  - Generic "Free Archer" boons become *Volunteer* (unit given by faction: archer, longbow or crossbow). This also fixes the Dwarf-archer mismatch (#33).

### Enemies

- **Rename Grommash.** It is a Warcraft character and an IP and identity liability. Suggestions: **Varrog the Unsleeping**, **Uthrak Nine-Winters**, or keep him nameless as **the Warlord** with the second name *Vessel of the Pale*. The anonymous version is stronger horror.
- **Give the raids a question.** Bestiary and ledger lines should keep asking *why* they come: they carry no food, they take no loot home, they come from the north and never retreat north. Never answer it.
- **Rename the waves to carry mood. Keep the mechanical label as the subtitle**, the reverse of the current plan, because players read the big text:

| W | Title (big) | Subtitle (small, mechanical) |
|---|---|---|
| 1 | The First Night | Goblin grunts, north road |
| 2 | Arrows from the Treeline | Goblin archers |
| 3 | Something That Hums | Sappers |
| 4 | Heavy Feet | Orc brutes |
| 5 | The Pale Crown | Goblin King |
| 6 | They Are Listening | Shamans |
| 7 | The First Listener | Shaman Chief |
| 8 | No Pain | Berserkers |
| 9 | The Long Night | All routes |
| 10 | The Vessel | Warlord |

---

## 6. Text and voice style guide

### Tone rules

1. **Plain words, concrete nouns.** Stone, rope, bread, wall, star. No "eldritch", "unspeakable", "madness", "cosmic", "Lovecraftian", "abyss" or "ancient evil". If a word sounds like a horror genre label, cut it.
2. **Short.** UI flavour: 12 words or fewer. Event story: 2 sentences or fewer. Ledger sentences: 15 words or fewer.
3. **Understate.** Report what happened, not how it felt. The reader supplies the dread.
4. **People are practical.** Nobody panics in text. Fear shows as routine: counting, not looking, leaving before dark.
5. **The Pale is never the subject of an active verb** that implies intent ("the Pale wants", "the Pale hungers"). It *is there*, it *was up*, it *was clear*. Things happen near it.
6. **No exclamation marks** anywhere except the horn banner.
7. **Mechanics first, flavour second, visually separate.** Rules text in normal weight. Flavour in italic, smaller, below. Never mix them in one sentence.
8. **One mention of the Pale per screen**, at most.
9. **Each faction keeps its voice** (§5) in ledger and event text.

### UI flavour lines: good vs bad

| Bad | Good | Why |
|---|---|---|
| "The eldritch star pulses with unknowable malice!" | "The star was clear tonight." | Understated; no genre words; no intent |
| "Your walls tremble before the horde of darkness." | "North wall: 40%." | In a defence game the status *is* the drama |
| "Ancient magic flows through your arrows, granting +10% damage." | **+10% archer damage.** *Fletched with grey goose. The good kind.* | Rules and flavour separated |
| "The merchant is secretly a servant of the Pale." | "The merchant packs up early. He doesn't say why." | Shows; doesn't explain |
| "Madness creeps into your workers' minds." | "A worker asks to sleep in the keep tonight." | Fear as routine |

### Boon text format

```
WHETSTONE                       (common, grey)
+10% melee damage.
Someone kept the edge on these. Thank them.

THE QUIET HOUR                  (Pale Gift, pale glow)
Towers reload 30% faster.
Next wave is a Clear Sky night.
It goes very quiet just before.
```

### Event text format (≤2 sentences of story, options state cost and reward plainly)

> **A Merchant, Early.** Hesk's cart is at the gate before noon. He wants to be gone well before dark.
> [Buy] [Ask where he came from: he leaves. +5 renown] [Send him off]

### Defeat lines (one per run, chosen by cause)

1. *The keep fell on the seventh night. The ledger was found by the next garrison, open, and dry.*
2. *They came over the north wall where it had been mended twice. Nobody was left to mend it a third time.*
3. *The Captain was the last at the gate. The star was clear.*
4. *By morning the fort was empty. The goblins had not taken anything. They never do.*
5. *Tomistan has fallen again. Garrison XIV is already on the road.*

### Victory variants

1. *(standard)* The Warlord fell before dawn. The fort held. *The pale star was still there in the morning.*
2. *(flawless or no workers lost)* Every worker came home. The walls were mended by noon. *Someone had carved a second star above the gate. Nobody would say who.*
3. *(Elves)* The trees were quiet at dawn, all of them facing north. *We held. We listened. Not too long.*

### Pre-battle horn banner (one line, varies by condition)

- Overcast: "The horn. The north road."
- Clear Sky: "The horn. The star is up."
- Hollow Fog: "The horn. You cannot see the treeline."

---

## 7. Audio and visual storytelling hooks (all cheap)

**Lighting (fixes the shadow and night contradictions):**
- **At night, the star is the directional light.** Move the one shadow-casting light to the star's fixed northern position and give it a cold tint. Shadows then fall *away* from the star, southward, which is wrong in a way players feel without naming it ("stars don't cast shadows"). No extra lights. This replaces the impossible "shadows fall toward the star".
- **The keep lamp is the one warm light** (C's lamp motif). If the per-building light budget forbids a real light, use an emissive material plus a warm ground decal. When the keep falls, the lamp goes out. That is the last frame before the ledger.
- **Day build, night battle, dawn aftermath.** Three lighting presets give the loop a daily rhythm: build in warm daylight, fight in moonlight, take stock at dawn. Dawn is when the star is "still there".

**Things the art should support:**
- Trees on the map edge get a small rotation and tilt toward north at generation time (one line in the map generator; it scales with the Watch).
- The keep carving count goes up with wins or the Watch level. One texture swap.
- Banners hang still on Clear Sky and Fog nights. Just skip the cloth animation.
- Pale enemy eyes use one shared emissive material on pooled meshes. Elites are brighter. Listeners' eyes pulse while healing (this is a readability cue too).
- The northern route is always the "star road": the route under the star gets the hardest approach in wave 10 and the eeriest visual (pale grass tips, maybe one texture variant).
- Ruins of earlier keeps (garrison premise), placed later as static props near the fort, one per few previous runs. A ledger-to-map link; post-MVP.

**Sound (about 8 assets for the whole theme):**
- Horn → silence → whisper. **Reinterpret "stops when the player turns"** as **stops when the cursor or camera pans toward the north edge**, or **stops the instant the hero turns to face north**. Both are trivial to detect.
- **Whisper volume = number of Listeners alive.** Horror becomes target priority information (Option 2).
- **Sapper hum** gets louder as a sapper nears a wall. Rune ore and the Dwarven forge use the same hum, quieter. This is free foreshadowing.
- A death whisper that cuts off mid-syllable, on changed enemies only.
- The build phase has birdsong. The birds stop one beat before the horn. This silence is the cheapest scare in the game.
- At dawn, one bird again.

---

## 8. Prioritized narrative changes

| # | Change | Effort | When | Needs |
|---|---|---|---|---|
| 1 | Rename Grommash (IP/identity risk) | S | MVP | Data only |
| 2 | Decide identity: "Tomistan" as fort site, garrison-number premise, one-line pitch | S | MVP | Start screen text |
| 3 | Night as default battle fiction: day/night/dawn lighting presets; rename "night" modifier to Clear Sky | S–M | MVP | **Tech:** 3 lighting presets, star as night directional light. **Mechanics:** confirm modifier rename and readability |
| 4 | Fix name collisions via naming grammar (Steward role, Thornkeeper, Wayfinder, Longbow, boon nouns) | S | MVP (before data tables freeze) | Data only |
| 5 | Fort Ledger plus garrison count | S–M | MVP (simple version: 10 templates) | **Tech:** `runLog` event list in state; save last 20 ledgers in localStorage |
| 6 | Move doc 10 flavour into source docs and data tables (wave titles, hero lines, event lines) | S | MVP | Writing pass |
| 7 | Style guide adopted; one writing pass over all player-facing strings | S | MVP onward | Writer time |
| 8 | Feedback-only audio coupling (whisper = Listeners alive, sapper hum, birds stop) | S | M5 (sound) | **Tech:** a small audio manager with volume parameters |
| 9 | Name the nine heroes; one-line voices; faction stances in UI and ledger voice | S | M4 | Data only |
| 10 | Victory and defeat variants by cause | S | M4 | Reads `runLog` |
| 11 | Recurring merchant with garrison-gated lines | S | M4 | **Mechanics:** guarantee about 1 merchant per run |
| 12 | Pale Gifts (bounded relaxation of the "flavour only" rule) | M | M4 | **Mechanics:** costs and balance; boon schema gets a `cost` field |
| 13 | Fragments (about 30) tied to milestones; bestiary kill-threshold lines | M | M4 / post-MVP | **Tech:** achievement flags in the save |
| 14 | Meta ending (all-faction win → the star is gone, once) | S | Post-MVP | One flag, one string |
| 15 | The Watch: Pale stages (ascension) with visual tells | M–L | Post-launch | **Mechanics:** ascension ladder. **Tech:** tree tilt and carving parameters |
| 16 | Ruins of past garrisons on the map; nemesis Goblin King | L | Later | Map generator plus AI flee behaviour |

**If you only do three things:** rename Grommash, make night the default battle fiction with the star as the night light, and ship the Fort Ledger in the MVP. Together they fix the identity problem, put the central image on screen every battle, and give every run, including the failed ones, a story the player keeps.
