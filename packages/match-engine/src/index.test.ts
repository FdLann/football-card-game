import { describe, it, expect } from 'vitest';
import { simulateMatch } from './index.js';
import { MatchInput, PlayerCardDTO } from '@game/shared-types';

const createPlayer = (id: string, name: string, pos: string, ovr: number): PlayerCardDTO => ({
  instanceId: id,
  masterCardId: `master_${id}`,
  name,
  position: pos,
  rarity: 'COMMON',
  ovr,
  pace: ovr,
  shooting: ovr,
  passing: ovr,
  dribbling: ovr,
  defense: ovr,
  physical: ovr,
  stamina: 80,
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

const sampleXI = [
  { positionCode: 'GK', card: createPlayer('1', 'GK', 'GK', 80) },
  { positionCode: 'LB', card: createPlayer('2', 'LB', 'LB', 80) },
  { positionCode: 'CB1', card: createPlayer('3', 'CB1', 'CB', 80) },
  { positionCode: 'CB2', card: createPlayer('4', 'CB2', 'CB', 80) },
  { positionCode: 'RB', card: createPlayer('5', 'RB', 'RB', 80) },
  { positionCode: 'CM1', card: createPlayer('6', 'CM1', 'CM', 80) },
  { positionCode: 'CM2', card: createPlayer('7', 'CM2', 'CM', 80) },
  { positionCode: 'CAM', card: createPlayer('8', 'CAM', 'CAM', 80) },
  { positionCode: 'LW', card: createPlayer('9', 'LW', 'LW', 80) },
  { positionCode: 'ST', card: createPlayer('10', 'ST', 'ST', 80) },
  { positionCode: 'RW', card: createPlayer('11', 'RW', 'RW', 80) },
];

describe('match-engine index export tests', () => {
  it('should export simulateMatch and return structured output', () => {
    const input: MatchInput = {
      seed: 'test_seed',
      homeTeam: { teamName: 'Home', formationId: '4-3-3', tacticalStyle: 'BALANCED', chemistryScore: 80, startingXI: sampleXI },
      awayTeam: { teamName: 'Away', formationId: '4-3-3', tacticalStyle: 'BALANCED', chemistryScore: 80, startingXI: sampleXI },
      maxMinutes: 90,
    };
    const res = simulateMatch(input);
    expect(res.seed).toBe('test_seed');
    expect(res.eventLogs.length).toBe(90);
  });
});
