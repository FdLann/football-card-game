import { FastifyInstance } from 'fastify';
import { simulateMatch } from '@game/match-engine';
import { ChallengeRequestSchema, MatchInput, PlayerCardDTO } from '@game/shared-types';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient, schema } from '@game/db';

export async function multiplayerRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // 1. GET /api/multiplayer/opponents — Browse Other Head Coaches
  fastify.get(
    '/api/multiplayer/opponents',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        return reply.status(200).send({ opponents: [] });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);
        const opponents = await dataAccess.getAllOpponents(authUser.id);
        await queryClient.end();

        return reply.status(200).send({ opponents });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to fetch opponents' });
      }
    }
  );

  // 2. POST /api/multiplayer/challenge — Async Multiplayer Challenge (Server Snapshot Execution)
  fastify.post(
    '/api/multiplayer/challenge',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;
      const parseResult = ChallengeRequestSchema.safeParse(request.body);

      if (!parseResult.success) {
        return reply.status(400).send({
          error: 'Invalid challenge request format',
          details: parseResult.error.flatten(),
        });
      }

      const { targetUserId } = parseResult.data;

      // Anti-cheat & self-challenge prevention
      if (targetUserId === authUser.id) {
        return reply.status(400).send({ error: 'Self-challenge is strictly prohibited! You cannot challenge yourself.' });
      }

      if (!opts.databaseUrl) {
        return reply.status(400).send({ error: 'Database connection required for multiplayer' });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        const targetUser = await dataAccess.getUserById(targetUserId);
        if (!targetUser) {
          await queryClient.end();
          return reply.status(404).send({ error: 'Opponent user profile not found' });
        }

        // SNAPSHOT HOME TEAM (Challenger active squad)
        const homeUserCards = await dataAccess.getUserCards(authUser.id);
        const homeActiveSquad = await dataAccess.getUserActiveSquad(authUser.id);
        const homeXI = buildSnapshotXI(homeUserCards, homeActiveSquad, 'Challenger', 85);

        // SNAPSHOT AWAY TEAM (Opponent active squad at this exact instant!)
        const awayUserCards = await dataAccess.getUserCards(targetUserId);
        const awayActiveSquad = await dataAccess.getUserActiveSquad(targetUserId);
        const awayXI = buildSnapshotXI(awayUserCards, awayActiveSquad, targetUser.username, 82);

        const seed = `async_mp_seed_${authUser.id}_${targetUserId}_${Date.now()}`;

        const matchInput: MatchInput = {
          seed,
          homeTeam: {
            teamName: homeActiveSquad?.squad.name || `${authUser.username}'s XI`,
            formationId: homeActiveSquad?.squad.formationId || '4-3-3',
            tacticalStyle: 'POSSESSION',
            chemistryScore: 85,
            startingXI: homeXI,
          },
          awayTeam: {
            teamName: awayActiveSquad?.squad.name || `${targetUser.username}'s XI`,
            formationId: awayActiveSquad?.squad.formationId || '4-4-2',
            tacticalStyle: 'COUNTER_ATTACK',
            chemistryScore: 80,
            startingXI: awayXI,
          },
          maxMinutes: 90,
        };

        // SERVER-SIDE MATCH SIMULATION ENGINE EXECUTION
        const matchResult = simulateMatch(matchInput);

        // PERSIST MULTIPLAYER MATCH RESULT FOR BOTH PLAYERS TO AUDIT & VIEW
        await db.insert(schema.matchHistory).values({
          homeUserId: authUser.id,
          awayUserId: targetUserId,
          isBotMatch: false,
          botLevel: null,
          homeScore: matchResult.homeScore,
          awayScore: matchResult.awayScore,
          seed: matchResult.seed,
          eventsLogJson: JSON.stringify(matchResult.eventLogs),
          status: 'COMPLETED',
        });

        // Credit match reward to challenger in ACID transaction
        await dataAccess.creditWalletBalance({
          userId: authUser.id,
          currencyType: 'COIN',
          amount: 300,
          reason: 'ASYNC_MULTIPLAYER_MATCH_COMPLETED',
          idempotencyKey: `mp_reward_${seed}`,
        });

        await queryClient.end();

        return reply.status(200).send({
          success: true,
          seed: matchResult.seed,
          homeScore: matchResult.homeScore,
          awayScore: matchResult.awayScore,
          winner: matchResult.winner,
          opponentName: targetUser.username,
          matchResult,
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Multiplayer challenge execution failed' });
      }
    }
  );

  // 3. GET /api/multiplayer/matches — Fetch PvP Match History for User
  fastify.get(
    '/api/multiplayer/matches',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        return reply.status(200).send({ matches: [] });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);
        const history = await dataAccess.getUserMatchHistory(authUser.id, 30);
        await queryClient.end();

        const pvpMatches = history.filter((h) => !h.isBotMatch);

        return reply.status(200).send({
          matches: pvpMatches.map((h) => ({
            id: h.id,
            homeUserId: h.homeUserId,
            awayUserId: h.awayUserId,
            homeScore: h.homeScore,
            awayScore: h.awayScore,
            seed: h.seed,
            status: h.status,
            createdAt: h.createdAt.toISOString(),
          })),
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to fetch PvP matches' });
      }
    }
  );
}

function buildSnapshotXI(
  userCardsData: any[],
  activeSquad: any,
  prefix: string,
  defaultOvr: number
): Array<{ positionCode: string; card: PlayerCardDTO }> {
  const xi: Array<{ positionCode: string; card: PlayerCardDTO }> = [];

  if (userCardsData && userCardsData.length > 0) {
    const cardsMap = new Map<string, PlayerCardDTO>();
    userCardsData.forEach((r) => {
      cardsMap.set(r.userCard.id, {
        instanceId: r.userCard.id,
        masterCardId: r.master.id,
        name: r.master.name,
        position: r.master.position,
        rarity: r.master.rarity as any,
        ovr: r.master.rating,
        pace: r.master.pac,
        shooting: r.master.sho,
        passing: r.master.pas,
        dribbling: r.master.dri,
        defense: r.master.def,
        physical: r.master.phy,
        stamina: 85,
        playstyle: 'Balanced',
        level: r.userCard.level,
        xp: r.userCard.xp,
        faceUrl: r.master.faceUrl,
        club: r.master.club,
        league: r.master.league,
        nation: r.master.nation,
        unlockedAt: r.userCard.unlockedAt.toISOString(),
        isDuplicate: false,
        duplicateCount: 1,
      });
    });

    if (activeSquad && activeSquad.positions.length > 0) {
      for (const pos of activeSquad.positions) {
        if (!pos.positionCode.startsWith('BENCH_')) {
          const card = cardsMap.get(pos.userCardId);
          if (card) {
            xi.push({ positionCode: pos.positionCode, card });
          }
        }
      }
    }

    if (xi.length === 0) {
      const allCards = Array.from(cardsMap.values());
      allCards.slice(0, 11).forEach((c, i) => {
        xi.push({ positionCode: c.position === 'GK' ? 'GK' : `POS_${i}`, card: c });
      });
    }
  }

  if (xi.length < 11) {
    const positions = ['GK', 'LB', 'CB1', 'CB2', 'RB', 'CM1', 'CM2', 'CAM', 'LW', 'ST', 'RW'];
    const posNames = ['GK', 'LB', 'CB', 'CB', 'RB', 'CM', 'CM', 'CAM', 'LW', 'ST', 'RW'];

    for (let idx = xi.length; idx < 11; idx++) {
      xi.push({
        positionCode: positions[idx],
        card: {
          instanceId: `00000000-0000-0000-0000-00000000${idx}`,
          masterCardId: `p_fb_${prefix}_${idx}`,
          name: `${prefix} Player ${idx + 1}`,
          position: posNames[idx],
          rarity: 'COMMON',
          ovr: defaultOvr,
          pace: defaultOvr,
          shooting: defaultOvr,
          passing: defaultOvr,
          dribbling: defaultOvr,
          defense: defaultOvr,
          physical: defaultOvr,
          stamina: 85,
          playstyle: 'Balanced',
          level: 1,
          xp: 0,
          club: `${prefix} FC`,
          league: 'League 1',
          nation: 'Nation 1',
          unlockedAt: new Date().toISOString(),
          isDuplicate: false,
          duplicateCount: 1,
        },
      });
    }
  }

  return xi;
}
