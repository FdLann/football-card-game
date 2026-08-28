import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string().uuid(),
  username: z.string().min(3).max(30),
  avatarUrl: z.string().url().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type User = z.infer<typeof UserSchema>;

export const PlayerRarityEnum = z.enum([
  'COMMON',
  'UNCOMMON',
  'RARE',
  'EPIC',
  'LEGENDARY',
  'MYTHIC',
  'TOTW',
  'TOTS',
  'FUTTIES',
  'ICON_HERO',
]);
export type PlayerRarity = z.infer<typeof PlayerRarityEnum>;

export const PlayerCardMasterSchema = z.object({
  id: z.string(),
  name: z.string(),
  rating: z.number().int().min(1).max(99),
  position: z.string(),
  club: z.string(),
  league: z.string(),
  nation: z.string(),
  pac: z.number().int().min(1).max(99),
  sho: z.number().int().min(1).max(99),
  pas: z.number().int().min(1).max(99),
  dri: z.number().int().min(1).max(99),
  def: z.number().int().min(1).max(99),
  phy: z.number().int().min(1).max(99),
  faceUrl: z.string().nullable().optional(),
  rarity: PlayerRarityEnum.default('COMMON'),
  createdAt: z.date(),
});
export type PlayerCardMaster = z.infer<typeof PlayerCardMasterSchema>;

export const UserCardSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  masterCardId: z.string(),
  xp: z.number().int().min(0),
  level: z.number().int().min(1),
  unlockedAt: z.date(),
  updatedAt: z.date(),
});
export type UserCard = z.infer<typeof UserCardSchema>;

export const PlayerCardDTOSchema = z.object({
  instanceId: z.string().uuid(),
  masterCardId: z.string(),
  name: z.string(),
  position: z.string(),
  rarity: PlayerRarityEnum,
  ovr: z.number().int().min(1).max(99),
  pace: z.number().int().min(1).max(99),
  shooting: z.number().int().min(1).max(99),
  passing: z.number().int().min(1).max(99),
  dribbling: z.number().int().min(1).max(99),
  defense: z.number().int().min(1).max(99),
  physical: z.number().int().min(1).max(99),
  stamina: z.number().int().min(1).max(99),
  playstyle: z.string(),
  level: z.number().int().min(1),
  xp: z.number().int().min(0),
  faceUrl: z.string().nullable().optional(),
  club: z.string(),
  league: z.string(),
  nation: z.string(),
  unlockedAt: z.string(),
  isDuplicate: z.boolean().default(false),
  duplicateCount: z.number().int().min(1).default(1),
});
export type PlayerCardDTO = z.infer<typeof PlayerCardDTOSchema>;

export const TacticalStyleEnum = z.enum(['POSSESSION', 'COUNTER_ATTACK', 'DEFENSIVE', 'BALANCED']);
export type TacticalStyle = z.infer<typeof TacticalStyleEnum>;

export const ManagerMasterSchema = z.object({
  id: z.string(),
  name: z.string(),
  tacticalStyle: TacticalStyleEnum,
  league: z.string(),
  nation: z.string(),
  avatarUrl: z.string().nullable().optional(),
  createdAt: z.date(),
});
export type ManagerMaster = z.infer<typeof ManagerMasterSchema>;

export const UserManagerSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  masterManagerId: z.string(),
  acquiredAt: z.date(),
});
export type UserManager = z.infer<typeof UserManagerSchema>;

export const SquadSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string(),
  formationId: z.string(),
  userManagerId: z.string().uuid().nullable().optional(),
  isActive: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Squad = z.infer<typeof SquadSchema>;

export const SquadPositionSchema = z.object({
  id: z.string().uuid(),
  squadId: z.string().uuid(),
  userCardId: z.string().uuid(),
  positionCode: z.string(),
  slotIndex: z.number().int().min(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type SquadPosition = z.infer<typeof SquadPositionSchema>;

export const UserWalletSchema = z.object({
  userId: z.string().uuid(),
  coins: z.number().int().min(0),
  gems: z.number().int().min(0),
  updatedAt: z.date(),
});
export type UserWallet = z.infer<typeof UserWalletSchema>;

export const CurrencyTypeEnum = z.enum(['COIN', 'GEM']);
export type CurrencyType = z.infer<typeof CurrencyTypeEnum>;

export const WalletLedgerSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  amount: z.number().int(),
  currencyType: CurrencyTypeEnum,
  reason: z.string(),
  idempotencyKey: z.string().nullable().optional(),
  createdAt: z.date(),
});
export type WalletLedger = z.infer<typeof WalletLedgerSchema>;

export const UserPlayerShardSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  masterCardId: z.string(),
  shardAmount: z.number().int().min(0),
  updatedAt: z.date(),
});
export type UserPlayerShard = z.infer<typeof UserPlayerShardSchema>;

export const MatchHistorySchema = z.object({
  id: z.string().uuid(),
  homeUserId: z.string().uuid(),
  awayUserId: z.string().uuid().nullable().optional(),
  isBotMatch: z.boolean(),
  botLevel: z.string().nullable().optional(),
  homeScore: z.number().int().min(0),
  awayScore: z.number().int().min(0),
  seed: z.string(),
  eventsLogJson: z.string().nullable().optional(),
  status: z.enum(['COMPLETED', 'ABANDONED']),
  createdAt: z.date(),
});
export type MatchHistory = z.infer<typeof MatchHistorySchema>;
