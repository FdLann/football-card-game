import { describe, it, expect } from 'vitest';
import { buildServer } from '../server.js';

describe('Squad Builder Server Routes', () => {
  const env = {
    PORT: 4000,
    HOST: '127.0.0.1',
    NODE_ENV: 'test' as const,
    CORS_ORIGIN: 'http://localhost:5173',
    SUPABASE_URL: 'https://gptnvzovzlcpuxdcybti.supabase.co',
  };

  it('should return available formations catalog from GET /api/squads/formations', async () => {
    const server = buildServer(env);

    const response = await server.inject({
      method: 'GET',
      url: '/api/squads/formations',
    });

    expect(response.statusCode).toBe(200);
    const json = JSON.parse(response.payload);
    expect(json.formations['4-3-3']).toBeDefined();
    expect(json.formations['4-4-2']).toBeDefined();
    expect(json.formations['4-2-3-1']).toBeDefined();
    expect(json.formations['3-5-2']).toBeDefined();
    expect(json.formations['5-3-2']).toBeDefined();
  });

  it('should reject unauthenticated GET /api/squads/active request with 401', async () => {
    const server = buildServer(env);

    const response = await server.inject({
      method: 'GET',
      url: '/api/squads/active',
    });

    expect(response.statusCode).toBe(401);
  });
});
