import { FastifyInstance } from 'fastify';
import { SBC_CHALLENGES } from '@game/game-config';
import { SubmitSbcRequestSchema } from '@game/shared-types';
import { createDbClient, schema } from '@game/db';
import { eq, and, inArray } from 'drizzle-orm';
import { DataAccessService } from '../services/dataAccessService.js';

export async function sbcRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // GET /api/sbc/challenges
  fastify.get('/api/sbc/challenges', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const authUser = request.user!;

    if (!opts.databaseUrl) {
      return reply.send({
        challenges: SBC_CHALLENGES.map((c) => ({
          ...c,
          isCompleted: false,
        })),
      });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);

    const completed = await db
      .select({ challengeId: schema.userSbcCompletions.challengeId })
      .from(schema.userSbcCompletions)
      .where(eq(schema.userSbcCompletions.userId, authUser.id));

    const completedSet = new Set(completed.map((c) => c.challengeId));

    const challenges = SBC_CHALLENGES.map((c) => ({
      ...c,
      isCompleted: completedSet.has(c.id),
    }));

    await queryClient.end();
    return reply.send({ challenges });
  });

  // POST /api/sbc/submit
  fastify.post('/api/sbc/submit', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const parseResult = SubmitSbcRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({ error: 'Invalid SBC submission', details: parseResult.error.format() });
    }

    const { challengeId, userCardIds } = parseResult.data;
    const authUser = request.user!;

    const challenge = SBC_CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) {
      return reply.status(400).send({ error: 'SBC Challenge not found' });
    }

    if (!opts.databaseUrl) {
      return reply.send({
        success: true,
        rewardCoins: challenge.rewardCoins,
        rewardGems: challenge.rewardGems,
        rewardPackType: challenge.rewardPackType,
        message: `SBC Challenge '${challenge.title}' Completed! Received rewards!`,
      });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);
    const dataAccess = new DataAccessService(db);

    try {
      const result = await db.transaction(async (tx) => {
        // Check already completed
        const [existing] = await tx
          .select()
          .from(schema.userSbcCompletions)
          .where(and(eq(schema.userSbcCompletions.userId, authUser.id), eq(schema.userSbcCompletions.challengeId, challengeId)))
          .limit(1);

        if (existing) {
          throw new Error('SBC Challenge already completed!');
        }

        // Fetch submitted cards
        const submittedCards = await tx
          .select({
            card: schema.userCards,
            master: schema.playerCardsMaster,
          })
          .from(schema.userCards)
          .innerJoin(schema.playerCardsMaster, eq(schema.userCards.masterCardId, schema.playerCardsMaster.id))
          .where(and(eq(schema.userCards.userId, authUser.id), inArray(schema.userCards.id, userCardIds)));

        if (submittedCards.length < challenge.requiredCardCount) {
          throw new Error(`Requires ${challenge.requiredCardCount} valid owned cards!`);
        }

        // Validate OVR & rare requirements
        for (const item of submittedCards) {
          const ovr = item.master.rating + item.card.bonusOvr;
          if (ovr < challenge.minOvr) {
            throw new Error(`Player ${item.master.name} (${ovr} OVR) is below required ${challenge.minOvr} OVR`);
          }
        }

        // Permanently consume cards
        await tx.delete(schema.userCards).where(inArray(schema.userCards.id, userCardIds));

        // Credit Rewards
        await dataAccess.addCurrency(authUser.id, challenge.rewardCoins, challenge.rewardGems, `SBC_${challengeId}_REWARD`);

        // Record Completion
        await tx.insert(schema.userSbcCompletions).values({
          userId: authUser.id,
          challengeId,
        });

        return {
          success: true,
          rewardCoins: challenge.rewardCoins,
          rewardGems: challenge.rewardGems,
          rewardPackType: challenge.rewardPackType,
          message: `SBC Challenge '${challenge.title}' Completed! Cards exchanged for rewards!`,
        };
      });

      await queryClient.end();
      return reply.send(result);
    } catch (err: any) {
      await queryClient.end();
      return reply.status(400).send({ error: err.message || 'Failed to complete SBC challenge' });
    }
  });
}
