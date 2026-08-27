import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildServer } from '../server.js';
import { ServerEnv } from '../env.js';

describe('Manager Routes & Ownership Validation', () => {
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

  it('GET /api/managers/master should return public master manager catalog', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/managers/master',
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.managers).toBeDefined();
  });

  it('GET /api/managers/my-managers should reject unauthorized request', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/managers/my-managers',
    });

    expect(res.statusCode).toBe(401);
  });

  it('POST /api/squads/manager should reject unauthorized request', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/squads/manager',
      payload: { userManagerId: '00000000-0000-0000-0000-000000000000' },
    });

    expect(res.statusCode).toBe(401);
  });
});
