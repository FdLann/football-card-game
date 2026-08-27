import { FastifyInstance } from 'fastify';
import { BattlePassClaimRequestSchema, UnlockPremiumPassRequestSchema } from '@game/shared-types';
import { BATTLE_PASS_TIERS, COSMETIC_ITEMS } from '@game/game-config';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient } from '@game/db';

export async function monetizationRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // 1. GET /api/monetization/battle-pass — Fetch Battle Pass Tiers & User Entitlements
  fastify.get(
    '/api/monetization/battle-pass',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        return reply.status(200).send({
          tiers: BATTLE_PASS_TIERS,
          isPremiumUnlocked: false,
          claimedFreeTiers: [],
          claimedPremiumTiers: [],
        });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);
        const ledger = await dataAccess.getUserWalletLedger(authUser.id, 100);
        await queryClient.end();

        const isPremiumUnlocked = ledger.some((l) => l.reason === 'UNLOCK_PREMIUM_BATTLE_PASS');
        const claimedFreeTiers: number[] = [];
        const claimedPremiumTiers: number[] = [];

        ledger.forEach((l) => {
          if (l.idempotencyKey && l.idempotencyKey.startsWith('bp_free_tier_')) {
            const tierStr = l.idempotencyKey.replace('bp_free_tier_', '').split('_')[0];
            const t = parseInt(tierStr, 10);
            if (!isNaN(t) && !claimedFreeTiers.includes(t)) claimedFreeTiers.push(t);
          }
          if (l.idempotencyKey && l.idempotencyKey.startsWith('bp_premium_tier_')) {
            const tierStr = l.idempotencyKey.replace('bp_premium_tier_', '').split('_')[0];
            const t = parseInt(tierStr, 10);
            if (!isNaN(t) && !claimedPremiumTiers.includes(t)) claimedPremiumTiers.push(t);
          }
        });

        return reply.status(200).send({
          tiers: BATTLE_PASS_TIERS,
          isPremiumUnlocked,
          claimedFreeTiers,
          claimedPremiumTiers,
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to fetch Battle Pass' });
      }
    }
  );

  // 2. POST /api/monetization/battle-pass/unlock-premium — Unlock Premium Pass Entitlement with Gems
  fastify.post(
    '/api/monetization/battle-pass/unlock-premium',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;
      const parseResult = UnlockPremiumPassRequestSchema.safeParse(request.body);

      if (!parseResult.success) {
        return reply.status(400).send({
          error: 'Invalid request format',
          details: parseResult.error.flatten(),
        });
      }

      const { idempotencyKey } = parseResult.data;
      const GEM_COST = 100;

      if (!opts.databaseUrl) {
        return reply.status(200).send({ success: true, message: 'Premium Battle Pass Unlocked!' });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        const wallet = await dataAccess.getUserWallet(authUser.id);
        if (wallet.gems < GEM_COST) {
          await queryClient.end();
          return reply.status(400).send({
            error: `Insufficient Gems. Required: ${GEM_COST}, Balance: ${wallet.gems}`,
          });
        }

        // Deduct gems in transaction
        const result = await dataAccess.creditWalletBalance({
          userId: authUser.id,
          currencyType: 'GEM',
          amount: -GEM_COST,
          reason: 'UNLOCK_PREMIUM_BATTLE_PASS',
          idempotencyKey: `unlock_bp_premium_${idempotencyKey}`,
        });

        await queryClient.end();

        return reply.status(200).send({
          success: true,
          wallet: result.wallet,
          message: 'Premium Battle Pass track unlocked! Cosmetic rewards are now claimable.',
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to unlock Premium Pass' });
      }
    }
  );

  // 3. POST /api/monetization/battle-pass/claim — Claim Free or Premium Track Tier Reward
  fastify.post(
    '/api/monetization/battle-pass/claim',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;
      const parseResult = BattlePassClaimRequestSchema.safeParse(request.body);

      if (!parseResult.success) {
        return reply.status(400).send({
          error: 'Invalid claim format',
          details: parseResult.error.flatten(),
        });
      }

      const { tier, track, idempotencyKey } = parseResult.data;
      const targetTier = BATTLE_PASS_TIERS.find((t) => t.tier === tier);

      if (!targetTier) {
        return reply.status(404).send({ error: 'Battle Pass tier not found' });
      }

      if (!opts.databaseUrl) {
        return reply.status(200).send({ success: true, message: `Tier ${tier} ${track} reward claimed!` });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        if (track === 'PREMIUM') {
          const ledger = await dataAccess.getUserWalletLedger(authUser.id, 100);
          const isPremiumUnlocked = ledger.some((l) => l.reason === 'UNLOCK_PREMIUM_BATTLE_PASS');
          if (!isPremiumUnlocked) {
            await queryClient.end();
            return reply.status(403).send({ error: 'Premium Battle Pass is not unlocked on your account!' });
          }
        }

        if (track === 'FREE') {
          const { type, amount } = targetTier.freeReward;
          const currencyType = type === 'COINS' ? 'COIN' : 'GEM';

          const result = await dataAccess.creditWalletBalance({
            userId: authUser.id,
            currencyType,
            amount,
            reason: `CLAIM_BP_FREE_TIER_${tier}`,
            idempotencyKey: `bp_free_tier_${tier}_${idempotencyKey}`,
          });

          await queryClient.end();
          return reply.status(200).send({
            success: true,
            reward: targetTier.freeReward,
            wallet: result.wallet,
            message: `Tier ${tier} Free track reward claimed successfully!`,
          });
        } else {
          // Claim Cosmetic reward in Premium track
          const cosmetic = targetTier.premiumReward;
          const result = await dataAccess.creditWalletBalance({
            userId: authUser.id,
            currencyType: 'COIN',
            amount: 0,
            reason: `CLAIM_BP_COSMETIC_${cosmetic.cosmeticId.toUpperCase()}`,
            idempotencyKey: `bp_premium_tier_${tier}_${idempotencyKey}`,
          });

          await queryClient.end();
          return reply.status(200).send({
            success: true,
            cosmetic,
            message: `Tier ${tier} Premium cosmetic item '${cosmetic.name}' unlocked! (Zero impact on gameplay stats/OVR)`,
          });
        }
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to claim Battle Pass reward' });
      }
    }
  );

  // 4. GET /api/monetization/cosmetics — Browse Cosmetic Catalogue
  fastify.get(
    '/api/monetization/cosmetics',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      return reply.status(200).send({
        cosmetics: COSMETIC_ITEMS,
        disclaimer: 'COSMETIC ITEMS ARE PURELY VISUAL. THEY DO NOT ALTER PLAYER RATINGS, STATS, OR MATCH PROBABILITIES.',
      });
    }
  );
}
