import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { simulateMatch } from './matchEngine.js';
import { MatchInput, PlayerCardDTO } from '@game/shared-types';

const createPlayer = (id: string, name: string, pos: string, ovr: number): PlayerCardDTO => ({
  instanceId: id,
  masterCardId: `master_${id}`,
  name,
  position: pos,
  rarity: ovr >= 89 ? 'LEGENDARY' : 'RARE',
  ovr,
  pace: Math.min(99, ovr),
  shooting: Math.min(99, ovr),
  passing: Math.min(99, ovr),
  dribbling: Math.min(99, ovr),
  defense: Math.min(99, ovr),
  physical: Math.min(99, ovr),
  stamina: 85,
  playstyle: 'Balanced',
  level: 1,
  xp: 0,
  club: 'FC Test',
  league: 'Test League',
  nation: 'Testland',
  unlockedAt: new Date().toISOString(),
  isDuplicate: false,
  duplicateCount: 1,
});

const sampleHomeXI = [
  { positionCode: 'GK', card: createPlayer('1', 'GK Home', 'GK', 85) },
  { positionCode: 'LB', card: createPlayer('2', 'LB Home', 'LB', 83) },
  { positionCode: 'CB1', card: createPlayer('3', 'CB1 Home', 'CB', 86) },
  { positionCode: 'CB2', card: createPlayer('4', 'CB2 Home', 'CB', 84) },
  { positionCode: 'RB', card: createPlayer('5', 'RB Home', 'RB', 82) },
  { positionCode: 'CM1', card: createPlayer('6', 'CM1 Home', 'CM', 85) },
  { positionCode: 'CM2', card: createPlayer('7', 'CM2 Home', 'CM', 87) },
  { positionCode: 'CAM', card: createPlayer('8', 'CAM Home', 'CAM', 89) },
  { positionCode: 'LW', card: createPlayer('9', 'LW Home', 'LW', 88) },
  { positionCode: 'ST', card: createPlayer('10', 'ST Home', 'ST', 90) },
  { positionCode: 'RW', card: createPlayer('11', 'RW Home', 'RW', 86) },
];

const sampleAwayXI = [
  { positionCode: 'GK', card: createPlayer('12', 'GK Away', 'GK', 80) },
  { positionCode: 'LB', card: createPlayer('13', 'LB Away', 'LB', 78) },
  { positionCode: 'CB1', card: createPlayer('14', 'CB1 Away', 'CB', 81) },
  { positionCode: 'CB2', card: createPlayer('15', 'CB2 Away', 'CB', 80) },
  { positionCode: 'RB', card: createPlayer('16', 'RB Away', 'RB', 79) },
  { positionCode: 'CM1', card: createPlayer('17', 'CM1 Away', 'CM', 80) },
  { positionCode: 'CM2', card: createPlayer('18', 'CM2 Away', 'CM', 81) },
  { positionCode: 'CAM', card: createPlayer('19', 'CAM Away', 'CAM', 82) },
  { positionCode: 'LW', card: createPlayer('20', 'LW Away', 'LW', 83) },
  { positionCode: 'ST', card: createPlayer('21', 'ST Away', 'ST', 84) },
  { positionCode: 'RW', card: createPlayer('22', 'RW Away', 'RW', 81) },
];

describe('Match Engine Pure Function & Determinism Tests', () => {
  it('Property-Based Test: Same seed + same input MUST ALWAYS produce 100% identical match result & event logs', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 20 }), (seed: string) => {
        const input: MatchInput = {
          seed,
          homeTeam: {
            teamName: 'Real Madrid',
            formationId: '4-3-3',
            tacticalStyle: 'POSSESSION',
            chemistryScore: 90,
            startingXI: sampleHomeXI,
          },
          awayTeam: {
            teamName: 'Barcelona',
            formationId: '4-3-3',
            tacticalStyle: 'COUNTER_ATTACK',
            chemistryScore: 85,
            startingXI: sampleAwayXI,
          },
          maxMinutes: 90,
        };

        const res1 = simulateMatch(input);
        const res2 = simulateMatch(input);

        expect(res1).toEqual(res2);
        expect(res1.homeScore).toBe(res2.homeScore);
        expect(res1.awayScore).toBe(res2.awayScore);
        expect(res1.eventLogs.length).toBe(res2.eventLogs.length);
      })
    );
  });

  it('Varying seeds should produce valid realistic outcomes across teams', () => {
    const inputSeed1: MatchInput = {
      seed: 'seed_alpha_111',
      homeTeam: {
        teamName: 'Real Madrid',
        formationId: '4-3-3',
        tacticalStyle: 'POSSESSION',
        chemistryScore: 90,
        startingXI: sampleHomeXI,
      },
      awayTeam: {
        teamName: 'Barcelona',
        formationId: '4-3-3',
        tacticalStyle: 'COUNTER_ATTACK',
        chemistryScore: 85,
        startingXI: sampleAwayXI,
      },
      maxMinutes: 90,
    };

    const res1 = simulateMatch(inputSeed1);
    expect(res1.eventLogs.length).toBe(90);
    expect(['HOME', 'AWAY', 'DRAW']).toContain(res1.winner);
  });
});
