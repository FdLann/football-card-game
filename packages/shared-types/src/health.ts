import { z } from 'zod';

export const HealthResponseSchema = z.object({
  status: z.enum(['ok', 'error']),
  timestamp: z.string(),
  service: z.string(),
  database: z.object({
    connected: z.boolean(),
    message: z.string(),
  }),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;
