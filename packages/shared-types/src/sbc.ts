import { z } from 'zod';

export const SubmitSbcRequestSchema = z.object({
  challengeId: z.string().min(1),
  userCardIds: z.array(z.string().min(1)),
});
export type SubmitSbcRequest = z.infer<typeof SubmitSbcRequestSchema>;
