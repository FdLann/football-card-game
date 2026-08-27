import { FastifyInstance } from 'fastify';
import { ClaimRewardRequestSchema, SellPlayerCardRequestSchema } from '@game/shared-types';
import { REWARD_CONFIG, getPlayerCardSellPrice } from '@game/game-config';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient } from '@game/db';

export async function economyRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // 1. POST /api/economy/claim-reward — Claim Server-Validated Rewards (Coins / Gems)
  fastify.post(
    '/api/economy/claim-reward',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;
      const parseResult = ClaimRewardRequestSchema.safeParse(request.body);

      if (!parseResult.success) {
        return reply.status(400).send({
          error: 'Invalid reward claim format',
          details: parseResult.error.flatten(),
        });
      }

      const { rewardSource, idempotencyKey } = parseResult.data;
      const config = REWARD_CONFIG[rewardSource as keyof typeof REWARD_CONFIG];

      if (!config) {
        return reply.status(400).send({ error: `Unknown reward source: ${rewardSource}` });
      }

      if (!opts.databaseUrl) {
        return reply.status(200).send({
          success: true,
          coinsCredited: config.coins,
          gemsCredited: config.gems,
          isDuplicate: false,
          message: `Claimed ${rewardSource} reward successfully!`,
        });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        // Credit Coins in ACID Transaction with Idempotency Key
        let result = await dataAccess.creditWalletBalance({
          userId: authUser.id,
          currencyType: 'COIN',
          amount: config.coins,
          reason: `CLAIM_REWARD_${rewardSource}`,
          idempotencyKey: `claim_${rewardSource}_coins_${idempotencyKey}`,
        });

        // Credit Gems if reward includes gems
        if (config.gems > 0) {
          result = await dataAccess.creditWalletBalance({
            userId: authUser.id,
            currencyType: 'GEM',
            amount: config.gems,
            reason: `CLAIM_REWARD_${rewardSource}`,
            idempotencyKey: `claim_${rewardSource}_gems_${idempotencyKey}`,
          });
        }

        await queryClient.end();

        return reply.status(200).send({
          success: true,
          coinsCredited: config.coins,
          gemsCredited: config.gems,
          wallet: {
            coins: result.wallet.coins,
            gems: result.wallet.gems,
          },
          isDuplicate: result.isDuplicate,
          message: result.isDuplicate
            ? 'Reward already claimed (Idempotent response)'
            : `${rewardSource} reward claimed successfully!`,
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to claim reward' });
      }
    }
  );

  // 2. POST /api/economy/sell-player — Sell Player Card for Server-Calculated Price
  fastify.post(
    '/api/economy/sell-player',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;
      const parseResult = SellPlayerCardRequestSchema.safeParse(request.body);

      if (!parseResult.success) {
        return reply.status(400).send({
          error: 'Invalid sell card format',
          details: parseResult.error.flatten(),
        });
      }

      const { userCardId, idempotencyKey } = parseResult.data;

      if (!opts.databaseUrl) {
        return reply.status(200).send({
          success: true,
          coinsCredited: 250,
          soldCardName: 'Test Player',
          message: 'Player card sold successfully',
        });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        // Fetch card to determine server-side sell price based on rarity
        const userCards = await dataAccess.getUserCards(authUser.id);
        const targetCard = userCards.find((c) => c.userCard.id === userCardId);

        if (!targetCard) {
          await queryClient.end();
          return reply.status(404).send({ error: 'Player card not found in user collection' });
        }

        const sellPrice = getPlayerCardSellPrice(targetCard.master.rarity as any);

        const result = await dataAccess.sellUserCard({
          userId: authUser.id,
          userCardId,
          coinAmount: sellPrice,
          idempotencyKey: `sell_card_${userCardId}_${idempotencyKey}`,
        });

        await queryClient.end();

        return reply.status(200).send({
          success: true,
          coinsCredited: sellPrice,
          soldCardName: result.soldCardName,
          wallet: {
            coins: result.wallet.coins,
            gems: result.wallet.gems,
          },
          message: `Sold ${result.soldCardName} for ${sellPrice} Coins!`,
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to sell player card' });
      }
    }
  );

  // 3. GET /api/economy/ledger — Audit Log of User Transactions
  fastify.get(
    '/api/economy/ledger',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        return reply.status(200).send({
          ledger: [
            {
              id: 'stub_1',
              userId: authUser.id,
              amount: 1000,
              currencyType: 'COIN',
              reason: 'WELCOME_BONUS',
              idempotencyKey: 'welcome_1',
              createdAt: new Date().toISOString(),
            },
          ],
        });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);
        const ledger = await dataAccess.getUserWalletLedger(authUser.id);
        await queryClient.end();

        return reply.status(200).send({
          ledger: ledger.map((l) => ({
            id: l.id,
            userId: l.userId,
            amount: l.amount,
            currencyType: l.currencyType,
            reason: l.reason,
            idempotencyKey: l.idempotencyKey,
            createdAt: l.createdAt.toISOString(),
          })),
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to fetch transaction ledger' });
      }
    }
  );
}
