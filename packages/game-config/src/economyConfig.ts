import { PlayerRarity } from '@game/shared-types';

export const REWARD_CONFIG = {
  DAILY_LOGIN: {
    coins: 500,
    gems: 20,
    description: 'Daily Head Coach Login Bonus',
  },
  MISSION_COMPLETED: {
    coins: 250,
    gems: 10,
    description: 'Tactical Mission Completion Reward',
  },
  MATCH_COMPLETED: {
    coins: 300,
    gems: 5,
    description: 'Full Time Match Victory Reward',
  },
  ACHIEVEMENT_UNLOCKED: {
    coins: 1000,
    gems: 50,
    description: 'Trophy Achievement Reward',
  },
  FREE_BATTLE_PASS: {
    coins: 750,
    gems: 30,
    description: 'Season Pass Progress Milestone',
  },
};

export const CARD_SELL_PRICE_CONFIG: Record<PlayerRarity, { coins: number }> = {
  COMMON: { coins: 100 },
  UNCOMMON: { coins: 250 },
  RARE: { coins: 600 },
  EPIC: { coins: 1500 },
  LEGENDARY: { coins: 4000 },
  MYTHIC: { coins: 10000 },
  TOTW: { coins: 5000 },
  TOTS: { coins: 12000 },
  FUTTIES: { coins: 15000 },
  ICON_HERO: { coins: 14000 },
};

export function getPlayerCardSellPrice(rarity: PlayerRarity): number {
  return CARD_SELL_PRICE_CONFIG[rarity]?.coins || 100;
}
