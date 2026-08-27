import { z } from 'zod';
import { CurrencyTypeEnum } from './entities.js';

export const ClaimRewardRequestSchema = z.object({
  rewardSource: z.enum(['DAILY_LOGIN', 'MISSION_COMPLETED', 'MATCH_COMPLETED', 'ACHIEVEMENT_UNLOCKED', 'FREE_BATTLE_PASS']),
  referenceId: z.string().optional(),
  idempotencyKey: z.string().min(8, 'Idempotency key required'),
});
export type ClaimRewardRequest = z.infer<typeof ClaimRewardRequestSchema>;

export const SellPlayerCardRequestSchema = z.object({
  userCardId: z.string().uuid('Valid user card ID required'),
  idempotencyKey: z.string().min(8, 'Idempotency key required'),
});
export type SellPlayerCardRequest = z.infer<typeof SellPlayerCardRequestSchema>;

export const WalletLedgerDTOSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  amount: z.number().int(),
  currencyType: CurrencyTypeEnum,
  reason: z.string(),
  idempotencyKey: z.string().nullable().optional(),
  createdAt: z.string(),
});
export type WalletLedgerDTO = z.infer<typeof WalletLedgerDTOSchema>;
