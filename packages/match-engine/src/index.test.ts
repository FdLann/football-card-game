import { describe, it, expect } from 'vitest';
import { simulateMatchSkeleton } from './index.js';

describe('match-engine pure function', () => {
  it('should return deterministic output for given seed', () => {
    const res1 = simulateMatchSkeleton('seed-123');
    const res2 = simulateMatchSkeleton('seed-123');
    expect(res1).toEqual(res2);
    expect(res1.seed).toBe('seed-123');
  });
});
