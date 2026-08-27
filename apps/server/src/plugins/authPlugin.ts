import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  username?: string;
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    supabaseAdmin?: SupabaseClient;
  }
  interface FastifyRequest {
    user?: AuthenticatedUser;
  }
}

export interface AuthPluginOptions {
  supabaseUrl: string;
  serviceRoleKey?: string;
}

export default fp(async function authPlugin(fastify: FastifyInstance, opts: AuthPluginOptions) {
  const apiKey = opts.serviceRoleKey || process.env.SUPABASE_ANON_KEY || 'dummy_key_for_testing';
  
  if (!opts.serviceRoleKey) {
    fastify.log.warn('⚠️ SUPABASE_SERVICE_ROLE_KEY is not set in apps/server/.env. Set it from Supabase Dashboard > Settings > API.');
  }

  const supabase = createClient(
    opts.supabaseUrl,
    apiKey
  );

  fastify.decorate('supabaseAdmin', supabase);

  fastify.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Missing or invalid Authorization header',
      });
    }

    const token = authHeader.substring(7);

    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);

      if (error || !user) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: error?.message || 'Invalid or expired session token',
        });
      }

      request.user = {
        id: user.id,
        email: user.email || '',
        username: user.user_metadata?.username || user.email?.split('@')[0],
      };
    } catch (err: any) {
      return reply.status(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Failed to authenticate token',
      });
    }
  });
});
