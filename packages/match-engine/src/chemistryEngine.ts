import {
  PlayerCardDTO,
  SquadChemistryResult,
  ChemistryBreakdownItem,
} from '@game/shared-types';
import {
  FORMATION_DEFINITIONS,
  DEFAULT_CHEMISTRY_CONFIG,
  ChemistryFormulaConfig,
} from '@game/game-config';

export interface ManagerInput {
  name?: string;
  tacticalStyle?: string;
  league?: string;
  nation?: string;
}

export interface ChemistryInput {
  formationId: string;
  startingXI: Array<{ positionCode: string; card: PlayerCardDTO }>;
  manager?: ManagerInput;
  config?: ChemistryFormulaConfig;
}

export function calculateSquadChemistry(input: ChemistryInput): SquadChemistryResult {
  const config = input.config || DEFAULT_CHEMISTRY_CONFIG;
  const breakdown: ChemistryBreakdownItem[] = [];

  let positionScore = 0;
  let formationScore = 0;
  let playstyleScore = 0;
  let managerScore = 0;
  let compatibilityScore = 0;

  const formation = FORMATION_DEFINITIONS[input.formationId] || FORMATION_DEFINITIONS['4-3-3'];
  const slotsMap = new Map(formation.startingXI.map((s) => [s.code, s]));

  // 1. POSITION FACTOR
  for (const item of input.startingXI) {
    const slotCode = item.positionCode;
    const card = item.card;
    const slot = slotsMap.get(slotCode);
    const pPos = card.position.toUpperCase();

    if (slotCode === 'GK' && pPos !== 'GK') {
      const pts = config.position.goalkeeperMismatchPenalty;
      positionScore += pts;
      breakdown.push({
        factor: 'POSITION',
        points: pts,
        description: `${pts} GK Mismatch: ${card.name} (${pPos}) playing at GK`,
      });
    } else if (pPos === slotCode.toUpperCase() || (slot && slot.code === pPos)) {
      const pts = config.position.exactMatch;
      positionScore += pts;
      breakdown.push({
        factor: 'POSITION',
        points: pts,
        description: `+${pts} Exact Position: ${card.name} (${pPos})`,
      });
    } else if (slot && slot.category !== 'GK' && slotCode.includes(pPos)) {
      const pts = config.position.compatibleCategoryMatch;
      positionScore += pts;
      breakdown.push({
        factor: 'POSITION',
        points: pts,
        description: `+${pts} Compatible Category: ${card.name} (${pPos}) at ${slotCode}`,
      });
    } else {
      const pts = config.position.outOfPositionPenalty;
      positionScore += pts;
      breakdown.push({
        factor: 'POSITION',
        points: pts,
        description: `${pts} Position Mismatch: ${card.name} (${pPos}) at ${slotCode}`,
      });
    }
  }

  // 2. FORMATION FACTOR
  if (input.startingXI.length === 11) {
    const pts = config.formation.fullStartingXIBonus;
    formationScore += pts;
    breakdown.push({
      factor: 'FORMATION',
      points: pts,
      description: `+${pts} Formation Complete: Full Starting XI assigned`,
    });
  }

  // 3. PLAYSTYLE SYNERGY FACTOR
  const playstyleCounts: Record<string, number> = {};
  for (const item of input.startingXI) {
    const ps = item.card.playstyle;
    if (ps && ps !== 'Balanced') {
      playstyleCounts[ps] = (playstyleCounts[ps] || 0) + 1;
    }
  }

  Object.entries(playstyleCounts).forEach(([ps, count]) => {
    if (count >= 2) {
      const pts = (count - 1) * config.playstyle.matchingPlaystyleBonus;
      playstyleScore += pts;
      breakdown.push({
        factor: 'PLAYSTYLE',
        points: pts,
        description: `+${pts} Playstyle Synergy: ${count} players share ${ps}`,
      });
    }
  });

  // 4. MANAGER SYNERGY FACTOR
  if (input.manager) {
    const mgr = input.manager;

    if (mgr.tacticalStyle) {
      const pts = config.manager.tacticalStyleMatchBonus;
      managerScore += pts;
      breakdown.push({
        factor: 'MANAGER',
        points: pts,
        description: `+${pts} Manager Synergy: ${mgr.tacticalStyle} tactical alignment`,
      });
    }

    let nationMatches = 0;
    let leagueMatches = 0;

    for (const item of input.startingXI) {
      if (mgr.nation && item.card.nation.toLowerCase() === mgr.nation.toLowerCase()) {
        nationMatches++;
      }
      if (mgr.league && item.card.league.toLowerCase() === mgr.league.toLowerCase()) {
        leagueMatches++;
      }
    }

    if (nationMatches > 0) {
      const pts = nationMatches * config.manager.playerNationLinkBonus;
      managerScore += pts;
      breakdown.push({
        factor: 'MANAGER',
        points: pts,
        description: `+${pts} Manager Nation Link: ${nationMatches} players share manager nation`,
      });
    }

    if (leagueMatches > 0) {
      const pts = leagueMatches * config.manager.playerLeagueLinkBonus;
      managerScore += pts;
      breakdown.push({
        factor: 'MANAGER',
        points: pts,
        description: `+${pts} Manager League Link: ${leagueMatches} players share manager league`,
      });
    }
  }

  // 5. PLAYER COMPATIBILITY FACTOR (Club, League, Nation links)
  const cards = input.startingXI.map((i) => i.card);
  for (let i = 0; i < cards.length; i++) {
    for (let j = i + 1; j < cards.length; j++) {
      const c1 = cards[i];
      const c2 = cards[j];

      if (c1.club && c2.club && c1.club.toLowerCase() === c2.club.toLowerCase()) {
        const pts = config.compatibility.sameClubBonus;
        compatibilityScore += pts;
        breakdown.push({
          factor: 'COMPATIBILITY',
          points: pts,
          description: `+${pts} Club Link: ${c1.name} & ${c2.name} (${c1.club})`,
        });
      }

      if (c1.league && c2.league && c1.league.toLowerCase() === c2.league.toLowerCase()) {
        const pts = config.compatibility.sameLeagueBonus;
        compatibilityScore += pts;
        breakdown.push({
          factor: 'COMPATIBILITY',
          points: pts,
          description: `+${pts} League Link: ${c1.name} & ${c2.name} (${c1.league})`,
        });
      }

      if (c1.nation && c2.nation && c1.nation.toLowerCase() === c2.nation.toLowerCase()) {
        const pts = config.compatibility.sameNationBonus;
        compatibilityScore += pts;
        breakdown.push({
          factor: 'COMPATIBILITY',
          points: pts,
          description: `+${pts} Nation Link: ${c1.name} & ${c2.name} (${c1.nation})`,
        });
      }
    }
  }

  const rawScore = positionScore + formationScore + playstyleScore + managerScore + compatibilityScore;
  const maxScore = config.maxRawScore;
  const totalChemistry = Math.max(0, Math.min(100, Math.round((rawScore / maxScore) * 100)));

  return {
    totalChemistry,
    rawScore,
    maxScore,
    breakdown,
    summary: {
      positionScore,
      formationScore,
      playstyleScore,
      managerScore,
      compatibilityScore,
    },
  };
}
