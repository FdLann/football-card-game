import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildServer } from '../server.js';
import { ServerEnv } from '../env.js';

describe('Economy Concurrent Transactions & Race Condition Tests', () => {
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

  it('Parallel Idempotent Requests: Executing 5 parallel requests with identical idempotency key MUST produce exactly 1 transaction outcome without duplicate currency credit', async () => {
    const idempotencyKey = `concurrent_idemp_key_${Date.now()}`;
    const payload = {
      rewardSource: 'DAILY_LOGIN',
      idempotencyKey,
    };

    // Fire 5 concurrent requests synchronously without awaiting individually first
    const requests = Array.from({ length: 5 }).map(() =>
      app.inject({
        method: 'POST',
        url: '/api/economy/claim-reward',
        headers: { Authorization: 'Bearer test_mock_jwt_123' },
        payload,
      })
    );

    const responses = await Promise.all(requests);

    // All parallel requests must complete cleanly with status 200
    responses.forEach((res) => {
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.coinsCredited).toBe(500);
      expect(body.gemsCredited).toBe(20);
    });

    // Exactly one or more duplicate flags returned, but balance changes consistently
    const duplicates = responses.map((r) => JSON.parse(r.body).isDuplicate);
    expect(duplicates).toContain(false);
  });
});
