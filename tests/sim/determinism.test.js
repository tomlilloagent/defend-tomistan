import { describe, it, expect } from 'vitest';
import { recordBotRun, runReplay, hashState } from '../helpers.js';

describe('determinism', () => {
  it('same seed + same commands → same state hash', () => {
    const a = recordBotRun('det-1', { maxNights: 2 });
    const b = runReplay(a.replay);
    expect(hashState(b)).toBe(a.hash);
    const c = runReplay(a.replay);
    expect(hashState(c)).toBe(a.hash);
  });

  it('a different seed diverges', () => {
    const a = recordBotRun('det-1', { maxNights: 1 });
    const b = recordBotRun('det-2', { maxNights: 1 });
    expect(a.hash).not.toBe(b.hash);
  });
});
