export interface SbcChallenge {
  id: string;
  title: string;
  description: string;
  category: 'HYBRID' | 'UPGRADE' | 'ICON';
  requiredCardCount: number; // e.g. 3 or 5 or 11 cards
  minOvr: number; // e.g. 78 or 82
  minRareCount: number;
  rewardCoins: number;
  rewardGems: number;
  rewardPackType?: string;
}

export const SBC_CHALLENGES: SbcChallenge[] = [
  {
    id: 'sbc_basic_exchange',
    title: 'Basic Squad Exchange',
    description: 'Submit 3 player cards (Min OVR 70) to earn 2,500 Coins + 20 Gems!',
    category: 'UPGRADE',
    requiredCardCount: 3,
    minOvr: 70,
    minRareCount: 0,
    rewardCoins: 2500,
    rewardGems: 20,
    rewardPackType: 'BRONZE_PACK',
  },
  {
    id: 'sbc_gold_upgrade',
    title: 'Gold Star Upgrade',
    description: 'Trade 5 Gold player cards (Min OVR 78) to unlock a guaranteed Gold Players Pack + 50 Gems!',
    category: 'HYBRID',
    requiredCardCount: 5,
    minOvr: 78,
    minRareCount: 1,
    rewardCoins: 5000,
    rewardGems: 50,
    rewardPackType: 'GOLD_PACK',
  },
  {
    id: 'sbc_superstar_icon',
    title: 'Ultimate Icon Challenge',
    description: 'Exchange 5 High OVR cards (Min OVR 82) to earn a guaranteed Ultimate Superstar Pack + 150 Gems!',
    category: 'ICON',
    requiredCardCount: 5,
    minOvr: 82,
    minRareCount: 3,
    rewardCoins: 12000,
    rewardGems: 150,
    rewardPackType: 'ULTIMATE_PACK',
  },
];
