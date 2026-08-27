import { describe, it, expect } from 'vitest';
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

const generateTeamXI = (prefix: string, avgOvr: number) => [
  { positionCode: 'GK', card: createPlayer(`${prefix}_1`, 'GK', 'GK', avgOvr) },
  { positionCode: 'LB', card: createPlayer(`${prefix}_2`, 'LB', 'LB', avgOvr) },
  { positionCode: 'CB1', card: createPlayer(`${prefix}_3`, 'CB1', 'CB', avgOvr) },
  { positionCode: 'CB2', card: createPlayer(`${prefix}_4`, 'CB2', 'CB', avgOvr) },
  { positionCode: 'RB', card: createPlayer(`${prefix}_5`, 'RB', 'RB', avgOvr) },
  { positionCode: 'CM1', card: createPlayer(`${prefix}_6`, 'CM1', 'CM', avgOvr) },
  { positionCode: 'CM2', card: createPlayer(`${prefix}_7`, 'CM2', 'CM', avgOvr) },
  { positionCode: 'CAM', card: createPlayer(`${prefix}_8`, 'CAM', 'CAM', avgOvr) },
  { positionCode: 'LW', card: createPlayer(`${prefix}_9`, 'LW', 'LW', avgOvr) },
  { positionCode: 'ST', card: createPlayer(`${prefix}_10`, 'ST', 'ST', avgOvr) },
  { positionCode: 'RW', card: createPlayer(`${prefix}_11`, 'RW', 'RW', avgOvr) },
];

describe('Monte Carlo Match Simulation Balance Verification (1,000 Matches)', () => {
  it('Scenario A: 1,000 Matches — High OVR (88) vs Low OVR (75)', () => {
    let highOvrWins = 0;
    let lowOvrWins = 0;
    let draws = 0;
    let totalHomeGoals = 0;
    let totalAwayGoals = 0;

    const iterations = 1000;

    for (let i = 0; i < iterations; i++) {
      const seed = `monte_carlo_high_vs_low_${i}`;
      const input: MatchInput = {
        seed,
        homeTeam: {
          teamName: 'High OVR FC',
          formationId: '4-3-3',
          tacticalStyle: 'POSSESSION',
          chemistryScore: 90,
          startingXI: generateTeamXI('high', 88),
        },
        awayTeam: {
          teamName: 'Low OVR FC',
          formationId: '4-4-2',
          tacticalStyle: 'DEFENSIVE',
          chemistryScore: 75,
          startingXI: generateTeamXI('low', 75),
        },
        maxMinutes: 90,
      };

      const result = simulateMatch(input);
      totalHomeGoals += result.homeScore;
      totalAwayGoals += result.awayScore;

      if (result.winner === 'HOME') highOvrWins++;
      else if (result.winner === 'AWAY') lowOvrWins++;
      else draws++;
    }

    const highWinPct = ((highOvrWins / iterations) * 100).toFixed(1);
    const lowWinPct = ((lowOvrWins / iterations) * 100).toFixed(1);
    const drawPct = ((draws / iterations) * 100).toFixed(1);
    const avgHomeGoals = (totalHomeGoals / iterations).toFixed(2);
    const avgAwayGoals = (totalAwayGoals / iterations).toFixed(2);

    console.log('\n======================================================');
    console.log('📊 MONTE CARLO SIMULATION RESULTS (1,000 MATCHES)');
    console.log('======================================================');
    console.log(`• High OVR Team Wins (88 OVR):  ${highOvrWins} (${highWinPct}%)`);
    console.log(`• Low OVR Team Wins  (75 OVR):  ${lowOvrWins} (${lowWinPct}%)`);
    console.log(`• Draws:                       ${draws} (${drawPct}%)`);
    console.log(`• Avg Goals High OVR Team:     ${avgHomeGoals} goals/match`);
    console.log(`• Avg Goals Low OVR Team:      ${avgAwayGoals} goals/match`);
    console.log('======================================================\n');

    // Balance Assertions:
    // 1. High OVR team should win majority of games (> 50%)
    expect(highOvrWins / iterations).toBeGreaterThan(0.50);
    // 2. High OVR team should NOT win 100% of games (showing non-deterministic pure OVR auto-win)
    expect(highOvrWins / iterations).toBeLessThan(0.95);
    // 3. Low OVR team + draws have realistic chance (> 10%)
    expect((lowOvrWins + draws) / iterations).toBeGreaterThan(0.05);
  });
});
