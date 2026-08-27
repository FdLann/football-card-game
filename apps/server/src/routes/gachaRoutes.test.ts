import { describe, it, expect } from 'vitest';
import { buildServer } from '../server.js';

describe('Gacha System Server Routes & Idempotency', () => {
  const env = {
    PORT: 4000,
    HOST: '127.0.0.1',
    NODE_ENV: 'test' as const,
    CORS_ORIGIN: 'http://localhost:5173',
    SUPABASE_URL: 'https://gptnvzovzlcpuxdcybti.supabase.co',
  };

  it('should reject unauthenticated gacha pull requests with 401 Unauthorized', async () => {
    const server = buildServer(env);

    const response = await server.inject({
      method: 'POST',
      url: '/api/gacha/pull',
      payload: {
        packType: 'BASIC_PACK',
        idempotencyKey: 'idempotency_test_12345',
      },
    });

    expect(response.statusCode).toBe(401);
    const json = JSON.parse(response.payload);
    expect(json.error).toBe('Unauthorized');
  });
});
