import { describe, it, expect } from 'vitest';
import { resolveEvent } from './eventResolver.js';
import { SeededRNG } from './rng.js';
import { PlayerCardDTO } from '@game/shared-types';

const pAttacker: PlayerCardDTO = {
  instanceId: '11111111-1111-1111-1111-111111111111',
  masterCardId: 'p_att',
  name: 'J. Bellingham',
  position: 'ST',
  rarity: 'LEGENDARY',
  ovr: 90,
  pace: 88,
  shooting: 90,
  passing: 85,
  dribbling: 88,
  defense: 75,
  physical: 85,
  stamina: 90,
  playstyle: 'Playmaker',
  level: 1,
  xp: 0,
  club: 'Real Madrid',
  league: 'La Liga',
  nation: 'England',
  unlockedAt: new Date().toISOString(),
  isDuplicate: false,
  duplicateCount: 1,
};

const pDefender: PlayerCardDTO = {
  instanceId: '22222222-2222-2222-2222-222222222222',
  masterCardId: 'p_def',
  name: 'V. van Dijk',
  position: 'CB',
  rarity: 'EPIC',
  ovr: 88,
  pace: 78,
  shooting: 60,
  passing: 75,
  dribbling: 72,
  defense: 89,
  physical: 86,
  stamina: 85,
  playstyle: 'Balanced',
  level: 1,
  xp: 0,
  club: 'Liverpool',
  league: 'Premier League',
  nation: 'Netherlands',
  unlockedAt: new Date().toISOString(),
  isDuplicate: false,
  duplicateCount: 1,
};

describe('eventResolver Module Tests', () => {
  it('should resolve duel event and generate structured log', () => {
    const rng = new SeededRNG('duel_test');
    const result = resolveEvent({
      minute: 25,
      proposal: { eventType: 'SHOOT', attackingTeamSide: 'HOME', decision: 'Direct Shot' },
      attackerSlot: { positionCode: 'ST', card: pAttacker },
      defenderSlot: { positionCode: 'CB', card: pDefender },
      goalkeeperSlot: { positionCode: 'GK', card: pDefender },
      attackerChemistry: 85,
      defenderChemistry: 85,
      attackerStyle: 'POSSESSION',
      defenderStyle: 'BALANCED',
      rng,
    });

    expect(result.log.minute).toBe(25);
    expect(result.log.attacker).toBe('J. Bellingham');
    expect(result.log.result).toBeDefined();
  });
});
