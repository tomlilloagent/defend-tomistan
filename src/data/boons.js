// @ts-check
// The MVP boon pool (docs/08 §4.1, cut to what this build can use; docs/12 F5). The key order
// defines boon ids (sim/constants.js BOON). Numbers live here; rules text is shown as written.
import { deepFreeze } from '../core/schema.js';

export const BOONS = deepFreeze({
  burningPitch: {
    name: 'Burning Pitch',
    tags: ['Wall', 'Fire'],
    rarity: 'common',
    text: 'Enemies attacking a wall or gate take 3 fire damage per second, 6 while it is below half HP.',
    flavour: 'The pitch pots were full. They are not any more.',
    dps: 3,
    dpsLow: 6,
  },
  ricochet: {
    name: 'Ricochet',
    tags: ['Tower'],
    rarity: 'common',
    text: 'A tower bolt that kills its target bounces to the nearest enemy within 3 tiles for 50% damage.',
    flavour: 'Waste nothing. Especially bolts.',
    range: 3,
    frac: 0.5,
  },
  secondWind: {
    // new for this build: replaces the soldier boons (no soldiers yet)
    name: 'Second Wind',
    tags: ['Hero'],
    rarity: 'common',
    text: 'Repairing also heals the Captain for half the HP repaired. She gets back up 30% sooner.',
    flavour: 'Mortar on her hands, breath back in her chest.',
    healFrac: 0.5,
    reviveMul: 0.7,
  },
  quartermaster: {
    name: 'Quartermaster',
    tags: ['Gold'],
    rarity: 'rare',
    text: 'When you sound the horn, gain 10% of your unspent supplies (up to 20).',
    flavour: 'He counts everything twice and smiles once.',
    frac: 0.1,
    cap: 20,
  },
  bondedCourses: {
    name: 'Bonded Courses',
    tags: ['Wall'],
    rarity: 'rare',
    text: 'Damage to a stone wall is shared evenly with up to 2 neighbouring stone walls.',
    flavour: 'Lay them crossways and they hold each other up.',
    share: 2,
  },
  thousandCuts: {
    name: 'Thousand Cuts',
    tags: ['Hero', 'Tower'],
    rarity: 'rare',
    text: 'Captain hits apply Bleed (up to 5 stacks, 4 s). Towers deal +8% damage per Bleed stack on their target.',
    flavour: 'She marks them. The towers finish them.',
    maxStacks: 5,
    seconds: 4,
    perStack: 0.08,
  },
  openGates: {
    name: 'Open Gates',
    tags: ['Wall', 'Gold'],
    rarity: 'epic',
    text: 'Gates never close: enemies walk through them. Towers within 2 tiles of a gate deal double damage. Kills inside the walls give +2 loot.',
    flavour: 'Let them in. Then close the jaws.',
    towerRange: 2,
    towerMul: 2,
    lootInside: 2,
  },
  echoingHorn: {
    // adapted: this build has no gap-targeted Ability 1
    name: 'Echoing Horn',
    tags: ['Tower', 'Hero'],
    rarity: 'epic',
    text: 'For the first 20 s after the horn, towers and the keep fire twice as fast and the Captain’s abilities are ready.',
    flavour: 'The walls answer the horn.',
    seconds: 20,
    rateMul: 2,
  },
});

export const RARITY_WEIGHT = deepFreeze({ common: 60, rare: 30, epic: 10 }); // docs/08 §3.2
