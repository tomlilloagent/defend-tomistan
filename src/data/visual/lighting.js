// @ts-check
// Lighting presets as data (docs/11 §5). Greybox: day and ordinary night only.
// Night key intensity is raised from 0.5 to 0.9 for greybox readability (logged in DEVLOG).
import { deepFreeze } from '../../core/schema.js';

export const LIGHTING = deepFreeze({
  day: {
    hemiSky: '#eef0ff',
    hemiGround: '#6d5f48',
    hemiIntensity: 1.9,
    keyColor: '#fff0d2',
    keyIntensity: 2.4,
    keyDir: [-0.5, 1.0, 0.35], // high south-west sun (x east, y up, z south)
    fogColor: '#b9c7bd',
    fogNear: 60,
    fogFar: 140,
    background: '#b9c7bd',
    paleK: 0.35,
    warmK: 0.0,
  },
  night: {
    hemiSky: '#55649a',
    hemiGround: '#1a1b29',
    hemiIntensity: 1.25,
    keyColor: '#9eb0dc',
    keyIntensity: 0.9,
    keyDir: [0.6, 1.0, -0.2], // moon high in the east
    fogColor: '#0c1120',
    fogNear: 50,
    fogFar: 120,
    background: '#0c1120',
    paleK: 1.5,
    warmK: 1.0,
  },
});
