import { describe, it, expect } from 'vitest';
import { buildServer } from '../server.js';

describe('Fastify Auth Middleware & Endpoints', () => {
  const env = {
    PORT: 4000,
    HOST: '127.0.0.1',
    NODE_ENV: 'test' as const,
    CORS_ORIGIN: 'http://localhost:5173',
    SUPABASE_URL: 'https://gptnvzovzlcpuxdcybti.supabase.co',
  };

  it('should reject protected route /api/auth/me when no Authorization header is provided', async () => {
    const server = buildServer(env);

    const response = await server.inject({
      method: 'GET',
      url: '/api/auth/me',
    });

    expect(response.statusCode).toBe(401);
    const json = JSON.parse(response.payload);
    expect(json.error).toBe('Unauthorized');
    expect(json.message).toContain('Missing or invalid Authorization header');
  });

  it('should reject protected route /api/auth/me when invalid token is provided', async () => {
    const server = buildServer(env);

    const response = await server.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: {
        authorization: 'Bearer invalid_fake_token_123',
      },
    });

    expect(response.statusCode).toBe(401);
    const json = JSON.parse(response.payload);
    expect(json.error).toBe('Unauthorized');
  });

  it('should reject registration when email/password payload is invalid', async () => {
    const server = buildServer(env);

    const response = await server.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: 'invalid-email',
        password: '123',
      },
    });

    expect(response.statusCode).toBe(400);
    const json = JSON.parse(response.payload);
    expect(json.error).toBe('Bad Request');
  });
});
