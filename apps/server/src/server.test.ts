import { describe, it, expect } from 'vitest';
import { buildServer } from './server.js';
import { HealthResponseSchema } from '@game/shared-types';

describe('Fastify /health endpoint', () => {
  it('should return valid health response matching shared Zod schema', async () => {
    const server = buildServer({
      PORT: 4000,
      HOST: '127.0.0.1',
      NODE_ENV: 'test',
      CORS_ORIGIN: 'http://localhost:5173',
      SUPABASE_URL: 'https://gptnvzovzlcpuxdcybti.supabase.co',
    });

    const response = await server.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    const json = JSON.parse(response.payload);
    expect(() => HealthResponseSchema.parse(json)).not.toThrow();
    expect(json.status).toBe('ok');
    expect(json.service).toBe('apps/server');
  });
});
