import { PackType, PlayerRarity, CurrencyType } from '@game/shared-types';

export interface PackDefinition {
  type: PackType;
  name: string;
  description: string;
  cost: number;
  currencyType: CurrencyType;
  cardsPerPack: number;
  dropRates: Record<PlayerRarity, number>;
}

export const PACK_DEFINITIONS: Record<PackType, PackDefinition> = {
  BRONZE_PACK: {
    type: 'BRONZE_PACK',
    name: 'Bronze Player Pack',
    description: 'Starter pack containing 5 Player Cards (High Common & Uncommon rates)',
    cost: 500,
    currencyType: 'COIN',
    cardsPerPack: 5,
    dropRates: {
      COMMON: 0.70,
      UNCOMMON: 0.22,
      RARE: 0.07,
      EPIC: 0.009,
      LEGENDARY: 0.001,
      MYTHIC: 0.0,
    },
  },
  GOLD_PACK: {
    type: 'GOLD_PACK',
    name: 'Gold Players Pack',
    description: 'Popular pack containing 5 Player Cards with guaranteed Gold level players',
    cost: 1500,
    currencyType: 'COIN',
    cardsPerPack: 5,
    dropRates: {
      COMMON: 0.40,
      UNCOMMON: 0.35,
      RARE: 0.18,
      EPIC: 0.065,
      LEGENDARY: 0.005,
      MYTHIC: 0.0,
    },
  },
  JUMBO_GOLD_PACK: {
    type: 'JUMBO_GOLD_PACK',
    name: 'Jumbo Premium Gold Pack',
    description: 'Massive pack containing 10 Player Cards (Double items with 3+ guaranteed Rares)',
    cost: 3500,
    currencyType: 'COIN',
    cardsPerPack: 10,
    dropRates: {
      COMMON: 0.30,
      UNCOMMON: 0.35,
      RARE: 0.24,
      EPIC: 0.09,
      LEGENDARY: 0.019,
      MYTHIC: 0.001,
    },
  },
  RARE_PLAYERS_PACK: {
    type: 'RARE_PLAYERS_PACK',
    name: 'Rare Players Pack',
    description: 'Premium pack containing 5 All-Rare Gold Players with high rating OVR',
    cost: 50,
    currencyType: 'GEM',
    cardsPerPack: 5,
    dropRates: {
      COMMON: 0.10,
      UNCOMMON: 0.25,
      RARE: 0.40,
      EPIC: 0.20,
      LEGENDARY: 0.045,
      MYTHIC: 0.005,
    },
  },
  ULTIMATE_PACK: {
    type: 'ULTIMATE_PACK',
    name: 'Ultimate Superstar Pack',
    description: 'The premier EA FC pack containing 10 All-Rare High OVR Superstar Players (84+ Guaranteed)',
    cost: 150,
    currencyType: 'GEM',
    cardsPerPack: 10,
    dropRates: {
      COMMON: 0.05,
      UNCOMMON: 0.15,
      RARE: 0.45,
      EPIC: 0.28,
      LEGENDARY: 0.065,
      MYTHIC: 0.005,
    },
  },
  BASIC_PACK: {
    type: 'BASIC_PACK',
    name: 'Basic Gold Pack',
    description: 'Standard pack containing 5 Player Cards',
    cost: 1000,
    currencyType: 'COIN',
    cardsPerPack: 5,
    dropRates: {
      COMMON: 0.50,
      UNCOMMON: 0.30,
      RARE: 0.15,
      EPIC: 0.045,
      LEGENDARY: 0.005,
      MYTHIC: 0.0,
    },
  },
  PREMIUM_PACK: {
    type: 'PREMIUM_PACK',
    name: 'Elite Diamond Pack',
    description: 'Premium pack with 5 Player Cards and boosted Rare/Epic/Legendary rates',
    cost: 100,
    currencyType: 'GEM',
    cardsPerPack: 5,
    dropRates: {
      COMMON: 0.15,
      UNCOMMON: 0.30,
      RARE: 0.35,
      EPIC: 0.15,
      LEGENDARY: 0.045,
      MYTHIC: 0.005,
    },
  },
};

export const SHARD_CONVERSION_RATES: Record<PlayerRarity, number> = {
  COMMON: 10,
  UNCOMMON: 20,
  RARE: 35,
  EPIC: 75,
  LEGENDARY: 150,
  MYTHIC: 300,
};

export function rollRarityFromSeed(rollValue: number, packType: PackType): PlayerRarity {
  const pack = PACK_DEFINITIONS[packType] || PACK_DEFINITIONS.BASIC_PACK;
  let cumulative = 0;

  const rarities: PlayerRarity[] = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];

  for (const r of rarities) {
    const rate = pack.dropRates[r] || 0;
    cumulative += rate;
    if (rollValue < cumulative) {
      return r;
    }
  }

  return 'COMMON';
}
