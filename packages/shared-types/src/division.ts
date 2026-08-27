import { z } from 'zod';

export const UserRankingSchema = z.object({
  userId: z.string(),
  division: z.number().int().min(1).max(10),
  eloRating: z.number().int(),
  wins: z.number().int(),
  draws: z.number().int(),
  losses: z.number().int(),
  seasonPoints: z.number().int(),
  claimedRewardsAt: z.string().nullable().optional(),
});
export type UserRanking = z.infer<typeof UserRankingSchema>;

export const LeaderboardEntrySchema = z.object({
  rank: z.number().int(),
  userId: z.string(),
  username: z.string(),
  division: z.number().int(),
  eloRating: z.number().int(),
  wins: z.number().int(),
});
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;
