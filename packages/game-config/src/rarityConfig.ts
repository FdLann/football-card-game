import { PlayerRarity } from '@game/shared-types';

export interface RarityThreshold {
  rarity: PlayerRarity;
  minOvr: number;
  maxOvr: number;
}

/**
 * Proposed Rarity Thresholds based on EA FC OVR ratings.
 * Pending User Approval in FASE 1.5.
 */
export const PROPOSED_RARITY_THRESHOLDS: RarityThreshold[] = [
  { rarity: 'COMMON', minOvr: 1, maxOvr: 74 },
  { rarity: 'RARE', minOvr: 75, maxOvr: 82 },
  { rarity: 'EPIC', minOvr: 83, maxOvr: 88 },
  { rarity: 'LEGENDARY', minOvr: 89, maxOvr: 99 },
];

export function getRarityFromOvr(ovr: number, thresholds = PROPOSED_RARITY_THRESHOLDS): PlayerRarity {
  for (const t of thresholds) {
    if (ovr >= t.minOvr && ovr <= t.maxOvr) {
      return t.rarity;
    }
  }
  return 'COMMON';
}
