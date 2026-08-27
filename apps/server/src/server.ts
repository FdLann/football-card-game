import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ServerEnv } from './env.js';
import { healthRoutes } from './routes/health.js';

export function buildServer(env: ServerEnv) {
  const fastify = Fastify({
    logger: {
      level: env.NODE_ENV === 'test' ? 'silent' : 'info',
    },
  });

  fastify.register(cors, {
    origin: [env.CORS_ORIGIN, 'http://localhost:5173'],
  });

  fastify.register(healthRoutes, {
    databaseUrl: env.DATABASE_URL,
  });

  return fastify;
}
