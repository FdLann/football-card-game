import { FastifyInstance } from 'fastify';
import { PlayerCardDTO, PlayerRarity } from '@game/shared-types';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient, schema } from '@game/db';

export async function playerRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // Realistic 60-75 OVR Starter Squad (15 Players) for new users to build from scratch and grind
  const getSampleCards = (): PlayerCardDTO[] => [
    {
      instanceId: 'starter-card-01',
      masterCardId: 'p_193314',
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
      faceUrl: '/players/photos/193314.png',
      club: 'Ipswich Town',
      league: 'Premier League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-02',
      masterCardId: 'p_270509',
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
      faceUrl: '/players/photos/270509.png',
      club: 'Manchester United',
      league: 'Premier League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-03',
      masterCardId: 'p_180216',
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
      faceUrl: '/players/photos/180216.png',
      club: 'Ipswich Town',
      league: 'Premier League',
      nation: 'Jamaica',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-04',
      masterCardId: 'p_201955',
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
      faceUrl: '/players/photos/201955.png',
      club: 'PAOK FC',
      league: 'Super League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-05',
      masterCardId: 'p_190195',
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
      faceUrl: '/players/photos/190195.png',
      club: 'Burnley',
      league: 'Championship',
      nation: 'Tunisia',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-06',
      masterCardId: 'p_190745',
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
      faceUrl: '/players/photos/190745.png',
      club: 'Leicester City',
      league: 'Premier League',
      nation: 'Belgium',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-07',
      masterCardId: 'p_192102',
      name: 'Nat Phillips',
      position: 'CB',
      rarity: 'UNCOMMON',
      ovr: 72,
      pace: 60,
      shooting: 38,
      passing: 58,
      dribbling: 55,
      defense: 74,
      physical: 78,
      stamina: 72,
      playstyle: 'Stopper',
      level: 1,
      xp: 0,
      faceUrl: '/players/photos/192102.png',
      club: 'Derby County',
      league: 'Championship',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-08',
      masterCardId: 'p_198285',
      name: 'Tyrell Malacia',
      position: 'LB',
      rarity: 'UNCOMMON',
      ovr: 74,
      pace: 78,
      shooting: 55,
      passing: 68,
      dribbling: 73,
      defense: 72,
      physical: 71,
      stamina: 77,
      playstyle: 'Wing Back',
      level: 1,
      xp: 0,
      faceUrl: '/players/photos/198285.png',
      club: 'Manchester United',
      league: 'Premier League',
      nation: 'Netherlands',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-09',
      masterCardId: 'p_202848',
      name: 'Tariq Lamptey',
      position: 'RB',
      rarity: 'UNCOMMON',
      ovr: 74,
      pace: 85,
      shooting: 58,
      passing: 66,
      dribbling: 76,
      defense: 70,
      physical: 62,
      stamina: 74,
      playstyle: 'Speedster',
      level: 1,
      xp: 0,
      faceUrl: '/players/photos/202848.png',
      club: 'Brighton',
      league: 'Premier League',
      nation: 'Ghana',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-10',
      masterCardId: 'p_202849',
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
      faceUrl: '/players/photos/202849.png',
      club: 'Manchester United',
      league: 'Premier League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-11',
      masterCardId: 'p_205015',
      name: 'Shea Charles',
      position: 'CDM',
      rarity: 'COMMON',
      ovr: 70,
      pace: 67,
      shooting: 50,
      passing: 69,
      dribbling: 68,
      defense: 71,
      physical: 72,
      stamina: 75,
      playstyle: 'Anchor',
      level: 1,
      xp: 0,
      faceUrl: '/players/photos/205015.png',
      club: 'Sheffield Wednesday',
      league: 'Championship',
      nation: 'Northern Ireland',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-12',
      masterCardId: 'p_205186',
      name: 'James McAtee',
      position: 'CAM',
      rarity: 'UNCOMMON',
      ovr: 73,
      pace: 76,
      shooting: 69,
      passing: 73,
      dribbling: 76,
      defense: 45,
      physical: 60,
      stamina: 72,
      playstyle: 'Playmaker',
      level: 1,
      xp: 0,
      faceUrl: '/players/photos/205186.png',
      club: 'Manchester City',
      league: 'Premier League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-13',
      masterCardId: 'p_205554',
      name: 'Oscar Bobb',
      position: 'RW',
      rarity: 'UNCOMMON',
      ovr: 74,
      pace: 81,
      shooting: 68,
      passing: 72,
      dribbling: 78,
      defense: 40,
      physical: 58,
      stamina: 73,
      playstyle: 'Trickster',
      level: 1,
      xp: 0,
      faceUrl: '/players/photos/205554.png',
      club: 'Manchester City',
      league: 'Premier League',
      nation: 'Norway',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-14',
      masterCardId: 'p_183491',
      name: 'Ethan Wheatley',
      position: 'ST',
      rarity: 'COMMON',
      ovr: 64,
      pace: 74,
      shooting: 63,
      passing: 52,
      dribbling: 65,
      defense: 28,
      physical: 64,
      stamina: 66,
      playstyle: 'Target Man',
      level: 1,
      xp: 0,
      faceUrl: '/players/photos/183491.png',
      club: 'Manchester United',
      league: 'Premier League',
      nation: 'England',
      unlockedAt: new Date().toISOString(),
      isDuplicate: false,
      duplicateCount: 1,
    },
    {
      instanceId: 'starter-card-15',
      masterCardId: 'p_186139',
      name: 'Daniel Gore',
      position: 'CM',
      rarity: 'COMMON',
      ovr: 65,
      pace: 72,
      shooting: 58,
      passing: 66,
      dribbling: 68,
      defense: 60,
      physical: 60,
      stamina: 70,
      playstyle: 'Box-to-Box',
      level: 1,
      xp: 0,
      faceUrl: '/players/photos/186139.png',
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

        // If user has no cards yet, auto-grant 15 starter players (60-75 OVR)
        if (dbUserCards.length === 0) {
          let masterPlayers = await dataAccess.getStarterMasterPlayers(15);
          if (masterPlayers.length === 0) {
            masterPlayers = await dataAccess.getMasterPlayers(15);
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

        // Map DB records to PlayerCardDTO with automatic photo resolution
        const dtos: PlayerCardDTO[] = dbUserCards.map((item) => {
          const master = item.master;
          const userCard = item.userCard;
          const count = masterCountMap[master.id] || 1;
          const cleanId = master.id ? master.id.replace('p_', '') : '';
          const resolvedFaceUrl = master.faceUrl || (cleanId && !isNaN(Number(cleanId)) ? `/players/photos/${cleanId}.png` : '/players/photos/default.png');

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
            faceUrl: resolvedFaceUrl,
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
