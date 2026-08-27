import { describe, it, expect } from 'vitest';
import { calculateSquadChemistry } from './chemistryEngine.js';
import { PlayerCardDTO } from '@game/shared-types';

const createPlayer = (
  id: string,
  name: string,
  position: string,
  club: string,
  league: string,
  nation: string,
  playstyle: string = 'Balanced'
): PlayerCardDTO => ({
  instanceId: id,
  masterCardId: `master_${id}`,
  name,
  position,
  rarity: 'COMMON',
  ovr: 85,
  pace: 80,
  shooting: 80,
  passing: 80,
  dribbling: 80,
  defense: 80,
  physical: 80,
  stamina: 80,
  playstyle,
  level: 1,
  xp: 0,
  club,
  league,
  nation,
  unlockedAt: new Date().toISOString(),
  isDuplicate: false,
  duplicateCount: 1,
});

describe('Chemistry Engine Configuration-Driven Tests', () => {
  const pGk = createPlayer('p1', 'Alisson', 'GK', 'Liverpool', 'Premier League', 'Brazil');
  const pLb = createPlayer('p2', 'Robertson', 'LB', 'Liverpool', 'Premier League', 'Scotland');
  const pCb1 = createPlayer('p3', 'Van Dijk', 'CB', 'Liverpool', 'Premier League', 'Netherlands');
  const pCb2 = createPlayer('p4', 'Konate', 'CB', 'Liverpool', 'Premier League', 'France');
  const pRb = createPlayer('p5', 'Arnold', 'RB', 'Liverpool', 'Premier League', 'England');
  const pCm1 = createPlayer('p6', 'Mac Allister', 'CM', 'Liverpool', 'Premier League', 'Argentina', 'Playmaker');
  const pCm2 = createPlayer('p7', 'Szoboszlai', 'CM', 'Liverpool', 'Premier League', 'Hungary', 'Playmaker');
  const pCam = createPlayer('p8', 'Elliott', 'CAM', 'Liverpool', 'Premier League', 'England');
  const pLw = createPlayer('p9', 'Diaz', 'LW', 'Liverpool', 'Premier League', 'Colombia');
  const pSt = createPlayer('p10', 'Jota', 'ST', 'Liverpool', 'Premier League', 'Portugal');
  const pRw = createPlayer('p11', 'Salah', 'RW', 'Liverpool', 'Premier League', 'Egypt');

  it('1. Valid Position XI should yield high position score & breakdown explanation', () => {
    const startingXI = [
      { positionCode: 'GK', card: pGk },
      { positionCode: 'LB', card: pLb },
      { positionCode: 'CB1', card: pCb1 },
      { positionCode: 'CB2', card: pCb2 },
      { positionCode: 'RB', card: pRb },
      { positionCode: 'CM1', card: pCm1 },
      { positionCode: 'CM2', card: pCm2 },
      { positionCode: 'CAM', card: pCam },
      { positionCode: 'LW', card: pLw },
      { positionCode: 'ST', card: pSt },
      { positionCode: 'RW', card: pRw },
    ];

    const result = calculateSquadChemistry({
      formationId: '4-3-3',
      startingXI,
    });

    expect(result.summary.positionScore).toBeGreaterThan(0);
    expect(result.summary.formationScore).toBe(10);
    expect(result.breakdown.some((b) => b.description.includes('+10 Formation Complete'))).toBe(true);
    expect(result.totalChemistry).toBeGreaterThan(50);
  });

  it('2. Position Mismatch & GK Mismatch should penalize position score', () => {
    const invalidXI = [
      { positionCode: 'GK', card: pSt }, // Striker playing at GK -> -10 pts
      { positionCode: 'LB', card: pGk }, // Goalkeeper playing at LB -> -2 pts
    ];

    const result = calculateSquadChemistry({
      formationId: '4-3-3',
      startingXI: invalidXI,
    });

    expect(result.summary.positionScore).toBeLessThan(0);
    expect(result.breakdown.some((b) => b.description.includes('GK Mismatch'))).toBe(true);
  });

  it('3. Changing Formations should recalculate chemistry breakdown properly', () => {
    const startingXI = [
      { positionCode: 'GK', card: pGk },
      { positionCode: 'LB', card: pLb },
      { positionCode: 'CB1', card: pCb1 },
      { positionCode: 'CB2', card: pCb2 },
      { positionCode: 'RB', card: pRb },
      { positionCode: 'LM', card: pLw },
      { positionCode: 'CM1', card: pCm1 },
      { positionCode: 'CM2', card: pCm2 },
      { positionCode: 'RM', card: pRw },
      { positionCode: 'ST1', card: pSt },
      { positionCode: 'ST2', card: pCam },
    ];

    const res442 = calculateSquadChemistry({ formationId: '4-4-2', startingXI });
    const res352 = calculateSquadChemistry({ formationId: '3-5-2', startingXI });

    expect(res442.breakdown).toBeDefined();
    expect(res352.breakdown).toBeDefined();
    expect(res442.totalChemistry).toBeGreaterThan(0);
  });

  it('4. Playstyle synergy should trigger bonus for matching playstyles', () => {
    const startingXI = [
      { positionCode: 'CM1', card: pCm1 }, // Playmaker
      { positionCode: 'CM2', card: pCm2 }, // Playmaker
    ];

    const result = calculateSquadChemistry({
      formationId: '4-3-3',
      startingXI,
    });

    expect(result.summary.playstyleScore).toBe(3);
    expect(result.breakdown.some((b) => b.description.includes('Playmaker'))).toBe(true);
  });

  it('5. Manager modifier should add manager tactical style, nation, and league bonuses', () => {
    const startingXI = [
      { positionCode: 'GK', card: pGk },
      { positionCode: 'LB', card: pLb },
    ];

    const result = calculateSquadChemistry({
      formationId: '4-3-3',
      startingXI,
      manager: {
        name: 'Klopp',
        tacticalStyle: 'GEGENPRESSING',
        league: 'Premier League',
        nation: 'Germany',
      },
    });

    expect(result.summary.managerScore).toBeGreaterThan(0);
    expect(result.breakdown.some((b) => b.description.includes('Manager Synergy'))).toBe(true);
    expect(result.breakdown.some((b) => b.description.includes('Manager League Link'))).toBe(true);
  });

  it('6. Player Compatibility links (Club, League, Nation) should be evaluated', () => {
    const startingXI = [
      { positionCode: 'CB1', card: pCb1 },
      { positionCode: 'CB2', card: pCb2 },
    ];

    const result = calculateSquadChemistry({
      formationId: '4-3-3',
      startingXI,
    });

    expect(result.summary.compatibilityScore).toBeGreaterThan(0);
    expect(result.breakdown.some((b) => b.description.includes('Club Link'))).toBe(true);
    expect(result.breakdown.some((b) => b.description.includes('League Link'))).toBe(true);
  });
});
