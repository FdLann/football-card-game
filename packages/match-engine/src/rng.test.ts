import { describe, it, expect } from 'vitest';
import { SeededRNG } from './rng.js';

describe('SeededRNG Module Tests', () => {
  it('should generate 100% identical sequence for same seed string', () => {
    const rng1 = new SeededRNG('match_seed_123');
    const rng2 = new SeededRNG('match_seed_123');

    const seq1 = Array.from({ length: 10 }, () => rng1.nextFloat());
    const seq2 = Array.from({ length: 10 }, () => rng2.nextFloat());

    expect(seq1).toEqual(seq2);
  });

  it('should generate different numbers for different seeds', () => {
    const rng1 = new SeededRNG('seed_A');
    const rng2 = new SeededRNG('seed_B');

    expect(rng1.nextFloat()).not.toEqual(rng2.nextFloat());
  });

  it('nextInt should generate integers within specified range', () => {
    const rng = new SeededRNG('range_test');
    for (let i = 0; i < 50; i++) {
      const val = rng.nextInt(1, 6);
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(6);
    }
  });
});
