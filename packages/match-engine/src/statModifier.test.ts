import { describe, it, expect } from 'vitest';
import { computeModifiedPlayerStats } from './statModifier.js';
import { PlayerCardDTO } from '@game/shared-types';

const testPlayer: PlayerCardDTO = {
  instanceId: '11111111-1111-1111-1111-111111111111',
  masterCardId: 'p_test',
  name: 'Test Player',
  position: 'ST',
  rarity: 'RARE',
  ovr: 85,
  pace: 80,
  shooting: 85,
  passing: 75,
  dribbling: 82,
  defense: 40,
  physical: 78,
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
};

describe('statModifier Module Tests', () => {
  it('should apply high chemistry bonus', () => {
    const stats100 = computeModifiedPlayerStats(testPlayer, 'ST', 100, 'BALANCED', 1);
    const stats50 = computeModifiedPlayerStats(testPlayer, 'ST', 50, 'BALANCED', 1);

    expect(stats100.shooting).toBeGreaterThan(stats50.shooting);
  });

  it('should apply out of position penalty', () => {
    const inPos = computeModifiedPlayerStats(testPlayer, 'ST', 80, 'BALANCED', 1);
    const outPos = computeModifiedPlayerStats(testPlayer, 'GK', 80, 'BALANCED', 1);

    expect(inPos.shooting).toBeGreaterThan(outPos.shooting);
  });

  it('should apply stamina decay over time', () => {
    const min1 = computeModifiedPlayerStats(testPlayer, 'ST', 80, 'BALANCED', 1);
    const min90 = computeModifiedPlayerStats(testPlayer, 'ST', 80, 'BALANCED', 90);

    expect(min1.pace).toBeGreaterThan(min90.pace);
  });
});
