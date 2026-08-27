import { FastifyInstance } from 'fastify';
import { PlayerCardDTO, PlayerRarity } from '@game/shared-types';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient, schema } from '@game/db';

export async function playerRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // Protected endpoint to fetch current logged-in user's player collection
  fastify.get(
    '/api/players/my-cards',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        // Return dummy sample data if no DB URL is configured
        const sampleCards: PlayerCardDTO[] = [
          {
            instanceId: '11111111-1111-4111-a111-111111111111',
            masterCardId: 'p_mbappe_91',
            name: 'Kylian Mbappé',
            position: 'ST',
            rarity: 'LEGENDARY',
            ovr: 91,
            pace: 97,
            shooting: 90,
            passing: 80,
            dribbling: 92,
            defense: 36,
            physical: 78,
            stamina: 88,
            playstyle: 'Rapid',
            level: 3,
            xp: 150,
            club: 'Real Madrid',
            league: 'La Liga',
            nation: 'France',
            unlockedAt: new Date().toISOString(),
            isDuplicate: false,
            duplicateCount: 1,
          },
          {
            instanceId: '22222222-2222-4222-a222-222222222222',
            masterCardId: 'p_debruyne_90',
            name: 'Kevin De Bruyne',
            position: 'CM',
            rarity: 'EPIC',
            ovr: 90,
            pace: 72,
            shooting: 88,
            passing: 94,
            dribbling: 87,
            defense: 65,
            physical: 75,
            stamina: 82,
            playstyle: 'Playmaker',
            level: 1,
            xp: 0,
            club: 'Manchester City',
            league: 'Premier League',
            nation: 'Belgium',
            unlockedAt: new Date().toISOString(),
            isDuplicate: true,
            duplicateCount: 2,
          },
          {
            instanceId: '33333333-3333-4333-a333-333333333333',
            masterCardId: 'p_debruyne_90',
            name: 'Kevin De Bruyne',
            position: 'CM',
            rarity: 'EPIC',
            ovr: 90,
            pace: 72,
            shooting: 88,
            passing: 94,
            dribbling: 87,
            defense: 65,
            physical: 75,
            stamina: 82,
            playstyle: 'Playmaker',
            level: 1,
            xp: 0,
            club: 'Manchester City',
            league: 'Premier League',
            nation: 'Belgium',
            unlockedAt: new Date().toISOString(),
            isDuplicate: true,
            duplicateCount: 2,
          },
        ];

        return reply.send({
          cards: sampleCards,
          totalCards: sampleCards.length,
          uniqueCards: 2,
          duplicateCount: 1,
        });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        let dbUserCards = await dataAccess.getUserCards(authUser.id);

        // If new user has no cards yet, auto-grant starter pack of master players
        if (dbUserCards.length === 0) {
          const masterPlayers = await dataAccess.getMasterPlayers(5);
          if (masterPlayers.length > 0) {
            for (const master of masterPlayers) {
              await db.insert(schema.userCards).values({
                userId: authUser.id,
                masterCardId: master.id,
                xp: 0,
                level: 1,
              });
            }
            dbUserCards = await dataAccess.getUserCards(authUser.id);
          }
        }

        await queryClient.end();

        // 1. Calculate Duplicate Detection
        const masterCountMap: Record<string, number> = {};
        for (const item of dbUserCards) {
          const mId = item.userCard.masterCardId;
          masterCountMap[mId] = (masterCountMap[mId] || 0) + 1;
        }

        // 2. Map DB records to PlayerCardDTO
        const dtos: PlayerCardDTO[] = dbUserCards.map((item) => {
          const master = item.master;
          const userCard = item.userCard;
          const count = masterCountMap[master.id] || 1;

          return {
            instanceId: userCard.id,
            masterCardId: master.id,
            name: master.name,
            position: master.position,
            rarity: (master.rarity as PlayerRarity) || 'COMMON',
            ovr: master.rating,
            pace: master.pac,
            shooting: master.sho,
            passing: master.pas,
            dribbling: master.dri,
            defense: master.def,
            physical: master.phy,
            stamina: 80, // Default stamina attribute
            playstyle: 'Balanced',
            level: userCard.level,
            xp: userCard.xp,
            faceUrl: master.faceUrl,
            club: master.club,
            league: master.league,
            nation: master.nation,
            unlockedAt: userCard.unlockedAt.toISOString(),
            isDuplicate: count > 1,
            duplicateCount: count,
          };
        });

        const uniqueCount = Object.keys(masterCountMap).length;
        const totalDuplicateCards = dtos.filter((c) => c.isDuplicate).length;

        return reply.send({
          cards: dtos,
          totalCards: dtos.length,
          uniqueCards: uniqueCount,
          duplicateCount: totalDuplicateCards,
        });
      } catch (err: any) {
        fastify.log.error(`Error fetching user cards: ${err?.message}`);
        return reply.status(500).send({
          statusCode: 500,
          error: 'Internal Server Error',
          message: 'Failed to fetch player cards collection',
        });
      }
    }
  );
}
