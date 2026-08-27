import { FastifyInstance } from 'fastify';
import { ClaimMissionRewardRequestSchema, MissionDTO } from '@game/shared-types';
import { DATA_DRIVEN_MISSIONS } from '@game/game-config';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient } from '@game/db';

export async function missionRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // 1. GET /api/missions — Fetch Server-Computed User Mission Progress
  fastify.get(
    '/api/missions',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        // Fallback stub if DB connection is unavailable
        const stubMissions: MissionDTO[] = DATA_DRIVEN_MISSIONS.map((m) => ({
          id: m.id,
          title: m.title,
          description: m.description,
          category: m.category,
          currentProgress: m.targetCount,
          targetCount: m.targetCount,
          rewardCoins: m.rewardCoins,
          rewardGems: m.rewardGems,
          isCompleted: true,
          isClaimed: false,
        }));
        return reply.status(200).send({ missions: stubMissions });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        // Fetch real gameplay stats from database
        const matchHistory = await dataAccess.getUserMatchHistory(authUser.id, 100);
        const userCards = await dataAccess.getUserCards(authUser.id);
        const activeSquad = await dataAccess.getUserActiveSquad(authUser.id);
        const ledger = await dataAccess.getUserWalletLedger(authUser.id, 100);

        await queryClient.end();

        const matchPlayedCount = matchHistory.length;
        const matchWonCount = matchHistory.filter((m) => m.homeScore > m.awayScore).length;
        const goalsScoredCount = matchHistory.reduce((sum, m) => sum + m.homeScore, 0);
        const cardsCollectedCount = userCards.length;
        const gachaPulledCount = ledger.filter((l) => l.reason.startsWith('PULL_GACHA_PACK')).length;
        const squadSavedCount = activeSquad && activeSquad.positions.length > 0 ? 1 : 0;

        const claimedSet = new Set<string>();
        ledger.forEach((l) => {
          if (l.idempotencyKey && l.idempotencyKey.startsWith('claim_mission_')) {
            const mId = l.idempotencyKey.replace('claim_mission_', '').replace('_coins', '').replace('_gems', '');
            claimedSet.add(mId);
          }
        });

        const missions: MissionDTO[] = DATA_DRIVEN_MISSIONS.map((m) => {
          let progress = 0;
          if (m.eventType === 'MATCH_PLAYED') progress = matchPlayedCount;
          else if (m.eventType === 'MATCH_WON') progress = matchWonCount;
          else if (m.eventType === 'GOALS_SCORED') progress = goalsScoredCount;
          else if (m.eventType === 'CARDS_COLLECTED') progress = cardsCollectedCount;
          else if (m.eventType === 'GACHA_PULLED') progress = gachaPulledCount;
          else if (m.eventType === 'SQUAD_SAVED') progress = squadSavedCount;

          const isCompleted = progress >= m.targetCount;
          const isClaimed = claimedSet.has(m.id);

          return {
            id: m.id,
            title: m.title,
            description: m.description,
            category: m.category,
            currentProgress: Math.min(progress, m.targetCount),
            targetCount: m.targetCount,
            rewardCoins: m.rewardCoins,
            rewardGems: m.rewardGems,
            isCompleted,
            isClaimed,
          };
        });

        return reply.status(200).send({ missions });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to fetch missions' });
      }
    }
  );

  // 2. POST /api/missions/claim — Claim Server-Validated Mission Reward
  fastify.post(
    '/api/missions/claim',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;
      const parseResult = ClaimMissionRewardRequestSchema.safeParse(request.body);

      if (!parseResult.success) {
        return reply.status(400).send({
          error: 'Invalid mission claim format',
          details: parseResult.error.flatten(),
        });
      }

      const { missionId, idempotencyKey } = parseResult.data;
      const targetMissionDef = DATA_DRIVEN_MISSIONS.find((m) => m.id === missionId);

      if (!targetMissionDef) {
        return reply.status(404).send({ error: 'Mission definition not found' });
      }

      if (!opts.databaseUrl) {
        return reply.status(200).send({
          success: true,
          coinsCredited: targetMissionDef.rewardCoins,
          gemsCredited: targetMissionDef.rewardGems,
          message: `${targetMissionDef.title} reward claimed!`,
        });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        // SERVER-SIDE PROGRESS VERIFICATION (ANTI-CHEAT)
        const matchHistory = await dataAccess.getUserMatchHistory(authUser.id, 100);
        const userCards = await dataAccess.getUserCards(authUser.id);
        const activeSquad = await dataAccess.getUserActiveSquad(authUser.id);
        const ledger = await dataAccess.getUserWalletLedger(authUser.id, 100);

        let progress = 0;
        if (targetMissionDef.eventType === 'MATCH_PLAYED') progress = matchHistory.length;
        else if (targetMissionDef.eventType === 'MATCH_WON') progress = matchHistory.filter((m) => m.homeScore > m.awayScore).length;
        else if (targetMissionDef.eventType === 'GOALS_SCORED') progress = matchHistory.reduce((sum, m) => sum + m.homeScore, 0);
        else if (targetMissionDef.eventType === 'CARDS_COLLECTED') progress = userCards.length;
        else if (targetMissionDef.eventType === 'GACHA_PULLED') progress = ledger.filter((l) => l.reason.startsWith('PULL_GACHA_PACK')).length;
        else if (targetMissionDef.eventType === 'SQUAD_SAVED') progress = activeSquad && activeSquad.positions.length > 0 ? 1 : 0;

        if (progress < targetMissionDef.targetCount) {
          await queryClient.end();
          return reply.status(400).send({
            error: `Mission criteria not met on server. Required: ${targetMissionDef.targetCount}, Current: ${progress}`,
          });
        }

        // Credit Coins & Gems in ACID Transaction
        let result = await dataAccess.creditWalletBalance({
          userId: authUser.id,
          currencyType: 'COIN',
          amount: targetMissionDef.rewardCoins,
          reason: `CLAIM_MISSION_${targetMissionDef.id.toUpperCase()}`,
          idempotencyKey: `claim_mission_${targetMissionDef.id}_coins_${idempotencyKey}`,
        });

        if (targetMissionDef.rewardGems > 0) {
          result = await dataAccess.creditWalletBalance({
            userId: authUser.id,
            currencyType: 'GEM',
            amount: targetMissionDef.rewardGems,
            reason: `CLAIM_MISSION_${targetMissionDef.id.toUpperCase()}`,
            idempotencyKey: `claim_mission_${targetMissionDef.id}_gems_${idempotencyKey}`,
          });
        }

        await queryClient.end();

        return reply.status(200).send({
          success: true,
          coinsCredited: targetMissionDef.rewardCoins,
          gemsCredited: targetMissionDef.rewardGems,
          wallet: {
            coins: result.wallet.coins,
            gems: result.wallet.gems,
          },
          isDuplicate: result.isDuplicate,
          message: result.isDuplicate
            ? 'Mission reward already claimed (Idempotent response)'
            : `${targetMissionDef.title} reward claimed successfully!`,
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to claim mission reward' });
      }
    }
  );
}
