import { FastifyInstance } from 'fastify';
import { HealthResponseSchema, HealthResponse } from '@game/shared-types';
import { createDbClient } from '@game/db';

export async function healthRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  const handler = async (request: any, reply: any): Promise<HealthResponse> => {
    let dbConnected = false;
    let dbMessage = 'No DATABASE_URL provided, skipping DB test';

    if (opts.databaseUrl) {
      try {
        const { queryClient } = createDbClient(opts.databaseUrl);
        await queryClient`SELECT 1`;
        await queryClient.end();
        dbConnected = true;
        dbMessage = 'Supabase PostgreSQL connection successful';
      } catch (err: any) {
        dbConnected = false;
        dbMessage = `Database connection failed: ${err?.message || String(err)}`;
      }
    }

    const responseData: HealthResponse = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'apps/server',
      database: {
        connected: dbConnected,
        message: dbMessage,
      },
    };

    const validated = HealthResponseSchema.parse(responseData);
    return reply.status(200).send(validated);
  };

  fastify.get('/health', handler);
  fastify.get('/api/health', handler);
}
