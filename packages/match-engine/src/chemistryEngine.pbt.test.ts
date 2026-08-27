import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { calculateSquadChemistry } from './chemistryEngine.js';
import { PlayerCardDTO } from '@game/shared-types';

const playerGenerator = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 2, maxLength: 15 }),
  position: fc.constantFrom('GK', 'CB', 'LB', 'RB', 'CM', 'CAM', 'CDM', 'LM', 'RM', 'LW', 'RW', 'ST'),
  club: fc.constantFrom('Real Madrid', 'Barcelona', 'Liverpool', 'Man City', 'Bayern', 'PSG', 'Juventus'),
  league: fc.constantFrom('LaLiga', 'Premier League', 'Bundesliga', 'Serie A', 'Ligue 1'),
  nation: fc.constantFrom('Spain', 'England', 'Brazil', 'France', 'Argentina', 'Germany', 'Netherlands'),
  playstyle: fc.constantFrom('Balanced', 'Playmaker', 'Speedster', 'Target Man', 'Interceptor'),
  ovr: fc.integer({ min: 50, max: 99 }),
});

describe('Chemistry Engine Property-Based Tests (fast-check)', () => {
  it('Property Test: Total squad chemistry MUST ALWAYS be bounded strictly within [0, 100] for any random 11-player lineup', () => {
    const validPositions = ['GK', 'LB', 'CB1', 'CB2', 'RB', 'CM1', 'CM2', 'CAM', 'LW', 'ST', 'RW'];

    fc.assert(
      fc.property(
        fc.array(playerGenerator, { minLength: 11, maxLength: 11 }),
        fc.constantFrom('4-3-3', '4-4-2', '3-5-2', '4-2-3-1'),
        (players, formationId) => {
          const startingXI = players.map((p, idx) => ({
            positionCode: validPositions[idx],
            card: {
              instanceId: p.id,
              masterCardId: `master_${p.id}`,
              name: p.name,
              position: p.position,
              rarity: p.ovr >= 88 ? ('LEGENDARY' as const) : ('RARE' as const),
              ovr: p.ovr,
              pace: p.ovr,
              shooting: p.ovr,
              passing: p.ovr,
              dribbling: p.ovr,
              defense: p.ovr,
              physical: p.ovr,
              stamina: 85,
              playstyle: p.playstyle,
              level: 1,
              xp: 0,
              club: p.club,
              league: p.league,
              nation: p.nation,
              unlockedAt: new Date().toISOString(),
              isDuplicate: false,
              duplicateCount: 1,
            } as PlayerCardDTO,
          }));

          const result = calculateSquadChemistry({
            formationId,
            startingXI,
          });

          // Invariant 1: Total Chemistry bounded 0 to 100
          expect(result.totalChemistry).toBeGreaterThanOrEqual(0);
          expect(result.totalChemistry).toBeLessThanOrEqual(100);

          // Invariant 2: Result structure must contain breakdown array and summary
          expect(Array.isArray(result.breakdown)).toBe(true);
          expect(result.summary).toBeDefined();
          expect(typeof result.summary.positionScore).toBe('number');
          expect(typeof result.summary.compatibilityScore).toBe('number');
        }
      ),
      { numRuns: 100 }
    );
  });
});
