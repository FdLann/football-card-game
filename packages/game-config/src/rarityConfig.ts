import { PlayerRarity } from '@game/shared-types';

export interface RarityThreshold {
  rarity: PlayerRarity;
  minOvr: number;
  maxOvr: number;
}

export const PROPOSED_RARITY_THRESHOLDS: RarityThreshold[] = [
  { rarity: 'COMMON', minOvr: 1, maxOvr: 74 },
  { rarity: 'UNCOMMON', minOvr: 75, maxOvr: 78 },
  { rarity: 'RARE', minOvr: 79, maxOvr: 83 },
  { rarity: 'EPIC', minOvr: 84, maxOvr: 88 },
  { rarity: 'LEGENDARY', minOvr: 89, maxOvr: 93 },
  { rarity: 'MYTHIC', minOvr: 94, maxOvr: 99 },
];

export function getRarityFromOvr(ovr: number, thresholds = PROPOSED_RARITY_THRESHOLDS): PlayerRarity {
  for (const t of thresholds) {
    if (ovr >= t.minOvr && ovr <= t.maxOvr) {
      return t.rarity;
    }
  }
  return 'COMMON';
}

/**
 * TODO: Custom OVR Formula Calculation based on Position Weights.
 * Currently OVR is directly taken from player master data.
 * Custom formula will be defined in future balance phases.
 */
export function calculateCustomOvrTodo(stats: {
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
  position: string;
}): number {
  // TODO: Custom position-based OVR formula calculation
  return 80;
}
