import { FastifyInstance } from 'fastify';
import { simulateMatch } from '@game/match-engine';
import { MatchInput, PlayerCardDTO } from '@game/shared-types';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient, schema } from '@game/db';
import { eq } from 'drizzle-orm';

export async function matchRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // 1. POST /api/match/start — Start Match Simulation ON SERVER
  fastify.post(
    '/api/match/start',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;
      const seed = `match_seed_${authUser.id}_${Date.now()}`;

      let homeTeamXI: Array<{ positionCode: string; card: PlayerCardDTO }> = [];
      let homeTeamName = `${authUser.username}'s XI`;
      let homeFormation = '4-3-3';
      let homeChemistry = 85;
      let homeStyle: any = 'POSSESSION';

      if (opts.databaseUrl) {
        try {
          const { db, queryClient } = createDbClient(opts.databaseUrl);
          const dataAccess = new DataAccessService(db);
          const userCardsData = await dataAccess.getUserCards(authUser.id);
          const activeSquad = await dataAccess.getUserActiveSquad(authUser.id);

          if (userCardsData.length > 0) {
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
              homeFormation = activeSquad.squad.formationId || '4-3-3';
              homeTeamName = activeSquad.squad.name || homeTeamName;

              for (const pos of activeSquad.positions) {
                if (!pos.positionCode.startsWith('BENCH_')) {
                  const card = cardsMap.get(pos.userCardId);
                  if (card) {
                    homeTeamXI.push({ positionCode: pos.positionCode, card });
                  }
                }
              }
            }

            if (homeTeamXI.length === 0) {
              const allCards = Array.from(cardsMap.values());
              homeTeamXI = allCards.slice(0, 11).map((c, i) => ({
                positionCode: c.position === 'GK' ? 'GK' : `POS_${i}`,
                card: c,
              }));
            }
          }

          await queryClient.end();
        } catch (dbErr: any) {
          fastify.log.warn(`DB match setup warning: ${dbErr?.message}`);
        }
      }

      // Fallback default home team if user has no cards
      if (homeTeamXI.length < 11) {
        homeTeamXI = generateFallbackTeamXI('Home', 85);
      }

      // Generate Opponent Bot AI Team
      const awayTeamXI = generateFallbackTeamXI('Bot', 82);

      const matchInput: MatchInput = {
        seed,
        homeTeam: {
          teamName: homeTeamName,
          formationId: homeFormation,
          tacticalStyle: homeStyle,
          chemistryScore: homeChemistry,
          startingXI: homeTeamXI,
        },
        awayTeam: {
          teamName: 'AI Bot Rivals FC',
          formationId: '4-4-2',
          tacticalStyle: 'COUNTER_ATTACK',
          chemistryScore: 80,
          startingXI: awayTeamXI,
        },
        maxMinutes: 90,
      };

      // RUN ENGINE ON SERVER — Pure deterministic function
      const matchResult = simulateMatch(matchInput);

      // Persist Match History to Database for Audit & Replay
      if (opts.databaseUrl) {
        try {
          const { db, queryClient } = createDbClient(opts.databaseUrl);
          await db.insert(schema.matchHistory).values({
            homeUserId: authUser.id,
            awayUserId: null,
            isBotMatch: true,
            botLevel: 'MEDIUM',
            homeScore: matchResult.homeScore,
            awayScore: matchResult.awayScore,
            seed: matchResult.seed,
            eventsLogJson: JSON.stringify(matchResult.eventLogs),
            status: 'COMPLETED',
          });
          await queryClient.end();
        } catch (dbErr: any) {
          fastify.log.warn(`Failed to save match history: ${dbErr?.message}`);
        }
      }

      return reply.status(200).send(matchResult);
    }
  );

  // 2. GET /api/match/history — Fetch User Match History
  fastify.get(
    '/api/match/history',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        return reply.status(200).send({ history: [] });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);
        const history = await dataAccess.getUserMatchHistory(authUser.id, 20);
        await queryClient.end();

        return reply.status(200).send({
          history: history.map((h) => ({
            id: h.id,
            homeUserId: h.homeUserId,
            awayUserId: h.awayUserId,
            isBotMatch: h.isBotMatch,
            homeScore: h.homeScore,
            awayScore: h.awayScore,
            seed: h.seed,
            status: h.status,
            createdAt: h.createdAt.toISOString(),
          })),
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to fetch match history' });
      }
    }
  );

  // 3. GET /api/match/:id — Replay Detail Endpoint
  fastify.get(
    '/api/match/:id',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const { id } = request.params as { id: string };

      if (!opts.databaseUrl) {
        return reply.status(404).send({ error: 'Match record not found' });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const rows = await db.select().from(schema.matchHistory).where(eq(schema.matchHistory.id, id));
        await queryClient.end();

        if (rows.length === 0) {
          return reply.status(404).send({ error: 'Match not found' });
        }

        const match = rows[0];
        return reply.status(200).send({
          id: match.id,
          homeScore: match.homeScore,
          awayScore: match.awayScore,
          seed: match.seed,
          eventLogs: match.eventsLogJson ? JSON.parse(match.eventsLogJson) : [],
          createdAt: match.createdAt.toISOString(),
        });
      } catch (err: any) {
        return reply.status(500).send({ error: err?.message || 'Failed to fetch match' });
      }
    }
  );
}

function generateFallbackTeamXI(prefix: string, avgOvr: number): Array<{ positionCode: string; card: PlayerCardDTO }> {
  const positions = ['GK', 'LB', 'CB1', 'CB2', 'RB', 'CM1', 'CM2', 'CAM', 'LW', 'ST', 'RW'];
  const posNames = ['GK', 'LB', 'CB', 'CB', 'RB', 'CM', 'CM', 'CAM', 'LW', 'ST', 'RW'];

  return positions.map((code, idx) => ({
    positionCode: code,
    card: {
      instanceId: `00000000-0000-0000-0000-0000000000${idx}`,
      masterCardId: `p_fb_${prefix}_${idx}`,
      name: `${prefix} Player ${idx + 1}`,
      position: posNames[idx],
      rarity: 'COMMON',
      ovr: avgOvr,
      pace: avgOvr,
      shooting: avgOvr,
      passing: avgOvr,
      dribbling: avgOvr,
      defense: avgOvr,
      physical: avgOvr,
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
  }));
}
