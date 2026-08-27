import {
  FormationDefinition,
  SquadSlotAssignment,
  SquadValidationResult,
  PlayerCardDTO,
} from '@game/shared-types';

export const FORMATION_DEFINITIONS: Record<string, FormationDefinition> = {
  '4-3-3': {
    id: '4-3-3',
    name: '4-3-3 Flat / Holding',
    startingXI: [
      { code: 'GK', label: 'GK', category: 'GK', x: 50, y: 10 },
      { code: 'LB', label: 'LB', category: 'DEF', x: 15, y: 28 },
      { code: 'CB1', label: 'CB', category: 'DEF', x: 38, y: 25 },
      { code: 'CB2', label: 'CB', category: 'DEF', x: 62, y: 25 },
      { code: 'RB', label: 'RB', category: 'DEF', x: 85, y: 28 },
      { code: 'CM1', label: 'CM', category: 'MID', x: 30, y: 52 },
      { code: 'CM2', label: 'CM', category: 'MID', x: 70, y: 52 },
      { code: 'CAM', label: 'CAM', category: 'MID', x: 50, y: 65 },
      { code: 'LW', label: 'LW', category: 'FWD', x: 18, y: 82 },
      { code: 'ST', label: 'ST', category: 'FWD', x: 50, y: 88 },
      { code: 'RW', label: 'RW', category: 'FWD', x: 82, y: 82 },
    ],
  },
  '4-4-2': {
    id: '4-4-2',
    name: '4-4-2 Classic',
    startingXI: [
      { code: 'GK', label: 'GK', category: 'GK', x: 50, y: 10 },
      { code: 'LB', label: 'LB', category: 'DEF', x: 15, y: 28 },
      { code: 'CB1', label: 'CB', category: 'DEF', x: 38, y: 25 },
      { code: 'CB2', label: 'CB', category: 'DEF', x: 62, y: 25 },
      { code: 'RB', label: 'RB', category: 'DEF', x: 85, y: 28 },
      { code: 'LM', label: 'LM', category: 'MID', x: 15, y: 55 },
      { code: 'CM1', label: 'CM', category: 'MID', x: 38, y: 55 },
      { code: 'CM2', label: 'CM', category: 'MID', x: 62, y: 55 },
      { code: 'RM', label: 'RM', category: 'MID', x: 85, y: 55 },
      { code: 'ST1', label: 'ST', category: 'FWD', x: 35, y: 85 },
      { code: 'ST2', label: 'ST', category: 'FWD', x: 65, y: 85 },
    ],
  },
  '4-2-3-1': {
    id: '4-2-3-1',
    name: '4-2-3-1 Narrow / Wide',
    startingXI: [
      { code: 'GK', label: 'GK', category: 'GK', x: 50, y: 10 },
      { code: 'LB', label: 'LB', category: 'DEF', x: 15, y: 28 },
      { code: 'CB1', label: 'CB', category: 'DEF', x: 38, y: 25 },
      { code: 'CB2', label: 'CB', category: 'DEF', x: 62, y: 25 },
      { code: 'RB', label: 'RB', category: 'DEF', x: 85, y: 28 },
      { code: 'CDM1', label: 'CDM', category: 'MID', x: 35, y: 45 },
      { code: 'CDM2', label: 'CDM', category: 'MID', x: 65, y: 45 },
      { code: 'LM', label: 'LM', category: 'MID', x: 20, y: 68 },
      { code: 'CAM', label: 'CAM', category: 'MID', x: 50, y: 68 },
      { code: 'RM', label: 'RM', category: 'MID', x: 80, y: 68 },
      { code: 'ST', label: 'ST', category: 'FWD', x: 50, y: 88 },
    ],
  },
  '3-5-2': {
    id: '3-5-2',
    name: '3-5-2 Midfield Heavy',
    startingXI: [
      { code: 'GK', label: 'GK', category: 'GK', x: 50, y: 10 },
      { code: 'CB1', label: 'CB', category: 'DEF', x: 25, y: 25 },
      { code: 'CB2', label: 'CB', category: 'DEF', x: 50, y: 22 },
      { code: 'CB3', label: 'CB', category: 'DEF', x: 75, y: 25 },
      { code: 'CDM1', label: 'CDM', category: 'MID', x: 38, y: 45 },
      { code: 'CDM2', label: 'CDM', category: 'MID', x: 62, y: 45 },
      { code: 'LM', label: 'LM', category: 'MID', x: 12, y: 60 },
      { code: 'CAM', label: 'CAM', category: 'MID', x: 50, y: 65 },
      { code: 'RM', label: 'RM', category: 'MID', x: 88, y: 60 },
      { code: 'ST1', label: 'ST', category: 'FWD', x: 35, y: 86 },
      { code: 'ST2', label: 'ST', category: 'FWD', x: 65, y: 86 },
    ],
  },
  '5-3-2': {
    id: '5-3-2',
    name: '5-3-2 Wingback Defend',
    startingXI: [
      { code: 'GK', label: 'GK', category: 'GK', x: 50, y: 10 },
      { code: 'LWB', label: 'LWB', category: 'DEF', x: 12, y: 32 },
      { code: 'CB1', label: 'CB', category: 'DEF', x: 30, y: 25 },
      { code: 'CB2', label: 'CB', category: 'DEF', x: 50, y: 22 },
      { code: 'CB3', label: 'CB', category: 'DEF', x: 70, y: 25 },
      { code: 'RWB', label: 'RWB', category: 'DEF', x: 88, y: 32 },
      { code: 'CM1', label: 'CM', category: 'MID', x: 30, y: 55 },
      { code: 'CM2', label: 'CM', category: 'MID', x: 50, y: 55 },
      { code: 'CM3', label: 'CM', category: 'MID', x: 70, y: 55 },
      { code: 'ST1', label: 'ST', category: 'FWD', x: 35, y: 85 },
      { code: 'ST2', label: 'ST', category: 'FWD', x: 65, y: 85 },
    ],
  },
};

/**
 * Validates squad positions server-side against rules:
 * 1. Starting XI completeness (11 filled slots).
 * 2. Goalkeeper must be assigned to GK position slot.
 * 3. No duplicate player instance placements.
 * 4. All placed cards must be owned by the user.
 * 5. Position mismatch warning.
 * 6. Formation must be valid.
 */
export function validateSquadServerSide(
  formationId: string,
  positions: SquadSlotAssignment[],
  userOwnedCards: Map<string, PlayerCardDTO> | Set<string>
): SquadValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let outOfPositionCount = 0;

  // 1. Formation Check
  const formation = FORMATION_DEFINITIONS[formationId];
  if (!formation) {
    return {
      isValid: false,
      errors: [`Invalid formation ID '${formationId}'`],
      warnings: [],
      outOfPositionCount: 0,
    };
  }

  // Filter starting XI slots (not BENCH or RESERVE)
  const startingXIAssignments = positions.filter(
    (p) => !p.positionCode.startsWith('BENCH') && !p.positionCode.startsWith('RESERVE')
  );

  // 2. Starting XI Completeness Check
  if (startingXIAssignments.length < 11) {
    errors.push(`Starting XI is incomplete. Needs 11 players, but only ${startingXIAssignments.length} assigned.`);
  }

  const placedCardIds = new Set<string>();
  const startingSlotsSet = new Set(formation.startingXI.map((s) => s.code));

  for (const assignment of positions) {
    const cardId = assignment.userCardId;

    // 3. Duplicate Placement Check
    if (placedCardIds.has(cardId)) {
      errors.push(`Duplicate placement: Player card instance '${cardId}' placed in multiple slots.`);
    }
    placedCardIds.add(cardId);

    // 4. User Ownership Check
    const cardDTO = userOwnedCards instanceof Map ? userOwnedCards.get(cardId) : null;
    if (userOwnedCards instanceof Set && !userOwnedCards.has(cardId)) {
      errors.push(`Ownership error: Player card instance '${cardId}' is not owned by user.`);
    } else if (userOwnedCards instanceof Map && !cardDTO) {
      errors.push(`Ownership error: Player card instance '${cardId}' is not owned by user.`);
    }

    // Starting XI Specific Position & GK Checks
    if (!assignment.positionCode.startsWith('BENCH') && !assignment.positionCode.startsWith('RESERVE')) {
      if (!startingSlotsSet.has(assignment.positionCode)) {
        errors.push(`Invalid position code '${assignment.positionCode}' for formation ${formationId}.`);
      }

      // 5. Goalkeeper Check
      if (assignment.positionCode === 'GK' && cardDTO) {
        if (cardDTO.position.toUpperCase() !== 'GK') {
          errors.push(`Goalkeeper position MUST be occupied by a GK player (assigned player '${cardDTO.name}' is ${cardDTO.position}).`);
        }
      }

      // 6. Out of Position Check
      if (cardDTO && assignment.positionCode !== 'GK') {
        const slotCategory = formation.startingXI.find((s) => s.code === assignment.positionCode)?.category;
        const playerPos = cardDTO.position.toUpperCase();

        if (slotCategory === 'GK' && playerPos !== 'GK') {
          errors.push(`Only GK players can play in Goalkeeper slot.`);
        } else if (playerPos !== assignment.positionCode && !assignment.positionCode.includes(playerPos)) {
          warnings.push(`Position mismatch: ${cardDTO.name} (${playerPos}) is playing out of position at ${assignment.positionCode}.`);
          outOfPositionCount++;
        }
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    outOfPositionCount,
  };
}
