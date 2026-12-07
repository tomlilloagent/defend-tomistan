// @ts-check
// Which goal mask and cost layer each world flow field uses (docs/09 §5.2).
import { FIELD } from './constants.js';
import { computeField } from './flowfield.js';

/**
 * Recompute world field f from the grid's derived layers.
 * @param {any} world @param {number} f
 */
export function computeWorldField(world, f) {
  const g = world.grid;
  if (f === FIELD.SEEK) computeField(world.fields[f], g, g.cost[f], g.seekGoal, g.solidEnemy, g.seekGoalCost);
  else computeField(world.fields[f], g, g.cost[f], g.goal, g.solidEnemy);
  world.stats.fieldComputes++;
}
