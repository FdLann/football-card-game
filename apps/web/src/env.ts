import { z } from 'zod';

export const WebEnvSchema = z.object({
  VITE_API_URL: z.string().url().default('http://localhost:4000'),
});

export type WebEnv = z.infer<typeof WebEnvSchema>;

export const env: WebEnv = WebEnvSchema.parse({
  VITE_API_URL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
});
