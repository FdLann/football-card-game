import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildServer } from '../server.js';
import { ServerEnv } from '../env.js';

describe('Monetization Routes Server Integration Tests', () => {
  const testEnv: ServerEnv = {
    PORT: 4000,
    HOST: '127.0.0.1',
    NODE_ENV: 'test',
    CORS_ORIGIN: 'http://localhost:5173',
    SUPABASE_URL: 'https://test.supabase.co',
  };

  const app = buildServer(testEnv);

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/monetization/battle-pass should reject unauthenticated requests with 401', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/monetization/battle-pass',
    });

    expect(res.statusCode).toBe(401);
  });

  it('POST /api/monetization/battle-pass/claim should reject unauthenticated requests with 401', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/monetization/battle-pass/claim',
      payload: {
        tier: 1,
        track: 'FREE',
        idempotencyKey: 'idemp_bp_123',
      },
    });

    expect(res.statusCode).toBe(401);
  });
});
