import { FastifyInstance } from 'fastify';
import { PlayerCardDTO, PlayerRarity } from '@game/shared-types';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient, schema } from '@game/db';

export async function playerRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // Realistic 60-75 OVR Starter Squad for new players to build from scratch
  const getSampleCards = (): PlayerCardDTO[] => [
    {
      instanceId: 'starter-card-01',
      masterCardId: 'starter_delap_72',
      name: 'Liam Delap',
      position: 'ST',
      rarity: 'UNCOMMON',
      ovr: 72,
      pace: 78,
      shooting: 71,
      passing: 60,
      dribbling: 70,
      defense: 35,
      physical: 76,
      stamina: 75,
      playstyle: 'Target Man',
      level: 1,
      xp: 0,
      club: 'Ipswich Town',
      league: 'Premier League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-02',
      masterCardId: 'starter_mainoo_74',
      name: 'Kobbie Mainoo',
      position: 'CM',
      rarity: 'UNCOMMON',
      ovr: 74,
      pace: 71,
      shooting: 68,
      passing: 75,
      dribbling: 77,
      defense: 72,
      physical: 71,
      stamina: 78,
      playstyle: 'Box-to-Box',
      level: 1,
      xp: 0,
      club: 'Manchester United',
      league: 'Premier League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-03',
      masterCardId: 'starter_hutchinson_68',
      name: 'Omari Hutchinson',
      position: 'RW',
      rarity: 'COMMON',
      ovr: 68,
      pace: 82,
      shooting: 64,
      passing: 65,
      dribbling: 72,
      defense: 38,
      physical: 58,
      stamina: 70,
      playstyle: 'Winger',
      level: 1,
      xp: 0,
      club: 'Ipswich Town',
      league: 'Premier League',
      nation: 'Jamaica',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-04',
      masterCardId: 'starter_shoretire_65',
      name: 'Shola Shoretire',
      position: 'LW',
      rarity: 'COMMON',
      ovr: 65,
      pace: 79,
      shooting: 60,
      passing: 62,
      dribbling: 69,
      defense: 34,
      physical: 55,
      stamina: 68,
      playstyle: 'Trickster',
      level: 1,
      xp: 0,
      club: 'PAOK FC',
      league: 'Super League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-05',
      masterCardId: 'starter_mejbri_69',
      name: 'Hannibal Mejbri',
      position: 'CAM',
      rarity: 'COMMON',
      ovr: 69,
      pace: 73,
      shooting: 63,
      passing: 70,
      dribbling: 73,
      defense: 58,
      physical: 66,
      stamina: 74,
      playstyle: 'Playmaker',
      level: 1,
      xp: 0,
      club: 'Burnley',
      league: 'Championship',
      nation: 'Tunisia',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-06',
      masterCardId: 'starter_faes_73',
      name: 'Wout Faes',
      position: 'CB',
      rarity: 'UNCOMMON',
      ovr: 73,
      pace: 68,
      shooting: 45,
      passing: 61,
      dribbling: 64,
      defense: 75,
      physical: 77,
      stamina: 76,
      playstyle: 'Stopper',
      level: 1,
      xp: 0,
      club: 'Leicester City',
      league: 'Premier League',
      nation: 'Belgium',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-07',
      masterCardId: 'starter_heaton_68',
      name: 'Tom Heaton',
      position: 'GK',
      rarity: 'COMMON',
      ovr: 68,
      pace: 40,
      shooting: 65,
      passing: 62,
      dribbling: 66,
      defense: 68,
      physical: 70,
      stamina: 65,
      playstyle: 'Traditional GK',
      level: 1,
      xp: 0,
      club: 'Manchester United',
      league: 'Premier League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
  ];

  // Protected endpoint to fetch current logged-in user's player collection
  fastify.get(
    '/api/players/my-cards',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const authUser = request.user!;

      if (!opts.databaseUrl) {
        const sampleCards = getSampleCards();
        return reply.send({
          cards: sampleCards,
          totalCards: sampleCards.length,
          uniqueCards: sampleCards.length,
          duplicateCount: 0,
        });
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        // Ensure user profile & wallet exist in database
        await dataAccess.createUserProfile({
          id: authUser.id,
          username: authUser.username || authUser.email.split('@')[0] || 'User',
        });

        let dbUserCards = await dataAccess.getUserCards(authUser.id);

        // If user has no cards yet, auto-grant 60-75 OVR starter squad
        if (dbUserCards.length === 0) {
          let masterPlayers = await dataAccess.getStarterMasterPlayers(11);
          if (masterPlayers.length === 0) {
            masterPlayers = await dataAccess.getMasterPlayers(11);
          }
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

        if (dbUserCards.length === 0) {
          const sampleCards = getSampleCards();
          return reply.send({
            cards: sampleCards,
            totalCards: sampleCards.length,
            uniqueCards: sampleCards.length,
            duplicateCount: 0,
          });
        }

        // Calculate Duplicate Detection
        const masterCountMap: Record<string, number> = {};
        for (const item of dbUserCards) {
          const mId = item.userCard.masterCardId;
          masterCountMap[mId] = (masterCountMap[mId] || 0) + 1;
        }

        // Map DB records to PlayerCardDTO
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
            stamina: 80,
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
        fastify.log.warn(`Error fetching user cards, returning starter fallback: ${err?.message}`);
        const sampleCards = getSampleCards();
        return reply.send({
          cards: sampleCards,
          totalCards: sampleCards.length,
          uniqueCards: sampleCards.length,
          duplicateCount: 0,
        });
      }
    }
  );
}
