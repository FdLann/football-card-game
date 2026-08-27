import { MatchInput, MatchResult, MatchEventLog, PlayerCardDTO } from '@game/shared-types';
import { SeededRNG } from './rng.js';
import { generateEventProposal } from './eventGenerator.js';
import { resolveEvent } from './eventResolver.js';
import { calculateMatchResult } from './resultCalculator.js';

export function simulateMatch(input: MatchInput): MatchResult {
  const rng = new SeededRNG(input.seed);
  const maxMinutes = input.maxMinutes || 90;
  const logs: MatchEventLog[] = [];

  let currentPossession: 'HOME' | 'AWAY' = rng.nextFloat() < 0.5 ? 'HOME' : 'AWAY';

  const homeXI = input.homeTeam.startingXI;
  const awayXI = input.awayTeam.startingXI;

  const getSlot = (xi: Array<{ positionCode: string; card: PlayerCardDTO }>, pref: string) => {
    const found = xi.find((s) => s.positionCode.includes(pref) || s.card.position === pref);
    return found || xi[0] || { positionCode: 'CM', card: createFallbackPlayer() };
  };

  const getGK = (xi: Array<{ positionCode: string; card: PlayerCardDTO }>) => {
    const gk = xi.find((s) => s.positionCode === 'GK' || s.card.position === 'GK');
    return gk || xi[0] || { positionCode: 'GK', card: createFallbackPlayer('GK') };
  };

  for (let min = 1; min <= maxMinutes; min++) {
    const proposal = generateEventProposal(min, maxMinutes, currentPossession, rng);

    const isHome = proposal.attackingTeamSide === 'HOME';
    const attXI = isHome ? homeXI : awayXI;
    const defXI = isHome ? awayXI : homeXI;

    const attIndex = rng.nextInt(0, Math.max(0, attXI.length - 1));
    const defIndex = rng.nextInt(0, Math.max(0, defXI.length - 1));

    const attSlot = attXI[attIndex] || getSlot(attXI, 'ST');
    const defSlot = defXI[defIndex] || getSlot(defXI, 'CB');
    const gkSlot = getGK(defXI);

    const resolution = resolveEvent({
      minute: min,
      proposal,
      attackerSlot: attSlot,
      defenderSlot: defSlot,
      goalkeeperSlot: gkSlot,
      attackerChemistry: isHome ? input.homeTeam.chemistryScore : input.awayTeam.chemistryScore,
      defenderChemistry: isHome ? input.awayTeam.chemistryScore : input.homeTeam.chemistryScore,
      attackerStyle: isHome ? input.homeTeam.tacticalStyle : input.awayTeam.tacticalStyle,
      defenderStyle: isHome ? input.awayTeam.tacticalStyle : input.homeTeam.tacticalStyle,
      rng,
    });

    logs.push(resolution.log);

    if (resolution.changePossession) {
      currentPossession = currentPossession === 'HOME' ? 'AWAY' : 'HOME';
    }
  }

  return calculateMatchResult(input.seed, logs, input.homeTeam.teamName, input.awayTeam.teamName);
}

function createFallbackPlayer(pos = 'CM'): PlayerCardDTO {
  return {
    instanceId: '00000000-0000-0000-0000-000000000000',
    masterCardId: 'p_fallback',
    name: 'Player',
    position: pos,
    rarity: 'COMMON',
    ovr: 75,
    pace: 75,
    shooting: 75,
    passing: 75,
    dribbling: 75,
    defense: 75,
    physical: 75,
    stamina: 75,
    playstyle: 'Balanced',
    level: 1,
    xp: 0,
    club: 'Generic FC',
    league: 'Generic League',
    nation: 'Generic Nation',
    unlockedAt: new Date().toISOString(),
    isDuplicate: false,
    duplicateCount: 1,
  };
}
