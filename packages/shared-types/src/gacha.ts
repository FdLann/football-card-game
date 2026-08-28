import { z } from 'zod';
import { PlayerCardDTOSchema } from './entities.js';

export const PackTypeEnum = z.enum([
  'BRONZE_PACK',
  'GOLD_PACK',
  'JUMBO_GOLD_PACK',
  'RARE_PLAYERS_PACK',
  'ULTIMATE_PACK',
  'BASIC_PACK',
  'PREMIUM_PACK',
  'PROMO_TOTW_PACK',
  'PROMO_TOTS_PACK',
]);
export type PackType = z.infer<typeof PackTypeEnum>;

export const GachaPullRequestSchema = z.object({
  packType: PackTypeEnum,
  idempotencyKey: z.string().min(8).max(128),
});
export type GachaPullRequest = z.infer<typeof GachaPullRequestSchema>;

export const GachaPullResponseSchema = z.object({
  success: z.boolean(),
  cards: z.array(PlayerCardDTOSchema),
  isDuplicate: z.boolean(),
  shardsAwarded: z.number().int().min(0),
  remainingWallet: z.object({
    coins: z.number().int().min(0),
    gems: z.number().int().min(0),
  }),
  seed: z.string(),
  idempotencyKey: z.string(),
  message: z.string().optional(),
  card: PlayerCardDTOSchema.optional(),
});
export type GachaPullResponse = z.infer<typeof GachaPullResponseSchema>;
