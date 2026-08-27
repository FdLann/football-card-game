import { FastifyInstance } from 'fastify';
import { DIVISION_TIERS, getDivisionFromElo } from '@game/game-config';
import { createDbClient, schema } from '@game/db';
import { eq, desc } from 'drizzle-orm';
import { DataAccessService } from '../services/dataAccessService.js';

export async function divisionRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // GET /api/division/status
  fastify.get('/api/division/status', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const authUser = request.user!;

    if (!opts.databaseUrl) {
      const tier = DIVISION_TIERS[10];
      return reply.send({
        ranking: {
          userId: authUser.id,
          division: 10,
          eloRating: 1000,
          wins: 5,
          draws: 2,
          losses: 1,
          seasonPoints: 17,
          claimedRewardsAt: null,
        },
        tier,
        nextTier: DIVISION_TIERS[9],
      });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);
    const dataAccess = new DataAccessService(db);
    await dataAccess.createUserProfile({ id: authUser.id, username: authUser.email.split('@')[0] });

    let [ranking] = await db
      .select()
      .from(schema.userRankings)
      .where(eq(schema.userRankings.userId, authUser.id))
      .limit(1);

    if (!ranking) {
      const [newRank] = await db
        .insert(schema.userRankings)
        .values({
          userId: authUser.id,
          division: 10,
          eloRating: 1000,
          wins: 0,
          draws: 0,
          losses: 0,
          seasonPoints: 0,
        })
        .returning();
      ranking = newRank;
    }

    const tier = getDivisionFromElo(ranking.eloRating);
    const nextDiv = Math.max(1, tier.division - 1);
    const nextTier = DIVISION_TIERS[nextDiv];

    await queryClient.end();

    return reply.send({
      ranking,
      tier,
      nextTier,
    });
  });

  // GET /api/division/leaderboard
  fastify.get('/api/division/leaderboard', async (request, reply) => {
    if (!opts.databaseUrl) {
      return reply.send({
        leaderboard: [
          { rank: 1, userId: 'u1', username: 'Kylian Master', division: 1, eloRating: 2450, wins: 142 },
          { rank: 2, userId: 'u2', username: 'Tactical Pep', division: 1, eloRating: 2310, wins: 128 },
          { rank: 3, userId: 'u3', username: 'Jude Bellingham', division: 1, eloRating: 2190, wins: 110 },
        ],
      });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);

    const rankings = await db
      .select({
        userId: schema.userRankings.userId,
        division: schema.userRankings.division,
        eloRating: schema.userRankings.eloRating,
        wins: schema.userRankings.wins,
        username: schema.users.username,
      })
      .from(schema.userRankings)
      .innerJoin(schema.users, eq(schema.userRankings.userId, schema.users.id))
      .orderBy(desc(schema.userRankings.eloRating))
      .limit(50);

    const leaderboard = rankings.map((r, i) => ({
      rank: i + 1,
      userId: r.userId,
      username: r.username || 'Manager',
      division: r.division,
      eloRating: r.eloRating,
      wins: r.wins,
    }));

    await queryClient.end();

    return reply.send({ leaderboard });
  });

  // POST /api/division/claim-rewards
  fastify.post('/api/division/claim-rewards', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const authUser = request.user!;

    if (!opts.databaseUrl) {
      return reply.send({
        success: true,
        rewardCoins: 2500,
        rewardGems: 50,
        rewardPackName: 'Gold Players Pack',
        message: 'Weekly Division rewards claimed!',
      });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);
    const dataAccess = new DataAccessService(db);

    const result = await db.transaction(async (tx) => {
      let [ranking] = await tx
        .select()
        .from(schema.userRankings)
        .where(eq(schema.userRankings.userId, authUser.id))
        .limit(1);

      if (!ranking) {
        throw new Error('No ranking found for user');
      }

      const tier = getDivisionFromElo(ranking.eloRating);

      // Add coins & gems
      await dataAccess.addCurrency(authUser.id, tier.rewardCoins, tier.rewardGems, `DIVISION_${tier.division}_REWARD`);

      await tx
        .update(schema.userRankings)
        .set({ claimedRewardsAt: new Date() })
        .where(eq(schema.userRankings.userId, authUser.id));

      return {
        success: true,
        rewardCoins: tier.rewardCoins,
        rewardGems: tier.rewardGems,
        rewardPackName: tier.rewardPackName,
        message: `Claimed Division ${tier.division} rewards!`,
      };
    });

    await queryClient.end();
    return reply.send(result);
  });
}
