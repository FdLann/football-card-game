/**
 * TODO: GACHA DROP RATE DISCLOSURE COMPLIANCE NOTE
 * For Apple App Store (Guideline 3.1.1) and Google Play Store policies, as well as loot box regulations:
 * Apps offering randomized virtual items (gacha) MUST disclose the exact odds/drop rates of receiving
 * each item type to customers prior to purchase.
 *
 * Current Gacha Odds (Defined in gachaConfig.ts):
 * - COMMON: 60.0%
 * - UNCOMMON: 25.0%
 * - RARE: 10.0%
 * - EPIC: 4.0%
 * - LEGENDARY: 0.9%
 * - MYTHIC: 0.1%
 */

export interface CosmeticItem {
  id: string;
  name: string;
  category: 'CARD_FRAME' | 'STADIUM_THEME' | 'BADGE';
  description: string;
  previewColor: string;
}

export const COSMETIC_ITEMS: CosmeticItem[] = [
  {
    id: 'frame_gold_foil',
    name: 'Gold Foil Hologram Frame',
    category: 'CARD_FRAME',
    description: 'Shiny golden foil border for player cards (Purely Cosmetic).',
    previewColor: '#f59e0b',
  },
  {
    id: 'frame_neon_cyber',
    name: 'Neon Cyberpunk Frame',
    category: 'CARD_FRAME',
    description: 'Futuristic glowing cyan neon frame (Purely Cosmetic).',
    previewColor: '#06b6d4',
  },
  {
    id: 'stadium_cyberpunk',
    name: 'Neo Stadium Pitch',
    category: 'STADIUM_THEME',
    description: 'Futuristic stadium pitch background visual theme.',
    previewColor: '#10b981',
  },
  {
    id: 'badge_headcoach_gold',
    name: 'Master Tactician Gold Badge',
    category: 'BADGE',
    description: 'Exclusive profile badge displayed on manager avatar.',
    previewColor: '#eab308',
  },
];

export interface BattlePassTier {
  tier: number;
  freeReward: { type: 'COINS' | 'GEMS'; amount: number };
  premiumReward: { cosmeticId: string; name: string };
}

export const BATTLE_PASS_TIERS: BattlePassTier[] = [
  {
    tier: 1,
    freeReward: { type: 'COINS', amount: 500 },
    premiumReward: { cosmeticId: 'frame_gold_foil', name: 'Gold Foil Card Frame' },
  },
  {
    tier: 2,
    freeReward: { type: 'GEMS', amount: 15 },
    premiumReward: { cosmeticId: 'badge_headcoach_gold', name: 'Master Tactician Gold Badge' },
  },
  {
    tier: 3,
    freeReward: { type: 'COINS', amount: 800 },
    premiumReward: { cosmeticId: 'stadium_cyberpunk', name: 'Neo Stadium Pitch Theme' },
  },
  {
    tier: 4,
    freeReward: { type: 'GEMS', amount: 25 },
    premiumReward: { cosmeticId: 'frame_neon_cyber', name: 'Neon Cyberpunk Frame' },
  },
];
