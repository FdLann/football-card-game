import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildServer } from '../server.js';
import { ServerEnv } from '../env.js';

describe('Economy Routes Server Integration Tests', () => {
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

  it('POST /api/economy/claim-reward should reject unauthenticated requests with 401', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/economy/claim-reward',
      payload: {
        rewardSource: 'DAILY_LOGIN',
        idempotencyKey: 'idemp_test_123',
      },
    });

    expect(res.statusCode).toBe(401);
  });

  it('POST /api/economy/sell-player should reject unauthenticated requests with 401', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/economy/sell-player',
      payload: {
        userCardId: '11111111-1111-1111-1111-111111111111',
        idempotencyKey: 'idemp_sell_123',
      },
    });

    expect(res.statusCode).toBe(401);
  });

  it('GET /api/economy/ledger should reject unauthenticated requests with 401', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/economy/ledger',
    });

    expect(res.statusCode).toBe(401);
  });
});
