import { FastifyInstance } from 'fastify';
import { TrainPlayerRequestSchema } from '@game/shared-types';
import { createDbClient, schema } from '@game/db';
import { eq, and } from 'drizzle-orm';
import { DataAccessService } from '../services/dataAccessService.js';

export async function trainingRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // POST /api/players/train
  fastify.post('/api/players/train', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const parseResult = TrainPlayerRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({ error: 'Invalid training request', details: parseResult.error.format() });
    }

    const { userCardId, statBoostType } = parseResult.data;
    const authUser = request.user!;
    const trainingCost = 500; // 500 Coins per training session

    if (!opts.databaseUrl) {
      return reply.send({
        success: true,
        message: `Player successfully trained! Boosted ${statBoostType} by +1 stat point!`,
        bonusStat: statBoostType,
      });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);
    const dataAccess = new DataAccessService(db);

    try {
      const result = await db.transaction(async (tx) => {
        // Verify card ownership
        const [card] = await tx
          .select()
          .from(schema.userCards)
          .where(and(eq(schema.userCards.id, userCardId), eq(schema.userCards.userId, authUser.id)))
          .limit(1);

        if (!card) {
          throw new Error('Player card not found in user collection');
        }

        // Deduct training coins
        await dataAccess.deductCurrency(authUser.id, trainingCost, 'COIN', `TRAIN_CARD_${userCardId}`);

        // Update bonus stat
        const updateData: any = {
          xp: card.xp + 100,
          updatedAt: new Date(),
        };

        if (statBoostType === 'PACE') updateData.bonusPace = card.bonusPace + 1;
        if (statBoostType === 'SHOOTING') updateData.bonusShooting = card.bonusShooting + 1;
        if (statBoostType === 'PASSING') updateData.bonusPassing = card.bonusPassing + 1;
        if (statBoostType === 'DRIBBLING') updateData.bonusDribbling = card.bonusDribbling + 1;
        if (statBoostType === 'DEFENSE') updateData.bonusDefense = card.bonusDefense + 1;
        if (statBoostType === 'PHYSICAL') updateData.bonusPhysical = card.bonusPhysical + 1;

        // Total bonus stats determine bonus OVR (+1 OVR for every 3 total stat boosts)
        const totalStatBoosts =
          (updateData.bonusPace || card.bonusPace) +
          (updateData.bonusShooting || card.bonusShooting) +
          (updateData.bonusPassing || card.bonusPassing) +
          (updateData.bonusDribbling || card.bonusDribbling) +
          (updateData.bonusDefense || card.bonusDefense) +
          (updateData.bonusPhysical || card.bonusPhysical);

        updateData.bonusOvr = Math.floor(totalStatBoosts / 3);

        const [updatedCard] = await tx
          .update(schema.userCards)
          .set(updateData)
          .where(eq(schema.userCards.id, userCardId))
          .returning();

        return {
          success: true,
          message: `Player training complete! Boosted ${statBoostType} by +1!`,
          updatedCard,
        };
      });

      await queryClient.end();
      return reply.send(result);
    } catch (err: any) {
      await queryClient.end();
      return reply.status(400).send({ error: err.message || 'Failed to train player card' });
    }
  });
}
