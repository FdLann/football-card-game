/**
 * Configuration-driven Chemistry Formula Weights and Modifiers.
 * All numbers are read by the Chemistry Engine from this configuration object.
 */

export interface PositionModifierConfig {
  exactMatch: number; // e.g. +5 points
  compatibleCategoryMatch: number; // e.g. +3 points
  outOfPositionPenalty: number; // e.g. -2 points
  goalkeeperMismatchPenalty: number; // e.g. -10 points
}

export interface FormationModifierConfig {
  fullStartingXIBonus: number; // e.g. +10 points
}

export interface PlaystyleSynergyConfig {
  matchingPlaystyleBonus: number; // e.g. +3 points per matching playstyle pair
}

export interface ManagerModifierConfig {
  /**
   * TODO: Final manager synergy formula needs live gameplay testing.
   * Assumed placeholder values:
   * - Tactical style match: +10 pts
   * - Matching nation link: +1 pt per player
   * - Matching league link: +1 pt per player
   */
  tacticalStyleMatchBonus: number;
  playerNationLinkBonus: number;
  playerLeagueLinkBonus: number;
}

export interface PlayerCompatibilityConfig {
  sameClubBonus: number; // e.g. +3 points per matching pair
  sameLeagueBonus: number; // e.g. +2 points per matching pair
  sameNationBonus: number; // e.g. +2 points per matching pair
}

export interface ChemistryFormulaConfig {
  version: string;
  maxRawScore: number;
  position: PositionModifierConfig;
  formation: FormationModifierConfig;
  playstyle: PlaystyleSynergyConfig;
  manager: ManagerModifierConfig;
  compatibility: PlayerCompatibilityConfig;
}

/**
 * DEFAULT_CHEMISTRY_CONFIG
 * Placeholder values for development assumptions.
 * Can be overridden or tuned in future balancing patches.
 */
export const DEFAULT_CHEMISTRY_CONFIG: ChemistryFormulaConfig = {
  version: '1.0.0-dev',
  maxRawScore: 100,
  position: {
    exactMatch: 5,
    compatibleCategoryMatch: 3,
    outOfPositionPenalty: -2,
    goalkeeperMismatchPenalty: -10,
  },
  formation: {
    fullStartingXIBonus: 10,
  },
  playstyle: {
    matchingPlaystyleBonus: 3,
  },
  manager: {
    // TODO: Placeholder modifier for manager synergy
    tacticalStyleMatchBonus: 10,
    playerNationLinkBonus: 1,
    playerLeagueLinkBonus: 1,
  },
  compatibility: {
    sameClubBonus: 3,
    sameLeagueBonus: 2,
    sameNationBonus: 2,
  },
};
