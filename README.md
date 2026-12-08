Defend Tomistan

A roguelike fort strategy game in HTML, JavaScript and Three.js.

A horde is crossing the frontier, driven south by a star that should not be there. Each run you command a new fort of the province of Tomistan, garrisoned by Humans, Elves or Dwarves, in the path of a migrating goblin and orc horde. By day you build; by night you hold the walls as a hero on the ground. If the fort stands, a dispatch rider carries what you learned about the invaders back to the capital.

Start with PLAN.md for the overview, then read the sections in docs/:
- 01 Core loop, 02 Factions, 03 Resources and economy, 04 Buildings and the map
- 05 Hero control, 06 Enemies, 07 Nights, 08 Boons, blueprints and meta progression
- 09 Technical plan, 10 Narrative and theme, 11 Art direction

art/prototype/ holds a runnable Three.js reference scene for the art direction. Serve it over HTTP, for example with npx serve art/prototype. tools/shot.js renders headless screenshots and draw-call stats.

## Playing the S1 greybox

The first code pass (slices S0 and S1 of `docs/09-technical-plan.md` §14) is a playable greybox run. The fun pass (`docs/12-fun-plan.md`) made it seven nights with Goblin Bowmen and Orc Shieldmen, a dawn boon draft (pick 1 of 3), a threat draft (choose tomorrow's road: Standard or Heavy), Crowned elites whose chests only the Captain can grab, and sound, hit numbers and screen shake. Progress, decisions, measured numbers and the S1 playtest checklist are in [docs/DEVLOG.md](docs/DEVLOG.md).

Requires Node 22.

```bash
npm i
```

```bash
npm run dev
```

Then open the URL Vite prints (it ends in `/defend-tomistan/`).

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with the debug overlay (F1) |
| `npm test` | Unit, determinism, zero-allocation and golden-replay tests (Vitest) |
| `npm run sim` | Headless seeded run with a scripted fort and hero; prints a per-night table and the state hash |
| `npm run typecheck` / `npm run lint` | `tsc --noEmit` over JSDoc types; ESLint (folder boundaries, sim determinism bans) and Prettier |
| `npm run build` | Production build into `dist/` |
| `npm run smoke` | After a build: Chromium smoke test (software GL) with screenshots in `reports/smoke/` |
| `npm run goldens:update` | Re-record the golden replays after an intended sim change |

Examples for `npm run sim`:

```bash
npm run sim -- --seed 7
```

```bash
npm run sim -- --seeds 20 --hero idle
```

```bash
npm run sim -- --seed 3 --nights 1-2 --policy none --json
```

Options: `--seed S`, `--seeds N` (a sweep), `--nights a-b`, `--policy gapwall|thin|none`, `--hero bot|idle`, `--draft first|random|<boonKey>`, `--road standard|heavy|random`, `--json`.

URL options:

- `?seed=word` starts a run with a fixed seed.
- `?scene=perf&n=500` opens the S0 perf scene: 500 units on a flow field; click or drag to place and remove blocks.
- `?debug=1` shows the debug overlay in a production build.

### Controls

**Day** (untimed building):

| Input | Action |
|---|---|
| 1 / 2 / 3 / 4 | Pick palisade / stone wall / gate / tower (stone on a palisade upgrades it). Prices are in Supplies, shown on the buttons and next to the cursor |
| Left drag | Lay a line; the cost shows before release |
| Right click, or X then click/drag | Undo (placed today: full refund) or demolish (older: 50%); clears rubble |
| WASD or arrows, mouse wheel | Pan, zoom |
| H, or the button | Sound the Horn (start the night) |
| Esc | Drop the tool, or pause |

**Night:**

| Input | Action |
|---|---|
| WASD | Move the Captain |
| Mouse | Aim |
| Hold Space (or hold left click) | Attack (cleave in the aim arc; every third swing knocks back) |
| Q (or 1) | Shield Wall: 5 s, −80% damage from the front, 20 s cooldown |
| R (or 2) | Rally: towers and the keep within 6 tiles fire 50% faster for 6 s, 25 s cooldown |
| Hold E | Channelled repair of the damaged wall next to you (stand still) |
| Hold Shift | Tactical view at half speed |
| Esc or P | Pause |

**Debug** (dev or `?debug=1`):

| Input | Action |
|---|---|
| F1 | Toggle the overlay |
| F2 | Cycle the flow-field view |
| [ and ] | Sim speed ×1–×8 |
