import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ServerEnv } from './env.js';
import { healthRoutes } from './routes/health.js';
import { authRoutes } from './routes/authRoutes.js';
import { playerRoutes } from './routes/playerRoutes.js';
import authPlugin from './plugins/authPlugin.js';

export function buildServer(env: ServerEnv) {
  const fastify = Fastify({
    logger: {
      level: env.NODE_ENV === 'test' ? 'silent' : 'info',
    },
  });

  fastify.register(cors, {
    origin: [env.CORS_ORIGIN, 'http://localhost:5173'],
  });

  fastify.register(authPlugin, {
    supabaseUrl: env.SUPABASE_URL,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
  });

  fastify.register(healthRoutes, {
    databaseUrl: env.DATABASE_URL,
  });

  fastify.register(authRoutes, {
    databaseUrl: env.DATABASE_URL,
  });

  fastify.register(playerRoutes, {
    databaseUrl: env.DATABASE_URL,
  });

  return fastify;
}
