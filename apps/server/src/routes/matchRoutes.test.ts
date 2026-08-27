import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildServer } from '../server.js';
import { ServerEnv } from '../env.js';

describe('Match Routes Server Integration Tests', () => {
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

  it('POST /api/match/start should reject unauthenticated requests with 401', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/match/start',
    });

    expect(res.statusCode).toBe(401);
  });

  it('GET /api/match/history should reject unauthenticated requests with 401', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/match/history',
    });

    expect(res.statusCode).toBe(401);
  });
});
