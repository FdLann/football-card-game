import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ServerEnv } from './env.js';
import { healthRoutes } from './routes/health.js';
import { authRoutes } from './routes/authRoutes.js';
import { playerRoutes } from './routes/playerRoutes.js';
import { gachaRoutes } from './routes/gachaRoutes.js';
import { squadRoutes } from './routes/squadRoutes.js';
import { managerRoutes } from './routes/managerRoutes.js';
import { matchRoutes } from './routes/matchRoutes.js';
import { economyRoutes } from './routes/economyRoutes.js';
import { missionRoutes } from './routes/missionRoutes.js';
import { multiplayerRoutes } from './routes/multiplayerRoutes.js';
import { monetizationRoutes } from './routes/monetizationRoutes.js';
import { divisionRoutes } from './routes/divisionRoutes.js';
import { marketRoutes } from './routes/marketRoutes.js';
import { sbcRoutes } from './routes/sbcRoutes.js';
import { trainingRoutes } from './routes/trainingRoutes.js';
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

  fastify.register(healthRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(authRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(playerRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(gachaRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(squadRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(managerRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(matchRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(economyRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(missionRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(multiplayerRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(monetizationRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(divisionRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(marketRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(sbcRoutes, { databaseUrl: env.DATABASE_URL });
  fastify.register(trainingRoutes, { databaseUrl: env.DATABASE_URL });

  return fastify;
}
