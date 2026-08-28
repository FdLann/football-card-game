import { FastifyInstance } from 'fastify';
import { AssignManagerRequestSchema } from '@game/shared-types';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient, schema } from '@game/db';
import { eq, and } from 'drizzle-orm';
import { DEFAULT_MASTER_MANAGERS } from '@game/game-config';

export async function managerRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // Public Catalog of Master Managers
  fastify.get('/api/managers/master', async (request, reply) => {
    if (!opts.databaseUrl) {
      return reply.status(200).send({ managers: DEFAULT_MASTER_MANAGERS });
    }

    try {
      const { db, queryClient } = createDbClient(opts.databaseUrl);
      const dataAccess = new DataAccessService(db);
      const managers = await dataAccess.getMasterManagers();
      await queryClient.end();
      return reply.status(200).send({ managers: managers.length > 0 ? managers : DEFAULT_MASTER_MANAGERS });
    } catch (err: any) {
      return reply.status(500).send({ error: err?.message || 'Failed to fetch master managers' });
    }
  });

  // Protected: User Owned Managers
  fastify.get(
    '/api/managers/my-managers',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;
      if (!opts.databaseUrl) {
        return reply.status(200).send({
          managers: DEFAULT_MASTER_MANAGERS.slice(0, 2).map((m, idx) => ({
            id: `um_${idx}`,
            userId: authUser.id,
            masterManagerId: m.id,
            acquiredAt: new Date().toISOString(),
            master: m,
          })),
        });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);
        await dataAccess.createUserProfile({ id: authUser.id, username: authUser.email.split('@')[0] });
        const managers = await dataAccess.getUserManagers(authUser.id);
        await queryClient.end();
        return reply.status(200).send({ managers });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to fetch user managers' });
      }
    }
  );

  // Protected: Buy/Sign New Manager (Coin or Gem Payment)
  fastify.post(
    '/api/managers/buy',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const { masterManagerId, currencyType } = (request.body || {}) as any;
      if (!masterManagerId) {
        return reply.status(400).send({ error: 'masterManagerId is required' });
      }

      const authUser = request.user!;
      const currency = currencyType === 'GEM' ? 'GEM' : 'COIN';

      if (!opts.databaseUrl) {
        return reply.status(200).send({
          success: true,
          message: 'Head Coach signed successfully!',
        });
      }

      const { db, queryClient } = createDbClient(opts.databaseUrl);
      const dataAccess = new DataAccessService(db);

      try {
        const result = await db.transaction(async (tx) => {
          // Check if user already owns this manager
          const existing = await tx
            .select()
            .from(schema.userManagers)
            .where(
              and(
                eq(schema.userManagers.userId, authUser.id),
                eq(schema.userManagers.masterManagerId, masterManagerId)
              )
            )
            .limit(1);

          if (existing.length > 0) {
            throw new Error('You have already hired this Head Coach in your club!');
          }

          // Determine price based on manager league / legend status
          let [master] = await tx
            .select()
            .from(schema.managersMaster)
            .where(eq(schema.managersMaster.id, masterManagerId))
            .limit(1);

          if (!master) {
            const fallback = DEFAULT_MASTER_MANAGERS.find((m) => m.id === masterManagerId);
            if (!fallback) {
              throw new Error('Manager not found in catalog');
            }
            [master] = await tx
              .insert(schema.managersMaster)
              .values({
                id: fallback.id,
                name: fallback.name,
                tacticalStyle: fallback.tacticalStyle as any,
                league: fallback.league,
                nation: fallback.nation,
                avatarUrl: fallback.avatarUrl || null,
              })
              .onConflictDoNothing()
              .returning();
            if (!master) {
              master = {
                id: fallback.id,
                name: fallback.name,
                tacticalStyle: fallback.tacticalStyle as any,
                league: fallback.league,
                nation: fallback.nation,
                avatarUrl: fallback.avatarUrl || null,
                createdAt: new Date(),
              } as any;
            }
          }

          const isLegend = master.league === 'Icon Legends';
          const cost = isLegend
            ? currency === 'COIN'
              ? 15000
              : 150
            : currency === 'COIN'
            ? 5000
            : 50;

          // Deduct currency
          await dataAccess.deductCurrency(authUser.id, cost, currency, `BUY_MANAGER_${master.id}`);

          // Add to user_managers
          const [newUserManager] = await tx
            .insert(schema.userManagers)
            .values({
              userId: authUser.id,
              masterManagerId: master.id,
            })
            .returning();

          return {
            success: true,
            message: `Hired ${master.name} as Head Coach for ${cost.toLocaleString()} ${currency}s!`,
            userManagerId: newUserManager.id,
          };
        });

        await queryClient.end();
        return reply.status(200).send(result);
      } catch (err: any) {
        await queryClient.end();
        return reply.status(400).send({ error: err?.message || 'Failed to hire manager' });
      }
    }
  );

  // Protected: Assign Manager to Squad
  fastify.post(
    '/api/squads/manager',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const parseResult = AssignManagerRequestSchema.safeParse(request.body);
      if (!parseResult.success) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Invalid payload schema',
          details: parseResult.error.format(),
        });
      }

      const { userManagerId } = parseResult.data;
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        return reply.status(200).send({ success: true, userManagerId });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        if (userManagerId) {
          const ownedManager = await dataAccess.getUserManagerById(authUser.id, userManagerId);
          if (!ownedManager) {
            await queryClient.end();
            return reply.status(403).send({
              statusCode: 403,
              error: 'Forbidden',
              message: 'You do not own this Manager card.',
            });
          }
        }

        const activeSquad = await dataAccess.getUserActiveSquad(authUser.id);
        if (!activeSquad) {
          await queryClient.end();
          return reply.status(404).send({
            statusCode: 404,
            error: 'Not Found',
            message: 'Active squad not found.',
          });
        }

        await queryClient.end();
        return reply.status(200).send({
          success: true,
          squadId: activeSquad.squad.id,
          userManagerId,
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to assign manager' });
      }
    }
  );
}
