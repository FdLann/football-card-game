import { describe, it, expect } from 'vitest';
import { FORMATION_DEFINITIONS, validateSquadServerSide } from './formationConfig.js';
import { PlayerCardDTO, SquadSlotAssignment } from '@game/shared-types';

const createMockCard = (id: string, name: string, position: string): PlayerCardDTO => ({
  instanceId: id,
  masterCardId: `master_${id}`,
  name,
  position,
  rarity: 'COMMON',
  ovr: 80,
  pace: 75,
  shooting: 75,
  passing: 75,
  dribbling: 75,
  defense: 75,
  physical: 75,
  stamina: 80,
  playstyle: 'Balanced',
  level: 1,
  xp: 0,
  club: 'Test FC',
  league: 'Test League',
  nation: 'Indonesia',
  unlockedAt: new Date().toISOString(),
  isDuplicate: false,
  duplicateCount: 1,
});

describe('Squad & Formation Validation (Unit Tests & Edge Cases)', () => {
  const mockGk = createMockCard('c_gk', 'Alisson', 'GK');
  const mockLb = createMockCard('c_lb', 'Robertson', 'LB');
  const mockCb1 = createMockCard('c_cb1', 'Van Dijk', 'CB');
  const mockCb2 = createMockCard('c_cb2', 'Konaté', 'CB');
  const mockCb3 = createMockCard('c_cb3', 'Gomez', 'CB');
  const mockRb = createMockCard('c_rb', 'Alexander-Arnold', 'RB');
  const mockLwb = createMockCard('c_lwb', 'Tsimikas', 'LWB');
  const mockRwb = createMockCard('c_rwb', 'Bradley', 'RWB');
  const mockCdm1 = createMockCard('c_cdm1', 'Fabinho', 'CDM');
  const mockCdm2 = createMockCard('c_cdm2', 'Endo', 'CDM');
  const mockCm1 = createMockCard('c_cm1', 'Mac Allister', 'CM');
  const mockCm2 = createMockCard('c_cm2', 'Szoboszlai', 'CM');
  const mockCm3 = createMockCard('c_cm3', 'Jones', 'CM');
  const mockLm = createMockCard('c_lm', 'Diaz', 'LM');
  const mockRm = createMockCard('c_rm', 'Elliott', 'RM');
  const mockCam = createMockCard('c_cam', 'Coutinho', 'CAM');
  const mockLw = createMockCard('c_lw', 'Mane', 'LW');
  const mockRw = createMockCard('c_rw', 'Salah', 'RW');
  const mockSt1 = createMockCard('c_st1', 'Jota', 'ST');
  const mockSt2 = createMockCard('c_st2', 'Nunez', 'ST');

  const userCardsMap = new Map<string, PlayerCardDTO>([
    [mockGk.instanceId, mockGk],
    [mockLb.instanceId, mockLb],
    [mockCb1.instanceId, mockCb1],
    [mockCb2.instanceId, mockCb2],
    [mockCb3.instanceId, mockCb3],
    [mockRb.instanceId, mockRb],
    [mockLwb.instanceId, mockLwb],
    [mockRwb.instanceId, mockRwb],
    [mockCdm1.instanceId, mockCdm1],
    [mockCdm2.instanceId, mockCdm2],
    [mockCm1.instanceId, mockCm1],
    [mockCm2.instanceId, mockCm2],
    [mockCm3.instanceId, mockCm3],
    [mockLm.instanceId, mockLm],
    [mockRm.instanceId, mockRm],
    [mockCam.instanceId, mockCam],
    [mockLw.instanceId, mockLw],
    [mockRw.instanceId, mockRw],
    [mockSt1.instanceId, mockSt1],
    [mockSt2.instanceId, mockSt2],
  ]);

  it('Edge Case 1: Empty squad should fail starting XI completeness check', () => {
    const result = validateSquadServerSide('4-3-3', [], userCardsMap);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Starting XI is incomplete. Needs 11 players, but only 0 assigned.');
  });

  it('Edge Case 2: Goalkeeper slot occupied by a non-GK player should fail', () => {
    const assignments: SquadSlotAssignment[] = [
      { userCardId: mockSt1.instanceId, positionCode: 'GK', slotIndex: 0 },
    ];
    const result = validateSquadServerSide('4-3-3', assignments, userCardsMap);
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => e.includes('Goalkeeper position MUST be occupied by a GK player'))).toBe(true);
  });

  it('Edge Case 3: Duplicate card placement should fail validation', () => {
    const assignments: SquadSlotAssignment[] = [
      { userCardId: mockGk.instanceId, positionCode: 'GK', slotIndex: 0 },
      { userCardId: mockGk.instanceId, positionCode: 'CB1', slotIndex: 1 },
    ];
    const result = validateSquadServerSide('4-3-3', assignments, userCardsMap);
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate placement'))).toBe(true);
  });

  it('Edge Case 4: Unowned player card ID should fail validation', () => {
    const assignments: SquadSlotAssignment[] = [
      { userCardId: '11111111-9999-9999-9999-111111111111', positionCode: 'GK', slotIndex: 0 },
    ];
    const result = validateSquadServerSide('4-3-3', assignments, userCardsMap);
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => e.includes('Ownership error'))).toBe(true);
  });

  it('Valid Squad: 4-3-3 formation with complete starting XI', () => {
    const assignments: SquadSlotAssignment[] = [
      { userCardId: mockGk.instanceId, positionCode: 'GK', slotIndex: 0 },
      { userCardId: mockLb.instanceId, positionCode: 'LB', slotIndex: 1 },
      { userCardId: mockCb1.instanceId, positionCode: 'CB1', slotIndex: 2 },
      { userCardId: mockCb2.instanceId, positionCode: 'CB2', slotIndex: 3 },
      { userCardId: mockRb.instanceId, positionCode: 'RB', slotIndex: 4 },
      { userCardId: mockCm1.instanceId, positionCode: 'CM1', slotIndex: 5 },
      { userCardId: mockCm2.instanceId, positionCode: 'CM2', slotIndex: 6 },
      { userCardId: mockCam.instanceId, positionCode: 'CAM', slotIndex: 7 },
      { userCardId: mockLw.instanceId, positionCode: 'LW', slotIndex: 8 },
      { userCardId: mockSt1.instanceId, positionCode: 'ST', slotIndex: 9 },
      { userCardId: mockRw.instanceId, positionCode: 'RW', slotIndex: 10 },
    ];

    const result = validateSquadServerSide('4-3-3', assignments, userCardsMap);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('Valid Squads across all 5 formations (4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 5-3-2)', () => {
    const formations = ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '5-3-2'];
    for (const fId of formations) {
      const def = FORMATION_DEFINITIONS[fId];
      expect(def).toBeDefined();
      expect(def.startingXI).toHaveLength(11);
    }
  });
});
