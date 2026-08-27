/**
 * Mulberry32 Seeded Pseudo-Random Number Generator (PRNG).
 * Pure function, 100% deterministic output for identical string seeds.
 */
export class SeededRNG {
  private state: number;

  constructor(seedInput: string | number) {
    let s = 0;
    if (typeof seedInput === 'number') {
      s = seedInput;
    } else {
      for (let i = 0; i < seedInput.length; i++) {
        s = (s << 5) - s + seedInput.charCodeAt(i);
        s |= 0;
      }
    }
    this.state = s >>> 0;
  }

  /**
   * Returns a deterministic float between 0 (inclusive) and 1 (exclusive).
   */
  nextFloat(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Returns a deterministic integer between min (inclusive) and max (inclusive).
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.nextFloat() * (max - min + 1)) + min;
  }
}
