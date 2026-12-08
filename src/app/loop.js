// @ts-check
// The frame loop (docs/09 §3.2): fixed 30 Hz sim steps from an accumulator clamped to 0.1 s of
// real time and 8 steps per frame; rendering interpolates with alpha = acc / DT. Time scale is
// presentation-side (`clock.speed`: tactical 0.5, debug ×1–×8) and never changes tick results.
// A hidden tab pauses.
import { DT } from '../sim/constants.js';

export const MAX_STEPS = 8;

export function createClock() {
  return {
    speed: 1, // product of tactical and debug speeds
    debugSpeed: 1,
    tactical: false,
    paused: false,
    hiddenPause: false,
    /** hit-stop: real seconds during which sim time does not advance (docs/12 F1) */
    freeze: 0,
    acc: 0,
    /** last frame's sim cost (ms) and step count */
    simMs: 0,
    steps: 0,
  };
}

/**
 * Advance the accumulator and run fixed steps.
 * @param {ReturnType<typeof createClock>} clock
 * @param {number} dtReal seconds since the last frame
 * @param {() => void} stepOnce runs exactly one sim tick
 * @param {() => boolean} [canStep] e.g. false at victory/defeat
 * @returns {number} alpha in [0, 1)
 */
export function advance(clock, dtReal, stepOnce, canStep) {
  clock.speed = clock.debugSpeed * (clock.tactical ? 0.5 : 1);
  let real = Math.min(dtReal, 0.1);
  if (clock.freeze > 0) {
    const f = Math.min(clock.freeze, real);
    clock.freeze -= f;
    real -= f;
  }
  if (!clock.paused && !clock.hiddenPause) clock.acc += real * clock.speed;
  let steps = 0;
  const t0 = performance.now();
  while (clock.acc >= DT && steps < MAX_STEPS && (!canStep || canStep())) {
    stepOnce();
    clock.acc -= DT;
    steps++;
  }
  // a capped frame drops the backlog instead of spiralling
  if (steps === MAX_STEPS && clock.acc > DT) clock.acc = clock.acc % DT;
  if (canStep && !canStep()) clock.acc = 0;
  clock.simMs = performance.now() - t0;
  clock.steps = steps;
  return clock.acc / DT;
}

/**
 * requestAnimationFrame driver with hidden-tab pause.
 * @param {ReturnType<typeof createClock>} clock
 * @param {(dt:number, now:number) => void} frame
 */
export function runLoop(clock, frame) {
  let last = performance.now();
  document.addEventListener('visibilitychange', () => {
    clock.hiddenPause = document.hidden;
    last = performance.now();
  });
  /** @param {number} now */
  function tick(now) {
    const dt = Math.max(0, (now - last) / 1000);
    last = now;
    frame(dt, now);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
