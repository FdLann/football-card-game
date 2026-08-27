export interface DivisionTier {
  division: number; // 10 down to 1 (1 = Highest)
  name: string;
  minElo: number;
  maxElo: number;
  rewardCoins: number;
  rewardGems: number;
  rewardPackName: string;
}

export const DIVISION_TIERS: Record<number, DivisionTier> = {
  10: { division: 10, name: 'Division 10 — Amateur Prospect', minElo: 0, maxElo: 299, rewardCoins: 1000, rewardGems: 10, rewardPackName: 'Bronze Player Pack' },
  9: { division: 9, name: 'Division 9 — Grassroots League', minElo: 300, maxElo: 499, rewardCoins: 1500, rewardGems: 20, rewardPackName: 'Bronze Player Pack' },
  8: { division: 8, name: 'Division 8 — Regional Contender', minElo: 500, maxElo: 699, rewardCoins: 2500, rewardGems: 30, rewardPackName: 'Gold Players Pack' },
  7: { division: 7, name: 'Division 7 — National Challenger', minElo: 700, maxElo: 899, rewardCoins: 4000, rewardGems: 40, rewardPackName: 'Gold Players Pack' },
  6: { division: 6, name: 'Division 6 — Professional Tier', minElo: 900, maxElo: 1099, rewardCoins: 6000, rewardGems: 50, rewardPackName: 'Jumbo Premium Gold Pack' },
  5: { division: 5, name: 'Division 5 — Elite Contender', minElo: 1100, maxElo: 1299, rewardCoins: 8500, rewardGems: 75, rewardPackName: 'Jumbo Premium Gold Pack' },
  4: { division: 4, name: 'Division 4 — Premier Circuit', minElo: 1300, maxElo: 1499, rewardCoins: 12000, rewardGems: 100, rewardPackName: 'Rare Players Pack' },
  3: { division: 3, name: 'Division 3 — Champions Bracket', minElo: 1500, maxElo: 1699, rewardCoins: 16000, rewardGems: 150, rewardPackName: 'Rare Players Pack' },
  2: { division: 2, name: 'Division 2 — World Class Division', minElo: 1700, maxElo: 1899, rewardCoins: 22000, rewardGems: 200, rewardPackName: 'Ultimate Superstar Pack' },
  1: { division: 1, name: 'Division 1 — Master Champions League', minElo: 1900, maxElo: 9999, rewardCoins: 30000, rewardGems: 300, rewardPackName: 'Ultimate Superstar Pack' },
};

export function getDivisionFromElo(elo: number): DivisionTier {
  for (let div = 1; div <= 10; div++) {
    const tier = DIVISION_TIERS[div];
    if (elo >= tier.minElo) {
      return tier;
    }
  }
  return DIVISION_TIERS[10];
}

export function calculateEloChange(playerElo: number, opponentElo: number, result: 'WIN' | 'DRAW' | 'LOSS'): number {
  const K = 32;
  const expectedScore = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  const actualScore = result === 'WIN' ? 1 : result === 'DRAW' ? 0.5 : 0;
  return Math.round(K * (actualScore - expectedScore));
}
