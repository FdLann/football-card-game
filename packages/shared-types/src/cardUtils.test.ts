import { describe, it, expect } from 'vitest';
import { filterPlayerCards, sortPlayerCards } from './cardUtils.js';
import { PlayerCardDTO } from './entities.js';

const mockCards: PlayerCardDTO[] = [
  {
    instanceId: '11111111-1111-1111-1111-111111111111',
    masterCardId: 'p_mbappe_91',
    name: 'Kylian Mbappé',
    position: 'ST',
    rarity: 'LEGENDARY',
    ovr: 91,
    pace: 97,
    shooting: 90,
    passing: 80,
    dribbling: 92,
    defense: 36,
    physical: 78,
    stamina: 85,
    playstyle: 'Rapid',
    level: 5,
    xp: 200,
    club: 'Real Madrid',
    league: 'La Liga',
    nation: 'France',
    unlockedAt: new Date().toISOString(),
    isDuplicate: false,
    duplicateCount: 1,
  },
  {
    instanceId: '22222222-2222-2222-2222-222222222222',
    masterCardId: 'p_debruyne_90',
    name: 'Kevin De Bruyne',
    position: 'CM',
    rarity: 'EPIC',
    ovr: 90,
    pace: 72,
    shooting: 88,
    passing: 94,
    dribbling: 87,
    defense: 65,
    physical: 75,
    stamina: 82,
    playstyle: 'Playmaker',
    level: 2,
    xp: 50,
    club: 'Manchester City',
    league: 'Premier League',
    nation: 'Belgium',
    unlockedAt: new Date().toISOString(),
    isDuplicate: false,
    duplicateCount: 1,
  },
  {
    instanceId: '33333333-3333-3333-3333-333333333333',
    masterCardId: 'p_debruyne_90',
    name: 'Kevin De Bruyne',
    position: 'CM',
    rarity: 'EPIC',
    ovr: 90,
    pace: 72,
    shooting: 88,
    passing: 94,
    dribbling: 87,
    defense: 65,
    physical: 75,
    stamina: 82,
    playstyle: 'Playmaker',
    level: 1,
    xp: 0,
    club: 'Manchester City',
    league: 'Premier League',
    nation: 'Belgium',
    unlockedAt: new Date().toISOString(),
    isDuplicate: true,
    duplicateCount: 2,
  },
  {
    instanceId: '44444444-4444-4444-4444-444444444444',
    masterCardId: 'p_common_cb',
    name: 'Common Defender',
    position: 'CB',
    rarity: 'COMMON',
    ovr: 72,
    pace: 65,
    shooting: 40,
    passing: 55,
    dribbling: 50,
    defense: 75,
    physical: 78,
    stamina: 75,
    playstyle: 'Balanced',
    level: 10,
    xp: 1000,
    club: 'Free Agent',
    league: 'Unknown League',
    nation: 'Spain',
    unlockedAt: new Date().toISOString(),
    isDuplicate: false,
    duplicateCount: 1,
  },
];

describe('cardUtils filter & sort logic', () => {
  it('should filter cards by position', () => {
    const stCards = filterPlayerCards(mockCards, { position: 'ST' });
    expect(stCards).toHaveLength(1);
    expect(stCards[0].name).toBe('Kylian Mbappé');
  });

  it('should filter cards by rarity', () => {
    const epicCards = filterPlayerCards(mockCards, { rarity: 'EPIC' });
    expect(epicCards).toHaveLength(2);
    expect(epicCards.every((c) => c.rarity === 'EPIC')).toBe(true);
  });

  it('should filter cards by search query', () => {
    const madridCards = filterPlayerCards(mockCards, { searchQuery: 'madrid' });
    expect(madridCards).toHaveLength(1);
    expect(madridCards[0].club).toBe('Real Madrid');
  });

  it('should filter cards by duplicates only', () => {
    const dupes = filterPlayerCards(mockCards, { duplicatesOnly: true });
    expect(dupes).toHaveLength(1);
    expect(dupes[0].isDuplicate).toBe(true);
  });

  it('should sort cards by OVR descending', () => {
    const sorted = sortPlayerCards(mockCards, 'ovr', 'desc');
    expect(sorted[0].ovr).toBe(91);
    expect(sorted[sorted.length - 1].ovr).toBe(72);
  });

  it('should sort cards by level descending', () => {
    const sorted = sortPlayerCards(mockCards, 'level', 'desc');
    expect(sorted[0].level).toBe(10);
    expect(sorted[0].name).toBe('Common Defender');
  });
});
