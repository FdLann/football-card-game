import { z } from 'zod';

export const BattlePassClaimRequestSchema = z.object({
  tier: z.number().int().min(1).max(10),
  track: z.enum(['FREE', 'PREMIUM']),
  idempotencyKey: z.string().min(8, 'Idempotency key required'),
});
export type BattlePassClaimRequest = z.infer<typeof BattlePassClaimRequestSchema>;

export const UnlockPremiumPassRequestSchema = z.object({
  idempotencyKey: z.string().min(8, 'Idempotency key required'),
});
export type UnlockPremiumPassRequest = z.infer<typeof UnlockPremiumPassRequestSchema>;
