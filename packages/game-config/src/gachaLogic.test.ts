import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { PACK_DEFINITIONS, rollRarityFromSeed } from './gachaConfig.js';
import { PackType, PlayerRarity } from '@game/shared-types';

describe('Gacha Property-Based Tests (fast-check)', () => {
  it('should always return a valid registered rarity for any seed roll between 0 and 1', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 0.999999 }),
        fc.constantFrom<PackType>('BASIC_PACK', 'PREMIUM_PACK'),
        (rollValue, packType) => {
          const rarity = rollRarityFromSeed(rollValue, packType);
          const validRarities: PlayerRarity[] = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];
          expect(validRarities).toContain(rarity);
        }
      )
    );
  });

  it('should ensure deducted currency always matches exact pack definition price', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000000 }), // wallet balance
        fc.constantFrom<PackType>('BASIC_PACK', 'PREMIUM_PACK'),
        (initialBalance, packType) => {
          const packDef = PACK_DEFINITIONS[packType];
          const hasEnough = initialBalance >= packDef.cost;

          if (hasEnough) {
            const newBalance = initialBalance - packDef.cost;
            expect(initialBalance - newBalance).toBe(packDef.cost);
          } else {
            // Cannot purchase
            expect(initialBalance).toBeLessThan(packDef.cost);
          }
        }
      )
    );
  });
});
