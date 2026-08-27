import { z } from 'zod';

export const MissionCategoryEnum = z.enum(['DAILY', 'WEEKLY', 'ACHIEVEMENT']);
export type MissionCategory = z.infer<typeof MissionCategoryEnum>;

export const MissionDTOSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: MissionCategoryEnum,
  currentProgress: z.number().int().min(0),
  targetCount: z.number().int().min(1),
  rewardCoins: z.number().int().min(0),
  rewardGems: z.number().int().min(0),
  isCompleted: z.boolean(),
  isClaimed: z.boolean(),
});
export type MissionDTO = z.infer<typeof MissionDTOSchema>;

export const ClaimMissionRewardRequestSchema = z.object({
  missionId: z.string().min(1, 'Mission ID required'),
  idempotencyKey: z.string().min(8, 'Idempotency key required'),
});
export type ClaimMissionRewardRequest = z.infer<typeof ClaimMissionRewardRequestSchema>;
