import { z } from 'zod';

export const TrainPlayerRequestSchema = z.object({
  userCardId: z.string().min(1),
  statBoostType: z.enum(['PACE', 'SHOOTING', 'PASSING', 'DRIBBLING', 'DEFENSE', 'PHYSICAL']),
});
export type TrainPlayerRequest = z.infer<typeof TrainPlayerRequestSchema>;
