import { FastifyInstance } from 'fastify';
import {
  RegisterRequestSchema,
  LoginRequestSchema,
  UserProfileResponseSchema,
  AuthResponseSchema,
} from '@game/shared-types';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient } from '@game/db';

export async function authRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  fastify.post('/api/auth/register', async (request, reply) => {
    const parseResult = RegisterRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        details: parseResult.error.format(),
      });
    }

    const { email, password, username } = parseResult.data;

    if (!fastify.supabaseAdmin) {
      return reply.status(500).send({ error: 'Supabase client not initialized' });
    }

    const { data, error } = await fastify.supabaseAdmin.auth.signUp({
      email,
      password,
      options: {
        data: { username },
      },
    });

    if (error || !data.user) {
      return reply.status(400).send({
        statusCode: 400,
        error: 'Registration Failed',
        message: error?.message || 'Could not register user',
      });
    }

    const userId = data.user.id;

    if (opts.databaseUrl) {
      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);
        await dataAccess.createUserProfile({
          id: userId,
          username,
        });
        await queryClient.end();
      } catch (dbErr: any) {
        fastify.log.warn(`Profile DB creation warning: ${dbErr?.message}`);
      }
    }

    const response = {
      user: {
        id: userId,
        email: data.user.email || email,
        username,
      },
      token: data.session?.access_token || 'pending_email_verification',
    };

    return reply.status(201).send(AuthResponseSchema.parse(response));
  });

  fastify.post('/api/auth/login', async (request, reply) => {
    const parseResult = LoginRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        details: parseResult.error.format(),
      });
    }

    const { email, password } = parseResult.data;

    if (!fastify.supabaseAdmin) {
      return reply.status(500).send({ error: 'Supabase client not initialized' });
    }

    const { data, error } = await fastify.supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user || !data.session) {
      return reply.status(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: error?.message || 'Invalid email or password',
      });
    }

    const username = data.user.user_metadata?.username || email.split('@')[0];

    const response = {
      user: {
        id: data.user.id,
        email: data.user.email || email,
        username,
      },
      token: data.session.access_token,
    };

    return reply.status(200).send(AuthResponseSchema.parse(response));
  });

  // Protected Profile Endpoint
  fastify.get(
    '/api/auth/me',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      let walletData = { coins: 1000, gems: 50 };
      let createdAtStr = new Date().toISOString();

      if (opts.databaseUrl) {
        try {
          const { db, queryClient } = createDbClient(opts.databaseUrl);
          const dataAccess = new DataAccessService(db);
          const wallet = await dataAccess.getUserWallet(authUser.id);
          if (wallet) {
            walletData = { coins: wallet.coins, gems: wallet.gems };
          }
          const profile = await dataAccess.getUserById(authUser.id);
          if (profile) {
            createdAtStr = profile.createdAt.toISOString();
          }
          await queryClient.end();
        } catch (dbErr: any) {
          fastify.log.warn(`DB profile lookup error: ${dbErr?.message}`);
        }
      }

      const response = {
        id: authUser.id,
        username: authUser.username || authUser.email.split('@')[0],
        email: authUser.email,
        wallet: walletData,
        createdAt: createdAtStr,
      };

      return reply.status(200).send(UserProfileResponseSchema.parse(response));
    }
  );
}
