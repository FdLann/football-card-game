import { z } from 'zod';

export const ChallengeRequestSchema = z.object({
  targetUserId: z.string().uuid('Valid opponent user ID required'),
});
export type ChallengeRequest = z.infer<typeof ChallengeRequestSchema>;

export const OpponentProfileSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  avatarUrl: z.string().nullable().optional(),
  teamName: z.string(),
  formationId: z.string(),
  teamOvr: z.number().int().min(1).max(99),
  playerCount: z.number().int().min(0),
});
export type OpponentProfile = z.infer<typeof OpponentProfileSchema>;
